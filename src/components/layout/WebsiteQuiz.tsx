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

import { useModalOverlayScrollReset } from '@/components/layout/ModalScrollHint'
import { useScheduleCall } from '@/components/layout/ScheduleCall'
import {
  jumboButtonClassName,
  jumboButtonOutlineClassName,
} from '@/lib/jumboButton'
import { cn } from '@/lib/utils'
import {
  saveWebsiteQuizSnapshot,
  submitQuizLead,
  type WebsiteQuizSnapshot,
} from '@/lib/websiteQuiz'

type PrepTopic = 'website' | 'logo' | 'content' | 'timeline' | 'budget' | 'tools'

type PrepQuestion = {
  topic: PrepTopic
  prompt: string
  gap: string
  options: { label: string; score: number }[]
}

const questions: PrepQuestion[] = [
  {
    topic: 'website',
    prompt: 'Do you already have a website?',
    gap: 'your current website',
    options: [
      { label: 'Yes, and I know what should change.', score: 2 },
      { label: 'Yes, but I need help deciding what to keep.', score: 1 },
      { label: 'Not yet.', score: 2 },
    ],
  },
  {
    topic: 'logo',
    prompt: 'Do you have a logo?',
    gap: 'a logo',
    options: [
      { label: 'Yes, plus the colors I want to use.', score: 2 },
      { label: 'I have a name. The logo is still in progress.', score: 1 },
      { label: 'Not yet.', score: 0 },
    ],
  },
  {
    topic: 'content',
    prompt: 'Is the content ready?',
    gap: 'pages, photos, and copy',
    options: [
      { label: 'Pages, photos, and the words are ready.', score: 2 },
      { label: 'I have the facts. Copy or photos still need work.', score: 1 },
      { label: 'I need help gathering what goes on the site.', score: 0 },
    ],
  },
  {
    topic: 'timeline',
    prompt: 'Do you have a timeline?',
    gap: 'a launch date',
    options: [
      { label: 'I have a date in mind.', score: 2 },
      { label: 'Sometime in the next couple of months.', score: 1 },
      { label: 'No date yet. I am still exploring.', score: 0 },
    ],
  },
  {
    topic: 'budget',
    prompt: 'Are you ready financially?',
    gap: 'a budget',
    options: [
      { label: 'I have a budget set aside.', score: 2 },
      { label: 'I can commit once I see the number.', score: 1 },
      { label: 'I need to understand the cost first.', score: 0 },
    ],
  },
  {
    topic: 'tools',
    prompt: 'Do you already use other services?',
    gap: 'which tools should stay',
    options: [
      { label: 'Yes. Email, booking, payments, or a shop I want to keep.', score: 2 },
      { label: 'A few, and I am not sure what should stay.', score: 1 },
      { label: 'No. I am starting fresh.', score: 2 },
    ],
  },
]

function joinList(items: string[]) {
  if (items.length <= 1) return items[0] ?? ''
  if (items.length === 2) return `${items[0]} and ${items[1]}`
  return `${items.slice(0, -1).join(', ')}, and ${items[items.length - 1]}`
}

function readinessCopy(score: number, gaps: string[]) {
  const open = joinList(gaps)
  if (score >= 10) {
    return {
      title: "You're ready to start",
      text: open
        ? `The important pieces are in place. I can settle ${open} once the project is underway.`
        : 'Your website, logo, content, timeline, budget, and tools are sorted. I can start.',
    }
  }
  if (score >= 6) {
    return {
      title: "You're close",
      text: `A short call can settle ${open}.`,
    }
  }
  return {
    title: 'A conversation first',
    text: `I'll sort ${open} before a build starts.`,
  }
}

type QuizAnswer = {
  prompt: string
  answer: string
  score: number
  gap: string
}

type LeadFields = {
  name: string
  email: string
}

