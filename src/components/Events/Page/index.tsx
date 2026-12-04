"use client"

import { Event } from "@/payload-types"
import { PaginatedDocs } from "payload"
import { FC, useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { ArrowDown, CalendarDays, Clock3, MapPin, Search } from "lucide-react"
import Logo from "@/components/svg/Logo"
import { useStateContext } from "@/providers/State"
import { EventImageWithLoader } from "../ImageLoader"
import { EventRibbon } from "../EventRibbon"
import { getCardImage, getEventImage } from "../Details/utils"
import { matchesEventFilters } from "../matchesEventFilters"

type EventsPageProps = {
  events: PaginatedDocs<Event>
  tags: string[]
}

const categories = ["All", "Social", "Academic", "Professional", "Workshops", "Past Events"]
const categoryColors = ["#8253dd", "#ed4747", "#5e68ea", "#19a6b5", "#40be91", "#f0c341"]
const categoryFor = (value: string) => value.toLowerCase().replace(/s$/, "")

const eventTags = (event: Event) =>
  event.eventTag
    .map((tag) => (typeof tag === "number" ? "" : tag.eventTag))
    .filter(Boolean)

const isPastEvent = (event: Event) => {
  const lastDate = event.endDate || event.date
  return new Date(lastDate).getTime() < new Date(new Date().toDateString()).getTime()
}

const formatEventDate = (value: string) =>
  new Date(value).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: "America/Toronto",
  })

const EventFooter = () => (
  <footer className="bg-[#2d2d2d] px-6 py-12 text-[#dedede] sm:px-10 lg:px-[8.5%] lg:py-14">
    <div className="mx-auto grid max-w-[1120px] gap-10 md:grid-cols-[2fr_0.8fr_1.15fr]">
      <div>
        <Link href="/" aria-label="AMACSS home" className="inline-flex bg-white px-2 py-1">
          <Logo fill="#111213" width={138} height={20} />
        </Link>
        <p className="mt-5 max-w-[380px] leading-6 text-[#c9c9c9]">
          The Association of Mathematical and Computer Science Students at the University of Toronto Scarborough.
        </p>
      </div>
      <div>
        <h2 className="text-lg font-bold text-white">Pages</h2>
        <ul className="mt-4 space-y-2.5">
          {[["Home", "/"], ["Events", "/events"], ["Resources", "/resources"], ["Our Team", "/team"]].map(([label, href]) => (
            <li key={href}><Link href={href} className="hover:text-white">{label}</Link></li>
          ))}
        </ul>
      </div>
      <div>
        <h2 className="text-lg font-bold text-white">Socials</h2>
        <div className="mt-5 flex gap-4" aria-label="Social media">
          {["Instagram", "Discord", "LinkedIn", "Facebook"].map((label) => (
            <span key={label} title={label} className="h-10 w-10 rounded-full bg-[#f3f3f3]" />
          ))}
        </div>
        <p className="mt-7 leading-6 text-[#c9c9c9]">1265 Military Trail, Toronto, ON.<br />Canada, M1C 1A4 (IA3002)</p>
      </div>
    </div>
    <div className="mx-auto mt-9 max-w-[1120px] border-t border-[#999] pt-6 text-center text-sm text-[#b8d8ff]">
      Copyright © AMACSS
    </div>
  </footer>
)

