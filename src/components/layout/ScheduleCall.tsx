import { zodResolver } from '@hookform/resolvers/zod'
import { X } from 'lucide-react'
import {
  createContext,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { createPortal } from 'react-dom'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'

import { useModalOverlayScrollReset } from '@/components/layout/ModalScrollHint'
import { formatUsd } from '@/data/projectPricing'
import { serviceTypes, type ServiceType } from '@/data/serviceKinds'
import {
  inquiryToQuoteSnapshot,
  loadProjectInquiry,
} from '@/lib/projectInquiry'
import {
  buildScheduleQuestionFromQuote,
  submitScheduleCallRequest,
  type ScheduleCallQuoteSnapshot,
} from '@/lib/scheduleCallSubmit'
import {
  buildScheduleQuestionFromQuiz,
  type WebsiteQuizSnapshot,
} from '@/lib/websiteQuiz'
import { jumboButtonClassName } from '@/lib/jumboButton'
import { cn } from '@/lib/utils'

export type { ServiceType } from '@/data/serviceKinds'

const times = ['9:00 AM', '10:30 AM', '1:00 PM', '2:30 PM', '4:00 PM']

const scheduleSchema = z.object({
  name: z.string().trim().min(1, 'Name is required'),
  email: z.email({ message: 'Enter a valid email' }),
  service: z
    .string()
    .refine(
      (value) => (serviceTypes as readonly string[]).includes(value),
      'Choose a service type',
    ),
  date: z.string().min(1, 'Choose a day'),
  time: z.string().min(1, 'Choose a time'),
  question: z.string().trim().min(1, 'Add a general question'),
})

type ScheduleValues = z.infer<typeof scheduleSchema>

type OpenScheduleOptions = {
  /** Attach the saved Start a project quote when available. Default true. */
  attachQuote?: boolean
  /** Prefill from the website readiness quiz when available. */
  quiz?: WebsiteQuizSnapshot | null
}

type ScheduleCallContextValue = {
  openSchedule: (
    service?: ServiceType,
    options?: OpenScheduleOptions,
  ) => void
}

const ScheduleCallContext = createContext<ScheduleCallContextValue | null>(
  null,
)

export function useScheduleCall() {
  const value = useContext(ScheduleCallContext)
  if (!value) {
    throw new Error('useScheduleCall must be used within ScheduleCallProvider')
  }
  return value
}

function upcomingWeekdays(count: number) {
  const dates: { value: string; weekday: string; label: string }[] = []
  const cursor = new Date()
  cursor.setHours(12, 0, 0, 0)

  while (dates.length < count) {
    cursor.setDate(cursor.getDate() + 1)
    const day = cursor.getDay()
    if (day === 0 || day === 6) continue
    const value = cursor.toISOString().slice(0, 10)
    dates.push({
      value,
      weekday: cursor.toLocaleDateString('en-US', { weekday: 'short' }),
      label: cursor.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      }),
    })
  }

  return dates
}

const emptyValues: ScheduleValues = {
  name: '',
  email: '',
  service: '',
  date: '',
  time: '',
  question: '',
}

const mobileSteps = [
  {
    title: 'How can I reach you?',
    fields: ['name', 'email'],
  },
  {
    title: 'What kind of site?',
    fields: ['service'],
  },
  {
    title: 'Which day works?',
    fields: ['date'],
  },
  {
    title: 'What time?',
    fields: ['time'],
  },
  {
    title: 'What do you want to cover?',
    fields: ['question'],
  },
] as const satisfies readonly {
  title: string
  fields: readonly (keyof ScheduleValues)[]
}[]

function useNarrowScreen() {
  const [narrow, setNarrow] = useState(() =>
    typeof window === 'undefined'
      ? false
      : window.matchMedia('(max-width: 639px)').matches,
  )

  useEffect(() => {
    const media = window.matchMedia('(max-width: 639px)')
    const apply = () => setNarrow(media.matches)
    apply()
    media.addEventListener('change', apply)
    return () => media.removeEventListener('change', apply)
  }, [])

  return narrow
}

