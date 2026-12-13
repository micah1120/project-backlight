import { zodResolver } from '@hookform/resolvers/zod'
import { X } from 'lucide-react'
import {
  createContext,
  useContext,
  useEffect,
  useId,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { createPortal } from 'react-dom'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'

import { useModalOverlayScrollReset } from '@/components/layout/ModalScrollHint'
import { submitCommunityInquiry } from '@/lib/communityInquiry'
import { jumboButtonClassName } from '@/lib/jumboButton'
import { cn } from '@/lib/utils'

const times = ['9:00 AM', '10:30 AM', '1:00 PM', '2:30 PM', '4:00 PM']

const inquirySchema = z.object({
  name: z.string().trim().min(1, 'Name is required'),
  email: z.email({ message: 'Enter a valid email' }),
  phone: z.string().trim().min(1, 'Phone is required'),
  organizationName: z.string().trim().min(1, 'Organization name is required'),
  organizationUrl: z.string().trim(),
  cause: z
    .string()
    .trim()
    .min(10, 'Tell us the cause in a sentence or two'),
  siteNeeds: z
    .string()
    .trim()
    .min(10, 'Tell us what the site needs to do'),
  date: z.string().min(1, 'Choose a day'),
  time: z.string().min(1, 'Choose a time'),
})

type InquiryValues = z.infer<typeof inquirySchema>

type CommunityInquiryContextValue = {
  openCommunityInquiry: () => void
}

const CommunityInquiryContext =
  createContext<CommunityInquiryContextValue | null>(null)

export function useCommunityInquiry() {
  const value = useContext(CommunityInquiryContext)
  if (!value) {
    throw new Error(
      'useCommunityInquiry must be used within CommunityInquiryProvider',
    )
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

const emptyValues: InquiryValues = {
  name: '',
  email: '',
  phone: '',
  organizationName: '',
  organizationUrl: '',
  cause: '',
  siteNeeds: '',
  date: '',
  time: '',
}

const mobileSteps = [
  {
    title: 'How can I reach you?',
    fields: ['name', 'email', 'phone'],
  },
  {
    title: 'Which organization?',
    fields: ['organizationName', 'organizationUrl'],
  },
  {
    title: 'What should I know?',
    fields: ['cause', 'siteNeeds'],
  },
  {
    title: 'Which day works?',
    fields: ['date'],
  },
  {
    title: 'What time?',
    fields: ['time'],
  },
] as const satisfies readonly {
  title: string
  fields: readonly (keyof InquiryValues)[]
}[]

const fieldClass =
  'w-full border-0 border-b border-[#ddd] bg-transparent py-2.5 text-sm text-black outline-none placeholder:text-[#999] focus:border-black'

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

function FieldError({ message }: { message?: string }) {
  if (!message) return null
  return <span className="mt-1 block text-xs text-red-700">{message}</span>
}

export function CommunityInquiryProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState(0)
  const overlayRef = useModalOverlayScrollReset(open, step)
  const narrow = useNarrowScreen()
  const titleId = useId()
  const days = useMemo(() => upcomingWeekdays(6), [])
  const form = useForm<InquiryValues>({
    resolver: zodResolver(inquirySchema),
    defaultValues: emptyValues,
  })

  const closeInquiry = () => {
    setOpen(false)
  }

  const openCommunityInquiry = () => {
    form.reset(emptyValues)
    setStep(0)
    setOpen(true)
  }

  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeInquiry()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  const onSubmit = form.handleSubmit(async (values) => {
    const day = days.find((item) => item.value === values.date)
    await submitCommunityInquiry(values)
    toast.success('Request received', {
      description: `${day?.weekday ?? ''} ${day?.label ?? values.date} at ${values.time}. I'll confirm the organization, then reply at ${values.email} with the agreement link.`,
    })
    closeInquiry()
    form.reset(emptyValues)
  })

  const selectedDate = form.watch('date')
  const selectedTime = form.watch('time')
  const lastStep = mobileSteps.length - 1

  const continueStep = async () => {
    const valid = await form.trigger([...mobileSteps[step].fields])
    if (valid) setStep((current) => Math.min(current + 1, lastStep))
  }

  return (
    <CommunityInquiryContext.Provider value={{ openCommunityInquiry }}>
      {children}
      {open
        ? createPortal(
            <div
              ref={overlayRef}
              className="fixed inset-0 z-[80] overflow-y-auto overscroll-contain bg-black/55"
            >
              <button
                type="button"
                aria-label="Close discovery request"
                className="absolute inset-0 min-h-full w-full cursor-default"
                onMouseDown={closeInquiry}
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
                    onClick={closeInquiry}
                    className="absolute top-4 right-4 text-black"
                  >
                    <X className="size-5" strokeWidth={1.5} />
                  </button>
                  <h2
                    id={titleId}
                    className="font-heading pr-8 text-3xl text-black"
                  >
                    Discovery call
                  </h2>
                  <p className="mt-2 text-sm leading-6">
                    Tell me about the organization and pick a time. After I
                    confirm it qualifies, I email the agreement link. A
                    30-minute call, Pacific time.
                  </p>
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
                          className={fieldClass}
                          {...form.register('name')}
                        />
                        <FieldError message={form.formState.errors.name?.message} />
                      </label>
                      <label className="block">
                        <span className="sr-only">Email</span>
                        <input
                          type="email"
                          placeholder="Email"
                          autoComplete="email"
                          className={fieldClass}
                          {...form.register('email')}
                        />
                        <FieldError
                          message={form.formState.errors.email?.message}
                        />
                      </label>
                      <label className="block sm:col-span-2">
                        <span className="sr-only">Phone</span>
                        <input
                          type="tel"
                          placeholder="Phone"
                          autoComplete="tel"
                          className={fieldClass}
                          {...form.register('phone')}
                        />
                        <FieldError
                          message={form.formState.errors.phone?.message}
                        />
                      </label>
                    </div>

                    <div
                      className={cn(
                        'grid gap-4',
                        narrow && step !== 1 && 'max-sm:hidden',
                      )}
                    >
                      <label className="block">
                        <span className="sr-only">Organization name</span>
                        <input
                          placeholder="Organization name"
                          className={fieldClass}
                          {...form.register('organizationName')}
                        />
                        <FieldError
                          message={form.formState.errors.organizationName?.message}
                        />
                      </label>
                      <label className="block">
                        <span className="sr-only">
                          Website or public page
                        </span>
                        <input
                          placeholder="Website or public page (optional)"
                          className={fieldClass}
                          {...form.register('organizationUrl')}
                        />
                      </label>
                    </div>

                    <div
                      className={cn(
                        'space-y-4',
                        narrow && step !== 2 && 'max-sm:hidden',
                      )}
                    >
                      <label className="block">
                        <span className="text-[11px] font-semibold tracking-[0.16em] text-black uppercase">
                          The cause
                        </span>
                        <textarea
                          rows={3}
                          placeholder="What the organization does, and who it serves."
                          className="mt-2 w-full resize-y border-0 border-b border-[#ddd] bg-transparent py-2 text-sm text-black outline-none placeholder:text-[#999] focus:border-black"
                          {...form.register('cause')}
                        />
                        <FieldError
                          message={form.formState.errors.cause?.message}
                        />
                      </label>
                      <label className="block">
                        <span className="text-[11px] font-semibold tracking-[0.16em] text-black uppercase">
                          What the site needs to do
                        </span>
                        <textarea
                          rows={3}
                          placeholder="Pages, events, donations, or anything else people should find."
                          className="mt-2 w-full resize-y border-0 border-b border-[#ddd] bg-transparent py-2 text-sm text-black outline-none placeholder:text-[#999] focus:border-black"
                          {...form.register('siteNeeds')}
                        />
                        <FieldError
                          message={form.formState.errors.siteNeeds?.message}
                        />
                      </label>
                    </div>

                    <fieldset
                      className={cn(narrow && step !== 3 && 'max-sm:hidden')}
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
                            <span className="mt-0.5 block text-xs">
                              {day.label}
                            </span>
                          </button>
                        ))}
                      </div>
                      <FieldError message={form.formState.errors.date?.message} />
                    </fieldset>

                    <fieldset
                      className={cn(narrow && step !== 4 && 'max-sm:hidden')}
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
                      <FieldError message={form.formState.errors.time?.message} />
                    </fieldset>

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
                              ? 'Sending…'
                              : 'Request the call'}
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
                          ? 'Sending…'
                          : 'Request the call'}
                      </button>
                    )}
                  </form>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </CommunityInquiryContext.Provider>
  )
}
