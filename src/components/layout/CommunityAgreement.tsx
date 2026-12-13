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
import { submitSignedAgreement } from '@/lib/agreementSubmit'
import { useTransactionReceipt } from '@/components/layout/TransactionReceipt'
import { createReceiptId } from '@/lib/receipts'
import { jumboButtonClassName } from '@/lib/jumboButton'
import { cn } from '@/lib/utils'

const COMMUNITY_AGREEMENT_KEY = 'projectbacklight-community-agreement'

type Draft = {
  name: string
  phone: string
  email: string
  organizationName: string
  projectTitle: string
  signedFullName: string
  signatureDataUrl: string
  accepted: boolean
}

const emptyDraft: Draft = {
  name: '',
  phone: '',
  email: '',
  organizationName: '',
  projectTitle: '',
  signedFullName: '',
  signatureDataUrl: '',
  accepted: false,
}

type CommunityAgreementContextValue = {
  openCommunityAgreement: () => void
  isOpen: boolean
}

const CommunityAgreementContext =
  createContext<CommunityAgreementContextValue | null>(null)

export function useCommunityAgreement() {
  const value = useContext(CommunityAgreementContext)
  if (!value) {
    throw new Error(
      'useCommunityAgreement must be used within CommunityAgreementProvider',
    )
  }
  return value
}

const inputClass =
  'w-full border-0 border-b border-[#ddd] bg-transparent py-2.5 text-sm text-black outline-none placeholder:text-[#999] focus:border-black'

function CommunityAgreementBody() {
  return (
    <div className="space-y-4 text-left text-sm leading-7">
      <p className="font-display text-xs font-bold tracking-[0.18em] text-[#7a7a7a] uppercase">
        Community nonprofit website agreement
      </p>
      <p>
        This agreement is between {siteConfig.name} (the studio) and the
        organization representative named in this form. It covers a{' '}
        <strong className="text-black">free website</strong> for a qualifying
        nonprofit or community organization whose work raises awareness or
        serves a public good.
      </p>

      <h3 className="font-heading text-lg text-black">What the studio provides</h3>
      <ul className="list-disc space-y-2 pl-5">
        <li>
          A simple <strong className="text-black">3–5 page</strong> website:
          Home, About, News or Events, Contact (with a contact form), and an
          optional donations page or button if you want one.
        </li>
        <li>
          <strong className="text-black">Domain</strong> purchase and
          configuration at no studio charge for the initial setup.
        </li>
        <li>
          <strong className="text-black">Database</strong> configuration for the
          site.
        </li>
        <li>
          <strong className="text-black">Web hosting</strong> setup and launch
          support.
        </li>
        <li>
          A <strong className="text-black">simple CMS</strong> so your staff can
          update copy, photos, and posts after launch.
        </li>
      </ul>

      <h3 className="font-heading text-lg text-black">Your responsibilities</h3>
      <p>
        Ongoing third-party costs remain the organization&apos;s responsibility.
        These may include:
      </p>
      <ul className="list-disc space-y-2 pl-5">
        <li>Yearly domain renewal</li>
        <li>Monthly database service fees</li>
        <li>Monthly hosting fees</li>
      </ul>
      <p>
        You agree to keep those accounts in good standing and provide timely
        access when the studio needs it for maintenance or handover.
      </p>

      <h3 className="font-heading text-lg text-black">Content &amp; eligibility</h3>
      <p>
        You confirm the organization is a registered nonprofit or an established
        community group for a good cause, not a commercial venture. You will
        supply accurate text, photos, and permissions needed to publish the site.
      </p>

      <h3 className="font-heading text-lg text-black">Acceptance</h3>
      <p>
        By signing below, you agree to these terms and authorize {siteConfig.name}{' '}
        to begin the community website project under this scope.
      </p>
    </div>
  )
}

