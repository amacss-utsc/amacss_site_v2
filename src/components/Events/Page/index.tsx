"use client"

import { Event } from "@/payload-types"
import { shouldShowPastBadge } from "@/utilities/pastEvent"
import { PaginatedDocs } from "payload"
import { CalendarDays, Clock3, MapPin, Search } from "lucide-react"
import Link from "next/link"
import { FC, useMemo, useState } from "react"
import { getCardImage, getEventImage } from "../Details/utils"
import { EventImageWithLoader } from "../ImageLoader"

type EventsPageProps = {
  events: PaginatedDocs<Event>
}

const categoryColors = [
  "#8253dd",
  "#ed4747",
  "#5e68ea",
  "#19a6b5",
  "#40be91",
  "#f0c341",
]

const tagColor = (tag: string) => {
  let hash = 0
  for (let i = 0; i < tag.length; i++) {
    hash = (Math.imul(hash, 31) + tag.charCodeAt(i)) >>> 0
  }
  return categoryColors[hash % categoryColors.length]
}

const eventTags = (event: Event) =>
  event.eventTag
    .map((tag) => (typeof tag === "number" ? "" : tag.eventTag))
    .filter(Boolean)

const isPastEvent = (event: Event) => shouldShowPastBadge(event)

const formatEventDate = (value: string) =>
  new Date(value).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: "America/Toronto",
  })

const EventCornerBanner = ({ label }: { label: "PAST" | "PINNED" }) => (
  <span
    className={`absolute -left-[30px] top-[21px] z-10 flex h-7 w-[136px] -rotate-45 items-center justify-center text-[10px] font-bold tracking-wider shadow-sm ${label === "PAST" ? "bg-gray-30 text-white" : "bg-[#f0c341] text-[#111213]"}`}
    aria-label={`${label.toLowerCase()} event`}
  >
    {label}
  </span>
)

