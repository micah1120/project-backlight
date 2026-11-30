import { CreditCard, FilePenLine, Sparkles } from 'lucide-react'
import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'

import { useClientAgreement } from '@/components/layout/ClientAgreement'
import { useMakePayment } from '@/components/layout/MakePayment'
import { useStartProject } from '@/components/layout/StartProject'
import { menu, studioContact } from '@/data/studio'
import { cn } from '@/lib/utils'

type MenuDrawerProps = {
  open: boolean
  onClose: () => void
}

const contacts = [
  {
    label: studioContact.email,
    href: `mailto:${studioContact.email}`,
  },
  { label: studioContact.phone, href: studioContact.phoneHref },
  { label: studioContact.locationShort, href: '/map' },
]

const clientCardClass =
  'flex flex-1 flex-col items-center gap-2 rounded-xl border border-white/12 bg-white/8 px-3 py-4 text-center shadow-[0_8px_32px_rgba(0,0,0,0.35)] backdrop-blur-md transition-colors hover:border-white/50 hover:bg-white/12'

export function MenuDrawer({ open, onClose }: MenuDrawerProps) {
  const { pathname } = useLocation()
  const { openProject } = useStartProject()
  const { openPayment } = useMakePayment()
  const { openAgreement } = useClientAgreement()

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  return (
    <div
      className={cn(
        'fixed inset-0 z-40 bg-[#0c0c0c] transition-[clip-path,visibility] duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] motion-reduce:transition-none',
        open
          ? 'visible [clip-path:inset(0_0_0_0)]'
          : 'invisible [clip-path:inset(0_0_100%_0)] [transition-delay:0ms,420ms]',
      )}
      role="dialog"
      aria-modal={open}
      aria-hidden={!open}
      aria-label="Menu"
    >
      <div className="flex h-full flex-col px-8 pt-28 pb-6 sm:px-12 sm:pb-8 md:pt-32">
        <nav
          className="flex min-h-0 flex-1 flex-col items-center sm:justify-center"
          aria-label="Primary"
        >
          <ul className="flex flex-1 flex-col items-center justify-center gap-7 sm:flex-none sm:gap-8">
            {menu.map((item, index) => {
              const active =
                item.href === '/'
                  ? pathname === '/'
                  : pathname.startsWith(item.href)
              return (
                <li
                  key={item.label}
                  className="text-center"
                  style={{
                    transitionDelay: open ? `${80 + index * 55}ms` : '0ms',
                  }}
                >
                  <Link
                    to={item.href}
                    onClick={onClose}
                    className={cn(
                      'font-logo inline-block text-[2.35rem] leading-none font-medium tracking-[0.06em] text-white/85 uppercase transition-all duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] hover:text-white sm:text-5xl sm:tracking-[0.08em] md:text-6xl motion-reduce:transition-none',
                      open
                        ? 'translate-y-0 opacity-100'
                        : 'translate-y-6 opacity-0',
                      active && 'text-white',
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              )
            })}
          </ul>
          <div
            className={cn(
              'mt-auto flex w-full max-w-sm shrink-0 flex-col items-center gap-4 pb-1 sm:mt-14 sm:gap-0 sm:pb-0',
            )}
          >
          <div
            className={cn(
              'flex w-full gap-3 transition-all duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] motion-reduce:transition-none',
              open
                ? 'translate-y-0 opacity-100'
                : 'translate-y-4 opacity-0',
            )}
            style={{
              transitionDelay: open ? `${80 + menu.length * 55 + 20}ms` : '0ms',
            }}
          >
            <button
              type="button"
              onClick={() => {
                onClose()
                openPayment()
              }}
              className={clientCardClass}
            >
              <CreditCard
                className="size-6 text-white/90"
                strokeWidth={1.5}
                aria-hidden
              />
              <span className="font-logo text-[10px] font-medium tracking-[0.14em] text-white uppercase sm:text-[11px]">
                Make a payment
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                onClose()
                openAgreement()
              }}
              className={clientCardClass}
            >
              <FilePenLine
                className="size-6 text-white/90"
                strokeWidth={1.5}
                aria-hidden
              />
              <span className="font-logo text-[10px] font-medium tracking-[0.14em] text-white uppercase sm:text-[11px]">
                Sign agreement
              </span>
            </button>
          </div>
          <button
            type="button"
            onClick={() => {
              onClose()
              openProject()
            }}
            className={cn(
              'inline-flex w-full items-center justify-center gap-3 border border-white bg-white px-10 py-4 text-sm font-semibold tracking-[0.2em] text-black uppercase transition-all duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] hover:border-white/90 hover:bg-white/95 hover:text-black motion-reduce:transition-none sm:mt-5 sm:px-12 sm:py-5 sm:text-base',
              open
                ? 'translate-y-0 opacity-100'
                : 'translate-y-4 opacity-0',
            )}
            style={{
              transitionDelay: open ? `${80 + menu.length * 55 + 40}ms` : '0ms',
            }}
          >
            <Sparkles
              className="size-5 shrink-0 sm:size-6"
              strokeWidth={1.6}
              aria-hidden
            />
            Start a project
          </button>
          </div>
        </nav>

        <address
          className={cn(
            'hidden w-fit max-w-full not-italic transition-all duration-500 ease-out sm:block',
            open ? 'translate-y-0 opacity-100 delay-200' : 'translate-y-3 opacity-0',
          )}
        >
          <div className="rounded-xl border border-white/12 bg-white/8 px-4 py-3.5 shadow-[0_8px_32px_rgba(0,0,0,0.35)] backdrop-blur-md sm:px-5 sm:py-4">
            <div className="text-sm leading-7 text-white/70">
              {contacts.map((item) =>
                item.href.startsWith('/') ? (
                  <div key={item.label}>
                    <Link
                      to={item.href}
                      onClick={onClose}
                      className="text-white/90 transition-colors hover:text-white"
                    >
                      {item.label}
                    </Link>
                  </div>
                ) : (
                  <div key={item.label}>
                    <a
                      href={item.href}
                      className="transition-colors hover:text-white"
                    >
                      {item.label}
                    </a>
                  </div>
                ),
              )}
            </div>
          </div>
        </address>
      </div>
    </div>
  )
}
