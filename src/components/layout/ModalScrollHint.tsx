import { ChevronDown } from 'lucide-react'
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react'

import { cn } from '@/lib/utils'

function resetElementScroll(el: HTMLElement) {
  el.scrollTop = 0
  el.scrollLeft = 0
}

/** Run after paint so mobile browsers apply scroll position reliably. */
function flushScrollReset(el: HTMLElement) {
  resetElementScroll(el)
  requestAnimationFrame(() => {
    resetElementScroll(el)
    requestAnimationFrame(() => resetElementScroll(el))
  })
}

/**
 * Attach to the fixed `overflow-y-auto` modal backdrop.
 * Resets scroll when the modal opens and when `scrollKey` changes (e.g. wizard step).
 */
export function useModalOverlayScrollReset(open: boolean, scrollKey?: unknown) {
  const overlayRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    if (!open) return
    const el = overlayRef.current
    if (!el) return
    flushScrollReset(el)
    const dialog = el.querySelector('[role="dialog"]')
    if (dialog instanceof HTMLElement) {
      resetElementScroll(dialog)
    }
  }, [open, scrollKey])

  return overlayRef
}

function useScrollHintActive(scrollRef: RefObject<HTMLElement | null>, active: boolean) {
  const [show, setShow] = useState(false)

  const update = useCallback(() => {
    const el = scrollRef.current
    if (!el || !active) {
      setShow(false)
      return
    }
    const overflow = el.scrollHeight > el.clientHeight + 4
    const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 20
    setShow(overflow && !atBottom)
  }, [scrollRef, active])

  useEffect(() => {
    if (!active) {
      setShow(false)
      return
    }
    const el = scrollRef.current
    if (!el) return

    update()
    el.addEventListener('scroll', update, { passive: true })
    const observer = new ResizeObserver(update)
    observer.observe(el)
    window.addEventListener('resize', update, { passive: true })
    return () => {
      el.removeEventListener('scroll', update)
      observer.disconnect()
      window.removeEventListener('resize', update)
    }
  }, [active, update])

  return show
}

type ModalScrollHintProps = {
  show: boolean
  className?: string
}

export function ModalScrollHint({ show, className }: ModalScrollHintProps) {
  return (
    <div
      aria-hidden
      className={cn(
        'pointer-events-none absolute inset-x-0 bottom-0 z-10 flex justify-center rounded-b-2xl bg-gradient-to-t from-white from-35% via-white/85 to-transparent pb-4 pt-10 transition-opacity duration-300 motion-reduce:transition-none',
        show ? 'opacity-100' : 'opacity-0',
        className,
      )}
    >
      <span className="modal-scroll-hint flex size-9 items-center justify-center rounded-full border border-black/10 bg-white/90 text-black/40 shadow-[0_8px_20px_rgba(0,0,0,0.06)]">
        <ChevronDown className="size-4" strokeWidth={1.5} />
      </span>
    </div>
  )
}

type ModalScrollBodyProps = {
  active?: boolean
  scrollKey?: unknown
  className?: string
  children: ReactNode
}

export function ModalScrollBody({
  active = true,
  scrollKey,
  className,
  children,
}: ModalScrollBodyProps) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const showHint = useScrollHintActive(scrollRef, active)

  useLayoutEffect(() => {
    if (!active) return
    const el = scrollRef.current
    if (!el) return
    flushScrollReset(el)
  }, [active, scrollKey])

  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <div
        ref={scrollRef}
        className={cn('min-h-0 flex-1 overflow-y-auto overscroll-contain', className)}
      >
        {children}
      </div>
      <ModalScrollHint show={showHint} />
    </div>
  )
}