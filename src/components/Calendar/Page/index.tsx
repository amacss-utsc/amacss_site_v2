"use client"

import { matchesDateAndTags } from "@/components/Events/matchesEventFilters"
import Filter from "@/components/svg/Filter"
import { useStateContext } from "@/providers/State"
import { cn } from "@/utilities/cn"
import { addMonths, eachDayOfInterval, format, isSameMonth, startOfWeek, endOfWeek } from "date-fns"
import { ChevronLeft, ChevronRight } from "lucide-react"
import Link from "next/link"
import React, { FC, useEffect, useMemo, useState } from "react"
import type { CalendarItem } from "../items"
import Collapsible from "../../Collapsible"
import Check from "../../svg/Check"
import { DatePicker } from "../../ui/datepicker"
import {
  MONTH_PARAM_FORMAT,
  WEEKDAYS,
  dayFromKey,
  dayKey,
  groupEventsByDay,
  monthGridDays,
  parseMonthParam,
  zonedDayKey,
} from "../utils"
import styles from "../EventShine.module.css"

type CalendarPageProps = {
  events: CalendarItem[]
  month: string
}

const tagColours: Record<string, string> = {
    "Social": "#EF4444",
    "Special Events": "#F97316",
    "Workshop": "#7752D8",
    "Networking": "#00D2FF",
}

const getTagColour = (tags: string[]) =>
  tags.map((t) => tagColours[t]).find(Boolean)

const MAX_CHIPS_PER_DAY = 3

const monthHref = (month: Date) =>
  `/calendar?m=${format(month, MONTH_PARAM_FORMAT)}`

// Carries the month along so the event page's "Back" lands on the same view.
const eventHref = (eventId: number, month: string) =>
  `/events/${eventId}?from=calendar&m=${month}`

// Google Calendar entries have no page on the site, so they are told apart by
// colour and open in the side panel instead.
const isGoogle = (item: CalendarItem) => item.source === "google"

