import { PhoneCall, X } from 'lucide-react'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useState,
  type ReactNode,
} from 'react'
import { createPortal } from 'react-dom'

import { useScheduleCall } from '@/components/layout/ScheduleCall'
import { type ServiceType } from '@/data/serviceKinds'
import { cn } from '@/lib/utils'

type Fit = ServiceType

type ManagementPref = 'self' | 'team' | 'studio'

type ReadyQuestion = {
  prompt: string
  options: {
    label: string
    score: number
    management?: ManagementPref
  }[]
}

type FitQuestion = {
  prompt: string
  options: { label: string; fit: Fit }[]
}

const readyQuestions: ReadyQuestion[] = [
  {
    prompt: 'Do you know what you want the site to do?',
    options: [
      { label: 'Yes. The goal is clear.', score: 2 },
      { label: 'Mostly. A few decisions are still open.', score: 1 },
      { label: 'Not yet. I need help deciding.', score: 0 },
    ],
  },
  {
    prompt: 'Do you have what the site needs to show?',
    options: [
      { label: 'Name, offer, and a way to reach me.', score: 2 },
      { label: 'Some of it. Photos or copy still need work.', score: 1 },
      { label: 'I am starting from scratch.', score: 0 },
    ],
  },
  {
    prompt: 'Do you know who the site is for?',
    options: [
      { label: 'I can name the people I want to reach.', score: 2 },
      { label: 'I have a rough idea.', score: 1 },
      { label: 'Not yet.', score: 0 },
    ],
  },
  {
    prompt: 'How soon do you want it live?',
    options: [
      { label: 'I have a date in mind.', score: 2 },
      { label: 'Sometime in the next few months.', score: 1 },
      { label: 'I am exploring.', score: 0 },
    ],
  },
  {
    prompt: 'Who will keep the site updated after launch?',
    options: [
      {
        label: "I'm ready to manage the website myself.",
        score: 2,
        management: 'self',
      },
      {
        label: 'Someone on my team is the designated manager.',
        score: 2,
        management: 'team',
      },
      {
        label: "I'd like Project Backlight to help with updates.",
        score: 1,
        management: 'studio',
      },
    ],
  },
]

const fitQuestions: FitQuestion[] = [
  {
    prompt: 'Which sounds most like the work?',
    options: [
      { label: 'I work for myself', fit: 'Freelancer' },
      { label: 'People hire me for a skill or a job', fit: 'Skill & Trade' },
      { label: 'I run a practice or a firm', fit: 'Business Professional' },
      { label: 'I sell products', fit: 'Shops' },
      { label: 'I run a café, restaurant, or food brand', fit: 'Food' },
      { label: 'I run a studio, clinic, or wellness practice', fit: 'Health & Wellness' },
      { label: 'I lead a club, nonprofit, or association', fit: 'Organizations' },
      { label: 'I market homes, land, or property', fit: 'Real Estate' },
      { label: 'I run a stay, winery, or event venue', fit: 'Hospitality & Venues' },
    ],
  },
  {
    prompt: 'What should the site do first?',
    options: [
      { label: 'Show the work and how to hire me', fit: 'Freelancer' },
      { label: 'Explain services and request a visit', fit: 'Skill & Trade' },
      { label: 'Build trust and start a conversation', fit: 'Business Professional' },
      { label: 'Let people browse and buy', fit: 'Shops' },
      { label: 'Make the menu, hours, and reservations obvious', fit: 'Food' },
      { label: 'Book sessions and explain care clearly', fit: 'Health & Wellness' },
      { label: 'Share mission, events, and ways to join', fit: 'Organizations' },
      { label: 'Show listings and capture serious leads', fit: 'Real Estate' },
      { label: 'Sell the experience and take reservations', fit: 'Hospitality & Venues' },
    ],
  },
  {
    prompt: 'Do you need to take payment on the site?',
    options: [
      { label: 'No. A conversation is enough', fit: 'Freelancer' },
      { label: 'A deposit or a booking would help', fit: 'Skill & Trade' },
      { label: 'Not yet. Inquiries come first', fit: 'Business Professional' },
      { label: 'Yes. Products need a checkout', fit: 'Shops' },
      { label: 'Reservations or catering inquiries first', fit: 'Food' },
      { label: 'Packages or session deposits would help', fit: 'Health & Wellness' },
      { label: 'Donations or dues matter', fit: 'Organizations' },
      { label: 'Lead forms first; fees offline', fit: 'Real Estate' },
      { label: 'Deposits for tours or private events', fit: 'Hospitality & Venues' },
    ],
  },
  {
    prompt: 'How do people usually find you?',
    options: [
      { label: 'By name, or a referral', fit: 'Freelancer' },
      { label: 'Searching for a local service', fit: 'Skill & Trade' },
      { label: 'Looking for a particular expertise', fit: 'Business Professional' },
      { label: 'Looking for something to buy', fit: 'Shops' },
      { label: 'Hungry nearby, or planning an event', fit: 'Food' },
      { label: 'Searching for care or a class nearby', fit: 'Health & Wellness' },
      { label: 'Cause, event, or member referral', fit: 'Organizations' },
      { label: 'MLS-adjacent search or agent brand', fit: 'Real Estate' },
      { label: 'Trip planning or local events', fit: 'Hospitality & Venues' },
    ],
  },
  {
    prompt: 'What would make the site feel right?',
    options: [
      { label: 'The story and the offer are clear', fit: 'Freelancer' },
      { label: 'Services and the area you cover are set', fit: 'Skill & Trade' },
      { label: 'The practice reads as established', fit: 'Business Professional' },
      { label: 'The shop can take an order', fit: 'Shops' },
      { label: 'The menu and the location are easy to find', fit: 'Food' },
      { label: 'Booking and policies are easy to trust', fit: 'Health & Wellness' },
      { label: 'Events and impact are up to date', fit: 'Organizations' },
      { label: 'Listings read clear and current', fit: 'Real Estate' },
      { label: 'The vibe matches the visit', fit: 'Hospitality & Venues' },
    ],
  },
]

