import { siteConfig } from '../config/site'

/** Near-black studio accent (matches site primary). */
export const receiptAccent = '#1a1a1a'
export const receiptMuted = '#6b6b6b'
export const receiptBorder = '#e6e6e6'
export const receiptSurface = '#f5f5f4'

export const logoMarkPath = '/brand/logo-mark.svg'

export function logoMarkSvg(fill = receiptAccent) {
  return `<svg width="40" height="40" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect width="36" height="36" rx="10" fill="${fill}"/><path d="M11 24V12h4.2c2.45 0 4.05 1.28 4.05 3.35 0 1.35-.72 2.35-1.85 2.85 1.45.45 2.35 1.55 2.35 3.15 0 2.35-1.8 3.65-4.55 3.65H11zm3-9.75h1.05c.95 0 1.5-.45 1.5-1.2s-.55-1.2-1.5-1.2H14v2.4zm0 7.35h1.35c1.15 0 1.8-.55 1.8-1.45 0-.9-.65-1.45-1.8-1.45H14v2.9zM22.5 24l-1.65-3.1h-3.45L16 24h-3.35l4.65-8.25L12.55 12h3.35l1.7 3.15h3.4L22.3 12h3.35l-4.55 8.25L25.85 24H22.5z" fill="#fafafa"/></svg>`
}

export function brandWordmarkHtml(inverted = false) {
  const color = inverted ? '#fafafa' : receiptAccent
  const sub = inverted ? 'rgba(250,250,250,0.72)' : receiptMuted
  const markFill = inverted ? '#fafafa' : receiptAccent
  return `<div style="display:flex;align-items:center;gap:10px;">
    ${logoMarkSvg(markFill)}
    <div>
      <div style="font-size:17px;font-weight:600;letter-spacing:-0.02em;color:${color};">${siteConfig.name}</div>
      <div style="font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:${sub};">${siteConfig.tagline}</div>
    </div>
  </div>`
}