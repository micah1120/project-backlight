import { CreditCard, FilePenLine, Sparkles } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'

import { useClientAgreement } from '@/components/layout/ClientAgreement'
import { useMakePayment } from '@/components/layout/MakePayment'
import { useStartProject } from '@/components/layout/StartProject'
import { menu } from '@/data/studio'
import { cn } from '@/lib/utils'

const STAGGER_MS = 42
const LINK_MS = 280
const PANEL_MS = 420
const ENTER_HOLD_MS = 170

type MenuDrawerProps = {
  open: boolean
  onClose: () => void
}

export function MenuDrawer({ open, onClose }: MenuDrawerProps) {
  const { pathname } = useLocation()
  const { openProject } = useStartProject()
  const { openPayment } = useMakePayment()
  const { openAgreementLookup } = useClientAgreement()

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const closeSpan = menu.length * STAGGER_MS + LINK_MS
  const navRef = useRef<HTMLElement>(null)
  const startRef = useRef<HTMLButtonElement>(null)
  const [navTop, setNavTop] = useState<number | null>(null)

  useLayoutEffect(() => {
    if (!open) return

    const place = () => {
      const logo = document.querySelector('header a[aria-label$="home"]')
      const nav = navRef.current
      const start = startRef.current
      if (!logo || !nav || !start) return

      const logoBottom = logo.getBoundingClientRect().bottom
      const startTop = start.getBoundingClientRect().top
      const navHeight = nav.getBoundingClientRect().height
      const available = startTop - logoBottom
      const centered = logoBottom + (available - navHeight) / 2
      const next = Math.round(
        navHeight >= available
          ? logoBottom
          : Math.max(logoBottom, Math.min(centered, startTop - navHeight)),
      )

      setNavTop((current) => (current === next ? current : next))
    }

    place()
    window.addEventListener('resize', place)
    const observer = new ResizeObserver(place)
    const header = document.querySelector('header')
    if (header) observer.observe(header)
    if (startRef.current) observer.observe(startRef.current)
    if (navRef.current) observer.observe(navRef.current)
    return () => {
      window.removeEventListener('resize', place)
      observer.disconnect()
    }
  }, [open])

  return (
    <div
      className={cn(
        'fixed inset-0 z-40 bg-[#0c0c0c] transition-[clip-path,visibility] ease-[cubic-bezier(0.76,0,0.24,1)] motion-reduce:transition-none motion-reduce:delay-0',
        open
          ? 'visible [clip-path:inset(0_0_0_0)]'
          : 'invisible [clip-path:inset(0_0_100%_0)]',
      )}
      style={{
        transitionDuration: open ? '180ms' : `${PANEL_MS}ms`,
        transitionDelay: open
          ? '0ms'
          : `${closeSpan}ms, ${closeSpan + PANEL_MS}ms`,
      }}
      role="dialog"
      aria-modal={open}
      aria-hidden={!open}
      aria-label="Menu"
    >
      <div className="relative h-full">
        <nav
          ref={navRef}
          className="absolute inset-x-0 flex flex-col items-center px-8 sm:px-12"
          style={{ top: navTop ?? 0 }}
          aria-label="Primary"
        >
          <ul className="flex flex-col items-center gap-7 sm:gap-8">
            {menu.map((item, index) => {
              const active =
                item.href === '/'
                  ? pathname === '/'
                  : pathname.startsWith(item.href)
              return (
                <li key={item.label} className="text-center">
                  <Link
                    to={item.href}
                    onClick={onClose}
                    className={cn(
                      'font-logo inline-block text-[2rem] leading-none font-medium tracking-[0.06em] text-white/85 uppercase transition-[opacity,translate,color] ease-[cubic-bezier(0.76,0,0.24,1)] hover:text-white sm:text-[2.75rem] sm:tracking-[0.08em] md:text-5xl motion-reduce:transition-none motion-reduce:delay-0',
                      open
                        ? 'translate-y-0 opacity-100'
                        : 'translate-y-5 opacity-0',
                      active && 'text-white',
                    )}
                    style={{
                      transitionDuration: `${LINK_MS}ms`,
                      transitionDelay: open
                        ? `${ENTER_HOLD_MS + index * STAGGER_MS}ms`
                        : `${(menu.length - index) * STAGGER_MS}ms`,
                    }}
                  >
                    {item.label}
                  </Link>
                </li>
              )
            })}
            <li className="flex items-center justify-center gap-3 md:hidden">
              <button
                type="button"
                aria-label="Make a payment"
                onClick={() => {
                  onClose()
                  openPayment()
                }}
                className={cn(
                  'flex size-14 items-center justify-center rounded-2xl bg-[#e8e8e8] text-black transition-[opacity,translate,background-color] ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#dcdcdc] motion-reduce:transition-none motion-reduce:delay-0',
                  open ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0',
                )}
                style={{
                  transitionDuration: `${LINK_MS}ms`,
                  transitionDelay: open
                    ? `${ENTER_HOLD_MS + menu.length * STAGGER_MS}ms`
                    : `${STAGGER_MS}ms`,
                }}
              >
                <CreditCard className="size-6" strokeWidth={1.75} aria-hidden />
              </button>
              <button
                type="button"
                aria-label="Sign agreement"
                onClick={() => {
                  onClose()
                  openAgreementLookup()
                }}
                className={cn(
                  'flex size-14 items-center justify-center rounded-2xl bg-[#e8e8e8] text-black transition-[opacity,translate,background-color] ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#dcdcdc] motion-reduce:transition-none motion-reduce:delay-0',
                  open ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0',
                )}
                style={{
                  transitionDuration: `${LINK_MS}ms`,
                  transitionDelay: open
                    ? `${ENTER_HOLD_MS + menu.length * STAGGER_MS + 120}ms`
                    : '0ms',
                }}
              >
                <FilePenLine className="size-6" strokeWidth={1.75} aria-hidden />
              </button>
            </li>
          </ul>
        </nav>

        <button
          ref={startRef}
          type="button"
          onClick={() => {
            onClose()
            openProject()
          }}
          className={cn(
            'group absolute inset-x-0 bottom-0 inline-flex w-full items-center justify-center gap-3 border-t border-white bg-white px-10 py-5 text-sm font-semibold tracking-[0.2em] text-black uppercase transition-[opacity,translate,background-color,border-color] ease-[cubic-bezier(0.76,0,0.24,1)] hover:border-[#7a7a7a] hover:bg-[#f3f3f3] motion-reduce:transition-none motion-reduce:delay-0 sm:py-6 sm:text-base',
            open ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0',
          )}
          style={{
            transitionDuration: `${LINK_MS}ms`,
            transitionDelay: open
              ? `${ENTER_HOLD_MS + menu.length * STAGGER_MS}ms`
              : '0ms',
          }}
        >
          <Sparkles
            className="size-5 shrink-0 transition-colors duration-300 group-hover:text-[#7a7a7a] sm:size-6 motion-reduce:transition-none"
            strokeWidth={1.6}
            aria-hidden
          />
          Start a project
        </button>
      </div>
    </div>
  )
}