export const EventsPage: FC<EventsPageProps> = ({ events }) => {
  const [search, setSearch] = useState("")
  const [category, setCategory] = useState<string | null>(null)

  const categories = useMemo(
    () =>
      [...new Set((events?.docs ?? []).flatMap(eventTags))].sort((a, b) =>
        a.localeCompare(b, "en"),
      ),
    [events],
  )
  const selectedCategory =
    category && categories.includes(category) ? category : null

  const filteredEvents = useMemo(() => {
    const query = search.trim().toLowerCase()
    const filtered = (events?.docs ?? []).filter((event) => {
      const eventCategoryNames = eventTags(event)
      const matchesQuery =
        !query ||
        `${event.title} ${event.previewText} ${eventCategoryNames.join(" ")}`
          .toLowerCase()
          .includes(query)
      const matchesCategory =
        !selectedCategory || eventCategoryNames.includes(selectedCategory)
      return matchesQuery && matchesCategory
    })

    return filtered.sort((a, b) => {
      const aRibbon =
        typeof a.ribbonTag === "number" ? "" : (a.ribbonTag?.ribbonTag ?? "")
      const bRibbon =
        typeof b.ribbonTag === "number" ? "" : (b.ribbonTag?.ribbonTag ?? "")
      if (
        aRibbon.toLowerCase() === "pinned" &&
        bRibbon.toLowerCase() !== "pinned"
      )
        return -1
      if (
        aRibbon.toLowerCase() !== "pinned" &&
        bRibbon.toLowerCase() === "pinned"
      )
        return 1
      return 0
    })
  }, [events, search, selectedCategory])

  return (
    <div>
      <main className="min-h-screen bg-[#111213] px-5 pb-14 pt-24 text-[#f3f3f3] sm:px-8 lg:min-h-[70vh] lg:px-[4.3%] lg:pb-16 lg:pt-12">
        <div className="mx-auto max-w-[1320px]">
          <h1 className="mb-8 text-2xl font-bold lg:mb-10 lg:text-[26px]">Events</h1>

          <label className="flex h-11 items-center gap-3 border border-[#8b8b8b] bg-[#1d1d1d] px-4 text-[#aaa] focus-within:border-white">
            <Search size={17} aria-hidden="true" />
            <span className="sr-only">Search events</span>
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search"
              className="h-full w-full bg-transparent text-sm text-white outline-none placeholder:text-[#aaa]"
            />
          </label>

          <div className="mt-6 flex gap-3 overflow-x-auto pb-1 sm:flex-wrap sm:gap-4 lg:mt-10">
            {[null, ...categories].map((item) => (
              <button
                key={item === null ? "all" : `tag:${item}`}
                type="button"
                onClick={() => setCategory(item)}
                aria-pressed={selectedCategory === item}
                className={`shrink-0 rounded-[10px] border px-5 py-2 text-sm transition-colors sm:px-6 sm:text-base ${selectedCategory === item ? "border-[#5b67eb] bg-[#5b67eb] font-semibold text-white" : "border-[#aaa] text-[#bbb] hover:border-white hover:text-white"}`}
              >
                {item ?? "All"}
              </button>
            ))}
          </div>

          <section
            aria-label="Events"
            className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:mt-14 lg:gap-3 xl:grid-cols-3"
          >
            {filteredEvents.length === 0 ? (
              <p className="col-span-full py-16 text-center text-[#aaa]">
                No events to show.
              </p>
            ) : (
              filteredEvents.map((event) => {
                const image = getEventImage(event)
                if (!image?.url || !image.width || !image.height) return null
                const cardImage = getCardImage(image)
                const tags = [...new Set(eventTags(event))]
                const ribbon =
                  typeof event.ribbonTag === "object"
                    ? event.ribbonTag?.ribbonTag
                    : null
                const past = isPastEvent(event)
                const pinned = ribbon?.toLowerCase() === "pinned"
                const cornerBanner = past ? "PAST" : pinned ? "PINNED" : null
                const time =
                  [event.startTime, event.endTime]
                    .filter(Boolean)
                    .join(" - ") || "Time TBA"

                return (
                  <article
                    key={event.id}
                    className={`relative flex min-h-[230px] gap-3 border border-[#343a40] p-2 sm:min-h-[246px] sm:gap-3 lg:min-h-[262px] lg:gap-2.5 ${past ? "bg-[#202123]" : "bg-transparent"}`}
                  >
                    <Link
                      href={`/events/${event.id}`}
                      prefetch={false}
                      aria-label={`View details for ${event.title}`}
                      className="relative block h-[214px] w-[36%] shrink-0 overflow-hidden border border-[#6960d9] sm:h-[228px] sm:w-[42%] lg:h-[244px] lg:w-[44%]"
                    >
                      <EventImageWithLoader
                        src={cardImage.url}
                        alt={image.alt ?? event.title}
                        width={cardImage.width}
                        height={cardImage.height}
                        containerClassName="h-full w-full"
                        className={`h-full w-full object-contain transition-transform duration-300 hover:scale-105 ${past ? "grayscale-[18%] opacity-80" : ""}`}
                      />
                      {cornerBanner && (
                        <EventCornerBanner label={cornerBanner} />
                      )}
                    </Link>
                    <div className="flex min-w-0 flex-1 flex-col py-1 pr-0.5">
                      <div className="mb-2 flex flex-wrap gap-1">
                        {(tags.length ? tags : ["Event"]).map(
                          (tag) => (
                            <span
                              key={tag}
                              className="inline-flex w-fit min-w-[68px] justify-center rounded-full px-3 py-0.5 text-[11px] text-white"
                              style={{
                                backgroundColor: tagColor(tag),
                              }}
                            >
                              {tag}
                            </span>
                          ),
                        )}
                      </div>
                      <h2 className="text-sm font-bold leading-[1.3] text-white sm:text-base">
                        {event.title}
                      </h2>
                      <p className="mt-2 line-clamp-3 text-[11px] leading-[1.35] text-[#c9c9c9] sm:text-xs">
                        {event.previewText}
                      </p>
                      <ul className="mt-2 space-y-1.5 text-[10px] text-[#d1d1d1] sm:text-[11px]">
                        <li className="flex items-center gap-2">
                          <CalendarDays size={15} strokeWidth={2.5} />
                          {formatEventDate(event.date)}
                        </li>
                        <li className="flex items-center gap-2">
                          <Clock3 size={15} strokeWidth={2.5} />
                          {time}
                        </li>
                        <li className="flex items-center gap-2">
                          <MapPin size={15} strokeWidth={2.5} />
                          Location
                        </li>
                      </ul>
                      <Link
                        href={`/events/${event.id}`}
                        prefetch={false}
                        className="mt-auto w-fit rounded-lg bg-[#f4f4f4] px-3 py-1 text-[11px] font-bold text-[#111] hover:bg-white sm:text-xs"
                      >
                        View Details
                      </Link>
                    </div>
                  </article>
                )
              })
            )}
          </section>
        </div>
      </main>
    </div>
  )
}
