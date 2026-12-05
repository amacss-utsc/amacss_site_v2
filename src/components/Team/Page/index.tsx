"use client"

import React, { useMemo, useState } from "react"
import type { TeamDepartment, TeamMember } from "@/data/team"
import { Cluster, type ClusterLayout } from "@/components/Team/Cluster"
import { TeamModal, type TeamGroup } from "@/components/Team/TeamModal"
import { departmentColor } from "@/components/Team/colors"

type TeamPageClientProps = {
  subteams: TeamDepartment[]
}

const SVP_DEPARTMENT = "Senior Vice-President"

// Departments shown above the grid, in order, with how they are drawn there.
const LEADERSHIP: Record<
  string,
  { label: string; circleSize: number; layout: ClusterLayout }
> = {
  Executive: { label: "President", circleSize: 92, layout: "bunch" },
  [SVP_DEPARTMENT]: {
    label: "Senior Vice Presidents",
    circleSize: 96,
    layout: "row",
  },
}

// Grid order from the Figma design. Departments not listed follow in the
// order they have in src/data/team.ts.
const GRID_ORDER = [
  "Technology",
  "Marketing",
  "Finance",
  "Review Seminar",
  "Special Events",
  "Academics",
  "Operations",
  "Outreach",
  "Campus Life",
]

const isSeniorVicePresident = (role: string) =>
  role.toLowerCase().includes("senior vice") ||
  role.toLowerCase().includes("svp")

function toGroup(department: TeamDepartment): TeamGroup {
  const seen = new Set<string>()
  const members: TeamMember[] = []
  const add = (list: TeamMember[]) => {
    for (const member of list) {
      if (seen.has(member.id)) continue
      // SVPs appear only with the other SVPs, not in the subteams they lead.
      if (
        department.name !== SVP_DEPARTMENT &&
        isSeniorVicePresident(member.role)
      ) {
        continue
      }
      seen.add(member.id)
      members.push(member)
    }
  }
  add(department.priorityMembers)
  const leaderCount = members.length
  add(department.members)

  return {
    id: department.id,
    name: department.name,
    label: LEADERSHIP[department.name]?.label ?? department.name,
    color: departmentColor(department.name),
    members,
    leaderCount,
  }
}

const gridRank = (name: string) => {
  const rank = GRID_ORDER.indexOf(name)
  return rank === -1 ? GRID_ORDER.length : rank
}

export function TeamPageClient({ subteams }: TeamPageClientProps) {
  const [selected, setSelected] = useState<TeamGroup | null>(null)
  const [open, setOpen] = useState(false)

  const { leadership, departments } = useMemo(() => {
    const groups = subteams
      .map(toGroup)
      .filter((group) => group.members.length > 0)
    return {
      leadership: Object.keys(LEADERSHIP).flatMap((name) =>
        groups.filter((group) => group.name === name),
      ),
      // Array.prototype.sort is stable, so unlisted departments keep their order.
      departments: groups
        .filter((group) => !LEADERSHIP[group.name])
        .sort((a, b) => gridRank(a.name) - gridRank(b.name)),
    }
  }, [subteams])

  const openGroup = (group: TeamGroup) => {
    setSelected(group)
    setOpen(true)
  }

  return (
    <main className="min-h-full bg-gray-90 px-6 pb-24 pt-12 text-white lg:rounded-tl-[32px] lg:px-12">
      <div className="mx-auto max-w-6xl">
        <h1 className="text-2xl font-bold lg:text-[26px]">Meet the Team</h1>

        <section
          aria-label="Leadership"
          className="mt-8 flex flex-col items-center gap-2"
        >
          {leadership.map((group) => (
            <Cluster
              key={group.id}
              label={group.label}
              color={group.color}
              members={group.members}
              leaderCount={group.leaderCount}
              circleSize={LEADERSHIP[group.name].circleSize}
              layout={LEADERSHIP[group.name].layout}
              compact
              onSelect={() => openGroup(group)}
            />
          ))}
        </section>

        <section
          aria-label="Departments"
          className="mt-8 grid grid-cols-1 items-start justify-items-center gap-x-6 gap-y-10 md:grid-cols-2 xl:grid-cols-3"
        >
          {departments.map((group) => (
            <Cluster
              key={group.id}
              label={group.label}
              color={group.color}
              members={group.members}
              leaderCount={group.leaderCount}
              onSelect={() => openGroup(group)}
            />
          ))}
        </section>
      </div>

      <TeamModal group={selected} open={open} onOpenChange={setOpen} />
    </main>
  )
}
