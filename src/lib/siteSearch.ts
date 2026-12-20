import { siteConfig } from '@/config/site'
import { serviceKinds } from '@/data/serviceKinds'
import { posts, projects, studioContact, studioStatement } from '@/data/studio'
import { serviceSearchTerms } from '@/lib/serviceSlugs'

export type SiteSearchResult = {
  id: string
  title: string
  href: string
  group: string
  snippet: string
  haystack: string
}

const staticPages: Omit<SiteSearchResult, 'id' | 'haystack' | 'snippet'>[] = [
  {
    title: 'Am I website ready?',
    href: '/quiz',
    group: 'Quiz',
  },
  {
    title: 'Make a payment',
    href: '/payment',
    group: 'Client',
  },
  {
    title: 'Sign an agreement',
    href: '/agreement',
    group: 'Client',
  },
  {
    title: 'Terms of service',
    href: '/terms',
    group: 'Legal',
  },
  {
    title: 'Privacy policy',
    href: '/policy',
    group: 'Legal',
  },
  {
    title: 'Studio location',
    href: '/map',
    group: 'Contact',
  },
  {
    title: 'How it works',
    href: '/how-it-works',
    group: 'Page',
  },
  {
    title: 'Project inquiry review',
    href: '/project-start/review',
    group: 'Project',
  },
]

function buildHaystack(parts: (string | undefined)[]) {
  return parts
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
}

function buildIndex(): SiteSearchResult[] {
  const items: SiteSearchResult[] = []

  for (const link of siteConfig.nav) {
    const haystack = buildHaystack([
      link.label,
      link.href,
      siteConfig.name,
      siteConfig.tagline,
      siteConfig.slogan,
      siteConfig.description,
    ])
    items.push({
      id: `nav-${link.href}`,
      title: link.label,
      href: link.href,
      group: 'Page',
      snippet: siteConfig.tagline,
      haystack,
    })
  }

  for (const page of staticPages) {
    const haystack = buildHaystack([
      page.title,
      page.group,
      page.href,
      'project backlight',
      'website',
      'payment',
      'agreement',
      'legal',
      page.href === '/how-it-works'
        ? 'cms dashboard content management sign in edit save log out'
        : '',
    ])
    items.push({
      id: `page-${page.href}`,
      ...page,
      snippet: page.group,
      haystack,
    })
  }

  items.push({
    id: 'home-statement',
    title: siteConfig.name,
    href: '/',
    group: 'Studio',
    snippet: 'Custom websites, easy to maintain',
    haystack: buildHaystack([
      siteConfig.name,
      studioStatement,
      'custom',
      'maintain',
      'manage',
      'cms',
      'sonoma',
    ]),
  })

  items.push({
    id: 'community',
    title: 'Giving back to our community',
    href: '/community',
    group: 'Community',
    snippet:
      'Request a discovery call for a free nonprofit site. The studio sends the agreement after confirming the organization.',
    haystack: buildHaystack([
      'community',
      'mission',
      'goal',
      'giving back',
      'nonprofit',
      'non-profit',
      'free website',
      'discovery call',
      'inquiry',
      'home',
      'about',
      'events',
      'news',
      'blog',
      'contact form',
      'donations',
      'awareness',
      'cause',
      studioContact.email,
    ]),
  })

  items.push({
    id: 'contact',
    title: 'Contact the studio',
    href: '/contact',
    group: 'Contact',
    snippet: studioContact.email,
    haystack: buildHaystack([
      'contact',
      'email',
      'phone',
      'schedule',
      'call',
      studioContact.email,
      studioContact.phone,
      studioContact.address,
      studioContact.locationShort,
    ]),
  })

  items.push({
    id: 'build-quote',
    title: 'Build your quote',
    href: '/',
    group: 'Service',
    snippet: 'Choose your business type, package, and add-ons',
    haystack: buildHaystack([
      'quote',
      'services',
      'package',
      'pricing',
      'categories',
      'types',
      'website',
      ...serviceKinds.map((k) => k.title),
      ...serviceKinds.map((k) => serviceSearchTerms[k.title]),
    ]),
  })

  for (const kind of serviceKinds) {
    items.push({
      id: `service-${kind.title}`,
      title: kind.title,
      href: '/',
      group: 'Service',
      snippet: kind.text.slice(0, 72) + (kind.text.length > 72 ? '…' : ''),
      haystack: buildHaystack([
        kind.title,
        kind.text,
        serviceSearchTerms[kind.title],
        'website',
        'service',
        'category',
      ]),
    })
  }

  for (const project of projects.filter(
    (item) => item.image.startsWith('/portfolio/') && !item.previewOnly,
  )) {
    items.push({
      id: `project-${project.slug}`,
      title: project.title,
      href: `/portfolio/${project.slug}`,
      group: 'Portfolio',
      snippet: project.discipline,
      haystack: buildHaystack([
        project.title,
        project.client,
        project.discipline,
        project.services,
        project.summary,
        ...(project.stack ?? []),
        project.team,
        ...project.categories,
      ]),
    })
  }

  items.push({
    id: 'portfolio-all',
    title: 'Clients',
    href: '/portfolio',
    group: 'Clients',
    snippet: 'All client work',
    haystack: buildHaystack([
      'portfolio',
      'clients',
      'work',
      'projects',
      'case study',
      ...projects.map((p) => p.title),
      ...projects.map((p) => p.discipline),
    ]),
  })

  for (const post of posts) {
    items.push({
      id: `post-${post.slug}`,
      title: post.title,
      href: `/blog/${post.slug}`,
      group: 'Notes',
      snippet: post.excerpt,
      haystack: buildHaystack([
        post.title,
        post.excerpt,
        post.category,
        post.tags,
        post.author,
        ...post.body,
        'journal',
        'notes',
        'blog',
      ]),
    })
  }

  items.push({
    id: 'journal',
    title: 'Notes',
    href: '/blog',
    group: 'Notes',
    snippet: 'Articles from the studio',
    haystack: buildHaystack([
      'journal',
      'notes',
      'blog',
      'articles',
      ...posts.map((p) => p.title),
    ]),
  })

  return items
}

const index = buildIndex()

function scoreEntry(entry: SiteSearchResult, tokens: string[]) {
  let score = 0
  const title = entry.title.toLowerCase()
  const haystack = entry.haystack

  for (const token of tokens) {
    if (title === token) score += 40
    else if (title.includes(token)) score += 20
    if (haystack.includes(token)) score += 8
    if (entry.snippet.toLowerCase().includes(token)) score += 4
    if (entry.group.toLowerCase().includes(token)) score += 3
  }

  return score
}

export function searchSite(query: string, limit = 14): SiteSearchResult[] {
  const trimmed = query.trim().toLowerCase()
  if (!trimmed) return []

  const tokens = trimmed.split(/\s+/).filter(Boolean)
  if (tokens.length === 0) return []

  return index
    .map((entry) => ({ entry, score: scoreEntry(entry, tokens) }))
    .filter((row) => row.score > 0)
    .sort((a, b) => b.score - a.score || a.entry.title.localeCompare(b.entry.title))
    .slice(0, limit)
    .map((row) => row.entry)
}