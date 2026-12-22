import { X } from 'lucide-react'
import { useEffect, useId, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'

import { HolidayPriceSash } from '@/components/home/HolidayPriceSash'
import { ModalScrollBody } from '@/components/layout/ModalScrollHint'
import { DEFAULT_CARE_PLAN_ID } from '@/data/carePlans'
import {
  formatOfferUsd,
  INSTAGRAM_LEAD_LIST_PRICE,
  INSTAGRAM_LEAD_PRICE,
  INSTAGRAM_LEAD_SERVICE,
  INSTAGRAM_LEAD_TIMELINE,
  instagramLeadDeposit,
  instagramLeadLineItem,
} from '@/data/instagramLeadOffer'
import { createClientProjectId } from '@/lib/clientProjectId'
import { rememberClientProject } from '@/lib/clientProjectsDb'
import {
  deliverProjectInquiry,
  type ProjectInquirySubmission,
} from '@/lib/projectInquiry'
import { cn } from '@/lib/utils'

const inputClass =
  'w-full border-0 border-b border-[#ddd] bg-transparent py-2.5 text-sm text-black outline-none placeholder:text-[#999] focus:border-black'

const stepTitles = ['Your Instagram', 'Your website', 'Your details', 'Review and continue']

const pageParts = [
  { id: 'leads', label: 'Leads' },
  { id: 'quotes', label: 'Quotes' },
  { id: 'payments', label: 'Payments' },
  { id: 'contacts', label: 'Contacts' },
  { id: 'news', label: 'News' },
  { id: 'events', label: 'Events' },
  { id: 'shop', label: 'Shop' },
  { id: 'booking', label: 'Booking' },
  { id: 'appointment', label: 'Appointment' },
] as const

type PagePartId = (typeof pageParts)[number]['id']

function consistLine(ids: readonly PagePartId[]) {
  const labels = pageParts
    .filter((part) => ids.includes(part.id))
    .map((part) => part.label.toLowerCase())
  if (labels.length === 0) return ''
  if (labels.length === 1) {
    return labels[0].charAt(0).toUpperCase() + labels[0].slice(1)
  }
  const head = labels.slice(0, -1).join(', ')
  const line = `${head}, and ${labels[labels.length - 1]}`
  return line.charAt(0).toUpperCase() + line.slice(1)
}

type InstagramPreview = {
  ok: boolean
  handle: string
  name?: string
  biography?: string
  avatar?: string | null
  images?: string[]
  private?: boolean
  error?: string
}

function websiteTitle(value: string) {
  const trimmed = value.trim()
  if (!trimmed) return 'Your website'
  if (trimmed !== trimmed.toLowerCase() && trimmed !== trimmed.toUpperCase()) {
    return trimmed
  }
  return trimmed
    .toLowerCase()
    .replace(/(^|[\s._-]+)([a-z])/g, (_, gap: string, letter: string) => {
      const space = gap.replace(/[._-]+/g, ' ')
      return `${space}${letter.toUpperCase()}`
    })
}

function websiteLines(raw: string) {
  const cleaned = raw
    .replace(/\p{Extended_Pictographic}/gu, ' ')
    .replace(/[•·|]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  if (!cleaned) return []
  const sentences = cleaned
    .split(/(?<=[.!?])\s+/)
    .map((part) => part.replace(/[.]+$/, '').trim())
    .filter(Boolean)
  return (sentences.length > 1 ? sentences : [cleaned]).slice(0, 3)
}

function heroAction(parts: readonly PagePartId[]) {
  if (parts.includes('quotes')) return 'Request a quote'
  if (
    parts.includes('booking') ||
    parts.includes('appointment') ||
    parts.includes('payments')
  ) {
    return 'Book now'
  }
  if (parts.includes('leads') || parts.includes('contacts')) return 'Send message'
  return 'Send message'
}

function HeroSample({
  businessName,
  handle,
  goal,
  parts,
  preview,
  status,
  fallbackPhoto,
  fallbackLine,
}: {
  businessName: string
  handle: string
  goal: string
  parts: readonly PagePartId[]
  preview: InstagramPreview | null
  status: 'idle' | 'loading' | 'ready' | 'error'
  fallbackPhoto?: string
  fallbackLine?: string
}) {
  const photo = preview?.images?.[0] || preview?.avatar || fallbackPhoto || ''
  const title = websiteTitle(businessName.trim() || preview?.name || 'Your website')
  const lines = websiteLines(
    preview?.biography?.trim() ||
      fallbackLine?.trim() ||
      goal.trim() ||
      'Tell us what you need, and we will get back to you.',
  )
  const usedFallback = Boolean(fallbackPhoto || fallbackLine?.trim())
  const action = heroAction(parts)

  return (
    <div className="mt-6">
      <p className="text-[11px] font-semibold tracking-[0.16em] text-[#7a7a7a] uppercase">
        Sample website
      </p>
      {status === 'loading' ? (
        <div className="mt-3 flex h-64 items-end rounded-lg bg-[#f6f4f1] px-4 py-4">
          <p className="text-sm text-[#666]">
            Reading @{preview?.handle || 'the account'}…
          </p>
        </div>
      ) : (
        <div className="mt-3 overflow-hidden rounded-lg bg-white shadow-[0_16px_40px_rgba(0,0,0,0.12)]">
          <div className="flex items-center justify-between border-b border-[#eee] px-4 py-2.5 sm:px-5">
            <span className="font-heading max-w-[48%] truncate text-sm leading-none text-black">
              {title}
            </span>
            <span className="flex items-center gap-3 text-[10px] text-[#3a3a3a] sm:gap-4 sm:text-[11px]">
              <span>Home</span>
              <span>About</span>
              <span>Contact</span>
              <span className="rounded-[3px] bg-black px-2 py-1 text-[9px] leading-none text-white sm:text-[10px]">
                Follow
              </span>
            </span>
          </div>
          <div className="grid min-h-64 grid-cols-[1.05fr_0.95fr] sm:min-h-72">
            <div className="relative z-10 flex flex-col justify-center bg-white px-5 py-6 sm:px-7">
              {handle ? (
                <p className="text-[10px] tracking-[0.18em] text-[#8a8178] uppercase">
                  @{handle}
                </p>
              ) : null}
              <p className="font-heading mt-2 text-[26px] leading-[1.05] text-balance text-black sm:text-[32px]">
                {title}
              </p>
              <div className="mt-3 max-w-[16rem] space-y-1">
                {lines.map((line) => (
                  <p
                    key={line}
                    className="text-[12px] leading-snug text-[#3f3f3f] sm:text-[13px]"
                  >
                    {line}
                  </p>
                ))}
              </div>
              <span className="mt-5 inline-flex w-fit rounded-[3px] bg-black px-3 py-1.5 text-[11px] text-white">
                {action}
              </span>
            </div>
            <div
              className="relative -ml-10 min-h-64 bg-[#eceae6] sm:-ml-14 sm:min-h-72"
              style={{
                maskImage:
                  'linear-gradient(to right, transparent 0%, black 28%, black 100%)',
                WebkitMaskImage:
                  'linear-gradient(to right, transparent 0%, black 28%, black 100%)',
              }}
            >
              {photo ? (
                <img
                  src={photo}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 h-full w-full object-cover"
                />
              ) : null}
            </div>
          </div>
        </div>
      )}
      <p className="mt-2 text-xs leading-5 text-[#888]">
        {status === 'error' || (preview && !preview.ok)
          ? usedFallback
            ? 'A first look at the website, using the photo and line you added.'
            : preview?.error ||
              'I couldn’t open that account from here. The sample uses the name you entered.'
          : preview?.private
            ? 'That account is private, so this sample uses the name only.'
            : 'A first look at the website, using the public photos and what you want on it.'}
      </p>
    </div>
  )
}

type Fields = {
  handle: string
  businessName: string
  parts: PagePartId[]
  profileLine: string
  profilePhoto: string
  name: string
  phone: string
  email: string
}

const emptyFields: Fields = {
  handle: '',
  businessName: '',
  parts: [],
  profileLine: '',
  profilePhoto: '',
  name: '',
  phone: '',
  email: '',
}

function cleanHandle(value: string) {
  const fromUrl = value.match(/instagram\.com\/([A-Za-z0-9._]+)/i)
  const handle = (fromUrl?.[1] ?? value).replace(/@/g, '').split(/[/?#\s]/)[0] ?? ''
  return handle
}

function displayHandle(value: string) {
  const trimmed = cleanHandle(value)
  return trimmed ? `@${trimmed}` : ''
}

export function InstagramLeadInquiry({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  const navigate = useNavigate()
  const titleId = useId()
  const [entered, setEntered] = useState(false)
  const [step, setStep] = useState(0)
  const [fields, setFields] = useState<Fields>(emptyFields)
  const [errors, setErrors] = useState<string[]>([])
  const [submitting, setSubmitting] = useState(false)
  const [preview, setPreview] = useState<InstagramPreview | null>(null)
  const [previewStatus, setPreviewStatus] = useState<
    'idle' | 'loading' | 'ready' | 'error'
  >('idle')

  useEffect(() => {
    if (!open) {
      setEntered(false)
      return
    }
    const frame = requestAnimationFrame(() => setEntered(true))
    return () => cancelAnimationFrame(frame)
  }, [open])

  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  function close() {
    if (fields.profilePhoto) URL.revokeObjectURL(fields.profilePhoto)
    setStep(0)
    setFields(emptyFields)
    setErrors([])
    setPreview(null)
    setPreviewStatus('idle')
    onClose()
  }

  const scanMissed =
    previewStatus === 'error' || Boolean(preview?.private && preview.ok)

  useEffect(() => {
    if (!open || step !== 1) return
    const handle = displayHandle(fields.handle).replace(/^@/, '')
    if (!handle) return
    const controller = new AbortController()
    setPreviewStatus('loading')
    setPreview({ ok: false, handle })
    void fetch(`/api/instagram-preview?handle=${encodeURIComponent(handle)}`, {
      signal: controller.signal,
    })
      .then(async (response) => {
        const data = (await response.json()) as InstagramPreview
        setPreview({ ...data, handle })
        setPreviewStatus(data.ok ? 'ready' : 'error')
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') return
        setPreviewStatus('error')
      })
    return () => controller.abort()
  }, [open, step, fields.handle])

  function patch(partial: Partial<Fields>) {
    setFields((current) => ({ ...current, ...partial }))
  }

  function validate(current: number) {
    const next: string[] = []
    if (current === 0) {
      if (!displayHandle(fields.handle)) next.push('Instagram handle is required.')
      if (!fields.businessName.trim()) next.push('Business name is required.')
    }
    if (current === 1 && scanMissed) {
      if (!fields.profilePhoto) next.push('Add a photo for the sample.')
      if (!fields.profileLine.trim()) next.push('Add the line from the profile.')
    }
    if (current === 2) {
      if (!fields.name.trim()) next.push('Name is required.')
      if (!fields.phone.trim()) next.push('Phone is required.')
      if (!fields.email.trim() || !fields.email.includes('@')) {
        next.push('A valid email is required.')
      }
    }
    setErrors(next)
    return next.length === 0
  }

  async function submit() {
    if (submitting) return
    setSubmitting(true)
    const handle = displayHandle(fields.handle).replace(/^@/, '')
    const clientProjectId = createClientProjectId()
    const projectTitle = `${fields.businessName.trim()} — ${INSTAGRAM_LEAD_SERVICE}`
    const depositDue = instagramLeadDeposit()
    const payload: ProjectInquirySubmission = {
      service: INSTAGRAM_LEAD_SERVICE,
      selectedAddOnIds: [],
      quoteLineItems: [instagramLeadLineItem],
      quoteTotal: INSTAGRAM_LEAD_PRICE,
      depositDue,
      setupFee: 0,
      estimatedTimeline: INSTAGRAM_LEAD_TIMELINE,
      carePlanId: DEFAULT_CARE_PLAN_ID,
      name: fields.name.trim(),
      phone: fields.phone.trim(),
      email: fields.email.trim(),
      businessName: fields.businessName.trim(),
      region: '',
      comments: consistLine(fields.parts),
      profileLine: fields.profileLine.trim() || undefined,
      webpageIncludes: pageParts
        .filter((part) => fields.parts.includes(part.id))
        .map((part) => part.label),
      timeline: '1 week',
      hasDomain: 'No',
      hasLogo: 'Not sure',
      yearsInBusiness: '1-3 years',
      hasWebsite: 'No',
      callDate: '',
      callTime: '',
      instagramHandle: handle,
      submittedAt: new Date().toISOString(),
      clientProjectId,
    }
    rememberClientProject({
      id: clientProjectId,
      email: payload.email,
      projectTitle,
      quoteTotal: payload.quoteTotal,
      name: payload.name,
      phone: payload.phone,
      businessName: payload.businessName,
      serviceType: INSTAGRAM_LEAD_SERVICE,
      depositDue,
    })
    const delivered = await deliverProjectInquiry(payload)
    setSubmitting(false)
    if (!delivered.stored) {
      toast.error('Could not confirm your inquiry', {
        description:
          delivered.status === 503
            ? 'Backend is not configured on this environment. Use the live site or vercel dev.'
            : 'Your inquiry is saved in this browser. You can still sign the agreement from the next screen.',
      })
    } else {
      toast.success('Inquiry received', {
        description: `Project ${delivered.projectId ?? clientProjectId} is ready to sign.`,
      })
    }
    close()
    navigate('/project-start/review')
  }

  if (!open) return null

  const deposit = instagramLeadDeposit()

  return createPortal(
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-4 sm:p-8">
      <button
        type="button"
        aria-label="Dismiss inquiry"
        className={cn(
          'absolute inset-0 bg-black/45 transition-opacity duration-200',
          entered ? 'opacity-100' : 'opacity-0',
        )}
        onClick={close}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={cn(
          'relative flex max-h-[calc(100svh-2rem)] w-full flex-col overflow-hidden rounded-2xl bg-white shadow-[0_24px_60px_rgba(0,0,0,0.18)] transition-all duration-300',
          step === 1 ? 'max-w-3xl' : 'max-w-lg',
          entered ? 'translate-y-0 scale-100 opacity-100' : 'translate-y-4 scale-95 opacity-0',
        )}
      >
        <HolidayPriceSash />
        <button
          type="button"
          aria-label="Close"
          onClick={close}
          className="absolute top-4 right-4 z-20 text-[#999] transition-colors hover:text-black"
        >
          <X className="size-4" strokeWidth={1.5} />
        </button>
        <ModalScrollBody
          active={open && entered}
          scrollKey={step}
          className="px-6 pt-24 pb-10 sm:px-8 sm:pt-28"
        >
          <p className="text-center text-[11px] font-semibold tracking-[0.2em] text-[#7a7a7a] uppercase">
            Turn your Instagram into a website · Step {step + 1} of {stepTitles.length}
          </p>
          <h2 id={titleId} className="font-heading mt-3 text-center text-3xl text-black">
            {stepTitles[step]}
          </h2>

          {step === 0 ? (
            <div className="mt-8 space-y-5">
              <p className="text-center text-sm leading-6 text-[#555]">
                Share the account the website should be built from.
              </p>
              <label className="block">
                <span className="text-[11px] font-semibold tracking-[0.16em] text-black uppercase">
                  Instagram handle
                </span>
                <input
                  className={cn(inputClass, 'mt-2')}
                  placeholder="@YourAccount"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  value={fields.handle}
                  onChange={(event) => patch({ handle: event.target.value })}
                />
              </label>
              <label className="block">
                <span className="text-[11px] font-semibold tracking-[0.16em] text-black uppercase">
                  Business name
                </span>
                <input
                  className={cn(inputClass, 'mt-2')}
                  placeholder="Name on the website"
                  value={fields.businessName}
                  onChange={(event) => patch({ businessName: event.target.value })}
                />
              </label>
              <fieldset>
                <legend className="text-[11px] font-semibold tracking-[0.16em] text-black uppercase">
                  What should your website consist of
                </legend>
                <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5">
                  {pageParts.map((part) => (
                    <label
                      key={part.id}
                      className="flex items-center gap-2.5 text-sm text-black"
                    >
                      <input
                        type="checkbox"
                        checked={fields.parts.includes(part.id)}
                        onChange={() =>
                          patch({
                            parts: fields.parts.includes(part.id)
                              ? fields.parts.filter((id) => id !== part.id)
                              : [...fields.parts, part.id],
                          })
                        }
                        className="size-4 accent-black"
                      />
                      {part.label}
                    </label>
                  ))}
                </div>
              </fieldset>
            </div>
          ) : null}

          {step === 1 ? (
            <>
              {scanMissed ? (
                <div className="mt-8 space-y-5">
                  <p className="text-center text-sm leading-6 text-[#555]">
                    I couldn’t read that public account from here. Add a photo
                    and the line from the profile, and the sample will use
                    those.
                  </p>
                  <label className="block">
                    <span className="text-[11px] font-semibold tracking-[0.16em] text-black uppercase">
                      Photo from the account
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      className="mt-2 block w-full text-sm text-[#555] file:mr-3 file:border-0 file:bg-black file:px-3 file:py-2 file:text-xs file:font-semibold file:tracking-[0.14em] file:text-white file:uppercase"
                      onChange={(event) => {
                        const file = event.target.files?.[0]
                        setFields((current) => {
                          if (current.profilePhoto) {
                            URL.revokeObjectURL(current.profilePhoto)
                          }
                          if (!file || !file.type.startsWith('image/')) {
                            return { ...current, profilePhoto: '' }
                          }
                          return {
                            ...current,
                            profilePhoto: URL.createObjectURL(file),
                          }
                        })
                      }}
                    />
                  </label>
                  <label className="block">
                    <span className="text-[11px] font-semibold tracking-[0.16em] text-black uppercase">
                      Line from the profile
                    </span>
                    <input
                      className={cn(inputClass, 'mt-2')}
                      placeholder="The line under the name"
                      value={fields.profileLine}
                      onChange={(event) =>
                        patch({ profileLine: event.target.value })
                      }
                    />
                  </label>
                </div>
              ) : null}
              <HeroSample
                businessName={fields.businessName}
                handle={cleanHandle(fields.handle)}
                goal={consistLine(fields.parts)}
                parts={fields.parts}
                preview={preview}
                status={previewStatus}
                fallbackPhoto={fields.profilePhoto}
                fallbackLine={fields.profileLine}
              />
            </>
          ) : null}

          {step === 2 ? (
            <div className="mt-8 space-y-5">
              <p className="text-center text-sm leading-6 text-[#555]">
                Where should the agreement and retainer go?
              </p>
              {consistLine(fields.parts) ? (
                <p className="text-center text-sm leading-6 text-[#555]">
                  Website consists of {consistLine(fields.parts).toLowerCase()}.
                </p>
              ) : null}
              <label className="block">
                <span className="text-[11px] font-semibold tracking-[0.16em] text-black uppercase">
                  Name
                </span>
                <input
                  className={cn(inputClass, 'mt-2')}
                  autoComplete="name"
                  value={fields.name}
                  onChange={(event) => patch({ name: event.target.value })}
                />
              </label>
              <label className="block">
                <span className="text-[11px] font-semibold tracking-[0.16em] text-black uppercase">
                  Phone
                </span>
                <input
                  className={cn(inputClass, 'mt-2')}
                  autoComplete="tel"
                  value={fields.phone}
                  onChange={(event) => patch({ phone: event.target.value })}
                />
              </label>
              <label className="block">
                <span className="text-[11px] font-semibold tracking-[0.16em] text-black uppercase">
                  Email
                </span>
                <input
                  type="email"
                  autoComplete="email"
                  className={cn(inputClass, 'mt-2')}
                  value={fields.email}
                  onChange={(event) => patch({ email: event.target.value })}
                />
              </label>
            </div>
          ) : null}

          {step === 3 ? (
            <div className="mt-8">
              <p className="text-center text-sm leading-6 text-[#555]">
                {displayHandle(fields.handle)} · {fields.businessName.trim()}
              </p>
              {consistLine(fields.parts) ? (
                <p className="mt-3 text-center text-sm leading-6 text-[#555]">
                  Website consists of {consistLine(fields.parts).toLowerCase()}.
                </p>
              ) : null}
              {fields.profileLine.trim() ? (
                <p className="mt-3 text-center text-sm leading-6 text-[#555]">
                  {fields.profileLine.trim()}
                </p>
              ) : null}
              <p className="mt-4 text-center text-sm text-[#888] line-through">
                {formatOfferUsd(INSTAGRAM_LEAD_LIST_PRICE)}
              </p>
              <p className="font-display text-center text-4xl font-bold text-black">
                {formatOfferUsd(INSTAGRAM_LEAD_PRICE)}
              </p>
              <p className="mt-1 text-center text-[11px] font-semibold tracking-[0.16em] text-[#9b1c1c] uppercase">
                50% off, ends 1/11
              </p>
              <ul className="mt-5 space-y-2 text-sm leading-6 text-[#444]">
                <li>{formatOfferUsd(deposit)} to start, the rest at handover.</li>
                <li>Ready in one week.</li>
                <li>Domain, first year of hosting, and an admin dashboard are included.</li>
              </ul>
              <p className="mt-5 text-sm leading-6 text-[#555]">
                Next you will review the project ID, sign the agreement, and pay
                the retainer.
              </p>
            </div>
          ) : null}

          {errors.length > 0 ? (
            <ul className="mt-6 text-center text-xs text-red-700">
              {errors.map((message) => (
                <li key={message}>{message}</li>
              ))}
            </ul>
          ) : null}

          <div className="mt-8 flex flex-col gap-3">
            {step > 0 ? (
              <button
                type="button"
                onClick={() => {
                  setErrors([])
                  setStep((current) => current - 1)
                }}
                className="text-[11px] font-semibold tracking-[0.16em] text-black uppercase"
              >
                Back
              </button>
            ) : null}
            {step < 3 ? (
              <button
                type="button"
                onClick={() => {
                  if (!validate(step)) return
                  setStep((current) => current + 1)
                }}
                className="flex h-12 w-full items-center justify-center bg-black text-xs font-semibold tracking-[0.22em] text-white uppercase"
              >
                Continue
              </button>
            ) : (
              <button
                type="button"
                disabled={submitting}
                onClick={() => void submit()}
                className="flex h-12 w-full items-center justify-center bg-black text-xs font-semibold tracking-[0.22em] text-white uppercase disabled:opacity-60"
              >
                {submitting ? 'Sending…' : 'Continue to agreement'}
              </button>
            )}
          </div>
        </ModalScrollBody>
      </div>
    </div>,
    document.body,
  )
}
