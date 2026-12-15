import {
  Handshake,
  Heart,
  MapPin,
  PenLine,
  Smartphone,
  Target,
  UserRound,
  Zap,
  type LucideIcon,
} from 'lucide-react'
import { Link } from 'react-router-dom'

import { useStartProject } from '@/components/layout/StartProject'
import { siteConfig } from '@/config/site'
import { useScrollSpyFade } from '@/hooks/useScrollSpyFade'

const mission =
  'My main purpose is to give small businesses professional web tools without the agency runaround: clear pricing, honest timelines, and one person responsible from first call to launch.'

const identity: { title: string; text: string; icon: LucideIcon }[] = [
  {
    title: 'What I do',
    text: 'A web and app studio based in Sonoma County. I design and ship fast, mobile-first sites—with catalogs, storefronts, bookings, checkout, and an admin dashboard you can actually use after go-live.',
    icon: Smartphone,
  },
  {
    title: 'Who I serve',
    text: 'Trades, practices, shops, food, and creative businesses nearby and across the Bay — anyone who outgrew templates but is not ready for a big agency.',
    icon: Heart,
  },
  {
    title: 'How I work',
    text: 'You work directly with me — designer, developer, and project lead. No account managers, no surprise hand-offs.',
    icon: UserRound,
  },
]

const pillars: { label: string; detail: string; icon: LucideIcon }[] = [
  {
    label: 'You stay in control',
    detail: 'Log in to your dashboard to edit copy, products, and images without filing a ticket.',
    icon: PenLine,
  },
  {
    label: 'Built to perform',
    detail: 'Lean code, strong SEO basics, and layouts that convert.',
    icon: Zap,
  },
  {
    label: 'Rooted here',
    detail: 'North Bay roots — real conversations and fair pricing.',
    icon: MapPin,
  },
  {
    label: 'Partners, not vendors',
    detail: 'Scope and milestones stay transparent the whole way.',
    icon: Handshake,
  },
]

function SectionEyebrow({
  children,
  light,
}: {
  children: string
  light?: boolean
}) {
  return (
    <p
      className={
        light
          ? 'text-[11px] font-semibold tracking-[0.2em] text-white/55 uppercase'
          : 'text-[11px] font-semibold tracking-[0.2em] text-[#7a7a7a] uppercase'
      }
    >
      {children}
    </p>
  )
}

export function AboutPurposeSection() {
  const ref = useScrollSpyFade<HTMLElement>()

  return (
    <section ref={ref} className="bg-white px-6 pt-16 pb-14 md:pt-20 md:pb-16">
      <div className="spy-fade mx-auto flex max-w-3xl flex-col items-center text-center">
        <SectionEyebrow>About the studio</SectionEyebrow>
        <h2 className="font-heading mt-3 text-4xl text-black sm:text-5xl">
          {siteConfig.name}
        </h2>
        <p className="mt-4 text-base leading-8 text-[#444]">{siteConfig.tagline}</p>
        <img
          src="/about/studio-desk.jpg?v=24"
          alt="Developer's home office: trestle desk, iMac with code and a shopping site, laptop open to email"
          className="mt-10 aspect-[16/9] w-full rounded-2xl object-cover shadow-[0_12px_40px_rgba(0,0,0,0.12)]"
        />
      </div>
    </section>
  )
}

