import {
  BookUser,
  CalendarDays,
  CreditCard,
  FolderKanban,
  LayoutGrid,
  LogOut,
  UserPlus,
} from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'

import { siteConfig } from '@/config/site'
import { useAuth } from '@/contexts/AuthContext'
import { cn } from '@/lib/utils'

type DashboardNavId = 'projects' | 'leads' | 'calls' | 'book' | 'stripe'

const navItems: {
  id: DashboardNavId
  to: string
  label: string
  icon: typeof FolderKanban
  end?: boolean
}[] = [
  { id: 'projects', to: '/dashboard/projects', label: 'Projects', icon: FolderKanban },
  { id: 'leads', to: '/dashboard/leads', label: 'Leads', icon: UserPlus },
  { id: 'calls', to: '/dashboard/calls', label: 'Calls', icon: CalendarDays },
  { id: 'book', to: '/dashboard/book', label: 'Client book', icon: BookUser, end: true },
]

function stripeNavClass(active: boolean) {
  return cn(
    'group flex items-center justify-center gap-3 rounded-xl px-0 py-3 text-[11px] font-semibold tracking-[0.14em] uppercase transition-colors lg:justify-start lg:px-3',
    active
      ? 'bg-white text-black'
      : 'text-white/70 hover:bg-white/10 hover:text-white',
  )
}

function isDashboardNavActive(
  navId: DashboardNavId,
  pathname: string,
) {
  if (navId === 'book') return pathname.startsWith('/dashboard/book')
  if (navId === 'leads') return pathname.startsWith('/dashboard/leads')
  if (navId === 'calls') return pathname.startsWith('/dashboard/calls')
  if (navId === 'projects') {
    return (
      pathname === '/dashboard' ||
      pathname === '/dashboard/projects' ||
      pathname.startsWith('/dashboard/clients/')
    )
  }
  return false
}

export function DashboardLayout({ children }: { children?: ReactNode }) {
  const { signOut, user } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [signingOut, setSigningOut] = useState(false)

  const onSignOut = async () => {
    setSigningOut(true)
    try {
      await signOut()
      toast.success('Signed out')
      navigate('/login', { replace: true })
    } finally {
      setSigningOut(false)
    }
  }

  return (
    <div className="min-h-svh bg-[#f4f4f2] text-[#333]">
      <aside
        className="fixed top-0 left-0 z-50 flex h-svh w-[4.25rem] flex-col border-r border-[#2a2a2a] bg-[#141414] text-[#e8e8e8] lg:w-56"
        aria-label="Studio dashboard"
      >
        <Link
          to="/"
          className="flex min-h-[4.25rem] items-center justify-center border-b border-white/10 px-2 lg:justify-start lg:gap-3 lg:px-5"
        >
          <img
            src="/brand/stash/project-backlight-logo-white-stacked.png"
            alt={siteConfig.name}
            className="h-9 w-auto lg:h-10"
          />
          <span className="hidden font-display text-sm font-semibold tracking-wide text-white lg:inline">
            Studio
          </span>
        </Link>

        <nav className="flex flex-1 flex-col gap-1 p-2 lg:p-3">
          {navItems.map((item) => (
            <NavLink
              key={item.id}
              to={item.to}
              end={item.end}
              className={() =>
                cn(
                  'group flex items-center justify-center gap-3 rounded-xl px-0 py-3 text-[11px] font-semibold tracking-[0.14em] uppercase transition-colors lg:justify-start lg:px-3',
                  isDashboardNavActive(item.id, pathname)
                    ? 'bg-white text-black'
                    : 'text-white/70 hover:bg-white/10 hover:text-white',
                )
              }
            >
              <item.icon className="size-5 shrink-0" strokeWidth={1.6} aria-hidden />
              <span className="hidden lg:inline">{item.label}</span>
            </NavLink>
          ))}
          <a href="/dashboard/projects#stripe" className={stripeNavClass(false)}>
            <CreditCard className="size-5 shrink-0" strokeWidth={1.6} aria-hidden />
            <span className="hidden lg:inline">Stripe</span>
          </a>
        </nav>

        <div className="border-t border-white/10 p-2 lg:p-3">
          <a
            href="/"
            className="mb-1 flex items-center justify-center gap-3 rounded-xl py-3 text-[11px] font-semibold tracking-[0.14em] text-white/70 uppercase transition-colors hover:bg-white/10 hover:text-white lg:justify-start lg:px-3"
          >
            <LayoutGrid className="size-5 shrink-0" strokeWidth={1.6} aria-hidden />
            <span className="hidden lg:inline">Public site</span>
          </a>
          <button
            type="button"
            disabled={signingOut}
            onClick={() => void onSignOut()}
            className="flex w-full items-center justify-center gap-3 rounded-xl py-3 text-[11px] font-semibold tracking-[0.14em] text-white/70 uppercase transition-colors hover:bg-white/10 hover:text-white disabled:opacity-50 lg:justify-start lg:px-3"
          >
            <LogOut className="size-5 shrink-0" strokeWidth={1.6} aria-hidden />
            <span className="hidden lg:inline">Sign out</span>
          </button>
          {user?.email ? (
            <p className="mt-2 hidden truncate px-3 text-[10px] text-white/40 lg:block">
              {user.email}
            </p>
          ) : null}
        </div>
      </aside>

      <main className="min-h-svh pl-[4.25rem] lg:pl-56">
        {children ?? <Outlet />}
      </main>
    </div>
  )
}