import { LayoutDashboard, PenLine, Rocket, X } from 'lucide-react'
import { useEffect, useId, useState } from 'react'
import { createPortal } from 'react-dom'

import { ModalScrollBody } from '@/components/layout/ModalScrollHint'
import { cn } from '@/lib/utils'

const steps = [
  {
    icon: LayoutDashboard,
    text: 'I build the site and a dashboard you can sign in to.',
  },
  {
    icon: PenLine,
    text: 'You edit pages, swap photos, and write updates there.',
  },
  {
    icon: Rocket,
    text: 'You publish. The change goes live without a developer for every edit.',
  },
]

type HowItWorksModalProps = {
  open: boolean
  onClose: () => void
}

export function HowItWorksModal({ open, onClose }: HowItWorksModalProps) {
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
          'relative flex max-h-[calc(100svh-2rem)] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white text-center shadow-[0_24px_60px_rgba(0,0,0,0.18)] transition-all duration-300 ease-[cubic-bezier(0.22,1.2,0.36,1)] motion-reduce:transition-none',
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
          className="px-6 py-12 sm:px-10 sm:py-14"
        >
          <p className="text-sm font-semibold tracking-[0.2em] text-[#7a7a7a] uppercase">
            Easy to manage
          </p>
          <h2 id={titleId} className="font-heading mt-3 text-3xl text-black sm:text-4xl">
            How it works
          </h2>
          <ol className="mt-8 space-y-3 text-left">
            {steps.map(({ icon: Icon, text }) => (
              <li
                key={text}
                className="flex items-center gap-4 rounded-xl border border-[#eee] px-4 py-4"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#f4f4f4] text-black">
                  <Icon className="size-5" strokeWidth={1.5} aria-hidden />
                </span>
                <span className="text-sm leading-6 text-[#444]">{text}</span>
              </li>
            ))}
          </ol>
        </ModalScrollBody>
      </div>
    </div>,
    document.body,
  )
}
