import { PhoneCall } from 'lucide-react'
import { useState } from 'react'

import { useScheduleCall } from '@/components/layout/ScheduleCall'
import { usePageTitle } from '@/hooks/usePageTitle'
import { cn } from '@/lib/utils'

type Kind = 'Freelancer' | 'Skill & Trade' | 'Business Professional' | 'Shops'

const questions: { prompt: string; options: { label: string; kind: Kind }[] }[] =
  [
    {
      prompt: 'Which sounds most like you?',
      options: [
        { label: 'I work for myself', kind: 'Freelancer' },
        { label: 'People hire me for a skill or a job', kind: 'Skill & Trade' },
        { label: 'I run a practice or a firm', kind: 'Business Professional' },
        { label: 'I sell products', kind: 'Shops' },
      ],
    },
    {
      prompt: 'What should the site do first?',
      options: [
        { label: 'Show my work and how to hire me', kind: 'Freelancer' },
        { label: 'Explain services and request a visit', kind: 'Skill & Trade' },
        { label: 'Build trust and start a conversation', kind: 'Business Professional' },
        { label: 'Let people browse and buy', kind: 'Shops' },
      ],
    },
    {
      prompt: 'Who is the site for?',
      options: [
        { label: 'People hiring me directly', kind: 'Freelancer' },
        { label: 'Local customers who need a job done', kind: 'Skill & Trade' },
        { label: 'Clients choosing a specialist', kind: 'Business Professional' },
        { label: 'Shoppers', kind: 'Shops' },
      ],
    },
    {
      prompt: 'Do you need to take payment on the site?',
      options: [
        { label: 'No. A conversation is enough', kind: 'Freelancer' },
        { label: 'A deposit or a booking would help', kind: 'Skill & Trade' },
        { label: 'Not yet. Inquiries come first', kind: 'Business Professional' },
        { label: 'Yes. Products need a checkout', kind: 'Shops' },
      ],
    },
    {
      prompt: 'How do people usually find you?',
      options: [
        { label: 'By name, or a referral', kind: 'Freelancer' },
        { label: 'Searching for a local service', kind: 'Skill & Trade' },
        { label: 'Looking for a particular expertise', kind: 'Business Professional' },
        { label: 'Looking for something to buy', kind: 'Shops' },
      ],
    },
    {
      prompt: 'What would make the site feel ready?',
      options: [
        { label: 'The story and the offer are clear', kind: 'Freelancer' },
        { label: 'Services and service area are set', kind: 'Skill & Trade' },
        { label: 'The practice reads as established', kind: 'Business Professional' },
        { label: 'The shop can take an order', kind: 'Shops' },
      ],
    },
  ]

const notes: Record<Kind, string> = {
  Freelancer:
    'A personal site is the right fit. Lead with the work, say what you take on, and make hiring you obvious.',
  'Skill & Trade':
    'A service site is the right fit. Spell out the jobs you do, where you work, and how someone requests a visit.',
  'Business Professional':
    'A practice site is the right fit. Credibility, services, and a direct way to start a conversation.',
  Shops:
    'A shop is the right fit. Product pages, a clear story, and a checkout that can take an order.',
}

export function QuizPage() {
  usePageTitle('Quiz')
  const { openSchedule } = useScheduleCall()
  const [step, setStep] = useState(0)
  const [picks, setPicks] = useState<Kind[]>([])

  const finished = picks.length === questions.length
  const result = finished
    ? (Object.entries(
        picks.reduce<Record<string, number>>((counts, kind) => {
          counts[kind] = (counts[kind] ?? 0) + 1
          return counts
        }, {}),
      ).sort((a, b) => b[1] - a[1])[0][0] as Kind)
    : null

  return (
    <section className="mx-auto max-w-2xl px-6 py-16 md:py-24">
      <p className="text-center text-sm font-semibold tracking-[0.18em] text-[#7a7a7a] uppercase">
        Six questions
      </p>
      <h1 className="font-heading mt-3 text-center text-4xl text-black md:text-5xl">
        Am I website ready?
      </h1>

      {result ? (
        <div className="mt-12 border border-[#eee] px-6 py-10 text-center">
          <p className="text-sm font-semibold tracking-[0.16em] text-[#666] uppercase">
            Best fit
          </p>
          <h2 className="font-heading mt-3 text-3xl text-black">{result}</h2>
          <p className="mt-4 text-base leading-7">{notes[result]}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => openSchedule(result)}
              className="inline-flex items-center gap-2 bg-black px-5 py-3 text-[11px] font-semibold tracking-[0.16em] text-white uppercase hover:bg-[#7a7a7a]"
            >
              <PhoneCall
                className="size-3.5 shrink-0"
                strokeWidth={2}
                aria-hidden
              />
              Schedule a call
            </button>
            <button
              type="button"
              onClick={() => {
                setPicks([])
                setStep(0)
              }}
              className="border border-black px-5 py-3 text-[11px] font-semibold tracking-[0.16em] text-black uppercase"
            >
              Retake
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-12">
          <p className="text-sm text-[#999]">
            {step + 1} / {questions.length}
          </p>
          <h2 className="font-display mt-3 text-2xl font-bold text-black">
            {questions[step].prompt}
          </h2>
          <ul className="mt-6 space-y-3">
            {questions[step].options.map((option) => (
              <li key={option.label}>
                <button
                  type="button"
                  onClick={() => {
                    const next = [...picks, option.kind]
                    setPicks(next)
                    setStep((current) => current + 1)
                  }}
                  className={cn(
                    'w-full border border-[#eee] px-4 py-4 text-left text-sm text-black transition-colors hover:border-black',
                  )}
                >
                  {option.label}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
