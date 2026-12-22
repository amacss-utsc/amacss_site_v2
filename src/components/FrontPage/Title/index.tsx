"use client"
import React from "react"
import Logo from "@/components/svg/Logo"
import { colors } from "@/utilities/colors"

// Letter boundaries in the Logo viewBox (0–219), so each letter gets its own clipping window.
const LOGO_WIDTH = 219
const LETTERS = [
  { from: 0, to: 36 }, // A
  { from: 36, to: 77.8 }, // M
  { from: 77.8, to: 116.7 }, // A
  { from: 116.7, to: 153.8 }, // C
  { from: 153.8, to: 188.8 }, // S
  { from: 188.8, to: LOGO_WIDTH }, // S
]
// The first A starts centred under the whole logo, then slides into place.
const A_START = ((LOGO_WIDTH / 2 - 15.5) / LETTERS[0].to) * 100

const DominoLogo: React.FC = () => (
  <div
    className="relative w-[min(719px,80%)] aspect-[219/32]"
    role="img"
    aria-label="AMACSS"
  >
    {LETTERS.map(({ from, to }, i) => {
      const width = to - from
      return (
        <div
          key={i}
          // The A slides beyond its own box, so only the rolling letters clip at the window.
          className={`absolute inset-y-0 ${i === 0 ? "" : "overflow-hidden"}`}
          style={{
            left: `${(from / LOGO_WIDTH) * 100}%`,
            width: `${(width / LOGO_WIDTH) * 100}%`,
          }}
        >
          <div
            className={`relative h-full overflow-hidden ${
              i === 0
                ? "motion-safe:animate-domino-slide"
                : "motion-safe:animate-domino-roll"
            }`}
            style={
              {
                "--domino-from": `${A_START}%`,
                animationDelay: i === 0 ? undefined : `${1.2 + (i - 1) * 0.16}s`,
              } as React.CSSProperties
            }
          >
            <Logo
              aria-hidden
              fill={colors.gray["02"]}
              className="absolute top-0 h-full"
              style={{
                width: `${(LOGO_WIDTH / width) * 100}%`,
                left: `${-(from / width) * 100}%`,
              }}
              viewBox="0 0 219 32"
              preserveAspectRatio="none"
            />
          </div>
        </div>
      )
    })}
  </div>
)

export const Title: React.FC = () => {
  const scrollDown = (e: React.MouseEvent<HTMLButtonElement>) =>
    e.currentTarget
      .closest("section")
      ?.nextElementSibling?.scrollIntoView({ behavior: "smooth" })

  return (
    <section className="relative flex h-[calc(100svh-4rem)] min-h-[520px] w-full flex-col items-center justify-center border-b border-[#F2F2F2] bg-gray-90">
      <h1 className="sr-only">
        AMACSS — Association of Mathematical and Computing Science Students
      </h1>
      <DominoLogo />
      <button
        type="button"
        onClick={scrollDown}
        className="absolute bottom-[68px] flex flex-col items-center gap-2 text-base text-[#e4e4e4]"
      >
        Scroll down
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/static/images/homepage/figma/scroll-down.svg"
          alt=""
          width={40}
          height={40}
          className="motion-safe:animate-bob"
        />
      </button>
    </section>
  )
}