export function AboutIdentitySection() {
  const cardsRef = useScrollSpyFade<HTMLUListElement>()

  return (
    <section className="border-t border-[#f0f0f0] bg-white px-6 py-16 md:py-20">
      <div className="mx-auto max-w-6xl">
        <ul ref={cardsRef} className="grid gap-6 md:grid-cols-3">
          {identity.map((item) => {
            const Icon = item.icon
            return (
              <li
                key={item.title}
                className="spy-fade rounded-2xl border border-[#eee] bg-[#fafafa] px-6 py-8"
              >
                <Icon className="size-8 text-black" strokeWidth={1.5} aria-hidden />
                <h3 className="font-heading mt-5 text-xl text-black">{item.title}</h3>
                <p className="mt-3 text-base leading-7 text-[#555]">{item.text}</p>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

export function AboutMissionSection() {
  const ref = useScrollSpyFade<HTMLElement>()

  return (
    <section ref={ref} className="bg-black px-6 py-16 text-white md:py-20">
      <div className="spy-fade mx-auto flex max-w-3xl flex-col items-center text-center">
        <div className="flex size-14 items-center justify-center rounded-2xl border border-white/15 bg-white/5">
          <Target className="size-7 text-white" strokeWidth={1.5} aria-hidden />
        </div>
        <SectionEyebrow light>My purpose</SectionEyebrow>
        <h2 className="font-heading mt-3 text-3xl sm:text-4xl">Why I do this</h2>
        <p className="mt-6 text-lg leading-8 text-white/85 md:text-xl md:leading-9">
          {mission}
        </p>
        <p className="mt-6 max-w-xl text-sm leading-7 text-white/60">
          {siteConfig.description}
        </p>
      </div>
    </section>
  )
}

export function AboutPillarsSection() {
  const cardsRef = useScrollSpyFade<HTMLUListElement>()

  return (
    <section className="bg-white px-6 py-16 md:py-20">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-xl text-center">
          <SectionEyebrow>What you can expect</SectionEyebrow>
          <h2 className="font-heading mt-3 text-3xl text-black sm:text-4xl">
            Simple promises
          </h2>
        </div>
        <ul
          ref={cardsRef}
          className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          {pillars.map((item) => {
            const Icon = item.icon
            return (
              <li
                key={item.label}
                className="spy-fade rounded-2xl border border-[#eee] px-5 py-6"
              >
                <Icon className="size-6 text-black" strokeWidth={1.5} aria-hidden />
                <p className="font-heading mt-4 text-lg text-black">{item.label}</p>
                <p className="mt-2 text-sm leading-6 text-[#555]">{item.detail}</p>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

export function AboutFounderSection() {
  const { openProject } = useStartProject()
  const ref = useScrollSpyFade<HTMLElement>()

  return (
    <section
      ref={ref}
      className="border-t border-[#f0f0f0] bg-white px-6 pt-16 pb-20 md:pt-20 md:pb-24"
    >
      <div className="spy-fade mx-auto grid max-w-6xl gap-10 md:grid-cols-[minmax(0,220px)_1fr] md:items-center md:gap-14">
        <img
          src="/about/micah-portrait.png"
          alt="Micah, founder of Project Backlight"
          className="mx-auto aspect-square w-full max-w-[220px] rounded-2xl object-cover object-[center_20%] shadow-[0_10px_30px_rgba(0,0,0,0.08)] md:mx-0"
        />
        <div>
          <SectionEyebrow>The person behind the studio</SectionEyebrow>
          <h2 className="font-heading mt-3 text-3xl text-black sm:text-4xl">
            Hi, I&apos;m Micah.
          </h2>
          <p className="mt-5 text-base leading-8 text-[#444]">
            I started {siteConfig.name} in Sonoma County to give local businesses
            sites I&apos;d want for my own — fast, clean, and easy to run — with one
            direct line to the person building it.
          </p>
          <p className="mt-4 text-base leading-8 text-[#444]">
            Ready to see what I build?{' '}
            <button
              type="button"
              onClick={() => openProject()}
              className="cursor-pointer text-black underline underline-offset-4"
            >
              Build your quote
            </button>{' '}
            or browse{' '}
            <Link to="/portfolio" className="text-black underline underline-offset-4">
              client work
            </Link>
            , or{' '}
            <Link to="/contact" className="text-black underline underline-offset-4">
              say hello
            </Link>
            .
          </p>
        </div>
      </div>
    </section>
  )
}