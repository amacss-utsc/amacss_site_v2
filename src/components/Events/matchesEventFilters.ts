type EventFilters = {
  tags: string[]
  tagsIndices: number[]
  startDate?: Date
  endDate?: Date
}

/** Date-range and tag check for calendar entries. */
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
