import { siteConfig } from '../config/site.js'

/** Near-black studio accent (matches site primary). */
export const receiptAccent = '#1a1a1a'
export const receiptMuted = '#6b6b6b'
export const receiptBorder = '#e6e6e6'
export const receiptSurface = '#f5f5f4'

/** Same asset as `SiteFooter` — stacked wordmark. */
export const footerLogoPath = '/brand/logo-stacked.png'

export function receiptLogoUrl(siteUrl?: string) {
  if (siteUrl?.trim()) {
    return `${siteUrl.trim().replace(/\/$/, '')}${footerLogoPath}`
  }
  if (typeof window !== 'undefined' && window.location?.origin) {
    return `${window.location.origin}${footerLogoPath}`
  }
  return footerLogoPath
}

export function brandWordmarkHtml(inverted = false, logoUrl?: string) {
  const src = logoUrl ?? receiptLogoUrl()
  const filter = inverted ? 'filter:brightness(0) invert(1);' : ''
  return `<img src="${src}" alt="${siteConfig.name}" width="210" height="72" style="height:52px;width:auto;display:block;${filter}" />`
}