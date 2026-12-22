import { X } from 'lucide-react'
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
import { SignaturePad } from '@/components/agreement/SignaturePad'
import { useModalOverlayScrollReset } from '@/components/layout/ModalScrollHint'
import { siteConfig } from '@/config/site'
import { ReceiptView } from '@/components/receipt/ReceiptView'
import {
  DEFAULT_CARE_PLAN_ID,
  getCarePlan,
  type CarePlanId,
} from '@/data/carePlans'
import { isInstagramLeadOffer } from '@/data/instagramLeadOffer'
import type { InstagramLeadService } from '@/data/instagramLeadOffer'
import { serviceTypes, type ServiceType } from '@/data/serviceKinds'
import { agreementReceiptFromDraft } from '@/lib/agreementReceiptDraft'
import { CarePlanPicker } from '@/components/project/ProjectQuotePanels'
import {
  BALANCE_PERCENT,
  DEPOSIT_PERCENT,
  RETAINER_REFUND_CAP_PERCENT,
  PROJECT_SETUP_FEE,
  buildProjectQuote,
  type QuoteLineItem,
} from '@/data/projectPricing'
import {
  saveClientAgreement,
  type ClientAgreementRecord,
} from '@/lib/agreement'
import { LookUpMyProjectButton } from '@/components/layout/LookUpMyProject'
import { useMakePayment } from '@/components/layout/MakePayment'
import { useTransactionReceipt } from '@/components/layout/TransactionReceipt'
import { submitSignedAgreement } from '@/lib/agreementSubmit'
import { createClientProjectId } from '@/lib/clientProjectId'
import {
  rememberClientProject,
  type ClientProject,
} from '@/lib/clientProjectsDb'
import {
  createReceiptId,
  downloadReceiptPdf,
  formatReceiptDate,
} from '@/lib/receipts'
import { agreementReceiptFromProject } from '@/lib/signedAgreement'
import { useClientProjectSearch } from '@/components/layout/ClientProjectSearch'
import { clientProjectToAgreementPreset } from '@/lib/clientProjectAgreement'
import {
  jumboButtonClassName,
  jumboButtonOutlineClassName,
} from '@/lib/jumboButton'
import { cn } from '@/lib/utils'

type Draft = {
  name: string
  phone: string
  email: string
  businessName: string
  serviceType: ServiceType | InstagramLeadService | ''
  projectTitle: string
  projectId: string
  quoteTotal: string
  setupFee: number
  quoteLineItems: QuoteLineItem[]
  estimatedTimeline: string
  carePlanId: CarePlanId
  webpageIncludes?: string[]
  signedFullName: string
  signatureDataUrl: string
  accepted: boolean
}

const emptyDraft: Draft = {
  name: '',
  phone: '',
  email: '',
  businessName: '',
  serviceType: '',
  projectTitle: '',
  projectId: '',
  quoteTotal: '',
  setupFee: PROJECT_SETUP_FEE,
  quoteLineItems: [],
  estimatedTimeline: '2–4 weeks',
  carePlanId: DEFAULT_CARE_PLAN_ID,
  signedFullName: '',
  signatureDataUrl: '',
  accepted: false,
}

export type AgreementPreset = Partial<Draft>

type ClientAgreementContextValue = {
  /** Open agreement with optional preset (e.g. after Start a project). */
  openAgreement: (preset?: AgreementPreset) => void
  /** Find project first, then open agreement with studio record. */
  openAgreementLookup: () => void
  isOpen: boolean
}

const ClientAgreementContext = createContext<ClientAgreementContextValue | null>(
  null,
)

export function useClientAgreement() {
  const value = useContext(ClientAgreementContext)
  if (!value) {
    throw new Error(
      'useClientAgreement must be used within ClientAgreementProvider',
    )
  }
  return value
}

const inputClass =
  'w-full border-0 border-b border-[#ddd] bg-transparent py-2.5 text-sm text-black outline-none placeholder:text-[#999] focus:border-black'

