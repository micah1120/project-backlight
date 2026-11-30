import { serviceKinds } from '@/data/serviceKinds'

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
          Custom sites you can run day to day
        </h2>
        <p className="mt-4 text-sm font-semibold tracking-[0.18em] text-[#7a7a7a] uppercase">
          Design, build, and hand over with easy management
        </p>
        <p className="mt-6 text-base leading-8">
          Project Backlight designs and builds the site your business actually
          needs — then sets you up to maintain it. Whether you&apos;re a
          freelancer, a trade, a café or restaurant, a professional practice, or
          a shop, you get a
          tailored structure plus straightforward tools to edit pages, forms, and
          content after launch.
        </p>
      </div>

      <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {serviceKinds.map((kind) => {
          const Icon = kind.icon
          return (
            <li
              key={kind.title}
              className="rounded-2xl bg-white px-5 py-6 text-left shadow-[0_10px_30px_rgba(0,0,0,0.08)]"
            >
              <Icon className="size-8 text-[#111]" strokeWidth={1.5} aria-hidden />
              <h3 className="font-display mt-4 text-lg font-bold text-black">
                {kind.title}
              </h3>
              <p className="mt-2 text-sm leading-6">{kind.text}</p>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