export const EventsPage: FC<EventsPageProps> = ({ events, tags }) => {
  const [search, setSearch] = useState("")
  const [category, setCategory] = useState("All")
  const [showPast, setShowPast] = useState(false)
  const {
    setFilterOpen,
    tags: currentTags,
    setTags,
    tagsIndices,
    setTagsIndices,
    startDate,
    endDate,
  } = useStateContext()

  useEffect(() => {
    if (tags.length !== currentTags.length || tags.some((tag, index) => tag !== currentTags[index])) {
      setTags(tags)
    }
  }, [tags, currentTags, setTags])

  const filteredEvents = useMemo(() => {
    const query = search.trim().toLowerCase()
    return (events?.docs ?? []).filter((event) => {
      const eventCategoryNames = eventTags(event)
      const matchesQuery = !query || `${event.title} ${event.previewText} ${eventCategoryNames.join(" ")}`.toLowerCase().includes(query)
      const past = isPastEvent(event)
      const matchesPast = category === "Past Events" ? past : showPast || !past
      const selectedCategory = category !== "All" && category !== "Past Events"
        ? eventCategoryNames.some((tag) => categoryFor(tag).includes(categoryFor(category)))
        : true
      const matchesSharedFilters = matchesEventFilters(
        event,
        { tags, tagsIndices, startDate: startDate as Date | undefined, endDate: endDate as Date | undefined },
      )
      return matchesQuery && matchesPast && selectedCategory && matchesSharedFilters
    })
  }, [events, search, category, showPast, tags, tagsIndices, startDate, endDate])

  const chooseCategory = (next: string) => {
    setCategory(next)
    setShowPast(next === "Past Events")
    if (next === "All" || next === "Past Events") {
      setTagsIndices([])
      return
    }
    const matchingIndices = tags.flatMap((tag, index) =>
      categoryFor(tag).includes(categoryFor(next)) ? [index] : [],
    )
    setTagsIndices(matchingIndices)
  }

  return (
    <>
      <main className="min-h-screen bg-[#111213] px-5 pb-14 pt-24 text-[#f3f3f3] sm:px-8 lg:min-h-[70vh] lg:px-[4.3%] lg:pb-16 lg:pt-12">
        <div className="mx-auto max-w-[1320px]">
          <div className="mb-8 flex items-center justify-between lg:mb-10">
            <h1 className="text-2xl font-bold lg:text-[26px]">Events</h1>
            <button type="button" onClick={() => setFilterOpen(true)} className="rounded-full border border-[#777] px-4 py-2 text-sm text-[#ddd] lg:hidden">Filters</button>
          </div>

          <label className="flex h-11 items-center gap-3 border border-[#8b8b8b] bg-[#1d1d1d] px-4 text-[#aaa] focus-within:border-white">
            <Search size={17} aria-hidden="true" />
            <span className="sr-only">Search events</span>
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search" className="h-full w-full bg-transparent text-sm text-white outline-none placeholder:text-[#aaa]" />
          </label>

          <div className="mt-6 flex gap-3 overflow-x-auto pb-1 sm:flex-wrap sm:gap-4 lg:mt-10">
            {categories.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => chooseCategory(item)}
                aria-pressed={category === item}
                className={`shrink-0 rounded-[10px] border px-5 py-2 text-sm transition-colors sm:px-6 sm:text-base ${category === item ? "border-[#5b67eb] bg-[#5b67eb] font-semibold text-white" : "border-[#aaa] text-[#bbb] hover:border-white hover:text-white"}`}
              >{item}</button>
            ))}
          </div>

          <section aria-label="Events" className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 lg:mt-14 lg:gap-3">
            {filteredEvents.length === 0 ? (
              <p className="col-span-full py-16 text-center text-[#aaa]">No events to show.</p>
            ) : filteredEvents.map((event, index) => {
              const image = getEventImage(event)
              if (!image?.url || !image.width || !image.height) return null
              const cardImage = getCardImage(image)
              const tag = eventTags(event)[0] ?? "Event"
              const ribbon = typeof event.ribbonTag === "object" ? event.ribbonTag?.ribbonTag : null
              const time = [event.startTime, event.endTime].filter(Boolean).join(" - ") || "Time TBA"

              return (
                <article key={event.id} className="relative flex min-h-[230px] gap-3 border border-[#343a40] p-2 sm:min-h-[246px] sm:gap-3 lg:min-h-[262px] lg:gap-2.5">
                  {ribbon?.toLowerCase() === "pinned" ? <span className="absolute -left-2 -top-2 z-10 h-12 w-20 -rotate-45 bg-[#f0c341]" aria-label="Pinned event" /> : <EventRibbon event={event} />}
                  <Link href={`/events/${event.id}`} prefetch={false} aria-label={`View details for ${event.title}`} className="relative block h-[214px] w-[36%] shrink-0 overflow-hidden border border-[#6960d9] sm:h-[228px] sm:w-[42%] lg:h-[244px] lg:w-[44%]">
                    <EventImageWithLoader src={cardImage.url} alt={image.alt ?? event.title} width={cardImage.width} height={cardImage.height} containerClassName="h-full w-full" className="h-full w-full object-contain transition-transform duration-300 hover:scale-105" />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col py-1 pr-0.5">
                    <span className="mb-2 inline-flex w-fit min-w-[68px] justify-center rounded-full px-3 py-0.5 text-[11px] text-white" style={{ backgroundColor: categoryColors[index % categoryColors.length] }}>{tag}</span>
                    <h2 className="text-sm font-bold leading-[1.3] text-white sm:text-base">{event.title}</h2>
                    <p className="mt-2 line-clamp-3 text-[11px] leading-[1.35] text-[#c9c9c9] sm:text-xs">{event.previewText}</p>
                    <ul className="mt-2 space-y-1.5 text-[10px] text-[#d1d1d1] sm:text-[11px]">
                      <li className="flex items-center gap-2"><CalendarDays size={15} strokeWidth={2.5} />{formatEventDate(event.date)}</li>
                      <li className="flex items-center gap-2"><Clock3 size={15} strokeWidth={2.5} />{time}</li>
                      <li className="flex items-center gap-2"><MapPin size={15} strokeWidth={2.5} />Location</li>
                    </ul>
                    <Link href={`/events/${event.id}`} prefetch={false} className="mt-auto w-fit rounded-lg bg-[#f4f4f4] px-3 py-1 text-[11px] font-bold text-[#111] hover:bg-white sm:text-xs">View Details</Link>
                  </div>
                </article>
              )
            })}
          </section>

          <a href="#events-footer" className="mx-auto mt-14 flex w-fit flex-col items-center gap-3 text-sm text-[#d1d1d1] lg:mt-14">
            <span>Scroll down</span>
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#5967e8] text-[#111]"><ArrowDown size={22} /></span>
          </a>
        </div>
      </main>
      <div id="events-footer"><EventFooter /></div>
    </>
  )
}