const questions = [
  ...readyQuestions.map((question) => ({ ...question, group: 'ready' as const })),
  ...fitQuestions.map((question) => ({ ...question, group: 'fit' as const })),
]

const fitNotes: Record<Fit, string> = {
  Freelancer:
    'A personal site fits. Lead with the work, say what you take on, and make hiring you obvious.',
  'Skill & Trade':
    'A service site fits. Spell out the jobs you do, where you work, and how someone requests a visit.',
  'Business Professional':
    'A practice site fits. Credibility, the services, and a direct way to start a conversation.',
  Shops:
    'A shop fits. Up to 15 products: our stack with Stripe and a simple admin. Larger catalogs: Shopify with your branding.',
  Food: 'A food site fits. Lead with the menu, the story, the hours, and a clear way to book or order.',
  'Health & Wellness':
    'A wellness site fits. Services, team, policies, and scheduling clients can complete without phone tag.',
  Organizations:
    'An organization site fits. Mission, events, giving or membership, and a directory members can use.',
  'Real Estate':
    'A property marketing site fits. Listings or areas you serve, trust signals, and strong lead capture.',
  'Hospitality & Venues':
    'A hospitality site fits. Atmosphere, packages, reservations, and a path for private events.',
}

function readinessCopy(score: number) {
  if (score >= 6) {
    return {
      title: "You're ready to start",
      text: 'You know the goal, who it is for, and what you can put on the site.',
    }
  }
  if (score >= 3) {
    return {
      title: "You're close",
      text: 'A short call can fill the gaps before we build.',
    }
  }
  return {
    title: 'A conversation first',
    text: "We'll sort the offer and the audience before a site goes up.",
  }
}

type QuizContextValue = {
  openQuiz: () => void
}

const QuizContext = createContext<QuizContextValue | null>(null)

export function useQuiz() {
  const value = useContext(QuizContext)
  if (!value) throw new Error('useQuiz must be used within QuizProvider')
  return value
}

