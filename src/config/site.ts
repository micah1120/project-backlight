export const siteConfig = {
  name: 'Project Backlight',
  wordmark: {
    lead: 'Project',
    accent: 'Backlight',
  },
  tagline: 'Web & App Studio',
  description:
    'Project Backlight builds custom websites that are easy to maintain and manage — from Sonoma, California.',
  nav: [
    { label: 'Home', href: '/' },
    { label: 'About', href: '/about' },
    { label: 'Clients', href: '/portfolio' },
    { label: 'Journal', href: '/blog' },
    { label: 'Contact', href: '/contact' },
  ],
} as const

export const siteBrandLine = `${siteConfig.name} — ${siteConfig.tagline}`