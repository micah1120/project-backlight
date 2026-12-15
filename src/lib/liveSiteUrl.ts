export function normalizeLiveSiteUrl(input: string): string {
  const trimmed = input.trim()
  if (!trimmed) return ''
  if (/^https?:\/\//i.test(trimmed)) return trimmed
  return `https://${trimmed.replace(/^\/+/, '')}`
}

export function liveSiteHref(url: string | undefined | null) {
  if (!url?.trim()) return ''
  return normalizeLiveSiteUrl(url)
}

export function liveSiteDisplayLabel(url: string | undefined | null) {
  const href = liveSiteHref(url)
  if (!href) return ''
  try {
    return new URL(href).host.replace(/^www\./, '')
  } catch {
    return url?.trim() ?? ''
  }
}