import {
  logoFacebook,
  logoInstagram,
  logoLinkedin,
  logoYoutube,
} from 'ionicons/icons'
import { forwardRef } from 'react'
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

function FooterLogo() {
  return (
    <Link to="/" aria-label={`${siteConfig.name} home`} className="inline-block">
      <img
        src="/brand/logo-stacked.png"
        alt=""
        width={210}
        height={72}
        className="footer-logo-mark w-auto"
        loading="lazy"
        decoding="async"
      />
    </Link>
  )
}

const socials = [
  { label: 'Facebook', href: '/contact', icon: logoFacebook },
  { label: 'Instagram', href: '/contact', icon: logoInstagram },
  { label: 'YouTube', href: '/contact', icon: logoYoutube },
  { label: 'LinkedIn', href: '/contact', icon: logoLinkedin },
] as const

export const SiteFooter = forwardRef<HTMLElement>(function SiteFooter(_, ref) {
  const year = new Date().getFullYear()

  return (
    <footer
      ref={ref}
      className="site-footer-reveal fixed inset-x-0 bottom-0 z-[5] box-border bg-white px-6 pt-[125px] pb-12 text-[#444]"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-8 sm:flex-row sm:items-end sm:justify-between sm:gap-10">
        <div className="flex min-w-0 flex-col text-left">
          <FooterLogo />
          <p className="mt-2 max-w-md text-sm leading-7 text-[#666]">
            {siteConfig.description}
          </p>
        </div>
        <ul className="flex shrink-0 items-center justify-start gap-3 sm:justify-end">
          {socials.map((item) => {
            return (
              <li key={item.label}>
                <Link
                  to={item.href}
                  aria-label={item.label}
                  className="flex size-9 items-center justify-center rounded-full bg-[#ececec] text-black transition-colors hover:bg-[#d8d8d8] hover:text-black"
                >
                  <IonMark src={item.icon} className="size-3.5" />
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
      <div className="mx-auto mt-10 max-w-6xl border-t border-[#e5e5e5] pt-6">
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
})