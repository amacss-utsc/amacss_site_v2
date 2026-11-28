import type { Event, EventTag, Media } from "@/payload-types"

export type EventImageData = Media & {
  url: string
  width: number
  height: number
}

export const getEventImage = (event: Event): EventImageData | null => {
  const image = typeof event.image !== "number" ? event.image : null
  if (!image?.url || image.width == null || image.height == null) return null
  return image as EventImageData
}

// CSS object-position from the admin focal point, so object-cover crops around it.
export const focalPosition = (image: Media): string =>
  `${image.focalX ?? 50}% ${image.focalY ?? 50}%`

// Prefer the server-cropped 4:3 "card" size; uploads made before it existed fall back to the original.
export const getCardImage = (image: EventImageData) => {
  const card = image.sizes?.card
  if (card?.url && card.width && card.height)
    return {
      url: card.url,
      width: card.width,
      height: card.height,
      objectPosition: undefined,
    }
  return {
    url: image.url,
    width: image.width,
    height: image.height,
    objectPosition: focalPosition(image),
  }
}

export const getEventTags = (event: Event): EventTag[] =>
  event.eventTag.filter((tag): tag is EventTag => typeof tag !== "number")

export const getRegistrationHref = (event: Event): string | null => {
  if (event.regStyle === "internal") return `/register/event/${event.id}`
  if (event.regStyle === "external" && event.registrationLink)
    return event.registrationLink
  return null
}
