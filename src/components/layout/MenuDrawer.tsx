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
const SUB_STAGGER_MS = 52
const SUB_LINK_MS = 320
const SUB_PANEL_MS = 400
const SUB_OPEN_HOLD_MS = 72

type MenuDrawerProps = {
  open: boolean
  onClose: () => void
}

function AboutSubmenu({
  open,
  expanded,
  children,
  onNavigate,
}: {
  open: boolean
  expanded: boolean
  children: readonly { label: string; href: string }[]
  onNavigate: () => void
}) {
  const { pathname } = useLocation()
  const live = open && expanded
  const count = children.length
  const closeSpan = Math.max(0, count - 1) * SUB_STAGGER_MS + SUB_LINK_MS

  return (
    <div
      data-about-submenu
      className={cn(
        'grid min-h-0 w-full overflow-clip [contain:paint] transition-[grid-template-rows,margin-top] ease-[cubic-bezier(0.76,0,0.24,1)] motion-reduce:transition-none motion-reduce:delay-0 lg:w-max lg:transition-[grid-template-columns]',
        live
          ? 'mt-5 grid-rows-[1fr] lg:mt-0 lg:grid-rows-[1fr] lg:grid-cols-[1fr]'
          : 'mt-0 grid-rows-[0fr] lg:grid-rows-[1fr] lg:grid-cols-[0fr]',
        !expanded && 'pointer-events-none',
      )}
      style={{
        transitionDuration: `${SUB_PANEL_MS}ms`,
        transitionDelay: live ? `${SUB_OPEN_HOLD_MS}ms` : `${closeSpan}ms`,
      }}
      aria-hidden={!expanded}
    >
      <div
        className={cn(
          'min-h-0 min-w-0 overflow-clip transition-[clip-path] ease-[cubic-bezier(0.76,0,0.24,1)] motion-reduce:transition-none motion-reduce:delay-0',
          live
            ? '[clip-path:inset(0_0_0_0)]'
            : '[clip-path:inset(100%_0_0_0)] lg:[clip-path:inset(0_100%_0_0)]',
        )}
        style={{
          transitionDuration: `${SUB_PANEL_MS}ms`,
          transitionDelay: live ? `${SUB_OPEN_HOLD_MS}ms` : `${closeSpan}ms`,
        }}
      >
        <ul className="flex flex-col items-center gap-3 lg:w-max lg:flex-row lg:items-center lg:gap-6 lg:pl-8">
          {children.map((child, childIndex) => {
            const childActive =
              child.href === '/about'
                ? pathname === '/about'
                : pathname.startsWith(child.href)
            return (
              <li key={child.href}>
                <Link
                  to={child.href}
                  onClick={onNavigate}
                  tabIndex={expanded ? undefined : -1}
                  className={cn(
                    'font-logo inline-block text-sm leading-none font-normal tracking-[0.14em] uppercase transition-opacity ease-[cubic-bezier(0.76,0,0.24,1)] hover:text-white motion-reduce:transition-none motion-reduce:delay-0',
                    'text-white/70',
                    live ? 'opacity-100' : 'pointer-events-none opacity-0',
                    childActive && live && 'text-white',
                  )}
                  style={{
                    transitionDuration: `${SUB_LINK_MS}ms`,
                    transitionDelay: live
                      ? `${SUB_OPEN_HOLD_MS + 80 + childIndex * SUB_STAGGER_MS}ms`
                      : `${(count - 1 - childIndex) * SUB_STAGGER_MS}ms`,
                  }}
                >
                  {child.label}
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}

export function MenuDrawer({ open, onClose }: MenuDrawerProps) {
  const { pathname } = useLocation()
  const { openProject } = useStartProject()
  const { openPayment } = useMakePayment()
  const { openAgreementLookup } = useClientAgreement()
  const [aboutOpen, setAboutOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    setAboutOpen(
      pathname === '/about' ||
        pathname.startsWith('/about/') ||
        pathname.startsWith('/community'),
    )
  }, [open, pathname])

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
  const [aboutScrollExtra, setAboutScrollExtra] = useState(0)
  const navTopLocked = useRef<number | null>(null)

  const desktopMenu = () => window.matchMedia('(min-width: 1024px)').matches

  const collapsedNavHeight = (nav: HTMLElement) => {
    const total = nav.getBoundingClientRect().height
    if (desktopMenu()) return total
    const sub = nav.querySelector('[data-about-submenu]')
    const subHeight =
      sub instanceof HTMLElement ? sub.getBoundingClientRect().height : 0
    return Math.max(0, total - subHeight)
  }

  useLayoutEffect(() => {
    if (!open) {
      navTopLocked.current = null
      setNavTop(null)
      setAboutScrollExtra(0)
      return
    }

    const refreshBounds = (recenter: boolean) => {
      const logo = document.querySelector('header a[aria-label$="home"]')
      const nav = navRef.current
      const start = startRef.current
      if (!logo || !nav || !start) return

      const logoBottom = logo.getBoundingClientRect().bottom
      const startTop = start.getBoundingClientRect().top
      const available = startTop - logoBottom

      if (recenter || navTopLocked.current === null) {
        const navHeight = collapsedNavHeight(nav)
        const centered = logoBottom + (available - navHeight) / 2
        const next = Math.round(
          navHeight >= available - 12
            ? logoBottom + 24
            : Math.max(
                logoBottom + 20,
                Math.min(centered, startTop - navHeight - 10),
              ),
        )
        navTopLocked.current = next
        setNavTop(next)
      } else {
        setNavTop(navTopLocked.current)
      }
    }

    refreshBounds(true)
    const frame = requestAnimationFrame(() => refreshBounds(true))

    const onResize = () => refreshBounds(false)
    window.addEventListener('resize', onResize)
    const observer = new ResizeObserver(onResize)
    const header = document.querySelector('header')
    if (header) observer.observe(header)
    if (startRef.current) observer.observe(startRef.current)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', onResize)
      observer.disconnect()
    }
  }, [open])

  useLayoutEffect(() => {
    if (!open || !aboutOpen) {
      setAboutScrollExtra(0)
      return
    }

    const sub = navRef.current?.querySelector('[data-about-submenu]')
    if (!(sub instanceof HTMLElement)) {
      setAboutScrollExtra(0)
      return
    }

    const measure = () => {
      if (desktopMenu()) {
        setAboutScrollExtra(0)
        return
      }
      setAboutScrollExtra(Math.ceil(sub.getBoundingClientRect().height))
    }

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(sub)
    return () => observer.disconnect()
  }, [open, aboutOpen])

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
      <div className="h-full overflow-y-auto overscroll-contain">
        <div
          className="relative transition-[min-height] duration-[400ms] ease-[cubic-bezier(0.76,0,0.24,1)] motion-reduce:transition-none"
          style={{
            minHeight: `calc(100% + ${aboutScrollExtra}px)`,
          }}
        >
        <nav
          ref={navRef}
          className="absolute inset-x-0 flex flex-col items-center px-8 sm:px-12"
          style={{ top: navTop ?? 0 }}
          aria-label="Primary"
        >
          <ul className="flex flex-col items-center gap-7 sm:gap-8">
            {menu.map((item, index) => {
              const children = 'children' in item ? item.children : undefined
              const active = children
                ? children.some((child) =>
                    child.href === '/about'
                      ? pathname === '/about'
                      : pathname.startsWith(child.href),
                  )
                : item.href === '/'
                  ? pathname === '/'
                  : pathname.startsWith(item.href)
              const linkClass = cn(
                'font-logo inline-block text-[2rem] leading-none font-normal tracking-[0.06em] text-white/85 uppercase transition-[opacity,translate,color] ease-[cubic-bezier(0.76,0,0.24,1)] hover:text-white sm:text-[2.75rem] sm:tracking-[0.08em] md:text-5xl motion-reduce:transition-none motion-reduce:delay-0',
                open ? 'translate-y-0 opacity-100' : 'translate-y-5 opacity-0',
                active && 'text-white',
              )
              const linkStyle = {
                transitionDuration: `${LINK_MS}ms`,
                transitionDelay: open
                  ? `${ENTER_HOLD_MS + index * STAGGER_MS}ms`
                  : `${(menu.length - index) * STAGGER_MS}ms`,
              }
              return (
                <li
                  key={item.label}
                  className={cn(
                    'text-center',
                    children && 'relative isolate lg:flex lg:items-center lg:justify-center',
                  )}
                >
                  {children ? (
                    <button
                      type="button"
                      aria-expanded={aboutOpen}
                      onClick={() => setAboutOpen((current) => !current)}
                      className={linkClass}
                      style={linkStyle}
                    >
                      {item.label}
                    </button>
                  ) : (
                    <Link
                      to={item.href}
                      onClick={onClose}
                      className={linkClass}
                      style={linkStyle}
                    >
                      {item.label}
                    </Link>
                  )}
                  {children ? (
                    <AboutSubmenu
                      open={open}
                      expanded={aboutOpen}
                      onNavigate={onClose}
                    >
                      {children}
                    </AboutSubmenu>
                  ) : null}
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
    </div>
  )
}
