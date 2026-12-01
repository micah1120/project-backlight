import { Link } from 'react-router-dom'

import { serviceKinds } from '@/data/serviceKinds'
import { serviceCategoryHref } from '@/lib/serviceSlugs'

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
  return (
    <section className="mx-auto max-w-6xl px-6 pt-16 pb-[150px] md:pt-24">
      <div className="mx-auto max-w-2xl text-center">
        <div className="flex justify-center">
          <Mark />
        </div>
        <h2 className="font-heading mt-6 text-3xl text-black md:text-5xl">
          Built for you, run by you
        </h2>
        <p className="mt-4 text-sm font-semibold tracking-[0.18em] text-[#7a7a7a] uppercase">
          Design, build, hand off
        </p>
        <p className="mt-6 text-base leading-8 text-[#444]">
          We tailor the structure to your business, then give you straightforward
          tools to edit pages, forms, and content after launch — without a rebuild
          every time copy changes.
        </p>
      </div>

      <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {serviceKinds.map((kind) => {
          const Icon = kind.icon
          return (
            <li key={kind.title}>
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
    </section>
  )
}
