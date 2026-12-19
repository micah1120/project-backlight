import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

import { siteConfig } from '@/config/site'

export const siteOrigin = 'https://projectbacklight.com'

type PageSeo = {
  description?: string
  image?: string
  noindex?: boolean
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function upsertCanonical(href: string) {
  let el = document.head.querySelector('link[rel="canonical"]')
  if (!el) {
    el = document.createElement('link')
    el.setAttribute('rel', 'canonical')
    document.head.appendChild(el)
  }
  el.setAttribute('href', href)
}

export function usePageTitle(title?: string, seo: PageSeo = {}) {
  const { pathname } = useLocation()

  useEffect(() => {
    const fullTitle = title
      ? `${title} – ${siteConfig.name}`
      : `${siteConfig.name} – ${siteConfig.tagline}`
    const description = seo.description?.trim() || siteConfig.description
    const canonical = new URL(pathname, siteOrigin).href
    const image = new URL(seo.image || '/hero/cta-coast.jpg', siteOrigin).href

    document.title = fullTitle
    upsertMeta('name', 'description', description)
    upsertMeta(
      'name',
      'robots',
      seo.noindex ? 'noindex, nofollow' : 'index, follow',
    )
    upsertCanonical(canonical)
    upsertMeta('property', 'og:title', fullTitle)
    upsertMeta('property', 'og:description', description)
    upsertMeta('property', 'og:type', 'website')
    upsertMeta('property', 'og:url', canonical)
    upsertMeta('property', 'og:site_name', siteConfig.name)
    upsertMeta('property', 'og:image', image)
    upsertMeta('name', 'twitter:card', 'summary_large_image')
    upsertMeta('name', 'twitter:title', fullTitle)
    upsertMeta('name', 'twitter:description', description)
    upsertMeta('name', 'twitter:image', image)
  }, [pathname, seo.description, seo.image, seo.noindex, title])
}
