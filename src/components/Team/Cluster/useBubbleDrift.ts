"use client"

import { useEffect, type RefObject } from "react"

type Point = { x: number; y: number }

type Bubble = {
  x: number
  y: number
  vx: number
  vy: number
  // Wander frequencies (rad/s) and phases, fixed per bubble.
  fx: [number, number]
  fy: [number, number]
  px: [number, number]
  py: [number, number]
}

/** How far each bubble wanders from its home position, in px. */
export const WANDER = 10
/** The furthest a bubble may be pushed from home by a collision, in px. */
export const MAX_OFFSET = 14

// Pull towards the wander target (1/s²) and velocity damping (1/s). The
// spring is underdamped, so a bumped bubble overshoots a little and settles.
const STIFFNESS = 5
const DAMPING = 2.2
// How much of the closing speed bounces back in a collision (0 to 1).
const RESTITUTION = 0.75
// Gap kept between bubbles, wide enough for their 2px rings.
const GAP = 4

/** A well-mixed integer hash of the given numbers (32-bit, unsigned). */
function hash(...values: number[]): number {
  let h = 0x9e3779b9
  for (const value of values) {
    h = Math.imul(h ^ value, 0x85ebca6b)
    h ^= h >>> 13
    h = Math.imul(h, 0xc2b2ae35)
    h ^= h >>> 16
  }
  return h >>> 0
}

/** A deterministic seed for a cluster, from its name. */
export function seedFrom(text: string): number {
  return hash(...Array.from(text, (char) => char.charCodeAt(0)))
}

// A deterministic pseudo-random number in [0, 1) for bubble `i`, slot `k`.
const seeded = (seed: number, i: number, k: number) =>
  hash(seed, i, k) / 0x100000000

function createBubble(seed: number, i: number): Bubble {
  const frequency = (k: number) => (2 * Math.PI) / (6 + seeded(seed, i, k) * 6)
  const phase = (k: number) => seeded(seed, i, k) * 2 * Math.PI
  return {
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    fx: [frequency(1), frequency(2)],
    fy: [frequency(3), frequency(4)],
    px: [phase(5), phase(6)],
    py: [phase(7), phase(8)],
  }
}

/** Moves the bubbles in `elements` with a light simulation: each one wanders
 * around its home position on a spring, and bubbles that touch push apart
 * and bounce, so a bump ripples through the cluster. Positions are written
 * straight to each element's transform, so React does not re-render.
 * Paused while the cluster is off screen or the user prefers reduced motion.
 */
export function useBubbleDrift(
  container: RefObject<HTMLElement | null>,
  elements: RefObject<(HTMLElement | null)[]>,
  homes: Point[],
  size: number,
  /** Gives each cluster its own motion; see seedFrom. */
  seed: number,
) {
  useEffect(() => {
    const root = container.current
    if (!root) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    const bubbles = homes.map((_, i) => createBubble(seed, i))
    const minDistance = size + GAP
    let frame = 0
    let last = 0
    let time = 0

    const step = (now: number) => {
      // Clamp the step so a long pause (a background tab) does not jolt.
      const dt = Math.min((now - last) / 1000, 1 / 30)
      last = now
      time += dt

      for (const b of bubbles) {
        const tx =
          (WANDER / 2) *
          (Math.sin(time * b.fx[0] + b.px[0]) +
            Math.sin(time * b.fx[1] + b.px[1]))
        const ty =
          (WANDER / 2) *
          (Math.sin(time * b.fy[0] + b.py[0]) +
            Math.sin(time * b.fy[1] + b.py[1]))
        b.vx += (STIFFNESS * (tx - b.x) - DAMPING * b.vx) * dt
        b.vy += (STIFFNESS * (ty - b.y) - DAMPING * b.vy) * dt
        b.x += b.vx * dt
        b.y += b.vy * dt
      }

      for (let i = 0; i < bubbles.length; i++) {
        for (let j = i + 1; j < bubbles.length; j++) {
          const a = bubbles[i]
          const b = bubbles[j]
          const dx = homes[j].x + b.x - (homes[i].x + a.x)
          const dy = homes[j].y + b.y - (homes[i].y + a.y)
          const distance = Math.hypot(dx, dy) || 0.01
          if (distance >= minDistance) continue

          // Separate the pair, then bounce them if they are still closing.
          const nx = dx / distance
          const ny = dy / distance
          const push = (minDistance - distance) / 2
          a.x -= nx * push
          a.y -= ny * push
          b.x += nx * push
          b.y += ny * push

          const closing = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny
          if (closing < 0) {
            const impulse = (-(1 + RESTITUTION) * closing) / 2
            a.vx -= nx * impulse
            a.vy -= ny * impulse
            b.vx += nx * impulse
            b.vy += ny * impulse
          }
        }
      }

      bubbles.forEach((b, i) => {
        const offset = Math.hypot(b.x, b.y)
        if (offset > MAX_OFFSET) {
          b.x *= MAX_OFFSET / offset
          b.y *= MAX_OFFSET / offset
        }
        const el = elements.current?.[i]
        if (el) el.style.transform = `translate3d(${b.x}px, ${b.y}px, 0)`
      })

      frame = requestAnimationFrame(step)
    }

    const start = () => {
      if (frame) return
      last = performance.now()
      frame = requestAnimationFrame(step)
    }
    const stop = () => {
      cancelAnimationFrame(frame)
      frame = 0
    }

    const observer = new IntersectionObserver(([entry]) =>
      entry.isIntersecting ? start() : stop(),
    )
    observer.observe(root)

    return () => {
      observer.disconnect()
      stop()
    }
  }, [container, elements, homes, size, seed])
}
