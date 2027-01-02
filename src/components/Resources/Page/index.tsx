'use client'

import { useState } from 'react'
import Link from 'next/link'
import type { Resource } from '@/payload-types'

import styles from './resources.module.css'

const pageSize = 8
const folderColors = [
  'bg-[#075848]', 'bg-[#8e1237]', 'bg-[#302075]', 'bg-[#581282]',
  'bg-[#89136a]', 'bg-[#42612b]', 'bg-[#48348b]', 'bg-[#68521b]',
]

type ResourcesPageProps = {
  resources: Resource[]
  tags: string[]
}

export function ResourcesPage({ resources, tags }: ResourcesPageProps) {
  const [selectedTag, setSelectedTag] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [page, setPage] = useState(1)
  const query = searchQuery.trim().toLowerCase()
  const filtered = resources.filter((resource) =>
    resource.title.toLowerCase().startsWith(query) &&
    (!selectedTag ||
      resource.resourceTags?.some((tag) => typeof tag !== 'number' && tag.resourceTag === selectedTag)),
  )
  const pageCount = Math.ceil(filtered.length / pageSize)
  const currentPage = Math.min(page, Math.max(pageCount, 1))
  const visible = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  return (
    <main className="min-h-full bg-[#111] px-7 pb-20 pt-24 text-gray-02 lg:px-20 lg:pt-12">
      <div className="mx-auto max-w-7xl">
        <h1 className="mb-5 hidden text-4xl font-bold tracking-tight lg:block">Resources</h1>
        <input
          aria-label="Search resources"
          type="search"
          placeholder="Search resources"
          value={searchQuery}
          onChange={(event) => {
            setSearchQuery(event.target.value)
            setPage(1)
          }}
          className="w-full rounded-lg border border-white/20 bg-white/5 px-4 py-3 placeholder:text-gray-30 focus-visible:outline-2 focus-visible:outline-violet-400"
        />

        <div role="group" aria-label="Filter resources" className="mb-10 mt-4 flex flex-wrap gap-2">
          {[null, ...tags].map((tag) => (
            <button
              key={tag === null ? 'all' : `tag-${tag}`}
              type="button"
              aria-pressed={tag === selectedTag}
              onClick={() => {
                setSelectedTag(tag)
                setPage(1)
              }}
              className="rounded-md border border-white/20 px-3 py-1.5 text-sm hover:bg-white/10 aria-pressed:border-violet-500 aria-pressed:bg-violet-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400"
            >
              {tag ?? 'All'}
            </button>
          ))}
        </div>

        <p role="status" className={filtered.length ? 'sr-only' : 'py-12 text-center text-gray-20'}>
          {filtered.length
            ? `${filtered.length} resources found.${pageCount > 1 ? ` Page ${currentPage} of ${pageCount}.` : ''}`
            : 'No resources match your search.'}
        </p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visible.map((resource) => (
            <Link
              key={resource.id}
              href={resource.link}
              target="_blank"
              rel="noopener noreferrer"
              className={`${styles.folder} group flex min-h-48 flex-col overflow-hidden rounded-xl border border-white/25 pt-11 hover:border-white/55 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-400`}
            >
              <div className={`${styles.face} ${folderColors[resource.id % folderColors.length]} flex flex-1 flex-col px-4 pb-4 pt-5`}>
                <h2 className="break-words text-lg font-bold">{resource.title}</h2>
                <p className="mb-3 mt-1 break-words text-sm text-white/90">{resource.description}</p>
                <span className="mt-auto text-sm font-semibold underline-offset-4 group-hover:underline group-focus-visible:underline">
                  {resource.buttonText} <span aria-hidden="true">↗</span>
                  <span className="sr-only"> (opens in a new tab)</span>
                </span>
              </div>
            </Link>
          ))}
        </div>

        {pageCount > 1 && (
          <nav aria-label="Resources pages" className="mt-8 flex flex-wrap justify-center gap-1.5">
            {Array.from({ length: pageCount }, (_, index) => index + 1).map((number) => (
              <button
                key={number}
                type="button"
                aria-label={`Page ${number}`}
                aria-current={number === currentPage ? 'page' : undefined}
                onClick={() => setPage(number)}
                className="min-h-10 min-w-10 rounded-md border border-white/20 text-sm hover:bg-white/10 aria-[current=page]:border-violet-500 aria-[current=page]:bg-violet-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400"
              >
                {number}
              </button>
            ))}
          </nav>
        )}
      </div>
    </main>
  )
}
