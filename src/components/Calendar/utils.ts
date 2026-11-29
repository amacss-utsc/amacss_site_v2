import {
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isValid,
  parse,
  startOfMonth,
  startOfWeek,
} from "date-fns"
import type { CalendarItem } from "./items"

export { CLUB_TIME_ZONE, formatEventTime, zonedDayKey } from "./items"

export const MONTH_PARAM_FORMAT = "yyyy-MM"
const DAY_KEY_FORMAT = "yyyy-MM-dd"

// A single bad end date shouldn't be able to paint every cell in the grid.
const MAX_EVENT_SPAN_DAYS = 60

export const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

/** Day key for a grid cell, which is already a local midnight. */
export const dayKey = (d: Date): string => format(d, DAY_KEY_FORMAT)

export const dayFromKey = (key: string): Date =>
  parse(key, DAY_KEY_FORMAT, new Date())

export const parseMonthParam = (m?: string | null): Date => {
  if (!m) return startOfMonth(new Date())

  const parsed = parse(m, MONTH_PARAM_FORMAT, new Date())

  return isValid(parsed) ? startOfMonth(parsed) : startOfMonth(new Date())
}

// The grid always renders whole weeks, so it spills past the month on both ends.
export const monthGridRange = (month: Date) => ({
  gridStart: startOfWeek(startOfMonth(month)),
  gridEnd: endOfWeek(endOfMonth(month)),
})

export const monthGridDays = (month: Date): Date[] => {
  const { gridStart, gridEnd } = monthGridRange(month)

  return eachDayOfInterval({ start: gridStart, end: gridEnd })
}

const compareItems = (a: CalendarItem, b: CalendarItem) => {
  const d = new Date(a.start).getTime() - new Date(b.start).getTime()

  return d !== 0 ? d : a.title.localeCompare(b.title)
}

/** Multi-day items get an entry on every day they cover. */
export const groupEventsByDay = (
  items: CalendarItem[],
): Map<string, CalendarItem[]> => {
  const map = new Map<string, CalendarItem[]>()

  for (const item of items) {
    const start = dayFromKey(item.startDay)
    const end = dayFromKey(item.endDay)

    if (!isValid(start)) continue

    const days = eachDayOfInterval({
      start,
      end: isValid(end) && end > start ? end : start,
    }).slice(0, MAX_EVENT_SPAN_DAYS)

    for (const day of days) {
      const key = dayKey(day)
      const existing = map.get(key)

      if (existing) existing.push(item)
      else map.set(key, [item])
    }
  }

  for (const list of map.values()) list.sort(compareItems)

  return map
}
