import { useEffect, useRef, useState } from 'react'

import { useStartProject } from '@/components/layout/StartProject'
import { serviceKinds, type ServiceType } from '@/data/serviceKinds'
import { jumboButtonOutlineClassName } from '@/lib/jumboButton'
import { cn } from '@/lib/utils'

const overviewLine = 'Built for you, run by you'
const wordStepMs = 180
const commaPauseMs = 320

function revealWords(line: string) {
  let elapsed = 0
  return line.split(' ').map((word) => {
    const delay = elapsed
    elapsed += wordStepMs
    if (word.includes(',')) elapsed += commaPauseMs
    return { word, delay }
  })
}

function Mark() {
  return (
    <svg viewBox="0 0 36 36" fill="none" aria-hidden className="size-12 sm:size-14">
      <rect x="4" y="6" width="28" height="20" stroke="#111" strokeWidth="1.4" />
      <path d="M4 12h28" stroke="#111" strokeWidth="1.4" />
      <path d="M14 30h8" stroke="#111" strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="8" cy="9" r="0.8" fill="#7a7a7a" />
    </svg>
  )
}

export function ServiceOverview() {
  const { openProject } = useStartProject()
  const lineRef = useRef<HTMLHeadingElement>(null)
  const kindsRef = useRef<HTMLUListElement>(null)
  const [activeKind, setActiveKind] = useState<ServiceType | null>(null)
  const words = revealWords(overviewLine)

  useEffect(() => {
    if (!activeKind) return

    const hideIfOutside = (event: PointerEvent) => {
      if (!kindsRef.current?.contains(event.target as Node)) {
        setActiveKind(null)
      }
    }

    document.addEventListener('pointerdown', hideIfOutside)
    return () => document.removeEventListener('pointerdown', hideIfOutside)
  }, [activeKind])

  useEffect(() => {
    const line = lineRef.current
    if (!line) return

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      line.classList.add('is-in')
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            line.classList.add('is-in')
          } else if (entry.intersectionRatio === 0) {
            line.classList.remove('is-in')
          }
        }
      },
      { threshold: [0, 0.6] },
    )

    observer.observe(line)
    return () => observer.disconnect()
  }, [])

  return (
    <section className="mx-auto max-w-6xl px-6 pt-14 pb-[150px] md:pt-16">
      <div className="mx-auto max-w-2xl text-center">
        <div className="flex justify-center">
          <Mark />
        </div>
        <h2
          ref={lineRef}
          className="word-reveal font-heading mt-6 text-3xl text-black md:text-5xl"
          aria-label={overviewLine}
        >
          {words.map(({ word, delay }, index) => (
            <span key={`${word}-${index}`} aria-hidden>
              {index > 0 ? ' ' : null}
              <span className="word" style={{ animationDelay: `${delay}ms` }}>
                {word}
              </span>
            </span>
          ))}
        </h2>
        <p className="mt-4 text-sm font-semibold tracking-[0.18em] text-[#7a7a7a] uppercase">
          Design, build, hand off
        </p>
        <p className="mt-6 text-base leading-8 text-[#444]">
          Project Backlight shapes the site around your business—product
          catalogs and online storefronts, bookings, checkout, and the pages you
          change yourself—then hands you a private admin login and dashboard to
          manage content after launch. A copy change or catalog update does not
          mean a rebuild.
        </p>
        <p className="mt-10 text-[11px] font-semibold tracking-[0.18em] text-[#7a7a7a] uppercase">
          Type of website built
        </p>
        <ul
          ref={kindsRef}
          className="mt-4 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3"
          aria-label="Type of website built"
        >
          {serviceKinds.map((kind) => {
            const Icon = kind.icon
            const tooltipId = `website-kind-${kind.title.replaceAll(/[^a-zA-Z0-9]+/g, '-').toLowerCase()}`
            const shown = activeKind === kind.title
            return (
              <li key={kind.title}>
                <button
                  type="button"
                  aria-label={kind.title}
                  aria-describedby={shown ? tooltipId : undefined}
                  onClick={() => setActiveKind(kind.title)}
                  className="group relative flex size-10 items-center justify-center rounded-full border border-[#e5e5e5] bg-white text-[#222] transition-colors hover:border-black hover:bg-[#fafafa] sm:size-11"
                >
                  <Icon className="size-[1.15rem] sm:size-5" strokeWidth={1.5} aria-hidden />
                  <span
                    id={tooltipId}
                    role="tooltip"
                    className={cn(
                      'pointer-events-none absolute bottom-[calc(100%+8px)] left-1/2 z-20 -translate-x-1/2 rounded-md bg-[#111] px-2.5 py-1 text-[11px] font-medium tracking-wide whitespace-nowrap text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100',
                      shown && 'opacity-100',
                    )}
                  >
                    {kind.title}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
        <div className="mx-auto mt-8 max-w-md">
          <button
            type="button"
            onClick={() => openProject()}
            className={jumboButtonOutlineClassName()}
          >
            Build your quote
          </button>
        </div>
      </div>
    </section>
  )
}