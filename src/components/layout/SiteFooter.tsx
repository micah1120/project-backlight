import {
  logoFacebook,
  logoInstagram,
  logoLinkedin,
  logoYoutube,
} from 'ionicons/icons'
import { Smartphone } from 'lucide-react'
import { Link } from 'react-router-dom'

import { siteConfig } from '@/config/site'

function IonMark({ src, className }: { src: string; className?: string }) {
  const raw = src.startsWith('data:')
    ? decodeURIComponent(src.slice(src.indexOf(',') + 1))
    : src
  const svg = raw.replace(
    '<svg ',
    '<svg fill="currentColor" aria-hidden="true" width="100%" height="100%" ',
  )
  return (
    <span
      className={`inline-block ${className ?? ''}`}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  )
}

function FooterWordmark() {
  const { lead, accent } = siteConfig.wordmark
  return (
    <Link
      to="/"
      aria-label={`${siteConfig.name} home`}
      className="font-logo inline-flex items-center gap-x-2.5 text-[22px] leading-none font-medium tracking-[0.12em] text-black uppercase sm:gap-x-3 sm:text-[26px]"
    >
      <span>{lead}</span>
      <Smartphone
        className="size-[1.5em] shrink-0 -translate-y-[0.16em]"
        strokeWidth={1.5}
        aria-hidden
      />
      <span>{accent}</span>
    </Link>
  )
}

const socials = [
  { label: 'Facebook', href: '/contact', icon: logoFacebook },
  { label: 'Instagram', href: '/contact', icon: logoInstagram },
  { label: 'YouTube', href: '/contact', icon: logoYoutube },
  { label: 'LinkedIn', href: '/contact', icon: logoLinkedin },
] as const

export function SiteFooter() {
  const year = new Date().getFullYear()

  return (
    <footer className="bg-white px-6 pt-16 pb-12 text-[#444]">
      <div className="mx-auto flex max-w-xl flex-col items-center text-center">
        <FooterWordmark />
        <p className="mt-5 max-w-md text-sm leading-7 text-[#666]">
          {siteConfig.description}
        </p>
        <ul className="mt-8 flex items-center gap-3">
          {socials.map((item) => {
            return (
              <li key={item.label}>
                <Link
                  to={item.href}
                  aria-label={item.label}
                  className="flex size-9 items-center justify-center border border-[#ddd] text-black transition-colors hover:border-black hover:bg-black hover:text-white"
                >
                  <IonMark src={item.icon} className="size-3.5" />
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
      <div className="mx-auto mt-10 max-w-3xl border-t border-[#e5e5e5] pt-6">
        <div className="flex flex-col items-center gap-3 text-sm text-[#777] sm:flex-row sm:justify-between">
          <Link to="/terms" className="hover:text-black">
            Terms &amp; Condition
          </Link>
          <p>© Copyright {siteConfig.name} {year}</p>
          <Link to="/policy" className="hover:text-black">
            Privacy Policy
          </Link>
        </div>
      </div>
    </footer>
  )
}