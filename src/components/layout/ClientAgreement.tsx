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
import { siteConfig } from '@/config/site'
import {
  carePlanAgreementText,
  DEFAULT_CARE_PLAN_ID,
  getCarePlan,
  type CarePlanId,
} from '@/data/carePlans'
import {
  scopeNotesForIncludedFeatures,
  scopeNotesForLineItems,
} from '@/data/addOnScope'
import { shopsAgreementCommerceSection } from '@/data/shopCommerce'
import { serviceTypes, type ServiceType } from '@/data/serviceKinds'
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
import { cn } from '@/lib/utils'

type Draft = {
  name: string
  phone: string
  email: string
  businessName: string
  serviceType: ServiceType | ''
  projectTitle: string
  projectId: string
  quoteTotal: string
  setupFee: number
  quoteLineItems: QuoteLineItem[]
  estimatedTimeline: string
  carePlanId: CarePlanId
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

function AgreementSections({
  quoteTotal,
  deposit,
  balanceDue,
  serviceType,
  setupFee,
  quoteLineItems,
  estimatedTimeline,
  carePlanId,
}: {
  quoteTotal: number
  deposit: number
  balanceDue: number
  serviceType: string
  setupFee: number
  quoteLineItems: QuoteLineItem[]
  estimatedTimeline: string
  carePlanId: CarePlanId
}) {
  const carePlan = getCarePlan(carePlanId)
  const scopeNotes = scopeNotesForLineItems(quoteLineItems)
  const includedScope =
    serviceType && serviceTypes.includes(serviceType as ServiceType)
      ? scopeNotesForIncludedFeatures(serviceType as ServiceType)
      : []

  return (
    <div className="space-y-4 text-left text-sm leading-7">
      <p className="font-display text-xs font-bold tracking-[0.18em] text-[#7a7a7a] uppercase">
        Web design &amp; development agreement
      </p>
      <p>
        This agreement is between {siteConfig.name} (the studio) and the client named in
        this form. It covers design and development for a{' '}
        {serviceType || 'selected'} website or application project.
      </p>

      <h3 className="font-heading text-lg text-black">Project scope</h3>
      <p>
        Base delivery is a <strong className="text-black">5-view React</strong>{' '}
        responsive web application (marketing pages, contact, and core flows),
        hosted on <strong className="text-black">Vercel</strong> with{' '}
        <strong className="text-black">Supabase</strong> or a headless CMS when
        appropriate.         Typical timeline for this quote:{' '}
        <strong className="text-black">{estimatedTimeline}</strong> with good
        consistent client communication.
      </p>
      {quoteLineItems.length > 0 ? (
        <div>
          <p className="font-semibold text-black">Quoted line items</p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {quoteLineItems.map((line) => (
              <li key={line.id}>
                {line.label} — ${line.price.toLocaleString()}
              </li>
            ))}
          </ul>
          {scopeNotes.length > 0 ? (
            <>
              <p className="mt-3 font-semibold text-black">Package scope</p>
              <ul className="mt-2 list-disc space-y-2 pl-5 text-sm leading-6">
                {scopeNotes.map((note) => (
                  <li key={note.id}>
                    <strong className="text-black">{note.label}:</strong>{' '}
                    {note.scope}
                  </li>
                ))}
              </ul>
            </>
          ) : null}
          {includedScope.length > 0 ? (
            <>
              <p className="mt-3 font-semibold text-black">
                Included for this business type
              </p>
              <ul className="mt-2 list-disc space-y-2 pl-5 text-sm leading-6">
                {includedScope.map((note) => (
                  <li key={note.id}>
                    <strong className="text-black">{note.label}:</strong>{' '}
                    {note.scope}
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </div>
      ) : null}
      {quoteTotal > 0 ? (
        <p>
          Total project quote:{' '}
          <span className="font-semibold text-black">
            ${quoteTotal.toLocaleString()}
          </span>
          {setupFee > 0 ? (
            <>
              {' '}
              (includes ${setupFee.toLocaleString()} one-time database &amp;
              hosting setup).
            </>
          ) : (
            '.'
          )}
        </p>
      ) : (
        <p>
          Enter your project quote on this form if one was not already loaded
          from your project ID.
        </p>
      )}

      <h3 className="font-heading text-lg text-black">Project retainer</h3>
      <p>
        A{' '}
        <strong className="text-black">
          project retainer of {Math.round(DEPOSIT_PERCENT * 100)}%
        </strong>
        {deposit > 0 ? ` ($${agreementMoney(deposit)})` : ''} is due before
        work begins. It is part of the project total, not a fee on top. The
        setup fee is included in the quote. Work does not start until the
        retainer is received.
      </p>
      <p>
        The retainer holds your start date. It compensates the studio for
        other work set aside while this project is on the calendar.
      </p>
      <p>
        Once the project has started,{' '}
        <strong className="text-black">none of the retainer is refunded</strong>.
        If the project stops, the studio may refund up to{' '}
        <strong className="text-black">
          {Math.round(RETAINER_REFUND_CAP_PERCENT * 100)}%
        </strong>{' '}
        of the retainer, depending on the milestone reached and how far the
        work has gone. That refund is not guaranteed.
      </p>
      <p>
        If you cancel before any work has started, the retainer is refunded,
        less any time already spent preparing the project.
      </p>
      <p>
        The remaining{' '}
        <strong className="text-black">
          {Math.round(BALANCE_PERCENT * 100)}%
        </strong>
        {balanceDue > 0 ? ` ($${agreementMoney(balanceDue)})` : ''} is due at
        handover, when the project is complete.
      </p>

      <h3 className="font-heading text-lg text-black">Technology</h3>
      <p>
        Projects are built on a modern stack: <strong className="text-black">React</strong>,{' '}
        <strong className="text-black">Supabase</strong>, and{' '}
        <strong className="text-black">Vercel</strong>. When appropriate, a{' '}
        <strong className="text-black">headless CMS</strong> is used so you can
        manage content after launch. If a headless CMS is not the right fit, a
        simplified custom client portal will be built so you can log in and
        update content easily.
      </p>
      <p>
        For <strong className="text-black">e-commerce</strong>, the studio uses
        a <strong className="text-black">custom React storefront with Stripe</strong>{' '}
        and a client admin dashboard for smaller catalogs, or{' '}
        <strong className="text-black">Shopify</strong> when inventory and store
        operations exceed the standard shop scope.
      </p>
      {serviceType === 'Shops' ? (
        <p>{shopsAgreementCommerceSection()}</p>
      ) : null}

      <h3 className="font-heading text-lg text-black">
        Hosting, accounts &amp; care plan
      </h3>
      <p>{carePlanAgreementText(carePlan)}</p>

      <h3 className="font-heading text-lg text-black">Domains &amp; integrations</h3>
      <p>
        When applicable, a domain may be purchased and configured on your
        behalf. You authorize the studio to complete registrations, DNS, hosting,
        and third-party connections needed for the project.
      </p>

      <h3 className="font-heading text-lg text-black">
        Sensitive information
      </h3>
      <p>
        You understand that completing the project may require sharing
        credentials or sensitive details (including banking, payment processor,
        or platform passwords) so financial setups and integrations can be
        initialized. You agree to provide accurate information and accept that
        the studio will use it only to complete the agreed scope. Handle
        credentials through secure channels when the studio requests them.
      </p>

      <h3 className="font-heading text-lg text-black">Acceptance</h3>
      <p>
        By signing below, you agree to these terms, the project retainer, and
        the payment schedule.
      </p>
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
      serviceType: draft.serviceType as ServiceType,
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
    await submitSignedAgreement({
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
      signedFullName: record.signedFullName,
      signatureDataUrl: record.signatureDataUrl,
    })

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
            <div className="fixed inset-0 z-[86] overflow-y-auto overscroll-contain bg-black/55">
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
                      Tell us who you are and what we&apos;re building. If you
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
                        className={cn(inputClass, 'mt-2')}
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
                      <AgreementSections
                        quoteTotal={quoteNumber}
                        deposit={quoteNumber * DEPOSIT_PERCENT}
                        balanceDue={quoteNumber * BALANCE_PERCENT}
                        serviceType={draft.serviceType}
                        setupFee={draft.setupFee}
                        quoteLineItems={draft.quoteLineItems}
                        estimatedTimeline={draft.estimatedTimeline}
                        carePlanId={draft.carePlanId}
                      />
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

                <div className="mt-8 flex flex-wrap justify-center gap-3">
                  {step > 0 ? (
                    <button
                      type="button"
                      onClick={goBack}
                      className="border border-black px-5 py-3 text-[11px] font-semibold tracking-[0.16em] text-black uppercase"
                    >
                      Back
                    </button>
                  ) : null}
                  {step < 2 ? (
                    <button
                      type="button"
                      onClick={goNext}
                      className="bg-black px-5 py-3 text-[11px] font-semibold tracking-[0.16em] text-white uppercase hover:bg-[#7a7a7a]"
                    >
                      Continue
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void submit()}
                      disabled={submitting}
                      className="bg-black px-5 py-3 text-[11px] font-semibold tracking-[0.16em] text-white uppercase hover:bg-[#7a7a7a] disabled:opacity-60"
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

function agreementMoney(amount: number) {
  return amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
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
      <div className="mt-8 flex flex-col gap-2 sm:flex-row sm:justify-center">
        <button
          type="button"
          onClick={onView}
          className="bg-black px-5 py-3 text-[11px] font-semibold tracking-[0.16em] text-white uppercase hover:bg-[#7a7a7a]"
        >
          View agreement
        </button>
        <button
          type="button"
          onClick={onDownload}
          className="border border-black px-5 py-3 text-[11px] font-semibold tracking-[0.16em] text-black uppercase"
        >
          Download
        </button>
      </div>
    </>
  )
}