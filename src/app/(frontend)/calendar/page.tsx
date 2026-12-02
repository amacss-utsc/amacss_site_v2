import {
  CalendarItem,
  fromPayloadEvent,
  mergeCalendarItems,
} from "@/components/Calendar/items"
import { CalendarPage } from "@/components/Calendar/Page"
import {
  MONTH_PARAM_FORMAT,
  monthGridRange,
  parseMonthParam,
} from "@/components/Calendar/utils"
import { Event } from "@/payload-types"
import { addDays, format } from "date-fns"
import React from "react"
import {
  ErrDefault,
  FetchEventsInRange,
  FetchGoogleCalendarItems,
} from "../_data"

type PageProps = {
  searchParams: Promise<{ m?: string }>
}

export default async function Page({ searchParams }: PageProps) {
  const { m } = await searchParams

  const month = parseMonthParam(m)
  const { gridStart, gridEnd } = monthGridRange(month)

  // Padded a day either side so events sitting near the edge of the grid
  // survive the offset between the server's UTC clock and the club timezone.
  const range = { start: addDays(gridStart, -1), end: addDays(gridEnd, 1) }

  // Each source degrades to nothing on its own, so a Google outage never hides
  // the club's Payload events (and vice versa).
  const [payloadResult, googleResult] = await Promise.all([
    FetchEventsInRange(range),
    FetchGoogleCalendarItems(range),
  ])

  const payloadEvents: Event[] = ErrDefault(
    payloadResult.error,
    payloadResult.events,
    [],
  )
  const googleItems: CalendarItem[] = ErrDefault(
    googleResult.error,
    googleResult.items,
    [],
  )

  const items = mergeCalendarItems(
    payloadEvents
      .map(fromPayloadEvent)
      .filter((item): item is CalendarItem => item !== null),
    googleItems,
  )

  return <CalendarPage events={items} month={format(month, MONTH_PARAM_FORMAT)} />
}
