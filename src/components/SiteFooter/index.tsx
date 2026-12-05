import Logo from "@/components/svg/Logo"
import Link from "next/link"

const pages = [
  { label: "Home", href: "/" },
  { label: "Events", href: "/events" },
  { label: "Resources", href: "/resources" },
  { label: "Our Team", href: "/team" },
]

const socialNames = ["Instagram", "Discord", "LinkedIn", "Facebook"]

export const SiteFooter = () => (
  <footer className="bg-[#2d2d2d] px-6 py-12 text-[#dedede] sm:px-10 lg:px-[8.5%] lg:py-14">
    <div className="mx-auto grid max-w-[1120px] gap-10 md:grid-cols-[2fr_0.8fr_1.15fr]">
      <div>
        <Link
          href="/"
          aria-label="AMACSS home"
          className="inline-flex bg-white px-2 py-1"
        >
          <Logo fill="#111213" width={138} height={20} />
        </Link>
        <p className="mt-5 max-w-[380px] leading-6 text-[#c9c9c9]">
          The Association of Mathematical and Computer Science Students at the
          University of Toronto Scarborough.
        </p>
      </div>
      <div>
        <h2 className="text-lg font-bold text-white">Pages</h2>
        <ul className="mt-4 space-y-2.5">
          {pages.map(({ label, href }) => (
            <li key={href}>
              <Link href={href} className="hover:text-white">
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <h2 className="text-lg font-bold text-white">Socials</h2>
        <div className="mt-5 flex gap-4" aria-label="Social media">
          {socialNames.map((name) => (
            <span
              key={name}
              title={name}
              aria-hidden="true"
              className="h-10 w-10 rounded-full bg-[#f3f3f3]"
            />
          ))}
        </div>
        <p className="mt-7 leading-6 text-[#c9c9c9]">
          1265 Military Trail, Toronto, ON.
          <br />
          Canada, M1C 1A4 (IA3002)
        </p>
      </div>
    </div>
    <div className="mx-auto mt-9 max-w-[1120px] border-t border-[#999] pt-6 text-center text-sm text-[#b8d8ff]">
      Copyright © AMACSS
    </div>
  </footer>
)
