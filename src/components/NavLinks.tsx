import { Link, useLocation } from 'react-router-dom'

import { siteConfig } from '@/config/site'
import { cn } from '@/lib/utils'

type NavLinksProps = {
  className?: string
  orientation?: 'horizontal' | 'vertical'
  onNavigate?: () => void
}

export function NavLinks({
  className,
  orientation = 'horizontal',
  onNavigate,
}: NavLinksProps) {
  const { pathname } = useLocation()

  return (
    <nav
      className={cn(
        orientation === 'horizontal'
          ? 'flex items-center gap-1 sm:gap-2'
          : 'flex flex-col gap-1',
        className,
      )}
      aria-label="Main"
    >
      {siteConfig.nav.map((item) => {
        const active =
          item.href === '/'
            ? pathname === '/'
            : pathname.startsWith(item.href)

        return (
          <Link
            key={item.href}
            to={item.href}
            onClick={onNavigate}
            className={cn(
              'rounded-lg px-3 py-2 text-sm font-medium uppercase transition-colors hover:bg-muted hover:text-foreground',
              active
                ? 'bg-muted text-foreground'
                : 'text-muted-foreground',
            )}
          >
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}