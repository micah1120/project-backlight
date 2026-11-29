import { Smartphone } from 'lucide-react'
import { Link } from 'react-router-dom'

import { siteConfig } from '@/config/site'
import { cn } from '@/lib/utils'

type WordmarkProps = {
  className?: string
  onClick?: () => void
}

export function Wordmark({ className, onClick }: WordmarkProps) {
  const { lead, accent } = siteConfig.wordmark

  return (
    <Link
      to="/"
      onClick={onClick}
      aria-label={`${siteConfig.name} home`}
      className={cn(
        'font-logo inline-flex max-w-[min(100%,20rem)] items-center gap-x-2 text-[18px] leading-none font-medium tracking-[0.1em] text-black uppercase transition-colors duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] sm:max-w-none sm:gap-x-2.5 sm:text-[21px] sm:tracking-[0.12em] md:text-[23px]',
        className,
      )}
    >
      <span className="relative top-[0.14em] sm:top-[0.16em]">{lead}</span>
      <Smartphone
        className="size-[1.45em] shrink-0 sm:size-[1.58em]"
        strokeWidth={1.5}
        aria-hidden
      />
      <span className="relative top-[0.14em] sm:top-[0.16em]">{accent}</span>
    </Link>
  )
}