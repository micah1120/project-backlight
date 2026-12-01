import { X } from 'lucide-react'
import { useEffect, useId, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'

import { givingPledge } from '@/data/studio'
import { cn } from '@/lib/utils'

const DISMISS_KEY = 'projectbacklight-giving-pledge-dismissed'

export function GivingPledgeModal() {
  const titleId = useId()
  const [open, setOpen] = useState(false)
  const [entered, setEntered] = useState(false)

  useEffect(() => {
    if (sessionStorage.getItem(DISMISS_KEY)) return
    const showTimer = window.setTimeout(() => {
      setOpen(true)
      requestAnimationFrame(() => setEntered(true))
    }, 1400)
    return () => window.clearTimeout(showTimer)
  }, [])

  const dismiss = () => {
    sessionStorage.setItem(DISMISS_KEY, '1')
    setEntered(false)
    window.setTimeout(() => setOpen(false), 200)
  }

  if (!open) return null

  return createPortal(
    <div
      className="pointer-events-none fixed inset-0 z-[45] flex items-end justify-center p-4 sm:items-end sm:justify-end sm:p-6"
      aria-live="polite"
    >
      <button
        type="button"
        aria-label="Dismiss"
        className="pointer-events-auto absolute inset-0 bg-black/20 transition-opacity duration-200 sm:bg-transparent"
        onClick={dismiss}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={cn(
          'pointer-events-auto relative w-full max-w-md rounded-2xl border border-[#eee] bg-white p-5 shadow-[0_20px_50px_rgba(0,0,0,0.15)] transition-all duration-200 ease-out sm:max-w-sm',
          entered
            ? 'translate-y-0 opacity-100'
            : 'translate-y-3 opacity-0 sm:translate-y-4',
        )}
      >
        <button
          type="button"
          aria-label="Close"
          onClick={dismiss}
          className="absolute top-3.5 right-3.5 text-[#999] transition-colors hover:text-black"
        >
          <X className="size-4" strokeWidth={1.5} />
        </button>
        <p
          id={titleId}
          className="pr-6 text-[11px] font-semibold tracking-[0.16em] text-black uppercase"
        >
          {givingPledge.label}
        </p>
        <p className="mt-2 text-sm leading-6 text-[#555]">
          {givingPledge.body}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Link
            to={givingPledge.communityHref}
            onClick={dismiss}
            className="text-sm font-semibold text-black underline decoration-[#ccc] underline-offset-[3px] hover:decoration-black"
          >
            {givingPledge.communityLink}
          </Link>
          <button
            type="button"
            onClick={dismiss}
            className="ml-auto bg-black px-4 py-2 text-[11px] font-semibold tracking-[0.14em] text-white uppercase hover:bg-[#7a7a7a]"
          >
            Got it
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}