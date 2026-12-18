"use client"
import React, { useState } from "react"
import Image from "next/image"

const PANELS = [
  {
    title: "Review Seminars",
    image: "/static/images/homepage/figma/panel-review.jpg",
    tint: "rgba(0,51,160,0.65)",
    body: "AMACSS offers number of academic course seminars through the school year. This includes review modules, midterm preparations, and final exam preparations. Free access is given to all AMACSS members.",
  },
  {
    title: "CMS Gala",
    image: "/static/images/homepage/figma/panel-gala.jpg",
    tint: "rgba(239,68,68,0.6)",
    body: "Celebrate student and teacher excellence at the CMS Gala, an evening of elegance, recognition, and unforgettable memories.",
  },
  {
    title: "Colloquium",
    image: "/static/images/homepage/figma/panel-colloquium.jpg",
    tint: "rgba(249,115,22,0.6)",
    body: "A weekly academic and professional event series. Students, professors, and alumni host workshops, seminars, research talks, and enrichment sessions.",
  },
  {
    title: "Our Lounge",
    image: "/static/images/homepage/figma/panel-lounge.jpg",
    tint: "rgba(119,82,216,0.6)",
    body: "Our student lounge on the 3rd floor of the Sam Ibrahim Building, with board games, a ping pong table, study spaces, and a snack store.",
  },
]

// Panel widths from Figma: expanded 656px, collapsed 208px, 1s easeInOut.
const EXPANDED = 656
const COLLAPSED = 208
const EASE = "duration-1000 ease-[cubic-bezier(0.42,0,0.58,1)]"

export const Highlights: React.FC = () => {
  const [active, setActive] = useState(0)

  return (
    <section className="flex w-full flex-col bg-gray-90 lg:h-[683px] lg:flex-row">
      {PANELS.map((panel, i) => {
        const open = active === i
        return (
          <div
            key={panel.title}
            onMouseEnter={() => setActive(i)}
            className={`relative min-h-[420px] overflow-hidden border-black lg:min-h-0 lg:basis-0 lg:border-l lg:transition-[flex-grow] ${EASE}`}
            style={{ flexGrow: open ? EXPANDED : COLLAPSED }}
          >
            <Image src={panel.image} alt="" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
            <div className="absolute inset-0" style={{ background: panel.tint }} />

            <button
              type="button"
              aria-expanded={open}
              onClick={() => setActive(i)}
              onFocus={() => setActive(i)}
              className="absolute inset-0 z-10 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white"
            >
              <span className="sr-only">{panel.title}</span>
            </button>

            {/* Collapsed label, rotated like the Figma panel */}
            <span
              aria-hidden
              className={`absolute left-[79px] top-[47px] hidden whitespace-nowrap text-base font-bold leading-[1.5] text-[#e4e4e4] [writing-mode:vertical-rl] lg:block lg:transition-opacity ${EASE} ${open ? "opacity-0" : "opacity-100"}`}
            >
              {panel.title}
            </span>

            <div
              className={`pointer-events-none absolute inset-x-6 bottom-12 top-10 flex flex-col justify-between lg:left-[72px] lg:right-10 lg:top-[47px] lg:transition-opacity ${EASE} ${open ? "opacity-100" : "lg:opacity-0"}`}
            >
              <h2 className="whitespace-nowrap text-[32px] font-bold leading-[1.5] text-[#e4e4e4] lg:text-[40px]">
                {panel.title}
              </h2>
              <p className="max-w-[550px] text-lg leading-[1.5] text-[#e4e4e4] lg:text-xl">
                {panel.body}
              </p>
            </div>
          </div>
        )
      })}
    </section>
  )
}