export const CalendarPage: FC<CalendarPageProps> = ({ events, month }) => {
    const { tags } = useStateContext() // keep only this shared among other components

    const [tagsIndices, setTagsIndices] = useState<number[]>([])
    const [startDate, setStartDate] = useState<Date | undefined>()
    const [endDate, setEndDate] = useState<Date | undefined>()

    const monthDate = useMemo(() => parseMonthParam(month), [month])
    const days = useMemo(() => monthGridDays(monthDate), [monthDate])

    const hasDateFilter = Boolean(startDate || endDate)
    const hasTagFilter = tagsIndices.length > 0
    const hasFilters = hasTagFilter || hasDateFilter

    const resetDateFilters = () => {
        setStartDate(undefined)
        setEndDate(undefined)
    }

    const resetTagFilters = () => {
        setTagsIndices([])
    }

    const resetFilters = () => {
        resetTagFilters()
        resetDateFilters()
    }

    const filteredEvents = useMemo(
        () =>
        events.filter((item) =>
            matchesDateAndTags(new Date(item.start), item.tags, {
            tags,
            tagsIndices,
            startDate,
            endDate,
            }),
        ),
        [events, tags, tagsIndices, startDate, endDate],
    )

    const byDay = useMemo(() => groupEventsByDay(filteredEvents), [filteredEvents])

    // Resolved after mount so the server and the browser can't disagree on what
    // "today" is while hydrating.
    const [today, setToday] = useState<string | null>(null)

    useEffect(() => setToday(zonedDayKey(new Date())), [])

    const [selectedKey, setSelectedKey] = useState<string | null>(null)
    const [syncedMonth, setSyncedMonth] = useState(month)

    // Moving to another month drops a selection that no longer exists there.
    if (syncedMonth !== month) {
        setSyncedMonth(month)
        setSelectedKey(null)
    }

    const activeKey =
        selectedKey ??
        (today && isSameMonth(dayFromKey(today), monthDate)
        ? today
        : dayKey(monthDate))

    const activeDay = dayFromKey(activeKey)
    const activeEvents = byDay.get(activeKey) ?? []

    // to display weeks instead
    const activeWeek = useMemo(() => {
        const day = dayFromKey(activeKey)
        return eachDayOfInterval({
            start: startOfWeek(day, { weekStartsOn: 0 }), // sunday
            end: endOfWeek(day, { weekStartsOn: 0 })
        })
    }, [activeKey])
    const weekGroups = activeWeek.map((day) => {
        const key = dayKey(day)
        return { day, key, events: byDay.get(key) ?? [] }
    }).filter((g) => g.events.length > 0)

    const hasGoogleEvents = events.some(isGoogle)
    const eventCard = (ev: CalendarItem, i: number) => {
        const tagColour = getTagColour(ev.tags) ?? "#34d399"
        const eventBlock = tagColour ? { borderLeftColor: tagColour } : { borderLeftColor: "border-emerald-400" }

        const details = (
            <>
                <p className="font-bold text-white">{ev.title}</p>

                {ev.timeLabel && (
                <p
                    className={cn(
                    "mt-0.5 text-xs font-semibold text-gray-05"
                    )}
                >
                    {ev.timeLabel}
                </p>
                )}

                {ev.location && (
                <p className="mt-0.5 text-xs text-gray-05">
                    {ev.location}
                </p>
                )}

                {ev.summary && (
                <p className="mt-1 text-xs text-gray-10 line-clamp-2">
                    {ev.summary}
                </p>
                )}

                {ev.tags.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                    {ev.tags.map((t) => (
                    <span
                        key={t}
                        className="rounded-md border border-gray-50 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-gray-10"
                    >
                        {t}
                    </span>
                    ))}
                </div>
                )}
            </>
        )
        return (
            <li key={`${ev.id}-${i}`}>
                {ev.eventId !== null ? (
                <Link
                    href={eventHref(ev.eventId, month)}
                    prefetch={false}
                    style={{...eventBlock, "--tag": tagColour} as React.CSSProperties}
                    className={cn(styles.card, "block w-full rounded-xl border border-l-4 border-gray-50 bg-gray-80 p-3 text-left transition-colors hover:bg-[color-mix(in_srgb,_var(--tag)_10%,_transparent)] active:border-[var(--tag)] lg:bg-gray-90")}
                >
                    <svg className={styles.trace} aria-hidden="true">
                        <rect width="100%" height="100%" rx="12" ry="12" pathLength="100" />
                    </svg>
                    {details}
                </Link>
                ) : (
                <div className="w-full rounded-xl border border-l-2 border-gray-50 border-l-emerald-400 bg-gray-80 p-3 text-left lg:bg-gray-90">
                    {details}
                </div>
                )}
            </li>
        )
    }

    const displayWeekEvents = selectedKey === null

  return (
    <main className="pt-16 px-4 lg:p-11 bg-gray-90 h-full overflow-x-hidden">
        <div className="lg:flex lg:gap-8 lg:items-start lg:h-full">

            {/* Left column: calendar */}
            <div className="lg:flex-1 lg:min-w-0">

                <h1 className="hidden lg:block text-4xl font-bold mb-4 text-white">
                    Events Calendar
                </h1>


                <header className="flex flex-wrap flex-col items-center justify-center gap-3 mb-5">

                    <div className="flex items-center gap-8">
                        <Link
                            href={monthHref(addMonths(monthDate, -1))}
                            scroll={false}
                            aria-label="Previous month"
                            className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-50 text-gray-10 transition-colors hover:border-[#5968E8] hover:text-white"
                        >
                            <ChevronLeft className="h-4 w-4" />
                        </Link>

                            <p className="text-2xl lg:text-2xl font-medium text-white">
                            {format(monthDate, "MMMM yyyy")}
                            </p>

                        <Link
                            href={monthHref(addMonths(monthDate, 1))}
                            scroll={false}
                            aria-label="Next month"
                            className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-50 text-gray-10 transition-colors hover:border-[#5968E8] hover:text-white"
                        >
                            <ChevronRight className="h-4 w-4" />
                        </Link>
                    </div>
                </header>

                {hasGoogleEvents && (
                    <div className="mb-4 flex flex-wrap items-center gap-4 text-[11px] font-semibold text-gray-10">
                    <span className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-blue-30" />
                        Club events
                    </span>
                    <span className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-emerald-400" />
                        Other club events
                    </span>
                    </div>
                )}

                {/* actual Calendar grid */}
                <section>
                    <div className="grid grid-cols-7 gap-1 lg:gap-2 mb-1 lg:mb-2">
                    {WEEKDAYS.map((d) => (
                        <div
                        key={d}
                        className="text-center text-[10px] lg:text-xs font-bold uppercase text-gray-20"
                        >
                        <span className="lg:hidden">{d.charAt(0)}</span>
                        <span className="hidden lg:inline">{d}</span>
                        </div>
                    ))}
                    </div>

                    <div className="grid grid-cols-7">
                    {days.map((day) => {
                        const key = dayKey(day)
                        const dayEvents = byDay.get(key) ?? []
                        const outside = !isSameMonth(day, monthDate)
                        const isToday = key === today
                        const isActive = key === activeKey

                        return (
                        <div
                            key={key}
                            className={cn(
                            "group relative flex flex-col aspect-square lg:aspect-auto lg:min-h-[124px] border p-1 lg:p-1.5 transition-colors",
                            outside
                                ? "border-gray-70"
                                : "border-gray-40",
                            isActive && "border-[#5968E8] bg-gray-80",
                            )}
                        >
                            {/* The whole cell is the tap target at every breakpoint; the
                                chips below stack above this overlay so they keep opening
                                their own event rather than just selecting the day. */}
                            <button
                            onClick={() => setSelectedKey(key)}
                            aria-label={`${format(day, "EEEE, MMMM d, yyyy")}, ${
                                dayEvents.length
                            } event${dayEvents.length === 1 ? "" : "s"}`}
                            aria-pressed={isActive}
                            className="absolute inset-0 z-0 rounded-lg lg:rounded-xl"
                            />

                            <span
                            className={cn(
                                "pointer-events-none relative z-[1] flex h-6 w-6 shrink-0 items-center justify-center self-center rounded-full text-xs font-bold lg:self-start lg:text-sm",
                                outside ? "text-gray-30" : "text-gray-02",
                                isToday && "text-white lg:bg-[#5968E8]",
                                !isToday && "lg:group-hover:bg-[#5968E8]/50",
                            )}
                            >
                            {format(day, "d")}
                            </span>

                            {/* Mobile: the cell is too small for titles, so events read as dots. */}
                            {dayEvents.length > 0 && (
                                <div className="pointer-events-none mt-auto mb-1 flex items-center justify-center gap-[3px] lg:hidden">
                                    {dayEvents.slice(0, MAX_CHIPS_PER_DAY).map((ev, i) => (
                                    <span
                                        key={`${ev.id}-${i}`}
                                        className={cn(
                                        "h-1.5 w-1.5 rounded-full",
                                        outside
                                            ? "bg-gray-30"
                                            : isGoogle(ev)
                                            ? "bg-emerald-400"
                                            : "bg-[#5968E8]",
                                        )}
                                    />
                                    ))}
                                </div>
                            )}

                            {/* Desktop: real chips that open the event straight away. */}
                            <div className="relative z-[1] mt-1 hidden flex-col gap-1 lg:flex">
                            {dayEvents.slice(0, MAX_CHIPS_PER_DAY).map((ev, i) => {
                                const tagColour = getTagColour(ev.tags) ?? "#34d399"

                                const chipClass = cn(
                                "w-full truncate rounded-md border-l-2 px-1.5 pl-4 py-1 text-left text-[11px] font-semibold transition-colors",
                                !tagColour && (isGoogle(ev) ? "border-emerald-400" : "border-blue-30"),
                                outside
                                    ? "bg-gray-80 text-gray-20"
                                    : "bg-gray-70 text-gray-02",
                                )

                                const chipStyle = tagColour ? { borderLeftColor: tagColour, 
                                    backgroundColor: `color-mix(in srgb, ${tagColour} 15%, transparent)` 
                                } : { borderLeftColor: "border-emerald-400" }

                                return ev.eventId !== null ? (
                                <Link
                                    key={`${ev.id}-${i}`}
                                    href={eventHref(ev.eventId, month)}
                                    prefetch={false}
                                    title={ev.title}
                                    style={chipStyle}
                                    className={chipClass}
                                >
                                    {ev.title}
                                </Link>
                                ) : (
                                <button
                                    key={`${ev.id}-${i}`}
                                    onClick={() => setSelectedKey(key)}
                                    title={ev.title}
                                    style={chipStyle}
                                    className={chipClass}
                                >
                                    {ev.title}
                                </button>
                                )
                            })}

                            {dayEvents.length > MAX_CHIPS_PER_DAY && (
                                <button
                                onClick={() => setSelectedKey(key)}
                                className="px-1.5 text-left text-[10px] font-bold uppercase text-gray-10 hover:text-white"
                                >
                                +{dayEvents.length - MAX_CHIPS_PER_DAY} more
                                </button>
                            )}
                            </div>
                        </div>
                        )
                    })}
                    </div>
                </section>
            </div>

            {/* Right column: events and filters*/}
            <div className="flex flex-col gap-2 lg:h-full mt-6 lg:mt-0 max-h-[800px]">
                <aside className="flex-1 mt-6 mt-0 lg:w-80 lg:shrink-0 rounded-2xl border border-gray-50 px-5 pt-5 lg:pb-5 overflow-y-auto">

                    {
                        
                        selectedKey === null && today !== null && isSameMonth(dayFromKey(today), monthDate) ? (
                            <>
                                <h2 className="text-sm font-bold uppercase text-gray-10 mb-3">
                                    Week of {format(activeWeek[0], "MMM d")} – {format(activeWeek[6], "MMM d")}
                                </h2>

                                {weekGroups.length === 0 ? (
                                    <div>
                                    <p className="text-sm text-gray-20 pb-6">Nothing scheduled.</p>
                                    </div>
                                ) : (
                                    <ul className="flex flex-col gap-2 pb-6 lg:pb-0">
                                    {weekGroups.map(({ day, key, events }) => (
                                        <div key={key}>
                                            <h2 className="text-sm font-bold uppercase text-gray-10 mb-3">
                                                {format(day, "EEEE, MMMM d")}
                                            </h2>
                                            <ul className="space-y-2 pb-5">{events.map(eventCard)}</ul>
                                        </div>
                                    ))}
                                    </ul>
                                )}
                            </>
                        ) : (
                            <>
                                <div className="mb-3 flex flex-col gap-2 justify-between">
                                    <h2 className="text-sm font-bold uppercase text-gray-10 text-left">
                                        {format(activeDay, "EEEE, MMMM d")}
                                    </h2>
                                    <Link
                                        href={today ? monthHref(dayFromKey(today)) : "/calendar"}
                                        scroll={false}
                                        onClick={() => setSelectedKey(null)}
                                        className="mb-3 block text-[11px] font-bold uppercase text-[#5968E8] hover:text-white"
                                        >
                                        Return to this week's view
                                    </Link>
                                </div>

                                {activeEvents.length === 0 ? (
                                <p className="text-sm text-gray-20 pb-6">Nothing scheduled.</p>
                                ) : (
                                <ul className="flex flex-col gap-2 pb-6 lg:pb-0">{activeEvents.map(eventCard)}</ul>
                                )}
                            </>
                        )
                    }

                
                </aside>
                <aside className="flex-1 mt-6 mt-0 lg:w-80 lg:shrink-0 rounded-2xl border border-gray-50 p-5 overflow-y-auto">
                    {/* FILTER PANEL */}
                    <div className="flex items-center justify-between">
                        <h2 className="text-sm font-bold uppercase text-gray-10">Filters</h2>
                        {hasFilters && (
                            <button
                                type="button"
                                onClick={resetFilters}
                                className="text-xs font-bold uppercase text-[#5968E8] hover:text-white"
                            >
                                Reset filters
                            </button>
                        )}
                    </div>
                    <div className="w-full text-gray-10 relative p-6 pt-4 overflow-scroll">
                    <Collapsible title={"Tags"} className="text-sm font-bold">
                        {tags.map((i, j) => {
                        return (
                            <div
                                key={j}
                                className="flex items-center space-x-3"
                                onClick={(e) => {
                                    e.stopPropagation()
                                    if (tagsIndices.includes(j))
                                    setTagsIndices(tagsIndices.filter((tij) => tij != j))
                                    else setTagsIndices([...tagsIndices, j])
                                }}
                            >
                                <div
                                    className={cn(
                                    tagsIndices.includes(j)
                                        ? "bg-[#5968E8] border-blue-20"
                                        : "border-gray-10",
                                    "w-[18px] h-[18px] rounded-[4px] border flex items-center justify-center",
                                    )}
                                >
                                    {tagsIndices.includes(j) && <Check />}
                                </div>

                                <p
                                    className={cn(
                                    "select-none text-md font-normal normal-case",
                                    tagsIndices.includes(j) ? "text-gray-02" : "text-gray-10",
                                    )}
                                >
                                    {i}
                                </p>
                            </div>
                        )
                        })}
                    </Collapsible>

                    <div className="h-7 w-full" />
                        <Collapsible title={"Date Range"} className="text-sm font-bold">
                            {/* looks kinda bad, i'll keep the reset all filters for now */}
                            {/* {hasDateFilter && (
                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.stopPropagation()
                                        resetDateFilters()
                                    }}
                                    className="mt-[-10px] text-left text-xs font-bold uppercase text-[#5968E8] hover:text-white"
                                >
                                    Reset dates
                                </button>
                            )} */}
                            <div className="flex flex-col normal-case">
                                <label className="font-semibold">Start Date</label>
                                <DatePicker
                                    className="bg-gray-80 hover:bg-gray-80 w-full text-gray-10"
                                    fDate={startDate!}
                                    fsetDateAction={setStartDate}
                                />
                                <label className="font-semibold mt-3">End Date</label>
                                <DatePicker
                                    className="bg-gray-80 hover:bg-gray-80 w-full text-gray-10"
                                    fDate={endDate!}
                                    fsetDateAction={setEndDate}
                                />
                            </div>
                        </Collapsible>
                    </div>
                </aside>
            </div>
        </div>
    </main>
  )
}
