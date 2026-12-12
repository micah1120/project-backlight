import { LayoutGrid, type LucideIcon } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

import { serviceKinds } from '@/data/serviceKinds'
import {
  filters,
  portfolioComingSoon,
  projects,
  type FilterId,
  type Frame,
} from '@/data/studio'
import { serviceTypeToSlug } from '@/lib/serviceSlugs'
import { cn } from '@/lib/utils'

const filterIcons = {
  all: LayoutGrid,
  ...Object.fromEntries(
    serviceKinds.map((kind) => [serviceTypeToSlug(kind.title), kind.icon]),
  ),
} as Record<FilterId, LucideIcon>

const frames: Record<Frame, string> = {
  square: 'aspect-square',
  tall: 'aspect-[3/4]',
  wide: 'aspect-[4/3]',
}

type PortfolioMasonryProps = {
  query?: string
}

export function PortfolioMasonry({ query = '' }: PortfolioMasonryProps) {
  const [filter, setFilter] = useState<FilterId>('all')
  const needle = query.trim().toLowerCase()

  const visible = useMemo(() => {
    return projects.filter((project) => {
      const live = project.image.startsWith('/portfolio/')
      const inFilter = filter === 'all' || project.categories.includes(filter)
      const blob = [
        project.title,
        project.client,
        project.discipline,
        project.services,
        project.summary,
        ...(project.stack ?? []),
        project.team,
        ...project.categories,
      ]
        .join(' ')
        .toLowerCase()
      const tokens = needle.split(/\s+/).filter(Boolean)
      const inSearch =
        tokens.length === 0 || tokens.every((token) => blob.includes(token))
      return live && inFilter && inSearch
    })
  }, [filter, needle])

  return (
    <section className="px-4 pt-10 pb-16 sm:px-8 lg:px-14 lg:pt-12 lg:pb-24">
      <div className="mb-10 flex flex-wrap items-center justify-center gap-2.5 lg:mb-12">
        {filters.map((item) => {
          const active = item.id === filter
          const Icon = filterIcons[item.id]
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              aria-label={item.label}
              aria-pressed={active}
              className={cn(
                'group relative flex size-11 items-center justify-center rounded-xl transition-colors',
                active
                  ? 'bg-[#111] text-white'
                  : 'bg-[#f3f3f3] text-[#444] hover:bg-[#e8e8e8]',
              )}
            >
              <Icon className="size-5" strokeWidth={1.6} aria-hidden />
              <span
                role="tooltip"
                className="pointer-events-none absolute top-[calc(100%+8px)] left-1/2 z-20 -translate-x-1/2 rounded-md bg-[#111] px-2.5 py-1 text-[11px] font-medium tracking-wide whitespace-nowrap text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
              >
                {item.label}
              </span>
            </button>
          )
        })}
      </div>

      {needle ? (
        <p className="mb-8 text-center text-sm text-[#666]">
          Results for “{query.trim()}”
        </p>
      ) : null}

      {visible.length === 0 ? (
        <p className="py-16 text-center font-heading text-xl text-black">
          Nothing in this set yet.
        </p>
      ) : (
        <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-8">
          {visible.map((project) => (
            <article key={project.slug} className="group min-w-0">
              <Link
                to={`/portfolio/${project.slug}`}
                className="relative block cursor-crosshair overflow-hidden"
              >
                <img
                  src={project.image}
                  alt={project.alt}
                  className={cn(
                    'w-full',
                    project.image.startsWith('/portfolio/')
                      ? 'h-auto'
                      : cn('object-cover', frames[project.frame]),
                  )}
                />
                <span className="absolute inset-0 bg-black/50 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                <span className="absolute inset-x-0 bottom-0 z-10 p-6 opacity-0 transition-opacity duration-500 group-hover:opacity-100 sm:p-8">
                  <span className="block font-display text-lg leading-none font-bold text-white md:text-2xl">
                    {project.title}
                  </span>
                  <span className="mt-3 block text-sm leading-snug text-[#ccc]">
                    {project.discipline}
                  </span>
                </span>
              </Link>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                {project.stack?.length ? (
                  <ul className="flex flex-wrap gap-1.5">
                    {project.stack.map((item) => (
                      <li
                        key={item}
                        className="rounded-full bg-[#f3f3f3] px-2.5 py-1 text-[10px] font-semibold tracking-[0.12em] text-black uppercase"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <span />
                )}
                {project.websiteUrl ? (
                  <a
                    href={project.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 text-[10px] font-semibold tracking-[0.14em] text-[#666] uppercase underline underline-offset-4 transition-colors hover:text-black"
                  >
                    Visit site
                  </a>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      )}

      <aside
        className="mx-auto mt-10 max-w-6xl rounded-2xl bg-[#f4f4f4] px-8 py-12 text-center sm:mt-12 sm:px-12 sm:py-14"
        aria-label={portfolioComingSoon.title}
      >
        <p className="font-display text-xs font-bold tracking-[0.22em] text-[#7a7a7a] uppercase">
          {portfolioComingSoon.eyebrow}
        </p>
        <span
          className="mx-auto mt-5 block h-px w-10 bg-[#111]"
          aria-hidden
        />
        <h2 className="font-heading mt-5 text-2xl text-black md:text-3xl">
          {portfolioComingSoon.title}
        </h2>
        <p className="mx-auto mt-4 max-w-md text-base leading-7 text-[#444]">
          {portfolioComingSoon.body}
        </p>
      </aside>
    </section>
  )
}
