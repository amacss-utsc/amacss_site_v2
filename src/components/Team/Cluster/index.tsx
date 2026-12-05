"use client"

import React, { useMemo, useRef } from "react"
import Image from "next/image"
import { Info } from "lucide-react"
import type { TeamMember } from "@/data/team"
import { cn } from "@/utilities/cn"
import { MAX_OFFSET, seedFrom, useBubbleDrift } from "./useBubbleDrift"

type Point = { x: number; y: number }

export type ClusterLayout = "bunch" | "row"

/** Packs `count` circles of diameter `size` into a round bunch: take the
 * points of a hexagonal grid closest to a slightly off-centre origin (the
 * offset keeps small bunches from being lopsided), then nudge each one a
 * little so the bunch looks hand-placed. The points are returned in reading
 * order, top row first and left to right, so the department's first
 * `leaders` members (its vice-presidents) sit at the top, as in the original
 * team page. If the top row is too short for them, the bunch is drawn upside
 * down when that gives a longer top row.
 */
function bunchLayout(count: number, size: number, leaders: number): Point[] {
  const spacing = size * 1.2
  const rings = Math.ceil(Math.sqrt(count)) + 1
  const origin = { x: 0.13 * spacing, y: 0.29 * spacing }
  const lattice: (Point & { row: number; distance: number })[] = []
  for (let q = -rings; q <= rings; q++) {
    for (let r = -rings; r <= rings; r++) {
      const x = spacing * (q + r / 2)
      const y = ((spacing * Math.sqrt(3)) / 2) * r
      lattice.push({
        x,
        y,
        row: r,
        distance: Math.hypot(x - origin.x, y - origin.y),
      })
    }
  }
  lattice.sort((a, b) => a.distance - b.distance)
  let slots = lattice.slice(0, count)

  const rows = slots.map((p) => p.row)
  const rowLength = (row: number) => rows.filter((r) => r === row).length
  const top = rowLength(Math.max(...rows))
  const bottom = rowLength(Math.min(...rows))
  if (top < leaders && bottom > top) {
    slots = slots.map((p) => ({ ...p, y: -p.y, row: -p.row }))
  }
  // y is flipped below, so the highest row is drawn at the top.
  slots.sort((a, b) => b.row - a.row || a.x - b.x)

  const jitter = (seed: number) =>
    (((seed * 7919) % 13) / 12 - 0.5) * size * 0.12
  return slots.map((p, i) => ({
    x: p.x + jitter(i + 1),
    y: -p.y + jitter(i + 5),
  }))
}

/** A single row whose every other circle sits a little lower. */
function rowLayout(count: number, size: number): Point[] {
  return Array.from({ length: count }, (_, i) => ({
    x: (i - (count - 1) / 2) * size * 1.17,
    y: i % 2 === 1 ? size * 0.4 : 0,
  }))
}

function centred(points: Point[]): Point[] {
  const xs = points.map((p) => p.x)
  const ys = points.map((p) => p.y)
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2
  const cy = (Math.min(...ys) + Math.max(...ys)) / 2
  // Whole pixels keep the server and browser renders identical.
  return points.map((p) => ({
    x: Math.round(p.x - cx),
    y: Math.round(p.y - cy),
  }))
}

function defaultCircleSize(count: number): number {
  if (count <= 7) return 86
  if (count <= 12) return 70
  return 58
}

// Room around the circles for their drift.
const DRIFT_ROOM = MAX_OFFSET + 2

type ClusterProps = {
  label: string
  color: string
  /** In display order: the first `leaderCount` are placed on the top row. */
  members: TeamMember[]
  leaderCount?: number
  circleSize?: number
  layout?: ClusterLayout
  /** Fit the hover box to the circles instead of the design's 290×260 box. */
  compact?: boolean
  onSelect: () => void
}

export function Cluster({
  label,
  color,
  members,
  leaderCount = 0,
  circleSize,
  layout = "bunch",
  compact = false,
  onSelect,
}: ClusterProps) {
  const count = members.length
  const size = circleSize ?? defaultCircleSize(count)
  const points = useMemo(
    () =>
      centred(
        layout === "row"
          ? rowLayout(count, size)
          : bunchLayout(count, size, leaderCount),
      ),
    [count, size, layout, leaderCount],
  )
  const bunchRef = useRef<HTMLSpanElement>(null)
  const bubbleRefs = useRef<(HTMLSpanElement | null)[]>([])
  useBubbleDrift(bunchRef, bubbleRefs, points, size, seedFrom(label))

  const width =
    2 * (Math.max(...points.map((p) => Math.abs(p.x))) + size / 2 + DRIFT_ROOM)
  const height =
    2 * (Math.max(...points.map((p) => Math.abs(p.y))) + size / 2 + DRIFT_ROOM)

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-label={`${label}: ${count} ${count === 1 ? "member" : "members"}. Click for more info.`}
      className="group flex flex-col items-center gap-2 outline-none"
      style={
        {
          "--team": color,
          "--team-border": `${color}E6`,
          "--team-fill": `${color}12`,
        } as React.CSSProperties
      }
    >
      <span className="text-base text-white">{label}</span>

      <span
        className={cn(
          "relative flex flex-col items-center justify-center px-2 pb-10 pt-3",
          compact ? "min-w-[200px] px-12 pt-10" : "min-h-[260px] min-w-[290px]",
        )}
      >
        {/* Hover boundary from the design: tinted fill, team-coloured border. */}
        <span
          aria-hidden
          className="absolute inset-0 rounded-lg border-2 border-[color:var(--team-border)] bg-[color:var(--team-fill)] opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
        />

        <span
          ref={bunchRef}
          aria-hidden
          className="relative block"
          style={{ width, height }}
        >
          {points.map((point, i) => (
            <span
              key={members[i].id}
              ref={(el) => {
                bubbleRefs.current[i] = el
              }}
              // The team colour shows as a ring, and behind the photo while it loads.
              className="absolute block overflow-hidden rounded-full bg-[color:var(--team)] shadow-[0_0_0_2px_var(--team)] will-change-transform"
              style={{
                width: size,
                height: size,
                left: width / 2 + point.x - size / 2,
                top: height / 2 + point.y - size / 2,
              }}
            >
              <Image
                src={members[i].photo.src}
                alt=""
                fill
                sizes={`${size}px`}
                className="object-cover"
              />
            </span>
          ))}
        </span>

        {/* Always-visible cue that the cluster opens more info. */}
        <span
          aria-hidden
          className="absolute right-2 top-2 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white ring-1 ring-white/25 transition-all duration-300 group-hover:scale-110 group-hover:bg-[color:var(--team)] group-hover:ring-[color:var(--team)] group-focus-visible:bg-[color:var(--team)]"
        >
          <Info className="h-4 w-4" />
        </span>

        <span
          aria-hidden
          className="absolute bottom-4 left-0 right-0 text-center text-sm font-semibold text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
        >
          Click for more info
        </span>
      </span>
    </button>
  )
}
