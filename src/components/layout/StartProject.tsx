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
import { useNavigate } from 'react-router-dom'

import { useModalOverlayScrollReset } from '@/components/layout/ModalScrollHint'
import { DEFAULT_CARE_PLAN_ID } from '@/data/carePlans'
import {
  CarePlanPicker,
  ProjectIncludedStep,
  ProjectQuoteSummary,
} from '@/components/project/ProjectQuotePanels'
import {
  buildProjectQuote,
  optionalAddOnIdsFromSelection,
} from '@/data/projectPricing'
import {
  serviceKinds,
  type ServiceType,
} from '@/data/serviceKinds'
import { createClientProjectId } from '@/lib/clientProjectId'
import { rememberClientProject } from '@/lib/clientProjectsDb'
import {
  deliverProjectInquiry,
  type ProjectInquirySubmission,
} from '@/lib/projectInquiry'
import { jumboButtonClassName } from '@/lib/jumboButton'
import { cn } from '@/lib/utils'

const times = ['9:00 AM', '10:30 AM', '1:00 PM', '2:30 PM', '4:00 PM']

const timelines = ['2–3 weeks', '4–6 weeks', 'Flexible / not sure'] as const
const yesNoUnsure = ['Yes', 'No', 'Not sure'] as const
const yearsOptions = [
  'Less than 1 year',
  '1-3 years',
  '3-5 years',
  '5+ years',
] as const
const websiteOptions = ['Yes', 'No'] as const
type Draft = Omit<ProjectInquirySubmission, 'submittedAt'>

const emptyDraft: Draft = {
  service: 'Freelancer',
  selectedAddOnIds: [],
  quoteLineItems: [],
  quoteTotal: 0,
  depositDue: 0,
  setupFee: 0,
  estimatedTimeline: '2–3 weeks',
  carePlanId: DEFAULT_CARE_PLAN_ID,
  name: '',
  phone: '',
  email: '',
  businessName: '',
  region: '',
  comments: '',
  timeline: '2–3 weeks',
  hasDomain: 'Not sure',
  hasLogo: 'Not sure',
  yearsInBusiness: 'Less than 1 year',
  hasWebsite: 'No',
  callDate: '',
  callTime: '',
  clientProjectId: '',
}

type StartProjectContextValue = {
  openProject: (options?: {
    service?: ServiceType
    optionalAddOnIds?: string[]
  }) => void
  isOpen: boolean
}

const StartProjectContext = createContext<StartProjectContextValue | null>(
  null,
)

export function useStartProject() {
  const value = useContext(StartProjectContext)
  if (!value) {
    throw new Error('useStartProject must be used within StartProjectProvider')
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
    dates.push({
      value: cursor.toISOString().slice(0, 10),
      weekday: cursor.toLocaleDateString('en-US', { weekday: 'short' }),
      label: cursor.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      }),
    })
  }

  return dates
}

function FieldLegend({ children }: { children: ReactNode }) {
  return (
    <p className="text-[11px] font-semibold tracking-[0.16em] text-black uppercase">
      {children}
    </p>
  )
}

