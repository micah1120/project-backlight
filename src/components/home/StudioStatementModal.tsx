import { Calendar, CreditCard, Hand, Infinity, PenLine, X, Zap } from 'lucide-react'
import { useEffect, useId, useState } from 'react'
import { createPortal } from 'react-dom'

import { ModalScrollBody } from '@/components/layout/ModalScrollHint'
import { studioStatementSection } from '@/data/studio'
import { cn } from '@/lib/utils'

const lead = 'Project Backlight crafts custom web apps for clients nearby and well beyond.'

const features = [
  { icon: PenLine, label: 'Edit content' },
  { icon: Calendar, label: 'Bookings' },
  { icon: CreditCard, label: 'Payments' },
  { icon: Zap, label: 'Stays fast' },
  { icon: Hand, label: 'You run it' },
  { icon: Infinity, label: 'Built to last' },
] as const

type StudioStatementModalProps = {
  open: boolean
  onClose: () => void
}

export function StudioStatementModal({ open, onClose }: StudioStatementModalProps) {
  const titleId = useId()
  const [entered, setEntered] = useState(false)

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
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  if (!open) return null

  return createPortal(
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 sm:p-8">
      <button
        type="button"
        aria-label="Dismiss"
        className={cn(
          'absolute inset-0 bg-black/45 transition-opacity duration-200',
          entered ? 'opacity-100' : 'opacity-0',
        )}
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={cn(
          'relative flex max-h-[calc(100svh-2rem)] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white text-center shadow-[0_24px_60px_rgba(0,0,0,0.18)] transition-all duration-300 ease-[cubic-bezier(0.22,1.2,0.36,1)] motion-reduce:transition-none',
          entered ? 'translate-y-0 scale-100 opacity-100' : 'translate-y-4 scale-95 opacity-0',
        )}
      >
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="absolute top-4 right-4 z-20 text-[#999] transition-colors hover:text-black"
        >
          <X className="size-4" strokeWidth={1.5} />
        </button>
        <ModalScrollBody
          active={open && entered}
          scrollKey={open}
          className="px-6 py-12 sm:px-12 sm:py-14"
        >
          <p className="text-sm font-semibold tracking-[0.2em] text-[#7a7a7a] uppercase">
            {studioStatementSection.eyebrow}
          </p>
          <p
            id={titleId}
            className="font-heading mt-5 text-[21px] leading-[1.6] tracking-[-0.1px] text-black md:text-2xl"
          >
            {lead}
          </p>
          <p className="mt-8 text-sm leading-6 text-[#555] md:text-base">
            A website publishes pages. A web app does the work.
          </p>
          <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {features.map(({ icon: Icon, label }) => (
              <li
                key={label}
                className="flex flex-col items-center rounded-xl border border-[#eee] px-3 py-4"
              >
                <Icon className="size-5 text-black" strokeWidth={1.5} aria-hidden />
                <span className="mt-2 text-[11px] font-semibold tracking-[0.12em] text-black uppercase">
                  {label}
                </span>
              </li>
            ))}
          </ul>
        </ModalScrollBody>
      </div>
    </div>,
    document.body,
  )
}