function AgreementSections(props: { draft: Draft; quoteTotal: number }) {
  const data = agreementReceiptFromDraft({
    name: props.draft.name,
    phone: props.draft.phone,
    email: props.draft.email,
    businessName: props.draft.businessName,
    serviceType: props.draft.serviceType,
    projectTitle: props.draft.projectTitle,
    projectId: props.draft.projectId,
    quoteTotal: props.quoteTotal,
    setupFee: props.draft.setupFee,
    quoteLineItems: props.draft.quoteLineItems,
    estimatedTimeline: props.draft.estimatedTimeline,
    webpageIncludes: props.draft.webpageIncludes,
    carePlanId: props.draft.carePlanId,
    receiptId: props.draft.projectId || undefined,
  })
  return (
    <div className="rounded-xl border border-[#eee] bg-[#ececec] p-3 sm:p-4">
      <ReceiptView data={data} />
    </div>
  )
}

export function ClientAgreementProvider({ children }: { children: ReactNode }) {
  const { openPayment } = useMakePayment()
  const { showReceipt, closeReceipt } = useTransactionReceipt()
  const { openClientProjectSearch } = useClientProjectSearch()
  const titleId = useId()
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState(0)
  const overlayRef = useModalOverlayScrollReset(open, step)
  const [draft, setDraft] = useState<Draft>(emptyDraft)
  const [signedProject, setSignedProject] = useState<ClientProject | null>(null)
  const [errors, setErrors] = useState<string[]>([])
  const [submitting, setSubmitting] = useState(false)

  const closeAgreement = useCallback(() => {
    setOpen(false)
    setSignedProject(null)
  }, [])

  const openAgreement = useCallback((preset?: AgreementPreset) => {
    setSignedProject(null)
    setDraft({
      ...emptyDraft,
      ...preset,
      serviceType: preset?.serviceType ?? '',
      quoteLineItems: preset?.quoteLineItems ?? [],
      setupFee: preset?.setupFee ?? PROJECT_SETUP_FEE,
      estimatedTimeline: preset?.estimatedTimeline ?? '2–3 weeks',
      carePlanId: preset?.carePlanId ?? DEFAULT_CARE_PLAN_ID,
    })
    setStep(0)
    setErrors([])
    setOpen(true)
  }, [])

  const openAlreadySigned = useCallback((project: ClientProject) => {
    setSignedProject(project)
    setErrors([])
    setOpen(true)
  }, [])

  const openAgreementLookup = useCallback(() => {
    openClientProjectSearch({
      intent: 'agreement',
      onSelect: (project) => {
        if (project.signedAgreement) {
          openAlreadySigned(project)
          return
        }
        openAgreement(clientProjectToAgreementPreset(project))
      },
    })
  }, [openAgreement, openAlreadySigned, openClientProjectSearch])

  const patch = (partial: Partial<Draft>) => {
    setDraft((current) => ({ ...current, ...partial }))
  }

  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeAgreement()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
    }
  }, [open, closeAgreement])

  const quoteNumber = Number(draft.quoteTotal.replace(/,/g, '')) || 0
  const instagramOffer = isInstagramLeadOffer(draft.quoteLineItems)

  const validateStep = (current: number): boolean => {
    const next: string[] = []
    if (current === 0) {
      if (!draft.name.trim()) next.push('Name is required.')
      if (!draft.phone.trim()) next.push('Phone is required.')
      if (!draft.email.trim() || !draft.email.includes('@')) {
        next.push('A valid email is required.')
      }
      if (!draft.serviceType) next.push('Choose a project type.')
      if (!draft.projectTitle.trim()) next.push('Project name is required.')
    }
    if (current === 1) {
      let quote = Number(draft.quoteTotal.replace(/,/g, ''))
      if (!quote || quote <= 0) {
        next.push('Enter a valid project quote.')
      }
    }
    if (current === 2) {
      if (!draft.signatureDataUrl) next.push('Draw your signature.')
      if (!draft.signedFullName.trim()) {
        next.push('Type your full legal name.')
      }
      if (!draft.accepted) next.push('Accept the agreement to continue.')
    }
    setErrors(next)
    return next.length === 0
  }

  const goNext = () => {
    if (!validateStep(step)) return
    setStep((s) => Math.min(s + 1, 2))
  }

  const goBack = () => {
    setErrors([])
    setStep((s) => Math.max(s - 1, 0))
  }

  const submit = async () => {
    if (!validateStep(2)) return
    setSubmitting(true)

    const quoteTotal = Number(draft.quoteTotal.replace(/,/g, ''))
    const projectId = draft.projectId.trim() || createClientProjectId()
    const record: ClientAgreementRecord = {
      name: draft.name.trim(),
      phone: draft.phone.trim(),
      email: draft.email.trim(),
      businessName: draft.businessName.trim(),
      serviceType: draft.serviceType as ServiceType | InstagramLeadService,
      projectTitle: draft.projectTitle.trim(),
      quoteTotal,
      setupFee: draft.setupFee,
      quoteLineItems: draft.quoteLineItems,
      estimatedTimeline: draft.estimatedTimeline,
      carePlanId: draft.carePlanId,
      signatureDataUrl: draft.signatureDataUrl,
      signedFullName: draft.signedFullName.trim(),
      signedAt: new Date().toISOString(),
    }

    const carePlan = getCarePlan(record.carePlanId)
    const receiptId = createReceiptId('agreement')
    const signedAgreement = {
      signedAt: record.signedAt,
      signedFullName: record.signedFullName,
      receiptId,
      signatureDataUrl: record.signatureDataUrl,
      setupFee: record.setupFee,
      estimatedTimeline: record.estimatedTimeline,
      quoteLineItems: record.quoteLineItems,
      carePlanName: carePlan.name,
      carePlanMonthly: carePlan.monthlyPrice,
      carePlanId: record.carePlanId,
    }

    saveClientAgreement(record)
    rememberClientProject({
      id: projectId,
      email: record.email,
      projectTitle: record.projectTitle,
      quoteTotal: record.quoteTotal,
      name: record.name,
      phone: record.phone,
      businessName: record.businessName || undefined,
      serviceType: record.serviceType,
      depositDue: Math.round(quoteTotal * DEPOSIT_PERCENT * 100) / 100,
      signedAgreement,
    })
    const delivered = await submitSignedAgreement({
      variant: 'commercial',
      clientProjectId: projectId,
      receiptId,
      carePlanName: carePlan.name,
      carePlanMonthly: carePlan.monthlyPrice,
      signedAt: record.signedAt,
      name: record.name,
      phone: record.phone,
      email: record.email,
      businessName: record.businessName,
      serviceType: record.serviceType,
      projectTitle: record.projectTitle,
      quoteTotal: record.quoteTotal,
      setupFee: record.setupFee,
      estimatedTimeline: record.estimatedTimeline,
      quoteLineItems: record.quoteLineItems,
      carePlanId: record.carePlanId,
      webpageIncludes: draft.webpageIncludes,
      signedFullName: record.signedFullName,
      signatureDataUrl: record.signatureDataUrl,
    })
    if (!delivered.stored) {
      setSubmitting(false)
      setErrors(['Could not save the signed agreement. Try again in a moment.'])
      return
    }

    const deposit = Math.round(quoteTotal * DEPOSIT_PERCENT * 100) / 100
    const balanceDue = Math.round(quoteTotal * BALANCE_PERCENT * 100) / 100
    setSubmitting(false)
    closeAgreement()
    setStep(0)
    setDraft(emptyDraft)

    const paymentPreset = {
      name: record.name,
      phone: record.phone,
      email: record.email,
      projectTitle: record.projectTitle,
      projectId,
      quoteTotal,
      amountPaid: 0,
      amount: String(deposit),
      amountKind: 'retainer' as const,
    }

    showReceipt({
      data: {
        kind: 'agreement',
        receiptId,
        issuedAt: record.signedAt,
        name: record.name,
        phone: record.phone,
        email: record.email,
        businessName: record.businessName,
        serviceType: record.serviceType,
        projectTitle: record.projectTitle,
        projectId,
        quoteTotal,
        setupFee: record.setupFee,
        estimatedTimeline: record.estimatedTimeline,
        quoteLineItems: record.quoteLineItems,
        carePlanName: carePlan.name,
        carePlanMonthly: carePlan.monthlyPrice,
        carePlanId: record.carePlanId,
        depositDue: deposit,
        milestoneMid: 0,
        milestoneFinal: balanceDue,
        signedFullName: record.signedFullName,
        signatureDataUrl: record.signatureDataUrl,
      },
      primaryAction: {
        label: 'Pay retainer',
        onClick: () => {
          closeReceipt()
          openPayment({
            ...paymentPreset,
            paymentLabel: `Project retainer — ${record.projectTitle}`,
          })
        },
      },
    })
  }

  const stepTitles = ['Your information', 'Review agreement', 'Sign']

  return (
    <ClientAgreementContext.Provider
      value={{ openAgreement, openAgreementLookup, isOpen: open }}
    >
      {children}
      {open
        ? createPortal(
            <div
              ref={overlayRef}
              className="fixed inset-0 z-[86] overflow-y-auto overscroll-contain bg-black/55"
            >
              <button
                type="button"
                aria-label="Close agreement"
                className="absolute inset-0 min-h-full w-full cursor-default"
                onMouseDown={closeAgreement}
              />
              <div className="relative flex min-h-full items-start justify-center px-4 py-8 sm:px-6 sm:pb-12 sm:pt-10">
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                className={cn(
                  'relative z-10 mb-8 w-full rounded-2xl bg-white px-6 py-8 text-[#666] shadow-[0_20px_50px_rgba(0,0,0,0.18)] sm:px-10 sm:py-10',
                  signedProject
                    ? 'max-w-lg'
                    : step === 1
                      ? 'max-w-3xl'
                      : 'max-w-2xl',
                )}
              >
                <button
                  type="button"
                  aria-label="Close"
                  onClick={closeAgreement}
                  className="absolute top-4 right-4 text-black"
                >
                  <X className="size-5" strokeWidth={1.5} />
                </button>

                {signedProject?.signedAgreement ? (
                  <AlreadySignedPanel
                    titleId={titleId}
                    project={signedProject}
                    onView={() => {
                      const data = agreementReceiptFromProject(signedProject)
                      if (!data) return
                      closeAgreement()
                      showReceipt({ data })
                    }}
                    onDownload={() => {
                      const data = agreementReceiptFromProject(signedProject)
                      if (!data) return
                      downloadReceiptPdf(data)
                    }}
                  />
                ) : (
                <>
                <p className="text-center text-[11px] font-semibold tracking-[0.2em] text-[#7a7a7a] uppercase">
                  Client agreement · Step {step + 1} of 3
                </p>
                <h2
                  id={titleId}
                  className="font-heading mt-3 text-center text-3xl text-black"
                >
                  {stepTitles[step]}
                </h2>

                {step === 0 ? (
                  <div className="mt-8 space-y-4">
                    <p className="text-center text-sm leading-7">
                      Tell me who you are and what you&apos;re building. If you
                      already have a project ID, look it up to load your record.
                    </p>
                    <input
                      placeholder="Full name"
                      className={inputClass}
                      value={draft.name}
                      onChange={(e) => patch({ name: e.target.value })}
                    />
                    <input
                      placeholder="Phone"
                      className={inputClass}
                      value={draft.phone}
                      onChange={(e) => patch({ phone: e.target.value })}
                    />
                    <input
                      type="email"
                      placeholder="Email"
                      className={inputClass}
                      value={draft.email}
                      onChange={(e) => patch({ email: e.target.value })}
                    />
                    <input
                      placeholder="Business name (if any)"
                      className={inputClass}
                      value={draft.businessName}
                      onChange={(e) => patch({ businessName: e.target.value })}
                    />
                    <input
                      placeholder="Project name"
                      className={inputClass}
                      value={draft.projectTitle}
                      onChange={(e) => patch({ projectTitle: e.target.value })}
                    />
                    {instagramOffer ? (
                      <p className="text-sm text-black">
                        <span className="text-[11px] font-semibold tracking-[0.16em] text-[#7a7a7a] uppercase">
                          Project type
                        </span>
                        <span className="mt-1 block">{draft.serviceType}</span>
                      </p>
                    ) : (
                    <fieldset>
                      <legend className="text-[11px] font-semibold tracking-[0.16em] text-black uppercase">
                        Project type
                      </legend>
                      <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                        {serviceTypes.map((service) => (
                          <button
                            key={service}
                            type="button"
                            aria-pressed={draft.serviceType === service}
                            onClick={() => {
                              patch({ serviceType: service })
                              if (quoteNumber <= 0) {
                                const quote = buildProjectQuote(service)
                                patch({
                                  quoteTotal: String(quote.total),
                                  setupFee: quote.setupFee,
                                  quoteLineItems: quote.lineItems,
                                  estimatedTimeline: quote.timelineLabel,
                                })
                              }
                            }}
                            className={cn(
                              'border px-2.5 py-2.5 text-left text-xs sm:text-sm transition-colors',
                              draft.serviceType === service
                                ? 'border-black bg-black text-white'
                                : 'border-[#eee] text-black hover:border-black',
                            )}
                          >
                            {service}
                          </button>
                        ))}
                      </div>
                    </fieldset>
                    )}
                    <div className="flex flex-col items-center gap-2 border-t border-[#eee] pt-6">
                      <p className="text-center text-xs leading-5 text-[#999]">
                        Already have a project ID? Look it up to load your
                        record.
                      </p>
                      <LookUpMyProjectButton
                        onFound={(project) => {
                          if (project.signedAgreement) {
                            openAlreadySigned(project)
                            return
                          }
                          patch({
                            projectId: project.id,
                            name: project.name,
                            phone: project.phone,
                            email: project.email,
                            businessName: project.businessName ?? '',
                            projectTitle: project.projectTitle,
                            quoteTotal: String(project.quoteTotal),
                            ...(project.serviceType
                              ? { serviceType: project.serviceType }
                              : {}),
                          })
                        }}
                      />
                    </div>
                  </div>
                ) : null}

                {step === 1 ? (
                  <div className="mt-6">
                    <label className="block">
                      <span className="text-[11px] font-semibold tracking-[0.16em] text-black uppercase">
                        Project quote (USD)
                      </span>
                      <input
                        type="text"
                        inputMode="decimal"
                        placeholder="e.g. 3498"
                        readOnly={instagramOffer}
                        className={cn(inputClass, 'mt-2', instagramOffer && 'text-black')}
                        value={draft.quoteTotal}
                        onChange={(e) =>
                          patch({
                            quoteTotal: e.target.value.replace(/[^\d.]/g, ''),
                          })
                        }
                      />
                    </label>
                    <LookUpMyProjectButton
                      className="mt-2"
                      onFound={(project) => {
                        if (project.signedAgreement) {
                          openAlreadySigned(project)
                          return
                        }
                        patch({
                          projectId: project.id,
                          quoteTotal: String(project.quoteTotal),
                        })
                      }}
                    />
                    <div className="mt-6">
                      <CarePlanPicker
                        compact
                        value={draft.carePlanId}
                        onChange={(carePlanId) => patch({ carePlanId })}
                      />
                    </div>
                    <div className="mt-6">
                      <AgreementSections draft={draft} quoteTotal={quoteNumber} />
                    </div>
                  </div>
                ) : null}

                {step === 2 ? (
                  <div className="mt-8 space-y-5">
                    <SignaturePad
                      onChange={(signatureDataUrl) =>
                        patch({ signatureDataUrl })
                      }
                    />
                    <label className="block">
                      <span className="text-[11px] font-semibold tracking-[0.16em] text-black uppercase">
                        Type your full legal name
                      </span>
                      <input
                        placeholder="As it appears on the agreement"
                        className={cn(inputClass, 'mt-2')}
                        value={draft.signedFullName}
                        onChange={(e) =>
                          patch({ signedFullName: e.target.value })
                        }
                      />
                    </label>
                    <label className="flex items-start gap-3 text-left text-sm leading-6">
                      <input
                        type="checkbox"
                        checked={draft.accepted}
                        onChange={(e) => patch({ accepted: e.target.checked })}
                        className="mt-1 size-4 accent-black"
                      />
                      <span>
                        I have read this agreement and accept the{' '}
                        {Math.round(DEPOSIT_PERCENT * 100)}% project retainer
                        to start. I understand it compensates the studio for
                        other work set aside, that none of it is refunded once
                        the project has started, and that any refund after that
                        is limited to {Math.round(RETAINER_REFUND_CAP_PERCENT * 100)}%
                        depending on the milestone. I authorize {siteConfig.name}{' '}
                        to proceed under these terms.
                      </span>
                    </label>
                  </div>
                ) : null}

                {errors.length > 0 ? (
                  <ul className="mt-6 text-center text-xs text-red-700">
                    {errors.map((message) => (
                      <li key={message}>{message}</li>
                    ))}
                  </ul>
                ) : null}

                <div className="mx-auto mt-8 flex w-full max-w-xl flex-col gap-3">
                  {step > 0 ? (
                    <button
                      type="button"
                      onClick={goBack}
                      className="px-1 py-2 text-left text-[11px] font-semibold tracking-[0.16em] text-black uppercase"
                    >
                      Back
                    </button>
                  ) : null}
                  {step < 2 ? (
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
                      disabled={submitting}
                      className={jumboButtonClassName()}
                    >
                      {submitting ? 'Saving…' : 'Sign & finish'}
                    </button>
                  )}
                </div>
                </>
                )}
              </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </ClientAgreementContext.Provider>
  )
}

function AlreadySignedPanel({
  titleId,
  project,
  onView,
  onDownload,
}: {
  titleId: string
  project: ClientProject
  onView: () => void
  onDownload: () => void
}) {
  const signed = project.signedAgreement
  if (!signed) return null

  return (
    <>
      <p className="text-center text-[11px] font-semibold tracking-[0.2em] text-[#7a7a7a] uppercase">
        Client agreement
      </p>
      <h2
        id={titleId}
        className="font-heading mt-3 text-center text-3xl text-black"
      >
        You&apos;ve already signed!
      </h2>
      <p className="mt-4 text-center font-display text-2xl font-bold text-black">
        You are good to go.
      </p>
      <p className="mt-4 text-center text-sm leading-7">
        {project.projectTitle}
        <span className="mt-1 block text-xs tracking-[0.08em] text-[#999] uppercase">
          {project.id}
        </span>
        <span className="mt-2 block">
          Signed by {signed.signedFullName} on {formatReceiptDate(signed.signedAt)}
        </span>
      </p>
      <div className="mt-8 flex w-full max-w-xl flex-col gap-3">
        <button
          type="button"
          onClick={onView}
          className={jumboButtonClassName()}
        >
          View agreement
        </button>
        <button
          type="button"
          onClick={onDownload}
          className={jumboButtonOutlineClassName()}
        >
          Download
        </button>
      </div>
    </>
  )
}