export function CommunityAgreementProvider({ children }: { children: ReactNode }) {
  const { showReceipt } = useTransactionReceipt()
  const titleId = useId()
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState(0)
  const overlayRef = useModalOverlayScrollReset(open, step)
  const [draft, setDraft] = useState<Draft>(emptyDraft)
  const [errors, setErrors] = useState<string[]>([])
  const [submitting, setSubmitting] = useState(false)

  const openCommunityAgreement = useCallback(() => {
    setDraft(emptyDraft)
    setStep(0)
    setErrors([])
    setOpen(true)
  }, [])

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
    const next: string[] = []
    if (current === 0) {
      if (!draft.name.trim()) next.push('Name is required.')
      if (!draft.phone.trim()) next.push('Phone is required.')
      if (!draft.email.trim() || !draft.email.includes('@')) {
        next.push('A valid email is required.')
      }
      if (!draft.organizationName.trim()) {
        next.push('Organization name is required.')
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
    if (step === 0 && !draft.projectTitle.trim()) {
      patch({ projectTitle: `${draft.organizationName.trim()} website` })
    }
    setStep((s) => Math.min(s + 1, 2))
  }

  const goBack = () => {
    setErrors([])
    setStep((s) => Math.max(s - 1, 0))
  }

  const submit = async () => {
    if (!validateStep(2)) return
    setSubmitting(true)
    const signedAt = new Date().toISOString()
    const projectTitle =
      draft.projectTitle.trim() ||
      `${draft.organizationName.trim()} website`

    const record = {
      name: draft.name.trim(),
      phone: draft.phone.trim(),
      email: draft.email.trim(),
      organizationName: draft.organizationName.trim(),
      projectTitle,
      signatureDataUrl: draft.signatureDataUrl,
      signedFullName: draft.signedFullName.trim(),
      signedAt,
    }

    sessionStorage.setItem(COMMUNITY_AGREEMENT_KEY, JSON.stringify(record))

    await submitSignedAgreement({
      variant: 'community',
      ...record,
    })

    setSubmitting(false)
    setOpen(false)
    setStep(0)
    setDraft(emptyDraft)

    showReceipt({
      data: {
        kind: 'community-agreement',
        receiptId: createReceiptId('community-agreement'),
        issuedAt: signedAt,
        name: record.name,
        phone: record.phone,
        email: record.email,
        organizationName: record.organizationName,
        projectTitle: record.projectTitle,
        signedFullName: record.signedFullName,
        signatureDataUrl: record.signatureDataUrl,
      },
    })
  }

  const stepTitles = ['Your information', 'Review agreement', 'Sign']

  return (
    <CommunityAgreementContext.Provider
      value={{ openCommunityAgreement, isOpen: open }}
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
                onMouseDown={() => setOpen(false)}
              />
              <div className="relative flex min-h-full items-start justify-center px-4 py-8 sm:px-6 sm:pb-12 sm:pt-10">
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                className="relative z-10 mb-8 w-full max-w-2xl rounded-2xl bg-white px-6 py-8 text-[#666] shadow-[0_20px_50px_rgba(0,0,0,0.18)] sm:px-10 sm:py-10"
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
                  Community agreement · Step {step + 1} of 3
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
                      Tell me who you are and which organization you&apos;re
                      building for.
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
                      placeholder="Organization name"
                      className={inputClass}
                      value={draft.organizationName}
                      onChange={(e) =>
                        patch({ organizationName: e.target.value })
                      }
                    />
                    <input
                      placeholder="Website project name (optional)"
                      className={inputClass}
                      value={draft.projectTitle}
                      onChange={(e) => patch({ projectTitle: e.target.value })}
                    />
                  </div>
                ) : null}

                {step === 1 ? (
                  <div className="mt-6">
                    <CommunityAgreementBody />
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
                        I have read this agreement and authorize{' '}
                        {siteConfig.name} to begin the community website under
                        these terms. I understand ongoing domain, database, and
                        hosting costs are the organization&apos;s responsibility.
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
              </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </CommunityAgreementContext.Provider>
  )
}