import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'

import { serviceKinds } from '@/data/serviceKinds'
import { useScrollSpyFade } from '@/hooks/useScrollSpyFade'
import { jumboButtonOutlineClassName } from '@/lib/jumboButton'
import { serviceCategoryHref } from '@/lib/serviceSlugs'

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
  const cardsRef = useScrollSpyFade<HTMLUListElement>()
  const lineRef = useRef<HTMLHeadingElement>(null)
  const words = revealWords(overviewLine)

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
      </div>

      <ul
        ref={cardsRef}
        className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
      >
        {serviceKinds.map((kind) => {
          const Icon = kind.icon
          return (
            <li key={kind.title} className="spy-fade">
              <Link
                to={serviceCategoryHref(kind.title)}
                className="block h-full rounded-2xl bg-white px-5 py-6 text-left shadow-[0_10px_30px_rgba(0,0,0,0.08)] transition-shadow hover:shadow-[0_14px_36px_rgba(0,0,0,0.12)]"
              >
                <Icon
                  className="size-8 text-[#111]"
                  strokeWidth={1.5}
                  aria-hidden
                />
                <h3 className="font-display mt-4 text-lg font-bold text-black">
                  {kind.title}
                </h3>
                <p className="mt-2 text-sm leading-6">{kind.text}</p>
              </Link>
            </li>
          )
        })}
      </ul>
      <div className="mx-auto mt-14 max-w-md md:mt-16">
        <Link to="/services" className={jumboButtonOutlineClassName()}>
          Full service overview
        </Link>
      </div>
    </section>
  )
}
