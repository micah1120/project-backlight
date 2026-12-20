/** Phrases searchers use for this studio. Kept short and tied to real services and the published service area. */
const services = [
  'custom website design',
  'web app development',
  'small business websites',
]

const places = [
  'Sonoma County',
  'Petaluma',
  'Santa Rosa',
  'North Bay',
  'San Francisco Bay Area',
]

function keywords(...extra: string[]) {
  return [...services, ...extra, ...places]
}

export const pageSeo = {
  home: {
    description:
      'Custom websites and web apps for shops, trades, restaurants, and practices in Sonoma County, the North Bay, and the San Francisco Bay Area.',
    keywords: keywords(
      'restaurant websites',
      'booking websites',
      'trade business websites',
    ),
  },
  about: {
    description:
      'How a Sonoma County studio starts a custom website or web app: a conversation, a clear quote, and a site you can run after launch.',
    keywords: keywords('custom CMS', 'website development'),
  },
  owner: {
    description:
      'Micah builds custom websites and web apps from Sonoma County for small businesses in the North Bay and San Francisco Bay Area.',
    keywords: keywords('freelance web developer'),
  },
  clients: {
    description:
      'Websites and web apps built for Sonoma County trades, restaurants, shops, studios, and hospitality brands across the North Bay.',
    keywords: keywords('web design portfolio', 'local business websites'),
  },
  notes: {
    description:
      'Notes on custom websites and web apps for small businesses in Sonoma County, the North Bay, and the San Francisco Bay Area.',
    keywords: keywords('small business web advice'),
  },
  contact: {
    description:
      'Start a website or web app with a Sonoma County studio. Serving Petaluma, Santa Rosa, the North Bay, and the San Francisco Bay Area.',
    keywords: keywords('hire a web developer'),
  },
  howItWorks: {
    description:
      'A CMS is the private dashboard for your website. Sign in, edit pages and photos, save, and log out — no developer for every small change.',
    keywords: keywords('custom CMS', 'website dashboard'),
  },
  community: {
    description:
      'Two percent of every paid project supports a charity you choose. Qualifying Sonoma County nonprofits can get a website at no cost.',
    keywords: keywords('nonprofit website'),
  },
  quiz: {
    description:
      'A short quiz for Sonoma County and Bay Area businesses deciding if they are ready to start a custom website or web app.',
    keywords: keywords('website readiness'),
  },
  terms: {
    description:
      'Terms for using the Project Backlight site and for custom website and web app projects from Sonoma County.',
    keywords: ['Project Backlight', 'Sonoma County', 'website terms'],
  },
  policy: {
    description:
      'How this Sonoma County web studio handles information from site visits, inquiries, payments, and client work.',
    keywords: ['Project Backlight', 'Sonoma County', 'privacy policy'],
  },
  map: {
    description:
      'Project Backlight is based in Sonoma County, California, and serves the North Bay and San Francisco Bay Area by appointment.',
    keywords: keywords('Sonoma County web studio'),
  },
} as const
