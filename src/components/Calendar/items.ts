// Kept free of runtime imports so `node --test` can load it directly.
import type { Event, EventTag } from "@/payload-types"

// Events are stored as instants, but a calendar is about calendar days. Keying
// them off the viewer's locale would put an 8pm event on different days on the
// server (UTC) and in the browser, which hydrates as a mismatch - so every day
// key is resolved in the club's own timezone instead.
export const CLUB_TIME_ZONE = "America/Toronto"

const zonedDayFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: CLUB_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
})

/** Day key (`yyyy-MM-dd`) for an instant, resolved in the club's timezone. */
export const zonedDayKey = (d: Date): string => {
  const parts = zonedDayFormatter.formatToParts(d)
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? ""

  return `${get("year")}-${get("month")}-${get("day")}`
}

const zonedTimeFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: CLUB_TIME_ZONE,
  hour: "numeric",
  minute: "2-digit",
})

const DAY_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/

/** Shifts a `yyyy-MM-dd` key by whole days without touching any timezone. */
const shiftDayKey = (key: string, days: number): string => {
  const [y, m, d] = key.split("-").map(Number)

  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10)
}

/**
 * One entry on the calendar, from either source. Plain data only, because it
 * crosses from the server page into the client component.
 */
export type CalendarItem = {
  id: string
  source: "payload" | "google"
  /** Payload event id, used to link to `/events/:id`. */
  eventId: number | null
  title: string
  /** ISO instant used for ordering and the date filter. */
  start: string
  /** First and last day covered, as `yyyy-MM-dd` in the club's timezone. */
  startDay: string
  endDay: string
  timeLabel: string | null
  summary: string | null
  location: string | null
  tags: string[]
  /** Payload event id this Google entry points at, if its description links one. */
  linkedEventId: number | null
  externalUrl: string | null
}

// `startTime` / `endTime` are free text, and a date-only event sits at midnight,
// so fall back to showing nothing rather than a meaningless "12:00 AM".
export const formatEventTime = (event: Event): string | null => {
  const start = event.startTime?.trim()
  const end = event.endTime?.trim()

  if (start && end) return `${start} - ${end}`

  return start || end || null
}

export const fromPayloadEvent = (event: Event): CalendarItem | null => {
  const start = new Date(event.date)

  if (Number.isNaN(start.getTime())) return null

  const rawEnd = event.endDate ? new Date(event.endDate) : start
  const end = !Number.isNaN(rawEnd.getTime()) && rawEnd > start ? rawEnd : start

  return {
    id: `payload-${event.id}`,
    source: "payload",
    eventId: event.id,
    title: event.title,
    start: start.toISOString(),
    startDay: zonedDayKey(start),
    endDay: zonedDayKey(end),
    timeLabel: formatEventTime(event),
    summary: event.previewText || null,
    location: null,
    tags: (event.eventTag ?? [])
      .filter((t): t is EventTag => typeof t !== "number")
      .map((t) => t.eventTag),
    linkedEventId: null,
    externalUrl: null,
  }
}

/** The subset of a Calendar API event resource that the site requests. */
export type GoogleCalendarEvent = {
  id?: string
  status?: string
  summary?: string
  description?: string
  location?: string
  htmlLink?: string
  visibility?: string
  eventType?: string
  start?: { date?: string; dateTime?: string }
  end?: { date?: string; dateTime?: string }
}

/** Cancelled, private and non-event entries (focus time, OOO...) stay off the site. */
export const isPublicGoogleEvent = (e: GoogleCalendarEvent): boolean =>
  e.status !== "cancelled" &&
  e.visibility !== "private" &&
  e.visibility !== "confidential" &&
  (!e.eventType || e.eventType === "default")

const HTML_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
}

/**
 * Google returns descriptions as HTML. They are only ever rendered as text, so
 * this flattens them rather than sanitising markup.
 */
export const htmlToText = (html: string): string =>
  html
    .replace(/<(br|\/p|\/div|\/li)\b[^>]*>/gi, " ")
    .replace(/<[^>]*>/g, "")
    .replace(/&(#\d+|#x[\da-f]+|[a-z]+);/gi, (match, entity: string) => {
      if (entity[0] !== "#") return HTML_ENTITIES[entity.toLowerCase()] ?? match

      const code =
        entity[1].toLowerCase() === "x"
          ? parseInt(entity.slice(2), 16)
          : parseInt(entity.slice(1), 10)

      return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : ""
    })
    .replace(/\s+/g, " ")
    .trim()