export function QuizProvider({ children }: { children: ReactNode }) {
  const { openSchedule } = useScheduleCall()
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState(0)
  const [scores, setScores] = useState<number[]>([])
  const [fits, setFits] = useState<Fit[]>([])
  const [managementPref, setManagementPref] = useState<ManagementPref | null>(
    null,
  )
  const titleId = useId()

  const openQuiz = useCallback(() => {
    setStep(0)
    setScores([])
    setFits([])
    setManagementPref(null)
    setOpen(true)
  }, [])

  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  const finished = scores.length === readyQuestions.length && fits.length === fitQuestions.length
  const readiness = finished
    ? readinessCopy(scores.reduce((sum, score) => sum + score, 0))
    : null
  const recommendation = finished
    ? (Object.entries(
        fits.reduce<Record<string, number>>((counts, fit) => {
          counts[fit] = (counts[fit] ?? 0) + 1
          return counts
        }, {}),
      ).sort((a, b) => b[1] - a[1])[0][0] as Fit)
    : null

  const answer = (choice: {
    score?: number
    fit?: Fit
    management?: ManagementPref
  }) => {
    if (choice.score !== undefined) {
      setScores((current) => [...current, choice.score!])
    }
    if (choice.management) setManagementPref(choice.management)
    if (choice.fit) setFits((current) => [...current, choice.fit!])
    setStep((current) => current + 1)
  }

  const managementNote =
    managementPref === 'self'
      ? 'We’ll set you up with a CMS or client portal you can run without us on every edit.'
      : managementPref === 'team'
        ? 'We’ll train your designated person and document how your team updates the site.'
        : managementPref === 'studio'
          ? 'Our optional Essentials and Growth care plans keep Project Backlight on call after launch.'
          : null

  return (
    <QuizContext.Provider value={{ openQuiz }}>
      {children}
      {open
        ? createPortal(
            <div className="fixed inset-0 z-[80] overflow-y-auto overscroll-contain bg-black/55">
              <button
                type="button"
                aria-label="Close quiz"
                className="absolute inset-0 min-h-full w-full cursor-default"
                onMouseDown={() => setOpen(false)}
              />
              <div className="relative flex min-h-full items-start justify-center px-4 py-8 sm:px-6 sm:pb-12 sm:pt-10">
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                className="relative z-10 mb-8 w-full max-w-lg rounded-2xl bg-white px-6 py-7 text-[#666] shadow-[0_20px_50px_rgba(0,0,0,0.18)] sm:px-8 sm:py-8"
              >
                <button
                  type="button"
                  aria-label="Close"
                  onClick={() => setOpen(false)}
                  className="absolute top-4 right-4 text-black"
                >
                  <X className="size-5" strokeWidth={1.5} />
                </button>

                <p className="text-[11px] font-semibold tracking-[0.16em] text-[#7a7a7a] uppercase">
                  Am I website ready?
                </p>
                <h2
                  id={titleId}
                  className="font-heading mt-2 pr-8 text-3xl text-black"
                >
                  {readiness ? readiness.title : 'A short quiz'}
                </h2>

                {readiness && recommendation ? (
                  <div className="mt-5">
                    <p className="text-sm leading-6">{readiness.text}</p>
                    <p className="mt-6 text-[11px] font-semibold tracking-[0.16em] text-black uppercase">
                      A site that fits
                    </p>
                    <p className="font-heading mt-2 text-2xl text-black">
                      {recommendation}
                    </p>
                    <p className="mt-2 text-sm leading-6">
                      {fitNotes[recommendation]}
                    </p>
                    {managementNote ? (
                      <p className="mt-4 text-sm leading-6 text-[#555]">
                        {managementNote}
                      </p>
                    ) : null}
                    <div className="mt-8 flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setOpen(false)
                          openSchedule(recommendation)
                        }}
                        className="inline-flex items-center gap-2 bg-black px-5 py-3 text-[11px] font-semibold tracking-[0.16em] text-white uppercase hover:bg-[#7a7a7a]"
                      >
                        <PhoneCall className="size-3.5" strokeWidth={2} aria-hidden />
                        Schedule a call
                      </button>
                      <button
                        type="button"
                        onClick={openQuiz}
                        className="border border-black px-5 py-3 text-[11px] font-semibold tracking-[0.16em] text-black uppercase"
                      >
                        Retake
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="mt-5">
                    <p className="text-sm text-[#999]">
                      {step + 1} of {questions.length}
                    </p>
                    <h3 className="font-display mt-3 text-xl font-bold text-black">
                      {questions[step].prompt}
                    </h3>
                    <ul className="mt-5 space-y-2">
                      {questions[step].options.map((option) => (
                        <li key={option.label}>
                          <button
                            type="button"
                            onClick={() =>
                              answer(
                                'score' in option
                                  ? {
                                      score: option.score,
                                      management:
                                        'management' in option
                                          ? option.management
                                          : undefined,
                                    }
                                  : { fit: option.fit },
                              )
                            }
                            className={cn(
                              'w-full border border-[#eee] px-4 py-3.5 text-left text-sm text-black transition-colors hover:border-black',
                            )}
                          >
                            {option.label}
                          </button>
                        </li>
                      ))}
                    </ul>
                    {step > 0 ? (
                      <button
                        type="button"
                        onClick={() => {
                          const current = questions[step - 1]
                          if (current.group === 'ready') {
                            setScores((items) => items.slice(0, -1))
                            if (
                              step - 1 === readyQuestions.length - 1 &&
                              managementPref
                            ) {
                              setManagementPref(null)
                            }
                          } else {
                            setFits((items) => items.slice(0, -1))
                          }
                          setStep((currentStep) => currentStep - 1)
                        }}
                        className="mt-5 text-[11px] font-semibold tracking-[0.16em] text-black uppercase"
                      >
                        Back
                      </button>
                    ) : null}
                  </div>
                )}
              </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </QuizContext.Provider>
  )
}