function ChoiceRow<T extends string>({
  legend,
  options,
  value,
  onChange,
  columns = 3,
}: {
  legend: string
  options: readonly T[]
  value: T
  onChange: (next: T) => void
  columns?: 2 | 3 | 4 | 5
}) {
  const colClass =
    columns === 5
      ? 'sm:grid-cols-5'
      : columns === 4
        ? 'sm:grid-cols-4'
        : columns === 2
          ? 'sm:grid-cols-2'
          : 'sm:grid-cols-3'

  return (
    <fieldset>
      <FieldLegend>{legend}</FieldLegend>
      <div className={cn('mt-2 grid grid-cols-1 gap-2', colClass)}>
        {options.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={value === option}
            onClick={() => onChange(option)}
            className={cn(
              'cursor-pointer border px-3 py-2.5 text-sm transition-colors',
              value === option
                ? 'border-black bg-black text-white'
                : 'border-[#eee] text-black hover:border-black',
            )}
          >
            {option}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

const inputClass =
  'w-full border-0 border-b border-[#ddd] bg-transparent py-2.5 text-sm text-black outline-none placeholder:text-[#999] focus:border-black'

export function StartProjectProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  const titleId = useId()
  const days = useMemo(() => upcomingWeekdays(6), [])
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState(0)
  const overlayRef = useModalOverlayScrollReset(open, step)
  const [draft, setDraft] = useState<Draft>(emptyDraft)
  const [errors, setErrors] = useState<string[]>([])

  const openProject = (options?: {
    service?: ServiceType
    optionalAddOnIds?: string[]
  }) => {
    if (options?.service) {
      const quote = buildProjectQuote(options.service, {
        optionalAddOnIds: options.optionalAddOnIds,
      })
      setDraft({
        ...emptyDraft,
        service: options.service,
        selectedAddOnIds: quote.selectedAddOnIds,
        quoteLineItems: quote.lineItems,
        quoteTotal: quote.total,
        depositDue: quote.depositDue,
        setupFee: quote.setupFee,
        estimatedTimeline: quote.timelineLabel,
      })
    } else {
      setDraft(emptyDraft)
    }
    setStep(options?.service ? 1 : 0)
    setErrors([])
    setOpen(true)
  }

  const patch = (partial: Partial<Draft>) => {
    setDraft((current) => ({ ...current, ...partial }))
  }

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

  const validateStep = (current: number): boolean => {
    const nextErrors: string[] = []
    if (current === 2) {
      if (!draft.name.trim()) nextErrors.push('Name is required.')
      if (!draft.phone.trim()) nextErrors.push('Phone is required.')
      if (!draft.email.trim() || !draft.email.includes('@')) {
        nextErrors.push('A valid email is required.')
      }
    }
    if (current === 4) {
      if (!draft.callDate) nextErrors.push('Choose a day for your call.')
      if (!draft.callTime) nextErrors.push('Choose a time for your call.')
    }
    setErrors(nextErrors)
    return nextErrors.length === 0
  }

  const goNext = () => {
    if (!validateStep(step)) return
    setStep((s) => Math.min(s + 1, 4))
  }

  const goBack = () => {
    setErrors([])
    setStep((s) => Math.max(s - 1, 0))
  }

  const pickService = (service: ServiceType) => {
    const quote = buildProjectQuote(service)
    patch({
      service,
      selectedAddOnIds: quote.selectedAddOnIds,
      quoteLineItems: quote.lineItems,
      quoteTotal: quote.total,
      depositDue: quote.depositDue,
      setupFee: quote.setupFee,
      estimatedTimeline: quote.timelineLabel,
    })
    setStep(1)
    setErrors([])
  }

  const submit = async () => {
    if (!validateStep(4)) return
    const quote = buildProjectQuote(draft.service, {
      optionalAddOnIds: optionalAddOnIdsFromSelection(
        draft.service,
        draft.selectedAddOnIds,
      ),
    })
    const clientProjectId = createClientProjectId()
    const projectTitle =
      draft.businessName.trim() ||
      (draft.name.trim()
        ? `${draft.name.trim()} — ${draft.service}`
        : draft.service)
    const payload: ProjectInquirySubmission = {
      ...draft,
      clientProjectId,
      quoteLineItems: quote.lineItems,
      quoteTotal: quote.total,
      depositDue: quote.depositDue,
      setupFee: quote.setupFee,
      estimatedTimeline: quote.timelineLabel,
      submittedAt: new Date().toISOString(),
    }
    rememberClientProject({
      id: clientProjectId,
      email: draft.email.trim(),
      projectTitle,
      quoteTotal: quote.total,
      name: draft.name.trim(),
      phone: draft.phone.trim(),
      businessName: draft.businessName.trim() || undefined,
      serviceType: draft.service,
      depositDue: quote.depositDue,
    })
    await deliverProjectInquiry(payload)
    setOpen(false)
    setStep(0)
    setDraft(emptyDraft)
    navigate('/project-start/review')
  }

  const stepTitles = [
    'What are you building?',
    "What's included",
    'About you',
    'Website readiness',
    'Schedule your call',
  ]

  return (
    <StartProjectContext.Provider value={{ openProject, isOpen: open }}>
      {children}
      {open
        ? createPortal(
            <div
              ref={overlayRef}
              className="fixed inset-0 z-[85] overflow-y-auto overscroll-contain bg-black/55"
            >
              <button
                type="button"
                aria-label="Close project inquiry"
                className="absolute inset-0 min-h-full w-full cursor-default"
                onMouseDown={() => setOpen(false)}
              />
              <div className="relative flex min-h-full items-start justify-center px-4 py-8 sm:px-6 sm:pb-12 sm:pt-10">
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                className="relative z-10 mb-8 w-full max-w-5xl rounded-2xl bg-white px-6 py-8 text-[#666] shadow-[0_20px_50px_rgba(0,0,0,0.18)] sm:px-10 sm:py-10"
              >
                <button
                  type="button"
                  aria-label="Close"
                  onClick={() => setOpen(false)}
                  className="absolute top-4 right-4 text-black"
                >
                  <X className="size-5" strokeWidth={1.5} />
                </button>

                <p className="text-center text-[11px] font-semibold tracking-[0.2em] text-[#7a7a7a] uppercase">
                  Start a project · Step {step + 1} of 5
                </p>
                <h2
                  id={titleId}
                  className="font-heading mt-3 text-center text-3xl text-black sm:text-4xl"
                >
                  {stepTitles[step]}
                </h2>

                {step === 0 ? (
                  <>
                    <p className="mx-auto mt-4 max-w-xl text-center text-sm leading-7">
                      Choose the site type that fits your work. You can change
                      this on the call if needed.
                    </p>
                    <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {serviceKinds.map((kind) => {
                        const Icon = kind.icon
                        return (
                          <li key={kind.title}>
                            <button
                              type="button"
                              onClick={() => pickService(kind.title)}
                              className="group flex h-full w-full flex-col rounded-2xl bg-white px-5 py-6 text-left shadow-[0_10px_30px_rgba(0,0,0,0.08)] transition-all hover:-translate-y-0.5 hover:shadow-[0_16px_40px_rgba(0,0,0,0.12)]"
                            >
                              <Icon
                                className="size-7 text-[#111] transition-colors group-hover:text-[#7a7a7a]"
                                strokeWidth={1.5}
                                aria-hidden
                              />
                              <span className="font-display mt-4 text-lg leading-snug font-bold text-balance text-black">
                                {kind.title}
                              </span>
                              <span className="mt-2 text-sm leading-6">
                                {kind.text}
                              </span>
                            </button>
                          </li>
                        )
                      })}
                    </ul>
                  </>
                ) : null}

                {step === 1 ? (
                  <div className="mx-auto mt-8 max-w-3xl">
                    <ProjectIncludedStep service={draft.service} />
                    <div className="mt-10">
                      <ProjectQuoteSummary
                        service={draft.service}
                        optionalAddOnIds={optionalAddOnIdsFromSelection(
                          draft.service,
                          draft.selectedAddOnIds,
                        )}
                      />
                    </div>
                    <CarePlanPicker
                      value={draft.carePlanId}
                      onChange={(carePlanId) => patch({ carePlanId })}
                    />
                  </div>
                ) : null}

                {step === 2 ? (
                  <div className="mx-auto mt-8 max-w-xl space-y-5">
                    <p className="text-center text-sm">
                      Selected service:{' '}
                      <span className="font-semibold text-black">
                        {draft.service}
                      </span>
                      {' · '}
                      Estimate{' '}
                      <span className="font-semibold text-black">
                        ${draft.quoteTotal.toLocaleString()}
                      </span>
                    </p>
                    <ClientInfoFields draft={draft} patch={patch} />
                  </div>
                ) : null}

                {step === 3 ? (
                  <div className="mx-auto mt-8 max-w-2xl space-y-5">
                    <ChoiceRow
                      legend="When do you need the site live?"
                      options={timelines}
                      value={draft.timeline}
                      onChange={(timeline) => patch({ timeline })}
                    />
                    <ChoiceRow
                      legend="Do you have a domain name?"
                      options={yesNoUnsure}
                      value={draft.hasDomain}
                      onChange={(hasDomain) => patch({ hasDomain })}
                    />
                    <ChoiceRow
                      legend="Do you have a logo?"
                      options={yesNoUnsure}
                      value={draft.hasLogo}
                      onChange={(hasLogo) => patch({ hasLogo })}
                    />
                    <ChoiceRow
                      legend="How long have you been in business?"
                      options={yearsOptions}
                      value={draft.yearsInBusiness}
                      onChange={(yearsInBusiness) =>
                        patch({ yearsInBusiness })
                      }
                      columns={2}
                    />
                    <ChoiceRow
                      legend="Do you have a website currently?"
                      options={websiteOptions}
                      value={draft.hasWebsite}
                      onChange={(hasWebsite) => patch({ hasWebsite })}
                      columns={2}
                    />
                  </div>
                ) : null}

                {step === 4 ? (
                  <div className="mx-auto mt-8 max-w-2xl space-y-5">
                    <p className="text-center text-sm leading-7">
                      Pick a time for a 30-minute project call. Your quote
                      estimate ({draft.quoteTotal > 0
                        ? `$${draft.quoteTotal.toLocaleString()}`
                        : 'from step 1'}
                      ) rides along so I can review scope on the call. Next
                      screen is your full summary.
                    </p>
                    <fieldset>
                      <FieldLegend>Day</FieldLegend>
                      <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-6">
                        {days.map((day) => (
                          <button
                            key={day.value}
                            type="button"
                            aria-pressed={draft.callDate === day.value}
                            onClick={() => patch({ callDate: day.value })}
                            className={cn(
                              'cursor-pointer border px-1 py-2 text-center transition-colors',
                              draft.callDate === day.value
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
                    </fieldset>
                    <fieldset>
                      <FieldLegend>Time</FieldLegend>
                      <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-5">
                        {times.map((time) => (
                          <button
                            key={time}
                            type="button"
                            aria-pressed={draft.callTime === time}
                            onClick={() => patch({ callTime: time })}
                            className={cn(
                              'cursor-pointer border px-2 py-2 text-center text-xs transition-colors',
                              draft.callTime === time
                                ? 'border-black bg-black text-white'
                                : 'border-[#eee] text-black hover:border-black',
                            )}
                          >
                            {time}
                          </button>
                        ))}
                      </div>
                    </fieldset>
                  </div>
                ) : null}

                {errors.length > 0 ? (
                  <ul className="mx-auto mt-6 max-w-xl text-center text-xs text-red-700">
                    {errors.map((message) => (
                      <li key={message}>{message}</li>
                    ))}
                  </ul>
                ) : null}

                {step > 0 ? (
                  <div className="mx-auto mt-8 flex w-full max-w-xl flex-col gap-3">
                    <button
                      type="button"
                      onClick={goBack}
                      className="px-1 py-2 text-left text-[11px] font-semibold tracking-[0.16em] text-black uppercase"
                    >
                      Back
                    </button>
                    {step < 4 ? (
                      <button
                        type="button"
                        onClick={goNext}
                        className={jumboButtonClassName()}
                      >
                        Continue
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => void submit()}
                        className={jumboButtonClassName()}
                      >
                        Submit inquiry
                      </button>
                    )}
                  </div>
                ) : null}
              </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </StartProjectContext.Provider>
  )
}

function ClientInfoFields({
  draft,
  patch,
}: {
  draft: Draft
  patch: (partial: Partial<Draft>) => void
}) {
  return (
    <>
      <label className="block">
        <span className="sr-only">Name</span>
        <input
          placeholder="Name"
          autoComplete="name"
          className={inputClass}
          value={draft.name}
          onChange={(e) => patch({ name: e.target.value })}
        />
      </label>
      <label className="block">
        <span className="sr-only">Phone</span>
        <input
          placeholder="Phone"
          autoComplete="tel"
          className={inputClass}
          value={draft.phone}
          onChange={(e) => patch({ phone: e.target.value })}
        />
      </label>
      <label className="block">
        <span className="sr-only">Email</span>
        <input
          type="email"
          placeholder="Email"
          autoComplete="email"
          className={inputClass}
          value={draft.email}
          onChange={(e) => patch({ email: e.target.value })}
        />
      </label>
      <label className="block">
        <span className="sr-only">Business name</span>
        <input
          placeholder="Business name (if applicable)"
          className={inputClass}
          value={draft.businessName}
          onChange={(e) => patch({ businessName: e.target.value })}
        />
      </label>
      <label className="block">
        <span className="sr-only">Region</span>
        <input
          placeholder="City, state, or service area"
          className={inputClass}
          value={draft.region}
          onChange={(e) => patch({ region: e.target.value })}
        />
      </label>
      <label className="block">
        <span className="text-[11px] font-semibold tracking-[0.16em] text-black uppercase">
          Comments
        </span>
        <textarea
          rows={3}
          placeholder="Anything else I should know?"
          className="mt-2 w-full resize-y border-0 border-b border-[#ddd] bg-transparent py-2 text-sm text-black outline-none placeholder:text-[#999] focus:border-black"
          value={draft.comments}
          onChange={(e) => patch({ comments: e.target.value })}
        />
      </label>
    </>
  )
}