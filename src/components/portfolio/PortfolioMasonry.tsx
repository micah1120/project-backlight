import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

import { filters, projects, type FilterId, type Frame } from '@/data/studio'
import { cn } from '@/lib/utils'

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
      const inFilter = filter === 'all' || project.categories.includes(filter)
      const blob = [
        project.title,
        project.client,
        project.discipline,
        project.services,
        project.summary,
        project.team,
        ...project.categories,
      ]
        .join(' ')
        .toLowerCase()
      const tokens = needle.split(/\s+/).filter(Boolean)
      const inSearch =
        tokens.length === 0 || tokens.every((token) => blob.includes(token))
      return inFilter && inSearch
    })
  }, [filter, needle])

  return (
    <section className="px-4 pt-12 pb-16 sm:px-8 lg:px-14 lg:pt-14 lg:pb-24">
      <div className="mb-10 flex flex-wrap items-center justify-center lg:mb-12">
        {filters.map((item) => {
          const active = item.id === filter
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              className={cn(
                'px-4 py-1.5 text-base font-semibold tracking-wide uppercase transition-colors sm:px-5',
                active ? 'text-[#7a7a7a]' : 'text-[#666] hover:text-[#7a7a7a]',
              )}
            >
              {item.label}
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
        <div className="columns-1 gap-6 sm:columns-2 lg:columns-3 xl:columns-4">
          {visible.map((project) => (
            <article
              key={project.slug}
              className="group mb-6 break-inside-avoid"
            >
              <Link
                to={`/portfolio/${project.slug}`}
                className="relative block cursor-crosshair overflow-hidden"
              >
                <img
                  src={project.image}
                  alt={project.alt}
                  className={cn('w-full object-cover', frames[project.frame])}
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
            </article>
          ))}
        </div>
      )}

      <div className="mt-10 text-center">
        <Link
          to="/portfolio"
          className="font-heading text-base tracking-[5px] text-[#999] uppercase hover:text-[#7a7a7a]"
        >
          All work
        </Link>
      </div>
    </section>
  )
}
