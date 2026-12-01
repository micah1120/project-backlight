import { CreditCard, FilePenLine, Sparkles } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'

import { useClientAgreement } from '@/components/layout/ClientAgreement'
import { MenuDrawer } from '@/components/layout/MenuDrawer'
import { useMakePayment } from '@/components/layout/MakePayment'
import { SearchOverlay } from '@/components/layout/SearchOverlay'
import { useStartProject } from '@/components/layout/StartProject'
import { Wordmark } from '@/components/layout/Wordmark'
import { cn } from '@/lib/utils'

function OverlayIconButton({
  label,
  onClick,
  children,
}: {
  label: string
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="group relative flex size-12 items-center justify-center rounded-xl text-white transition-colors hover:bg-white/10 sm:size-[3.25rem]"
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
}

export function Header() {
  const { pathname } = useLocation()
  const { openProject, isOpen: projectOpen } = useStartProject()
  const { openPayment } = useMakePayment()
  const { openAgreementLookup } = useClientAgreement()
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [stuck, setStuck] = useState(false)
  const inverseByRoute =
    pathname === '/about' || pathname.startsWith('/blog')
  const inverseChrome = (stuck || inverseByRoute) && !menuOpen

  useEffect(() => {
    const onScroll = () => setStuck(window.scrollY > 20)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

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
        className={cn(
          'sticky top-0 z-50 transition-[padding,color,background-color] duration-500 ease-[cubic-bezier(0.76,0,0.24,1)]',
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
        <div className="relative flex items-center justify-between px-4 sm:px-6">
          <div className="relative z-10 flex items-center">
            <button
              type="button"
              className="group inline-flex items-center"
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

          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <Wordmark
              onClick={() => setMenuOpen(false)}
              className={cn(
                'pointer-events-auto translate-x-[5px]',
                menuOpen || inverseChrome ? 'text-white' : undefined,
              )}
            />
          </div>

          <div className="relative z-10 flex items-center justify-end gap-2 sm:gap-3">
            {!menuOpen ? (
              <button
                type="button"
                onClick={() => {
                  setSearchOpen(false)
                  openProject()
                }}
                className={cn(
                  'hidden items-center gap-2 border px-4 py-3.5 text-[11px] font-semibold tracking-[0.14em] uppercase transition-[color,background-color,border-color] duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] lg:inline-flex',
                  inverseChrome
                    ? 'border-white bg-white text-black hover:border-[#f3f3f3] hover:bg-[#f3f3f3]'
                    : 'border-black bg-black text-white hover:border-[#7a7a7a] hover:bg-[#7a7a7a]',
                )}
              >
                <Sparkles
                  className="size-4 shrink-0"
                  strokeWidth={1.6}
                  aria-hidden
                />
                Start a project
              </button>
            ) : null}
            {!menuOpen ? (
              <button
                type="button"
                aria-label="Search"
                className="relative flex size-12 shrink-0 items-center justify-center sm:size-[3.25rem]"
                onClick={() => setSearchOpen(true)}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden
                  className="size-6 sm:size-7"
                >
                  <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.5" />
                  <path
                    d="M16 16.5 20 20.5"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            ) : (
              <div className="hidden md:contents">
                <OverlayIconButton
                  label="Make a payment"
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
