export const siteConfig = {
  name: 'Project Backlight',
  wordmark: {
    lead: 'Project',
    accent: 'Backlight',
  },
  tagline: 'Web & App Studio',
  slogan: "You've always had a backlight in hand, but not like this.",
  description:
    'Custom sites and web apps from Sonoma County — North Bay & SF Bay Area. Easy to maintain, community give-back.',
  nav: [
    { label: 'Home', href: '/' },
    { label: 'About', href: '/about' },
    { label: 'Services', href: '/services' },
    { label: 'Clients', href: '/portfolio' },
    { label: 'Journal', href: '/blog' },
    { label: 'Contact', href: '/contact' },
  ],
} as const

export const siteBrandLine = `${siteConfig.name} — ${siteConfig.tagline}`