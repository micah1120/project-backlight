import { ClipboardList, Code2, DraftingCompass, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

const roles: {
  title: string
  text: string
  icon: LucideIcon
}[] = [
  {
    title: 'Project Manager',
    text: 'From first call to final milestone, Micah keeps your timeline, scope, and budget on track with clear, honest communication.',
    icon: ClipboardList,
  },
  {
    title: 'Lead Designer',
    text: "Every project starts with Micah's eye for layout, type, and visual hierarchy, so your site looks premium and converts.",
    icon: DraftingCompass,
  },
  {
    title: 'Lead Developer',
    text: 'Micah oversees all code written, builds fast, mobile-first, secure websites that hold up long after launch.',
    icon: Code2,
  },
]

const ownerParagraphs = [
  'Founder, lead designer, developer, and project manager of Project Backlight — and a proud father, husband, musician, and part-time realtor who grew up right here in Sonoma County.',
  'I started Project Backlight to give small businesses the kind of website I’d want for my own — clean, fast, built to bring in real leads — without the agency price tag or the runaround.',
  'With an extensive background in web development, I personally design, build, and manage every project from start to finish. When you work with this studio, you’re working directly with me — no account managers, no hand-offs, no surprises.',
  'I grew up in Sonoma County, and the Northern California coast is home. That local roots-and-community mindset shapes how I run this business: honest pricing, real conversations, and work I’m proud to put my name on.',
] as const

const beyondParagraphs = [
  'When I’m not building websites, I’m with my family — being a dad and a husband comes first. I’m a lifelong musician; you’ll usually find a guitar within reach. And I stay connected to the community as a part-time realtor, which keeps me close to the local businesses and neighborhoods I serve online.',
  'It all feeds the same thing: a genuine understanding of what local people and small businesses need to grow.',
] as const

function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="font-display text-xs font-bold tracking-[0.22em] text-[#7a7a7a] uppercase sm:text-sm">
      {children}
    </p>
  )
}

export function ThreeRolesSection() {
  return (
    <section className="bg-white px-6 pt-20 pb-16 md:pt-24 md:pb-20">
      <div className="mx-auto max-w-6xl">
        <h2 className="font-heading text-3xl text-black sm:text-4xl md:text-[2.75rem] md:leading-tight">
          One person. Three roles.
        </h2>
        <ul className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8 lg:gap-12">
          {roles.map((role) => {
            const Icon = role.icon
            return (
            <li key={role.title} className="border-t border-[#eee] pt-6">
              <Icon
                className="size-8 text-[#111]"
                strokeWidth={1.5}
                aria-hidden
              />
              <h3 className="font-heading mt-4 text-2xl text-black md:text-[1.75rem]">
                {role.title}
              </h3>
              <p className="mt-4 text-base leading-8">{role.text}</p>
            </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

export function MeetOwnerSection() {
  return (
    <section className="bg-white px-6 pt-16 pb-8 md:pt-20 md:pb-10">
      <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] md:items-start md:gap-12 lg:gap-16">
        <div className="mx-auto w-full max-w-md md:mx-0 md:max-w-none">
          <img
            src="/about/micah-portrait.png"
            alt="Micah, founder of Project Backlight"
            className="aspect-[3/4] w-full rounded-2xl object-cover object-[center_20%] shadow-[0_10px_30px_rgba(0,0,0,0.08)]"
          />
          <p className="mt-5 text-center text-sm leading-6 font-medium text-black">
            Project Manager, Lead Designer, Full Stack Developer
          </p>
        </div>
        <div>
          <Eyebrow>Meet the owner</Eyebrow>
          <h2 className="font-heading mt-4 text-4xl text-black sm:text-5xl md:text-[3.25rem] md:leading-[1.1]">
            Hi, I&apos;m Micah.
          </h2>
          <div className="mt-8 space-y-6 text-base leading-8">
            {ownerParagraphs.map((paragraph) => (
              <p key={paragraph.slice(0, 32)}>{paragraph}</p>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export function BeyondKeyboardSection() {
  return (
    <section className="bg-white px-6 pt-8 pb-16 md:pt-12 md:pb-24">
      <div className="mx-auto max-w-3xl text-center">
        <Eyebrow>Beyond the keyboard</Eyebrow>
        <h2 className="font-heading mt-4 text-4xl text-black sm:text-5xl md:text-[3.25rem] md:leading-tight">
          A life outside the code.
        </h2>
        <img
          src="/about/life-outside.jpg"
          alt="Micah with family — wedding, together in the car, and with his son"
          className="mt-8 w-full rounded-2xl object-cover shadow-[0_10px_30px_rgba(0,0,0,0.08)]"
          loading="lazy"
          decoding="async"
        />
        <div className="mt-8 space-y-6 text-base leading-8">
          {beyondParagraphs.map((paragraph) => (
            <p key={paragraph.slice(0, 32)}>{paragraph}</p>
          ))}
        </div>
      </div>
    </section>
  )
}