import { CreditCard, FilePenLine } from 'lucide-react'
import {
  forwardRef,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { useLocation } from 'react-router-dom'

import { useClientAgreement } from '@/components/layout/ClientAgreement'
import { MenuDrawer } from '@/components/layout/MenuDrawer'
import { useMakePayment } from '@/components/layout/MakePayment'
import { SearchOverlay } from '@/components/layout/SearchOverlay'
import { useStartProject } from '@/components/layout/StartProject'
import { Wordmark } from '@/components/layout/Wordmark'
import { cn } from '@/lib/utils'

const OverlayIconButton = forwardRef<
  HTMLButtonElement,
  {
    label: string
    onClick: () => void
    delay?: number
    children: ReactNode
  }
>(function OverlayIconButton(
  { label, onClick, delay = 0, children },
  ref,
) {
  return (
    <button
      ref={ref}
      type="button"
      onClick={onClick}
      aria-label={label}
      className="group relative flex size-12 animate-[menu-icon-in_480ms_cubic-bezier(0.22,1,0.36,1)_both] items-center justify-center rounded-xl text-white transition-colors hover:bg-white/10 motion-reduce:animate-none sm:size-[3.25rem]"
      style={{ animationDelay: `${delay}ms` }}
    >
      {children}
      <span
        role="tooltip"
        className="pointer-events-none absolute top-[calc(100%+8px)] right-0 z-20 hidden rounded-md bg-white px-2.5 py-1 text-[11px] font-medium tracking-wide whitespace-nowrap text-black opacity-0 sm:block sm:group-hover:opacity-100 sm:group-focus-visible:opacity-100"
      >
        {label}
      </span>
    </button>
  )
})

export function Header() {
  const { pathname } = useLocation()
  const { isOpen: projectOpen } = useStartProject()
  const { openPayment } = useMakePayment()
  const { openAgreementLookup } = useClientAgreement()
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [stuck, setStuck] = useState(false)
  const [logoShift, setLogoShift] = useState(0)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const paymentButtonRef = useRef<HTMLButtonElement>(null)
  const logoSlotRef = useRef<HTMLDivElement>(null)
  const inverseByRoute = pathname !== '/'
  const inverseChrome = (stuck || inverseByRoute) && !menuOpen

  useEffect(() => {
    const stickAt = 80
    const releaseAt = 8
    const onScroll = () => {
      const y = window.scrollY
      setStuck((isStuck) => (isStuck ? y > releaseAt : y > stickAt))
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useLayoutEffect(() => {
    const placeLogo = () => {
      const slot = logoSlotRef.current
      const button = menuButtonRef.current
      if (!slot || !button) return
      const desktop = window.matchMedia('(min-width: 768px)').matches
      if (!desktop) {
        if (!menuOpen) {
          setLogoShift((current) => (current === 0 ? current : 0))
          return
        }
        const grid = slot.parentElement
        if (!grid) return
        const shiftNow = new DOMMatrix(getComputedStyle(slot).transform).m41
        const slotRect = slot.getBoundingClientRect()
        const naturalLeft = slotRect.left - shiftNow
        const naturalRight = slotRect.right - shiftNow
        const pad = Number.parseFloat(getComputedStyle(grid).paddingRight) || 0
        const targetRight = grid.getBoundingClientRect().right - pad
        let next = Math.round(targetRight - naturalRight)
        const icon = button.querySelector('span')
        const minLeft = (icon ?? button).getBoundingClientRect().right + 16
        if (naturalLeft + next < minLeft) next = Math.round(minLeft - naturalLeft)
        setLogoShift((current) => (current === next ? current : next))
        return
      }
      if (menuOpen) {
        const payment = paymentButtonRef.current
        if (!payment) {
          window.requestAnimationFrame(placeLogo)
          return
        }
        const shiftNow = new DOMMatrix(getComputedStyle(slot).transform).m41
        const naturalRight = slot.getBoundingClientRect().right - shiftNow
        const gap = 14
        const next = Math.round(
          payment.getBoundingClientRect().left - gap - naturalRight,
        )
        setLogoShift((current) => (current === next ? current : next))
        return
      }
      const lead = slot.querySelector('.wordmark-lead')
      const accent = slot.querySelector('.wordmark-accent')
      if (!lead || !accent) return
      const next = Math.round(
        (accent.getBoundingClientRect().width - lead.getBoundingClientRect().width) / 2,
      )
      setLogoShift((current) => (current === next ? current : next))
    }
    placeLogo()
    document.fonts?.ready.then(placeLogo)
    window.addEventListener('resize', placeLogo)
    return () => window.removeEventListener('resize', placeLogo)
  }, [menuOpen])

  useEffect(() => {
    const locked = menuOpen || searchOpen || projectOpen
    if (!projectOpen) {
      document.body.style.overflow = locked ? 'hidden' : ''
    }
    const background = document.querySelectorAll('main, footer')
    background.forEach((node) => {
      if (locked) node.setAttribute('inert', '')
      else node.removeAttribute('inert')
    })
    return () => {
      if (!projectOpen) document.body.style.overflow = ''
      background.forEach((node) => node.removeAttribute('inert'))
    }
  }, [menuOpen, searchOpen, projectOpen])

  return (
    <>
      <header
        inert={searchOpen}
        aria-hidden={searchOpen || undefined}
        className={cn(
          'sticky top-0 z-50 transition-[padding,color,background-color,opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
          searchOpen && 'pointer-events-none -translate-y-6 opacity-0',
          menuOpen
            ? 'bg-transparent py-6 text-white md:py-8'
            : inverseChrome
              ? cn(
                  'bg-black text-white',
                  stuck ? 'py-4' : 'py-8 md:py-10',
                )
              : 'bg-white py-8 text-black md:py-10',
        )}
      >
        <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center px-4 sm:px-6">
          <div className="relative z-10 flex items-center justify-self-start">
            <button
              ref={menuButtonRef}
              type="button"
              className="group inline-flex size-12 items-center justify-center sm:size-[3.25rem]"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              onClick={() => {
                setSearchOpen(false)
                setMenuOpen((open) => !open)
              }}
            >
              <span className="relative block h-6 w-9" aria-hidden>
                <span
                  className={cn(
                    'absolute left-0 h-[2.5px] rounded-full bg-current transition-all duration-500 ease-[cubic-bezier(0.76,0,0.24,1)]',
                    menuOpen
                      ? 'top-1/2 w-9 -translate-y-1/2 rotate-45'
                      : 'top-0.5 w-9 group-hover:w-6',
                  )}
                />
                <span
                  className={cn(
                    'absolute top-1/2 left-0 h-[2.5px] -translate-y-1/2 rounded-full bg-current transition-all duration-300 ease-out',
                    menuOpen
                      ? 'w-0 opacity-0'
                      : 'w-6 opacity-100 group-hover:w-9',
                  )}
                />
                <span
                  className={cn(
                    'absolute left-0 h-[2.5px] rounded-full bg-current transition-all duration-500 ease-[cubic-bezier(0.76,0,0.24,1)]',
                    menuOpen
                      ? 'top-1/2 w-9 -translate-y-1/2 -rotate-45'
                      : 'bottom-0.5 w-7 group-hover:w-9',
                  )}
                />
              </span>
            </button>
          </div>

          <div
            ref={logoSlotRef}
            className="justify-self-center transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] max-md:duration-300 max-md:ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
            style={{ transform: `translateX(${logoShift}px)` }}
          >
            <Wordmark
              onClick={() => setMenuOpen(false)}
              className={menuOpen || inverseChrome ? 'text-white' : undefined}
            />
          </div>

          <div className="relative z-10 flex items-center justify-end justify-self-end gap-2 sm:gap-3">
            {!menuOpen ? (
              <button
                type="button"
                aria-label={searchOpen ? 'Close search' : 'Search'}
                aria-expanded={searchOpen}
                aria-controls="site-search"
                className={cn(
                  'group relative flex size-12 shrink-0 items-center justify-center rounded-full transition-transform duration-300 ease-out hover:scale-105 sm:size-[3.25rem]',
                  searchOpen || inverseChrome
                    ? 'hover:bg-white/10'
                    : 'hover:bg-black/5',
                )}
                onClick={() => setSearchOpen((open) => !open)}
              >
                <span className="relative block size-6 sm:size-7" aria-hidden>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className={cn(
                      'absolute inset-0 size-full transition-all duration-500 ease-[cubic-bezier(0.22,1.25,0.36,1)] motion-reduce:transition-none',
                      searchOpen
                        ? 'scale-50 rotate-90 opacity-0'
                        : 'scale-100 rotate-0 opacity-100 group-hover:-rotate-8',
                    )}
                  >
                    <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.5" />
                    <path
                      d="M16 16.5 20 20.5"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                  </svg>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className={cn(
                      'absolute inset-0 size-full transition-all duration-500 ease-[cubic-bezier(0.22,1.25,0.36,1)] motion-reduce:transition-none',
                      searchOpen
                        ? 'scale-100 rotate-0 opacity-100'
                        : 'scale-50 -rotate-90 opacity-0',
                    )}
                  >
                    <path
                      d="M6.5 6.5 17.5 17.5"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                    <path
                      d="M17.5 6.5 6.5 17.5"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </button>
            ) : (
              <div className="hidden md:contents">
                <OverlayIconButton
                  ref={paymentButtonRef}
                  label="Make a payment"
                  delay={80}
                  onClick={() => openPayment()}
                >
                  <CreditCard
                    className="size-6 sm:size-7"
                    strokeWidth={1.5}
                    aria-hidden
                  />
                </OverlayIconButton>
                <OverlayIconButton
                  label="Sign agreement"
                  delay={200}
                  onClick={() => openAgreementLookup()}
                >
                  <FilePenLine
                    className="size-6 sm:size-7"
                    strokeWidth={1.5}
                    aria-hidden
                  />
                </OverlayIconButton>
              </div>
            )}
          </div>
        </div>
      </header>

      <MenuDrawer open={menuOpen} onClose={() => setMenuOpen(false)} />
      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  )
}