export function ScheduleCallProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState(0)
  const overlayRef = useModalOverlayScrollReset(open, step)
  const quoteRef = useRef<ScheduleCallQuoteSnapshot | null>(null)
  const quizRef = useRef<WebsiteQuizSnapshot | null>(null)
  const [attachedQuote, setAttachedQuote] =
    useState<ScheduleCallQuoteSnapshot | null>(null)
  const [attachedQuiz, setAttachedQuiz] = useState<WebsiteQuizSnapshot | null>(
    null,
  )
  const narrow = useNarrowScreen()
  const titleId = useId()
  const days = useMemo(() => upcomingWeekdays(6), [])
  const form = useForm<ScheduleValues>({
    resolver: zodResolver(scheduleSchema),
    defaultValues: emptyValues,
  })

  const closeSchedule = () => {
    quoteRef.current = null
    quizRef.current = null
    setAttachedQuote(null)
    setAttachedQuiz(null)
    setOpen(false)
  }

  const openSchedule = (
    service?: ServiceType,
    options?: OpenScheduleOptions,
  ) => {
    const attachQuote = options?.attachQuote !== false
    const quiz = options?.quiz ?? null
    const inquiry = attachQuote ? loadProjectInquiry() : null
    const quote =
      inquiry &&
      (!service || inquiry.service === service)
        ? inquiryToQuoteSnapshot(inquiry)
        : null
    quoteRef.current = quote
    quizRef.current = quiz
    setAttachedQuote(quote)
    setAttachedQuiz(quiz)

    const questionParts = [
      quiz ? buildScheduleQuestionFromQuiz(quiz) : '',
      quote ? buildScheduleQuestionFromQuote(quote) : '',
    ].filter(Boolean)

    const prefilledQuestion = questionParts.join('\n\n')

    form.reset({
      ...emptyValues,
      service:
        service ??
        (inquiry && (serviceTypes as readonly string[]).includes(inquiry.service)
          ? (inquiry.service as ServiceType)
          : ''),
      name: quiz?.name ?? inquiry?.name ?? '',
      email: quiz?.email ?? inquiry?.email ?? '',
      question: prefilledQuestion,
    })
    setStep(0)
    setOpen(true)
  }

  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeSchedule()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  const onSubmit = form.handleSubmit(async (values) => {
    const day = days.find((item) => item.value === values.date)
    await submitScheduleCallRequest({
      name: values.name,
      email: values.email,
      service: values.service as ServiceType,
      date: values.date,
      time: values.time,
      question: values.question,
      quote: quoteRef.current ?? undefined,
      quiz: quizRef.current ?? undefined,
    })
    const quoteNote = quoteRef.current
      ? ` Quote estimate (${quoteRef.current.quoteTotal.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })}) included.`
      : ''
    toast.success('Call booked', {
      description: `${day?.weekday ?? ''} ${day?.label ?? values.date} at ${values.time}. I'll reply at ${values.email}.${quoteNote}`,
    })
    closeSchedule()
    form.reset(emptyValues)
  })

  const selectedService = form.watch('service')
  const selectedDate = form.watch('date')
  const selectedTime = form.watch('time')
  const lastStep = mobileSteps.length - 1

  const continueStep = async () => {
    const valid = await form.trigger([...mobileSteps[step].fields])
    if (valid) setStep((current) => Math.min(current + 1, lastStep))
  }

  return (
    <ScheduleCallContext.Provider value={{ openSchedule }}>
      {children}
      {open
        ? createPortal(
            <div
              ref={overlayRef}
              className="fixed inset-0 z-[80] overflow-y-auto overscroll-contain bg-black/55"
            >
              <button
                type="button"
                aria-label="Close schedule"
                className="absolute inset-0 min-h-full w-full cursor-default"
                onMouseDown={closeSchedule}
              />
              <div className="relative flex min-h-full items-start justify-center px-4 py-8 sm:px-6 sm:pb-12 sm:pt-10">
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                className="relative z-10 mb-8 w-full max-w-lg rounded-2xl bg-white px-6 py-7 text-[#666] shadow-[0_20px_50px_rgba(0,0,0,0.18)] sm:px-8"
              >
                <button
                  type="button"
                  aria-label="Close"
                  onClick={closeSchedule}
                  className="absolute top-4 right-4 text-black"
                >
                  <X className="size-5" strokeWidth={1.5} />
                </button>
                <h2
                  id={titleId}
                  className="font-heading pr-8 text-3xl text-black"
                >
                  Schedule a call
                </h2>
                <p className="mt-2 text-sm leading-6">
                  A 30-minute call, Pacific time. Pick the kind of site and
                  tell us the question you want to start with.
                </p>
                {attachedQuote ? (
                  <p className="mt-4 rounded-sm border border-black/10 bg-[#fafafa] px-3 py-2.5 text-xs leading-5 text-[#444]">
                    <span className="font-semibold text-black">
                      Quote attached:
                    </span>{' '}
                    {attachedQuote.service} · {formatUsd(attachedQuote.quoteTotal)}{' '}
                    · {attachedQuote.estimatedTimeline}. The message below is
                    pre-filled from your build — edit anything you like.
                  </p>
                ) : null}
                {attachedQuiz ? (
                  <p className="mt-4 rounded-sm border border-black/10 bg-[#fafafa] px-3 py-2.5 text-xs leading-5 text-[#444]">
                    <span className="font-semibold text-black">
                      Quiz answers attached:
                    </span>{' '}
                    {attachedQuiz.readinessTitle} for {attachedQuiz.name}. Your
                    readiness answers are in the message below — edit anything
                    you like.
                  </p>
                ) : null}
                {narrow ? (
                  <p className="mt-4 text-[11px] font-semibold tracking-[0.16em] text-[#7a7a7a] uppercase sm:hidden">
                    Step {step + 1} of {mobileSteps.length} ·{' '}
                    {mobileSteps[step].title}
                  </p>
                ) : null}

                <form
                  onSubmit={(event) => {
                    if (narrow && step < lastStep) {
                      event.preventDefault()
                      void continueStep()
                      return
                    }
                    void onSubmit(event)
                  }}
                  className="mt-6 space-y-5"
                >
                  <div
                    className={cn(
                      'grid gap-4 sm:grid-cols-2',
                      narrow && step !== 0 && 'max-sm:hidden',
                    )}
                  >
                    <label className="block">
                      <span className="sr-only">Name</span>
                      <input
                        placeholder="Name"
                        autoComplete="name"
                        autoFocus
                        className="w-full border-0 border-b border-[#ddd] bg-transparent py-2.5 text-sm text-black outline-none placeholder:text-[#999] focus:border-black"
                        {...form.register('name')}
                      />
                      {form.formState.errors.name ? (
                        <span className="mt-1 block text-xs text-red-700">
                          {form.formState.errors.name.message}
                        </span>
                      ) : null}
                    </label>
                    <label className="block">
                      <span className="sr-only">Email</span>
                      <input
                        type="email"
                        placeholder="Email"
                        autoComplete="email"
                        className="w-full border-0 border-b border-[#ddd] bg-transparent py-2.5 text-sm text-black outline-none placeholder:text-[#999] focus:border-black"
                        {...form.register('email')}
                      />
                      {form.formState.errors.email ? (
                        <span className="mt-1 block text-xs text-red-700">
                          {form.formState.errors.email.message}
                        </span>
                      ) : null}
                    </label>
                  </div>

                  <fieldset
                    className={cn(narrow && step !== 1 && 'max-sm:hidden')}
                  >
                    <legend className="text-[11px] font-semibold tracking-[0.16em] text-black uppercase">
                      Service type
                    </legend>
                    <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                      {serviceTypes.map((service) => (
                        <button
                          key={service}
                          type="button"
                          aria-pressed={selectedService === service}
                          onClick={() =>
                            form.setValue('service', service, {
                              shouldValidate: true,
                            })
                          }
                          className={cn(
                            'cursor-pointer border px-2 py-2 text-left text-xs transition-colors sm:text-sm',
                            selectedService === service
                              ? 'border-black bg-black text-white'
                              : 'border-[#eee] text-black hover:border-black',
                          )}
                        >
                          {service}
                        </button>
                      ))}
                    </div>
                    {form.formState.errors.service ? (
                      <span className="mt-1 block text-xs text-red-700">
                        {form.formState.errors.service.message}
                      </span>
                    ) : null}
                  </fieldset>

                  <fieldset
                    className={cn(narrow && step !== 2 && 'max-sm:hidden')}
                  >
                    <legend className="text-[11px] font-semibold tracking-[0.16em] text-black uppercase">
                      Day
                    </legend>
                    <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-6">
                      {days.map((day) => (
                        <button
                          key={day.value}
                          type="button"
                          aria-pressed={selectedDate === day.value}
                          onClick={() =>
                            form.setValue('date', day.value, {
                              shouldValidate: true,
                            })
                          }
                          className={cn(
                            'cursor-pointer border px-1 py-2 text-center transition-colors',
                            selectedDate === day.value
                              ? 'border-black bg-black text-white'
                              : 'border-[#eee] text-black hover:border-black',
                          )}
                        >
                          <span className="block text-[10px] tracking-[0.12em] uppercase">
                            {day.weekday}
                          </span>
                          <span className="mt-0.5 block text-xs">{day.label}</span>
                        </button>
                      ))}
                    </div>
                    {form.formState.errors.date ? (
                      <span className="mt-1 block text-xs text-red-700">
                        {form.formState.errors.date.message}
                      </span>
                    ) : null}
                  </fieldset>

                  <fieldset
                    className={cn(narrow && step !== 3 && 'max-sm:hidden')}
                  >
                    <legend className="text-[11px] font-semibold tracking-[0.16em] text-black uppercase">
                      Time
                    </legend>
                    <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-5">
                      {times.map((time) => (
                        <button
                          key={time}
                          type="button"
                          aria-pressed={selectedTime === time}
                          onClick={() =>
                            form.setValue('time', time, {
                              shouldValidate: true,
                            })
                          }
                          className={cn(
                            'cursor-pointer border px-2 py-2 text-center text-xs transition-colors',
                            selectedTime === time
                              ? 'border-black bg-black text-white'
                              : 'border-[#eee] text-black hover:border-black',
                          )}
                        >
                          {time}
                        </button>
                      ))}
                    </div>
                    {form.formState.errors.time ? (
                      <span className="mt-1 block text-xs text-red-700">
                        {form.formState.errors.time.message}
                      </span>
                    ) : null}
                  </fieldset>

                  <label
                    className={cn(
                      'block',
                      narrow && step !== 4 && 'max-sm:hidden',
                    )}
                  >
                    <span className="text-[11px] font-semibold tracking-[0.16em] text-black uppercase">
                      General question
                    </span>
                    <textarea
                      rows={3}
                      placeholder="What do you want to talk through?"
                      className="mt-2 w-full resize-y border-0 border-b border-[#ddd] bg-transparent py-2 text-sm text-black outline-none placeholder:text-[#999] focus:border-black"
                      {...form.register('question')}
                    />
                    {form.formState.errors.question ? (
                      <span className="mt-1 block text-xs text-red-700">
                        {form.formState.errors.question.message}
                      </span>
                    ) : null}
                  </label>

                  {narrow ? (
                    step < lastStep ? (
                      <div className="flex flex-col gap-3 sm:hidden">
                        <button
                          type="button"
                          onClick={() => setStep((current) => current - 1)}
                          className={cn(
                            'px-1 py-2 text-left text-[11px] font-semibold tracking-[0.16em] text-black uppercase',
                            step === 0 && 'invisible',
                          )}
                        >
                          Back
                        </button>
                        <button
                          type="button"
                          onClick={() => void continueStep()}
                          className={jumboButtonClassName()}
                        >
                          Continue
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-col gap-3 sm:hidden">
                        <button
                          type="button"
                          onClick={() => setStep((current) => current - 1)}
                          className="px-4 py-3 text-left text-[11px] font-semibold tracking-[0.16em] text-black uppercase"
                        >
                          Back
                        </button>
                        <button
                          type="submit"
                          disabled={form.formState.isSubmitting}
                          className={jumboButtonClassName()}
                        >
                          {form.formState.isSubmitting
                            ? 'Booking…'
                            : 'Book the call'}
                        </button>
                      </div>
                    )
                  ) : (
                    <button
                      type="submit"
                      disabled={form.formState.isSubmitting}
                      className={jumboButtonClassName()}
                    >
                      {form.formState.isSubmitting
                        ? 'Booking…'
                        : 'Book the call'}
                    </button>
                  )}
                </form>
              </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </ScheduleCallContext.Provider>
  )
}
