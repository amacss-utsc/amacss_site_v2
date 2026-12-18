"use client"

import React from "react"
import Image from "next/image"
import { Globe, Linkedin, X } from "lucide-react"
import { Content as DialogContent } from "@radix-ui/react-dialog"
import {
  Dialog,
  DialogClose,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
} from "@/components/ui/dialog"
import type { TeamMember } from "@/data/team"

export type TeamGroup = {
  id: string
  /** The department name in src/data/team.ts. */
  name: string
  label: string
  color: string
  /** The department's priority members first, as on the original team page. */
  members: TeamMember[]
  /** How many of `members` are priority members (the vice-presidents). */
  leaderCount: number
}

type TeamModalProps = {
  group: TeamGroup | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      fill="currentColor"
      aria-hidden
    >
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  )
}

function SocialLink({
  href,
  label,
  children,
}: {
  href?: string
  label: string
  children: React.ReactNode
}) {
  if (!href) return null
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={label}
      title={label}
      className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#F2F2F2] text-gray-90 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[color:var(--team)] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--team)] focus-visible:ring-offset-2 focus-visible:ring-offset-gray-90"
    >
      {children}
    </a>
  )
}

function MemberRow({ member }: { member: TeamMember }) {
  const hasLinks = member.linkedin || member.github || member.webpage
  return (
    <li className="flex flex-col gap-4 sm:flex-row sm:gap-8">
      {/* A fixed square, like the original team tiles: in a flex row,
          aspect-ratio alone lets the photo stretch to the bio's height.
          Beside the text it is centred on it, whatever the bio's length. */}
      <div className="relative h-32 w-32 shrink-0 self-start overflow-hidden rounded-[16px] bg-gray-60 sm:h-[168px] sm:w-[168px] sm:self-center sm:rounded-[21px]">
        <Image
          src={member.photo.src}
          alt={member.photo.alt}
          fill
          sizes="(min-width: 640px) 168px, 128px"
          className="object-cover"
        />
      </div>
      <div className="min-w-0">
        <h3 className="text-lg font-semibold sm:text-xl">
          {member.name}
          <span className="px-1.5">|</span>
          {member.role}
        </h3>
        {member.description && (
          <p className="mt-2 whitespace-pre-line text-[15px] leading-6 text-white/85">
            {member.description}
          </p>
        )}
        {hasLinks && (
          <div className="mt-3 flex gap-2">
            <SocialLink
              href={member.linkedin}
              label={`${member.name} on LinkedIn`}
            >
              <Linkedin className="h-4 w-4" aria-hidden />
            </SocialLink>
            <SocialLink href={member.github} label={`${member.name} on GitHub`}>
              <GitHubIcon className="h-4 w-4" />
            </SocialLink>
            <SocialLink
              href={member.webpage}
              label={`${member.name}'s website`}
            >
              <Globe className="h-4 w-4" aria-hidden />
            </SocialLink>
          </div>
        )}
      </div>
    </li>
  )
}

export function TeamModal({ group, open, onOpenChange }: TeamModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogPortal>
        <DialogOverlay className="bg-black/40 backdrop-blur-md" />
        <DialogContent
          aria-describedby={undefined}
          className="fixed left-1/2 top-1/2 z-50 flex max-h-[88vh] w-[calc(100vw-2rem)] max-w-[1060px] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden border-4 border-[color:var(--team)] bg-gray-90 text-white shadow-2xl duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95"
          style={{ "--team": group?.color } as React.CSSProperties}
        >
          <div className="flex shrink-0 items-start justify-between px-6 pt-8 sm:px-14 sm:pt-12">
            <DialogTitle className="text-2xl font-bold tracking-normal">
              {group?.label}
            </DialogTitle>
            <DialogClose
              className="-mr-2 -mt-2 rounded-full p-2 text-white transition-transform duration-200 hover:rotate-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--team)]"
              aria-label="Close"
            >
              <X className="h-7 w-7" strokeWidth={1.5} />
            </DialogClose>
          </div>
          <ul className="flex flex-col gap-10 overflow-y-auto px-6 pb-12 pt-8 sm:px-14">
            {group?.members.map((member) => (
              <MemberRow key={member.id} member={member} />
            ))}
          </ul>
        </DialogContent>
      </DialogPortal>
    </Dialog>
  )
}
