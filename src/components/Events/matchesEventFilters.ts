import { Event } from "@/payload-types"

type EventFilters = {
  tags: string[]
  tagsIndices: number[]
  startDate?: Date
  endDate?: Date
}

/** Date-range and tag check shared by every kind of listing. */
export const matchesDateAndTags = (
  date: Date,
  tagNames: (string | null)[],
  { tags, tagsIndices, startDate, endDate }: EventFilters,
): boolean => {
  const dF =
    (!startDate && !endDate) ||
    (startDate && !endDate && date >= startDate) ||
    (!startDate && endDate && date <= endDate) ||
    (startDate && endDate && date >= startDate && date <= endDate)

  const tF =
    tagsIndices.length === 0 ||
    tagsIndices.some((index) => tags[index] && tagNames.includes(tags[index]))

  return Boolean(dF && tF)
}

/** Shared by the events grid and the calendar so both honour the same filters. */
export const matchesEventFilters = (
  event: Event,
  filters: EventFilters,
): boolean =>
  matchesDateAndTags(
    new Date(event.date),
    event.eventTag.map((tag) =>
      typeof tag !== "number" ? tag.eventTag : null,
    ),
    filters,
  )
