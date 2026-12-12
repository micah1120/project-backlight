import { describe, expect, it } from 'vitest'

import { siteConfig } from '@/config/site'

describe('siteConfig', () => {
  it('includes primary marketing routes', () => {
    const hrefs = siteConfig.nav.map((item) => item.href)
    expect(hrefs).toEqual([
      '/',
      '/about',
      '/services',
      '/portfolio',
      '/blog',
      '/contact',
    ])
  })

  it('has a non-empty site name', () => {
    expect(siteConfig.name.length).toBeGreaterThan(0)
  })
})