type QuizPhase = 'questions' | 'results'

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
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
  const [phase, setPhase] = useState<QuizPhase>('questions')
  const [step, setStep] = useState(0)
  const overlayRef = useModalOverlayScrollReset(open, `${phase}-${step}`)
  const [lead, setLead] = useState<LeadFields>({ name: '', email: '' })
  const [leadError, setLeadError] = useState<string | null>(null)
  const [leadSent, setLeadSent] = useState(false)
  const [answers, setAnswers] = useState<QuizAnswer[]>([])
  const [snapshot, setSnapshot] = useState<WebsiteQuizSnapshot | null>(null)
  const titleId = useId()

  const resetQuiz = useCallback(() => {
    setPhase('questions')
    setStep(0)
    setLead({ name: '', email: '' })
    setLeadError(null)
    setLeadSent(false)
    setAnswers([])
    setSnapshot(null)
  }, [])

  const openQuiz = useCallback(() => {
    resetQuiz()
    setOpen(true)
  }, [resetQuiz])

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

  useEffect(() => {
    if (answers.length !== questions.length) return
    const scores = answers.map((item) => item.score)
    const total = scores.reduce((sum, score) => sum + score, 0)
    const readiness = readinessCopy(
      total,
      questions.filter((_, index) => scores[index] < 2).map((question) => question.gap),
    )
    setSnapshot({
      name: '',
      email: '',
      totalScore: total,
      readinessTitle: readiness.title,
      readinessText: readiness.text,
      answers: answers.map(({ prompt, answer: chosen }) => ({
        prompt,
        answer: chosen,
      })),
      completedAt: new Date().toISOString(),
    })
    setPhase('results')
  }, [answers])

  const submitLead = () => {
    if (!snapshot || leadSent) return false
    const name = lead.name.trim()
    const email = lead.email.trim()
    if (!name) {
      setLeadError('Name is required.')
      return false
    }
    if (!isValidEmail(email)) {
      setLeadError('Enter a valid email.')
      return false
    }
    const nextSnapshot: WebsiteQuizSnapshot = {
      ...snapshot,
      name,
      email,
      completedAt: new Date().toISOString(),
    }
    setLeadError(null)
    setLeadSent(true)
    setSnapshot(nextSnapshot)
    saveWebsiteQuizSnapshot(nextSnapshot)
    void submitQuizLead(nextSnapshot)
    return true
  }

  const answer = (option: { label: string; score: number }) => {
    const question = questions[step]
    setAnswers((current) => [
      ...current,
      {
        prompt: question.prompt,
        answer: option.label,
        score: option.score,
        gap: question.gap,
      },
    ])
    setStep((current) => current + 1)
  }

  const backFromQuestion = () => {
    if (step === 0) return
    setAnswers((items) => items.slice(0, -1))
    setStep((currentStep) => currentStep - 1)
  }

  const readiness = phase === 'results' ? snapshot : null

  return (
    <QuizContext.Provider value={{ openQuiz }}>
      {children}
      {open
        ? createPortal(
            <div
              ref={overlayRef}
              className="fixed inset-0 z-[80] overflow-y-auto overscroll-contain bg-black/55"
            >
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
                  <h2 id={titleId} className="font-heading mt-2 pr-8 text-3xl text-black">
                    {readiness ? readiness.readinessTitle : 'Six quick questions'}
                  </h2>

                  {readiness ? (
                    <div className="mt-5">
                      <p className="text-sm leading-6">{readiness.readinessText}</p>
                      {leadSent ? (
                        <p className="mt-6 text-sm leading-6 text-black">
                          Thanks, {readiness.name.trim().split(' ')[0]}. I&apos;ll follow up
                          at {readiness.email}.
                        </p>
                      ) : (
                        <form
                          className="mt-6"
                          onSubmit={(event) => {
                            event.preventDefault()
                            submitLead()
                          }}
                        >
                          <p className="text-left text-sm leading-6">
                            Leave your name and email and I&apos;ll follow up.
                          </p>
                          <div className="mt-4 space-y-4">
                            <label className="block text-left">
                              <span className="text-[11px] font-semibold tracking-[0.14em] text-black uppercase">
                                Name
                              </span>
                              <input
                                type="text"
                                autoComplete="name"
                                value={lead.name}
                                onChange={(event) =>
                                  setLead((current) => ({
                                    ...current,
                                    name: event.target.value,
                                  }))
                                }
                                className="mt-2 w-full border border-[#eee] px-4 py-3 text-sm text-black outline-none focus:border-black"
                              />
                            </label>
                            <label className="block text-left">
                              <span className="text-[11px] font-semibold tracking-[0.14em] text-black uppercase">
                                Email
                              </span>
                              <input
                                type="email"
                                autoComplete="email"
                                value={lead.email}
                                onChange={(event) =>
                                  setLead((current) => ({
                                    ...current,
                                    email: event.target.value,
                                  }))
                                }
                                className="mt-2 w-full border border-[#eee] px-4 py-3 text-sm text-black outline-none focus:border-black"
                              />
                            </label>
                          </div>
                          {leadError ? (
                            <p className="mt-3 text-left text-sm text-[#b00020]">
                              {leadError}
                            </p>
                          ) : null}
                          <button
                            type="submit"
                            className={jumboButtonClassName('mt-6')}
                          >
                            Send
                          </button>
                        </form>
                      )}
                      <div className="mt-8 flex flex-col gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            const started =
                              lead.name.trim().length > 0 || lead.email.trim().length > 0
                            if (!leadSent && started && !submitLead()) return
                            const quiz = snapshot
                              ? {
                                  ...snapshot,
                                  name: lead.name.trim(),
                                  email: lead.email.trim(),
                                }
                              : readiness
                            setOpen(false)
                            openSchedule(undefined, {
                              attachQuote: false,
                              quiz,
                            })
                          }}
                          className={jumboButtonClassName()}
                        >
                          <PhoneCall className="size-3.5" strokeWidth={2} aria-hidden />
                          Schedule a call
                        </button>
                        <button
                          type="button"
                          onClick={openQuiz}
                          className={jumboButtonOutlineClassName()}
                        >
                          Retake
                        </button>
                      </div>
                    </div>
                  ) : answers.length >= questions.length ? (
                    <p className="mt-5 text-sm leading-6">Preparing your result…</p>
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
                              onClick={() => answer(option)}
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
                          onClick={backFromQuestion}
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