/** Only links back to Google Calendar itself are trusted from event data. */
export const safeGoogleLink = (value?: string): string | null => {
  if (!value) return null

  try {
    const url = new URL(value)
    const host = url.hostname.toLowerCase()

    return url.protocol === "https:" &&
      (host === "google.com" || host.endsWith(".google.com"))
      ? url.toString()
      : null
  } catch {
    return null
  }
}

const EVENT_LINK_PATTERN = /amacss\.org\/events\/(\d+)/i
const MAX_SUMMARY_LENGTH = 300

const formatTimeRange = (start: Date, end: Date): string => {
  const s = zonedTimeFormatter.format(start)

  return end > start ? `${s} - ${zonedTimeFormatter.format(end)}` : s
}

export const fromGoogleEvent = (
  e: GoogleCalendarEvent,
): CalendarItem | null => {
  if (!e.id || !isPublicGoogleEvent(e)) return null

  let start: string
  let startDay: string
  let endDay: string
  let timeLabel: string | null

  if (e.start?.date && DAY_KEY_PATTERN.test(e.start.date)) {
    // All-day: plain dates with an exclusive end, so they must not go through
    // an instant (that would shift them a day in UTC).
    startDay = e.start.date
    const exclusiveEnd =
      e.end?.date && DAY_KEY_PATTERN.test(e.end.date) ? e.end.date : null
    const lastDay = exclusiveEnd ? shiftDayKey(exclusiveEnd, -1) : startDay
    endDay = lastDay > startDay ? lastDay : startDay
    // Noon UTC is the same calendar day in Toronto year-round; it only orders
    // all-day entries and feeds the date filter.
    start = `${startDay}T12:00:00.000Z`
    timeLabel = "All day"
  } else if (e.start?.dateTime) {
    const s = new Date(e.start.dateTime)

    if (Number.isNaN(s.getTime())) return null

    const rawEnd = e.end?.dateTime ? new Date(e.end.dateTime) : s
    const end = !Number.isNaN(rawEnd.getTime()) && rawEnd > s ? rawEnd : s

    start = s.toISOString()
    startDay = zonedDayKey(s)
    // An event ending exactly at midnight belongs to the day before.
    endDay = end > s ? zonedDayKey(new Date(end.getTime() - 1)) : startDay
    timeLabel = formatTimeRange(s, end)
  } else {
    return null
  }

  const description = e.description ? htmlToText(e.description) : ""
  const linked = e.description?.match(EVENT_LINK_PATTERN)

  return {
    id: `google-${e.id}`,
    source: "google",
    eventId: null,
    title: e.summary?.trim() || "Untitled event",
    start,
    startDay,
    endDay,
    timeLabel,
    summary: description
      ? description.length > MAX_SUMMARY_LENGTH
        ? `${description.slice(0, MAX_SUMMARY_LENGTH - 1).trimEnd()}…`
        : description
      : null,
    location: e.location?.trim() || null,
    tags: [],
    linkedEventId: linked ? Number(linked[1]) : null,
    externalUrl: safeGoogleLink(e.htmlLink),
  }
}

const normalizeTitle = (title: string) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()

/**
 * Club events are often mirrored into the Google Calendar. When a Google entry
 * links to a Payload event, or shares its title and first day, the Payload
 * event wins because it has the full page, tags and registration.
 */
export const mergeCalendarItems = (
  payload: CalendarItem[],
  google: CalendarItem[],
): CalendarItem[] => {
  const ids = new Set(payload.map((p) => p.eventId))
  const titleDays = new Set(
    payload.map((p) => `${p.startDay}|${normalizeTitle(p.title)}`),
  )

  const extra = google.filter(
    (g) =>
      !(g.linkedEventId !== null && ids.has(g.linkedEventId)) &&
      !titleDays.has(`${g.startDay}|${normalizeTitle(g.title)}`),
  )

  return [...payload, ...extra]
}
