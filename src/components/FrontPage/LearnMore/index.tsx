import React from "react"
import Image from "next/image"
import Link from "next/link"

// Image opacity, focal point and bottom shade match each card in the Figma frame.
const CARDS = [
  { title: "Events", href: "/events", blurb: "Workshops and socials", image: "/static/images/homepage/gala2.jpeg", opacity: "opacity-70", position: "object-center", shade: "" },
  { title: "Calendar", href: "/calendar", blurb: "See what's coming up", image: "", opacity: "opacity-[0.57]", position: "object-left-top", shade: "" },
  { title: "Leaderboard", href: "/leaderboard", blurb: "Top event attendees", image: "/static/images/homepage/figma/card-leaderboard.jpg", opacity: "opacity-50", position: "object-left-top", shade: "bg-black/[0.53]" },
  { title: "Our Team", href: "/team", blurb: "Meet the executives", image: "/static/images/homepage/figma/card-team.jpg", opacity: "opacity-[0.52]", position: "object-center", shade: "bg-black/[0.64]" },
  { title: "Resources", href: "/resources", blurb: "Notes, guides and links", image: "/static/images/homepage/figma/card-resources.jpg", opacity: "opacity-[0.68]", position: "object-left-top", shade: "" },
]

export const LearnMore: React.FC = () => (
  <section className="w-full bg-gray-90 px-6 pb-[117px] pt-[78px]">
    <h2 className="text-center text-[32px] font-bold leading-[1.5] text-[#f2f2f2] lg:text-[40px]">
      Want to learn more?
    </h2>
    <ul className="mx-auto mt-[38px] grid max-w-[1065px] grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5 lg:gap-0">
      {CARDS.map((card) => (
        <li key={card.title}>
          <Link
            href={card.href}
            className="group relative block aspect-[213/421] overflow-hidden bg-gray-80 transition-transform duration-300 ease-out hover:-translate-y-2 focus-visible:-translate-y-2 motion-reduce:transform-none"
          >
            {card.image && (
              <Image
                src={card.image}
                alt=""
                fill
                sizes="(min-width: 1024px) 213px, 50vw"
                className={`object-cover ${card.position} ${card.opacity} transition-opacity duration-300 group-hover:opacity-90`}
              />
            )}
            {card.shade && <div className={`absolute inset-x-0 bottom-0 h-[27%] ${card.shade}`} />}
            {/* Anchored to the bottom on small screens so wrapped blurbs stay inside the card. */}
            <span className="absolute inset-x-2 bottom-4 flex flex-col items-center text-center text-[#f7f7f7] lg:inset-x-0 lg:bottom-auto lg:top-[72.7%]">
              <span className="text-lg font-bold leading-[1.5] sm:text-xl lg:text-2xl">{card.title}</span>
              <span className="mt-1 text-xs leading-[1.5] sm:text-sm lg:mt-[19px] lg:px-2 lg:text-base">{card.blurb}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  </section>
)
