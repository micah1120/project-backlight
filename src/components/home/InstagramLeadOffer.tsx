import {
  Camera,
  Clock,
  Globe,
  KeyRound,
  LayoutDashboard,
  Server,
  Wallet,
  X,
} from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

import { HolidayPriceSash } from '@/components/home/HolidayPriceSash'
import { ModalScrollBody } from '@/components/layout/ModalScrollHint'
import {
  formatOfferUsd,
  INSTAGRAM_LEAD_LIST_PRICE,
  INSTAGRAM_LEAD_PRICE,
} from '@/data/instagramLeadOffer'
import { usePageIntroDone } from '@/components/layout/PageIntro'
import { cn } from '@/lib/utils'

const SHOW_AFTER_INTRO_MS = 5000

export const offerMessage = `I'd like to turn my Instagram into a website — ${formatOfferUsd(INSTAGRAM_LEAD_PRICE)} (50% off ${formatOfferUsd(INSTAGRAM_LEAD_LIST_PRICE)}), half to start and half at handover.`

const terms = [
  { icon: Clock, label: '1 week turnaround' },
  { icon: Wallet, label: '50% down' },
  { icon: KeyRound, label: '50% at handover' },
]

const included = [
  { icon: Globe, label: 'Free domain' },
  { icon: Server, label: 'First year of hosting, paid' },
  { icon: LayoutDashboard, label: 'Admin dashboard to manage content' },
]

export function InstagramLeadOffer({
  onStart,
  openRequest = 0,
  suspended = false,
}: {
  onStart: () => void
  /** Bumps when the Instagram slide is on screen. */
  openRequest?: number
  suspended?: boolean
}) {
  const introDone = usePageIntroDone()
  const titleId = useId()
  const dismissed = useRef(false)
  const introFinishedAt = useRef(0)
  const [pageLoaded, setPageLoaded] = useState(
    () => document.readyState === 'complete',
  )
  const [open, setOpen] = useState(false)
  const [entered, setEntered] = useState(false)

  function reveal() {
    if (dismissed.current || suspended) return
    if (!introDone || Date.now() - introFinishedAt.current < SHOW_AFTER_INTRO_MS) return
    setOpen(true)
  }

  useEffect(() => {
    if (pageLoaded) return
    const markLoaded = () => setPageLoaded(true)
    window.addEventListener('load', markLoaded)
    return () => window.removeEventListener('load', markLoaded)
  }, [pageLoaded])

  useEffect(() => {
    if (!introDone) return
    if (!introFinishedAt.current) introFinishedAt.current = Date.now()
  }, [introDone])

  useEffect(() => {
    if (!introDone || !pageLoaded) return
    const elapsed = Date.now() - introFinishedAt.current
    const wait = Math.max(0, SHOW_AFTER_INTRO_MS - elapsed)
    const timer = window.setTimeout(() => reveal(), wait)
    return () => window.clearTimeout(timer)
  }, [introDone, pageLoaded])

  useEffect(() => {
    if (openRequest > 0) reveal()
  }, [openRequest])

  useEffect(() => {
    if (suspended) setOpen(false)
  }, [suspended])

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
      if (event.key === 'Escape') dismiss()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  function dismiss() {
    dismissed.current = true
    setOpen(false)
  }

  if (!open) return null

  return createPortal(
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-4 sm:p-8">
      <button
        type="button"
        aria-label="Dismiss offer"
        className={cn(
          'absolute inset-0 bg-black/45 transition-opacity duration-200',
          entered ? 'opacity-100' : 'opacity-0',
        )}
        onClick={dismiss}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={cn(
          'relative flex max-h-[calc(100svh-2rem)] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-[0_24px_60px_rgba(0,0,0,0.18)] transition-all duration-300 ease-[cubic-bezier(0.22,1.2,0.36,1)] motion-reduce:transition-none lg:max-w-5xl lg:flex-row',
          entered ? 'translate-y-0 scale-100 opacity-100' : 'translate-y-4 scale-95 opacity-0',
        )}
      >
        <HolidayPriceSash />
        <button
          type="button"
          aria-label="Close"
          onClick={dismiss}
          className="absolute top-3 right-3 z-20 flex size-8 items-center justify-center rounded-full bg-white/90 text-black shadow-sm transition-colors hover:bg-white"
        >
          <X className="size-4" strokeWidth={1.5} />
        </button>
        <div className="relative aspect-[2/1] w-full shrink-0 overflow-hidden lg:aspect-auto lg:w-1/2 lg:self-stretch">
          <picture className="contents">
            <source
              media="(min-width: 1024px)"
              srcSet="/promo/instagram-to-leads-tall.jpg"
            />
            <img
              src="/promo/instagram-to-leads.jpg"
              alt="An Instagram profile for a flower shop beside a laptop showing the matching website"
              className="size-full object-cover object-center lg:absolute lg:inset-0"
            />
          </picture>
        </div>
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <ModalScrollBody
          active={open && entered}
          scrollKey={open}
          className="px-6 pt-6 pb-4 sm:px-8"
        >
          <p className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.2em] text-[#7a7a7a] uppercase">
            <Camera className="size-3.5" strokeWidth={1.75} aria-hidden />
            New
          </p>
          <h2
            id={titleId}
            className="font-heading mt-3 text-3xl text-black sm:text-[2.15rem] sm:leading-tight"
          >
            Turn your Instagram into a website
          </h2>
          <p className="mt-3 text-sm leading-6 text-[#555]">
            The account you already post on, turned into a website that asks
            for the next customer.
          </p>
          <p className="mt-5 flex items-baseline gap-3">
            <span className="text-lg text-[#999] line-through">
              {formatOfferUsd(INSTAGRAM_LEAD_LIST_PRICE)}
            </span>
            <span className="font-display text-3xl font-bold tracking-tight text-black">
              {formatOfferUsd(INSTAGRAM_LEAD_PRICE)}
            </span>
          </p>
          <p className="mt-1 text-[11px] font-semibold tracking-[0.16em] text-[#9b1c1c] uppercase">
            50% off, ends 1/11
          </p>
          <ul className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
            {terms.map(({ icon: Icon, label }) => (
              <li
                key={label}
                className="flex items-center gap-2 rounded-xl border border-[#eee] px-3 py-2.5 text-xs font-semibold text-black"
              >
                <Icon className="size-4 shrink-0" strokeWidth={1.75} aria-hidden />
                {label}
              </li>
            ))}
          </ul>
          <ul className="mt-3 space-y-2">
            {included.map(({ icon: Icon, label }) => (
              <li
                key={label}
                className="flex items-center gap-3 text-sm leading-6 text-[#444]"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#f4f4f4] text-black">
                  <Icon className="size-4" strokeWidth={1.75} aria-hidden />
                </span>
                {label}
              </li>
            ))}
          </ul>
        </ModalScrollBody>
        <div className="shrink-0 border-t border-[#eee] px-6 py-4 sm:px-8">
          <button
            type="button"
            onClick={() => {
              dismiss()
              onStart()
            }}
            className="flex h-12 w-full items-center justify-center bg-black text-xs font-semibold tracking-[0.22em] text-white uppercase transition-colors hover:bg-[#333]"
          >
            Start this website
          </button>
        </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}
