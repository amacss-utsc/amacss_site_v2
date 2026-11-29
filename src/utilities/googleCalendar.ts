import { createSign, randomUUID } from "node:crypto"
import { unstable_cache } from "next/cache"
import { cache } from "react"
import type { GoogleCalendarEvent } from "@/components/Calendar/items"
import {
  CONTENT_CACHE_TAGS,
  GOOGLE_CALENDAR_CACHE_SECONDS,
} from "./contentCacheTags"

// Server-only: reads the club's Google Calendar through a service account that
// the calendar is shared with ("See all event details"), so the calendar itself
// can stay private.

const TOKEN_URL = "https://oauth2.googleapis.com/token"
const EVENTS_URL = "https://www.googleapis.com/calendar/v3/calendars"
const SCOPE = "https://www.googleapis.com/auth/calendar.events.readonly"
const REQUEST_TIMEOUT_MS = 8_000
const PAGE_SIZE = 250
const MAX_PAGES = 4

const EVENT_FIELDS =
  "nextPageToken,items(id,status,summary,description,location,htmlLink,visibility,eventType,start,end)"

type GoogleCalendarConfig = {
  calendarId: string
  clientEmail: string
  privateKey: string
}

export const readConfig = (): GoogleCalendarConfig | null => {
  const calendarId = process.env.GOOGLE_CALENDAR_ID?.trim()
  const clientEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL?.trim()
  // Env stores keep the PEM on one line with literal "\n" escapes.
  const privateKey = process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY?.replace(
    /\\n/g,
    "\n",
  ).trim()

  if (!calendarId || !clientEmail || !privateKey) return null

  return { calendarId, clientEmail, privateKey }
}

const base64url = (value: object) =>
  Buffer.from(JSON.stringify(value)).toString("base64url")

/** OAuth 2.0 service-account flow: a signed JWT exchanged for an access token. */
async function getAccessToken({
  clientEmail,
  privateKey,
}: GoogleCalendarConfig): Promise<string> {
  const now = Math.floor(Date.now() / 1000)
  const unsigned = `${base64url({ alg: "RS256", typ: "JWT" })}.${base64url({
    iss: clientEmail,
    scope: SCOPE,
    aud: TOKEN_URL,
    iat: now,
    exp: now + 3600,
  })}`
  const signature = createSign("RSA-SHA256")
    .update(unsigned)
    .sign(privateKey)
    .toString("base64url")

  const response = await fetch(TOKEN_URL, {
    method: "POST",
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: `${unsigned}.${signature}`,
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  })

  if (!response.ok) {
    throw new Error(`Google token request failed (${response.status})`)
  }

  const { access_token } = (await response.json()) as { access_token?: string }

  if (!access_token) throw new Error("Google token response had no token")

  return access_token
}

async function listEvents(
  timeMin: string,
  timeMax: string,
): Promise<GoogleCalendarEvent[]> {
  const config = readConfig()

  // Unconfigured environments (local dev, forks) just show Payload events.
  if (!config) return []

  const token = await getAccessToken(config)
  const events: GoogleCalendarEvent[] = []
  let pageToken: string | undefined

  for (let page = 0; page < MAX_PAGES; page++) {
    const query = new URLSearchParams({
      timeMin,
      timeMax,
      // Expands recurring events into their individual occurrences.
      singleEvents: "true",
      orderBy: "startTime",
      timeZone: "America/Toronto",
      maxResults: String(PAGE_SIZE),
      fields: EVENT_FIELDS,
    })

    if (pageToken) query.set("pageToken", pageToken)

    const response = await fetch(
      `${EVENTS_URL}/${encodeURIComponent(config.calendarId)}/events?${query}`,
      {
        headers: { authorization: `Bearer ${token}` },
        cache: "no-store",
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      },
    )

    if (!response.ok) {
      // 404 usually means the calendar isn't shared with the service account.
      throw new Error(
        `Google Calendar events request failed (${response.status})`,
      )
    }

    const body = (await response.json()) as {
      items?: GoogleCalendarEvent[]
      nextPageToken?: string
    }

    events.push(...(body.items ?? []))
    pageToken = body.nextPageToken

    if (!pageToken) break
  }

  return events
}

type WatchChannel = { id: string; resourceId: string; expiration: string }

/**
 * Opens a push-notification channel: Google POSTs to `address` (with `token`
 * echoed in X-Goog-Channel-Token) whenever an event on the calendar changes.
 * Channels can't be extended, so the daily cron opens a fresh one and lets the
 * previous one expire on its own - no channel state has to be stored.
 */
export async function watchCalendar(
  address: string,
  token: string,
  ttlSeconds: number,
): Promise<WatchChannel> {
  const config = readConfig()

  if (!config) throw new Error("Google Calendar is not configured")

  const accessToken = await getAccessToken(config)
  const response = await fetch(
    `${EVENTS_URL}/${encodeURIComponent(config.calendarId)}/events/watch`,
    {
      method: "POST",
      headers: {
        authorization: `Bearer ${accessToken}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        id: randomUUID(),
        type: "web_hook",
        address,
        token,
        params: { ttl: String(ttlSeconds) },
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    },
  )

  if (!response.ok) {
    throw new Error(`Google Calendar watch request failed (${response.status})`)
  }

  const { id, resourceId, expiration } = (await response.json()) as WatchChannel

  return { id, resourceId, expiration }
}

/**
 * Events overlapping `[timeMin, timeMax)`. Throws on failure so Next.js keeps
 * serving the last good cache entry; callers decide how to degrade.
 */
export const getGoogleCalendarEvents = cache(
  unstable_cache(listEvents, ["google-calendar-events-v1"], {
    revalidate: GOOGLE_CALENDAR_CACHE_SECONDS,
    tags: [CONTENT_CACHE_TAGS.googleCalendar],
  }),
)
