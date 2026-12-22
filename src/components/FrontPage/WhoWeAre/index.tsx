"use client"
import React, { useEffect, useRef } from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"

gsap.registerPlugin(ScrollTrigger)

// The page scrolls inside the layout's overflow container, not the window.
const scrollParent = (el: HTMLElement | null): HTMLElement | Window => {
  for (let p = el?.parentElement; p; p = p.parentElement) {
    if (/(auto|scroll)/.test(getComputedStyle(p).overflowY)) return p
  }
  return window
}

export const WhoWeAre: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const bodyRef = useRef<HTMLParagraphElement>(null)

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const scrollTrigger = {
      trigger: sectionRef.current,
      scroller: scrollParent(sectionRef.current),
      start: "top bottom",
      end: "bottom top",
      scrub: true,
    }
    // Two blocks drifting at different speeds (Figma comment #43).
    const ctx = gsap.context(() => {
      gsap.fromTo(titleRef.current, { y: 60 }, { y: -60, ease: "none", scrollTrigger })
      gsap.fromTo(bodyRef.current, { y: 160 }, { y: -160, ease: "none", scrollTrigger })
    })
    return () => ctx.revert()
  }, [])

  return (
    <section
      ref={sectionRef}
      className="w-full bg-gray-90 px-6 pb-32 pt-24 lg:px-[145px] lg:pb-[223px] lg:pt-[127px]"
    >
      <h2
        ref={titleRef}
        className="text-[32px] font-bold leading-[1.5] text-[#e4e4e4] lg:text-[40px]"
      >
        Who We Are
      </h2>
      <p
        ref={bodyRef}
        className="mt-10 max-w-[595px] text-lg leading-[1.5] text-[#e4e4e4] lg:ml-auto lg:mt-[64px] lg:text-xl"
      >
        AMACSS is the Association of Mathematical and Computing Science Students at
        the University of Toronto Scarborough. We run review seminars, the CMS Gala,
        the weekly Colloquium and the student lounge, so you have support and
        community through every term.
      </p>
    </section>
  )
}
