export const CONTENT_CACHE_SECONDS = 24 * 60 * 60

// Push notifications clear this tag on every calendar change; the timer only
// catches up if a notification is missed (or in previews/local dev, which
// cannot receive them).
export const GOOGLE_CALENDAR_CACHE_SECONDS = 6 * 60 * 60

export const CONTENT_CACHE_TAGS = {
  events: "public-events",
  eventTags: "public-event-tags",
  resources: "public-resources",
  resourceTags: "public-resource-tags",
  googleCalendar: "google-calendar",
} as const
