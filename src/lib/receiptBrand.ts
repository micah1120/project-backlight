import { siteConfig } from '../config/site.js'

/** Near-black studio accent (matches site primary). */
export const receiptAccent = '#1a1a1a'
export const receiptMuted = '#6b6b6b'
export const receiptBorder = '#e6e6e6'
export const receiptSurface = '#f5f5f4'

/** Same asset as `SiteFooter` — stacked wordmark. */
export const footerLogoPath = '/brand/logo-stacked.png'

/** White variant for dark receipt headers (print-safe — no CSS filter). */
export const footerLogoPathOnDark = '/brand/stash/project-backlight-logo-white-stacked.png'

export function receiptLogoUrl(siteUrl?: string, onDarkHeader = false) {
  const path = onDarkHeader ? footerLogoPathOnDark : footerLogoPath
  if (siteUrl?.trim()) {
    return `${siteUrl.trim().replace(/\/$/, '')}${path}`
  }
  if (typeof window !== 'undefined' && window.location?.origin) {
    return `${window.location.origin}${path}`
  }
  return path
}

export function brandWordmarkHtml(
  inverted = false,
  logoUrl?: string,
  siteUrl?: string,
) {
  const src =
    logoUrl ?? receiptLogoUrl(siteUrl, inverted)
  return `<img class="pb-receipt-logo" src="${src}" alt="${siteConfig.name}" width="210" height="72" style="height:52px;width:auto;display:block;" />`
}