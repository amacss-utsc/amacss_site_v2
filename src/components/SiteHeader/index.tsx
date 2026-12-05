"use client"

import Logo from "@/components/svg/Logo"
import { useAuth } from "@/providers/Auth"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ChevronDown } from "lucide-react"

const links = [
  { label: "Home", href: "/" },
  { label: "Events", href: "/events", dropdown: true },
  { label: "Calendar", href: "/calendar" },
  { label: "Resources", href: "/resources" },
  { label: "Our Team", href: "/team" },
]

export const SiteHeader = () => {
  const pathname = usePathname()
  const { user } = useAuth()

  return (
    <header className="relative z-30 hidden min-h-[86px] w-full items-center justify-between bg-[#111213] px-5 lg:flex">
      <Link
        href="/"
        aria-label="AMACSS home"
        className="flex bg-white px-2.5 py-1.5"
      >
        <Logo fill="#111213" width={144} height={21} />
      </Link>
      <nav aria-label="Main navigation">
        <ul className="flex items-center gap-8 text-[17px] text-[#eee] xl:gap-12">
          {links.map(({ label, href, dropdown }) => (
            <li key={href}>
              <Link
                href={href}
                aria-current={pathname === href ? "page" : undefined}
                className="flex items-center gap-2 hover:text-white"
              >
                {label}
                {dropdown && <ChevronDown aria-hidden="true" size={18} />}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      {user ? (
        <Link
          href="/profile"
          className="text-[17px] text-[#eee] hover:text-white"
        >
          {user.firstName} {user.lastName}
        </Link>
      ) : (
        <Link
          href="/register"
          className="text-[17px] text-[#eee] hover:text-white"
        >
          Sign Up/Log in
        </Link>
      )}
    </header>
  )
}
