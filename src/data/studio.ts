const photo = (id: string, width = 1400) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=80`

export type HeroSlide = {
  eyebrow: string
  title: string
  description: string
  image: string
  cta: {
    label: string
    href?: string
    action?: 'statement' | 'instagram-lead'
  }
  /** Corner ribbon. Christmas lights, or New Year confetti and fireworks. */
  promo?: { offer: string; detail: string; theme?: 'christmas' | 'new-year' }
  highlight?: string
  /** Lighter gradient so dark photos keep readable copy without a heavy wash. */
  tone?: 'bright'
  /** Optional `background-position` for bg-cover (e.g. dim studio heroes). */
  backgroundPosition?: string
}

const communityGivebackBlurb =
  'As a community-backed and based project, 2% of every paid project goes to a charity of your choice. Qualifying nonprofits get a site at no cost.'

/** Saved alternate home hero slide 1 (Not WordPress / The Studio). */
export const notWebsiteBuilderHero = {
  eyebrow: 'Not a website builder',
  title: 'Not WordPress, Wix, or GoDaddy',
  body:
    'Not a WordPress relic or a Wix-style template—the catalog, checkout, booking, and content live in one app you run from your own dashboard. Built to last, with the accounts in your name.',
  image: '/hero/studio-hero.jpg?v=18',
  backgroundPosition: 'center center',
  cta: { label: 'The Studio', href: '/about' },
} as const

export const slides: HeroSlide[] = [
  {
    highlight: 'Start the year off right, get a web app',
    eyebrow: '',
    title: '',
    description:
      'Built with up-to-date web technologies and best coding practices for speed, reliability, and longevity—not a template you replace in a year.',
    image: '/hero/studio-hero.jpg?v=18',
    backgroundPosition: 'center center',
    tone: 'bright',
    promo: { offer: '10% off', detail: 'A project', theme: 'new-year' },
    cta: { label: 'The Studio', href: '/about' },
  },
  {
    eyebrow: 'New',
    title: 'Turn your Instagram into a website',
    description:
      'The account you already post on, turned into a website that asks for the next customer. Half to start, ready in one week.',
    image: '/promo/instagram-to-leads.jpg?v=2',
    backgroundPosition: 'center 42%',
    tone: 'bright',
    promo: { offer: '50% off', detail: 'Ends 1/11' },
    cta: { label: 'Start this website', action: 'instagram-lead' },
  },
  {
    eyebrow: 'easy to manage',
    title: 'A CMS you can run yourself',
    description:
      'I hand you a clear dashboard to edit pages, swap photos, and publish updates. No developer on speed dial for every small change.',
    image: '/hero/office.jpg?v=10',
    backgroundPosition: 'center 45%',
    cta: { label: 'How it works', href: '/how-it-works' },
  },
  {
    eyebrow: 'my mission',
    title: 'Giving back to the community',
    description: communityGivebackBlurb,
    image: '/hero/community.jpg?v=2',
    cta: { label: 'Learn more', href: '/community' },
  },
] as const

export const studioStatementSection = {
  eyebrow: 'Based in Sonoma County · Positive community impact',
  body:
    'Project Backlight crafts custom web apps for clients nearby and well beyond. A website publishes pages. A web app does the work those pages need: product catalogs and storefronts, bookings and checkout, forms, and a custom admin dashboard so you can edit content without a developer on every change. It stays fast, stays in your hands, and lasts longer than a template you replace.',
  community: communityGivebackBlurb,
} as const

export const portfolioComingSoon = {
  eyebrow: 'More work on the way',
  title: 'Check back soon',
  body: 'More client case studies are being assembled.',
} as const

/** Indexed for site search; keep in sync with `studioStatementSection`. */
export const studioStatement = `${studioStatementSection.body} ${studioStatementSection.community}`

/** Home give-back popup; clients pick the cause we contribute to. */
export const givingPledge = {
  label: '2% give-back',
  body: 'Two percent of every paid commercial project goes to a cause you choose — a charity, nonprofit, or local benefit that matters to you. I handle the contribution; you pick where it goes.',
  communityHref: '/community',
  communityLink: 'My community program',
} as const

export const studioContact = {
  email: 'micah@projectbacklight.com',
  careersEmail: 'careers@projectbacklight.com',
  phone: '(707) 790-6968',
  phoneHref: 'tel:+17077906968',
  address: 'Sonoma County, California 94952',
  locationShort: 'Sonoma County, California',
} as const

export const filters = [
  { id: 'all', label: 'All' },
  { id: 'freelancer', label: 'Freelancer' },
  { id: 'skill-trade', label: 'Skill & Trade' },
  { id: 'business-professional', label: 'Business Professional' },
  { id: 'shops', label: 'Shops' },
  { id: 'food', label: 'Food' },
  { id: 'health-wellness', label: 'Health & Wellness' },
  { id: 'organizations', label: 'Organizations' },
  { id: 'real-estate', label: 'Real Estate' },
  { id: 'hospitality-venues', label: 'Hospitality & Venues' },
] as const

export type FilterId = (typeof filters)[number]['id']

export type Frame = 'square' | 'tall' | 'wide'

export type Project = {
  slug: string
  title: string
  discipline: string
  image: string
  alt: string
  categories: Exclude<FilterId, 'all'>[]
  frame: Frame
  client: string
  date: string
  team: string
  services: string
  summary: string
  /** Live client site, when published. */
  websiteUrl?: string
  /** Development stack shown on live case studies. */
  stack?: string[]
  /** Shown on the portfolio grid only. No case study or outbound link. */
  previewOnly?: boolean
}

export const caseStudyStackLayers = {
  Frontend: ['React', 'TypeScript', 'Vite', 'Tailwind CSS'],
  Backend: ['Supabase', 'Vercel'],
} as const

const caseStudyStack = [
  ...caseStudyStackLayers.Frontend,
  ...caseStudyStackLayers.Backend,
]

export const projects: Project[] = [
  {
    slug: 'acf-sf',
    title: 'ACF Chefs of San Francisco',
    discipline: 'Organization website',
    image: '/portfolio/acf-sf/mockup.jpg',
    alt: 'MacBook and iPhone showing the ACF San Francisco chapter website on desktop and mobile',
    categories: ['organizations', 'food'],
    frame: 'wide',
    client: 'American Culinary Federation — SF Chapter',
    date: '2025',
    team: 'Micah — Design & development',
    services: 'Organization site, Member flows, Responsive design',
    websiteUrl: 'https://acfchefsofsanfrancisco.org/',
    stack: caseStudyStack,
    summary:
      'A chapter site for chefs in San Francisco: membership, events, and chapter contact on a hero that grounds the brand in the city.',
  },
  {
    slug: 'chef-abbie',
    title: 'Chef Abbie',
    discipline: 'Personal chef website',
    image: '/portfolio/chef-abbie/mockup.jpg',
    alt: 'MacBook and iPhone showing Chef Abbie personal chef site on desktop and mobile',
    categories: ['food', 'freelancer'],
    frame: 'tall',
    client: 'Chef Abbie',
    date: '2025',
    team: 'Micah — Design & development',
    services: 'Brand site, Booking, Mobile-first layout',
    websiteUrl: 'https://www.chefabbie.com/',
    stack: caseStudyStack,
    summary:
      'A personal chef brand with a bold portrait-led home, clear booking path, and a sidebar navigation pattern that works on phone and desktop.',
  },
  {
    slug: 'sk-window-cleaning',
    title: 'S&K Window Cleaning',
    discipline: 'Trade & service website',
    image: '/portfolio/sk-window-cleaning/mockup.jpg',
    alt: 'MacBook and iPhone showing S&K Window Cleaning site on desktop and mobile',
    categories: ['skill-trade'],
    frame: 'wide',
    client: 'S&K Window Cleaning',
    date: '2025',
    team: 'Micah — Design & development',
    services: 'Service site, Quote form, Local SEO structure',
    websiteUrl: 'https://www.sandkwindowcleaning.com/',
    stack: caseStudyStack,
    summary:
      'A Sonoma County cleaning company site with quote capture, service picker, and a mobile layout built for calls and bookings in the field.',
  },
  {
    slug: 'sonoma-window-cleaning',
    title: 'Sonoma Window Cleaning',
    discipline: 'Trade & service website',
    image: '/portfolio/sonoma-window-cleaning/mockup.jpg',
    alt: 'Desktop and phone showing the Sonoma Window Cleaning site',
    categories: ['skill-trade'],
    frame: 'wide',
    client: 'Sonoma Window Cleaning',
    date: '2025',
    team: 'Micah — Design & development',
    services: 'Service site, Booking, Local pages',
    websiteUrl: 'https://www.sonomawindowcleaning.com/',
    stack: caseStudyStack,
    summary:
      'A Sonoma County window and gutter site with a clear booking path, service chips, and a homepage built around the work itself.',
  },
  {
    slug: 'dan-serbin',
    title: 'Dan Serbin Fine Art',
    discipline: 'Artist website',
    image: '/portfolio/dan-serbin/mockup.jpg',
    alt: 'Desktop and phone showing the Dan Serbin Fine Art site',
    categories: ['freelancer'],
    frame: 'wide',
    client: 'Dan Serbin',
    date: '2026',
    team: 'Micah — Design & development',
    services: 'Artist site, Painting gallery, Inquiry',
    websiteUrl: 'https://danserbinfineart.com/',
    stack: caseStudyStack,
    summary:
      'An oil painter’s site for palms, landscapes, and portraits. The work leads, with a short biography and a way to ask about a painting.',
  },
  {
    slug: 'marlowe',
    title: 'Marlowe',
    discipline: 'Cafe website',
    image: '/portfolio/marlowe/mockup.jpg',
    alt: 'Desktop and phone showing the Marlowe cafe site',
    categories: ['food', 'hospitality-venues'],
    frame: 'wide',
    client: 'Marlowe',
    date: '2026',
    team: 'Studio sample',
    services: 'Cafe site, Morning menu, Order ahead',
    previewOnly: true,
    summary:
      'A neighborhood cafe with the morning counter, a short lunch, and a way to order ahead.',
  },
  {
    slug: 'moss-goods',
    title: 'Sable Clay',
    discipline: 'Online shop',
    image: '/portfolio/moss-goods/mockup.jpg',
    alt: 'Desktop and phone showing the Sable Clay shop',
    categories: ['shops'],
    frame: 'wide',
    client: 'Sable Clay',
    date: '2026',
    team: 'Studio sample',
    services: 'Small catalog, Product pages, Checkout',
    previewOnly: true,
    summary:
      'A small tabletop shop with a short catalog, clear prices, and a bag for a handful of goods.',
  },
  {
    slug: 'wick-house',
    title: 'The Wick House',
    discipline: 'Bed and breakfast website',
    image: '/portfolio/wick-house/mockup.jpg',
    alt: 'Desktop and phone showing The Wick House inn site',
    categories: ['hospitality-venues'],
    frame: 'wide',
    client: 'The Wick House',
    date: '2026',
    team: 'Studio sample',
    services: 'Inn site, Room dates, Stay inquiry',
    previewOnly: true,
    summary:
      'A six-room Sonoma coast inn with a quiet homepage, room dates, and breakfast as the reason to stay.',
  },
  {
    slug: 'northline',
    title: 'Northline',
    discipline: 'Marketing website',
    image: photo('photo-1499951360447-b19be8fe80f5'),
    alt: 'A clean desktop workspace with a laptop open to a site',
    categories: ['freelancer', 'business-professional'],
    frame: 'square',
    client: 'Northline',
    date: 'March 2025',
    team: 'Mara Ellison — Design, Jonah Hale — Interface',
    services: 'Website, Brand, Content structure',
    summary:
      'A company site for a product studio that needed to explain the work without a slide deck. We designed the narrative, the type, and the pages a sales team actually sends.',
  },
  {
    slug: 'harbor',
    title: 'Harbor',
    discipline: 'Mobile app',
    image: photo('photo-1510557880182-3d4d3cba35a5'),
    alt: 'A phone held in a hand, showing an app interface',
    categories: ['business-professional'],
    frame: 'tall',
    client: 'Harbor',
    date: 'November 2024',
    team: 'Priya Shah — Engineering, Jonah Hale — Product design',
    services: 'iOS app, Product design, Design system',
    summary:
      'A companion app for a membership product. The interface is quiet on purpose: a few daily actions, clear status, and nothing that has to be explained twice.',
  },
  {
    slug: 'ledger',
    title: 'Ledger',
    discipline: 'Operations dashboard',
    image: photo('photo-1551288049-bebda4e38f71'),
    alt: 'Analytics on a laptop screen in a bright office',
    categories: ['business-professional'],
    frame: 'square',
    client: 'Ledger',
    date: 'January 2025',
    team: 'Priya Shah — Engineering, Mara Ellison — Design',
    services: 'Web app, Dashboard, Data views',
    summary:
      'An internal tool for a finance team that had outgrown spreadsheets. We replaced a stack of tabs with one screen for status, exceptions, and the next action.',
  },
  {
    slug: 'atelier',
    title: 'Atelier',
    discipline: 'Commerce site',
    image: photo('photo-1556742049-0cfed4f6a45d'),
    alt: 'A person paying on a phone at a counter',
    categories: ['shops'],
    frame: 'square',
    client: 'Atelier',
    date: 'June 2024',
    team: 'Jonah Hale — Design, Priya Shah — Engineering',
    services: 'Ecommerce, Website, Checkout',
    summary:
      'A small shop that needed to feel like the objects it sells. Catalog, product pages, and checkout were designed as one sequence, not three templates.',
  },
  {
    slug: 'fieldnote',
    title: 'Fieldnote',
    discipline: 'Web application',
    image: photo('photo-1581291518857-4d0766d0c0e3'),
    alt: 'A designer reviewing an interface on a laptop',
    categories: ['skill-trade'],
    frame: 'tall',
    client: 'Fieldnote',
    date: 'August 2025',
    team: 'Mara Ellison — Product, Priya Shah — Engineering',
    services: 'Web app, UX, Front-end',
    summary:
      'A note-taking product for field teams. We shaped the writing surface first, then the sharing and review tools around it, so the app stays fast when the day is not.',
  },
  {
    slug: 'civic',
    title: 'Civic',
    discipline: 'Client platform',
    image: photo('photo-1519389950473-47ba0277781c'),
    alt: 'A team working on laptops around a shared table',
    categories: ['business-professional', 'skill-trade'],
    frame: 'square',
    client: 'Civic Atelier',
    date: 'February 2025',
    team: 'Jonah Hale — Design, Priya Shah — Engineering',
    services: 'Platform, Account area, Marketing site',
    summary:
      'A public site and a signed-in workspace for an architecture practice. Prospects see the work. Clients see files, schedules, and the current decision.',
  },
  {
    slug: 'hearth',
    title: 'Hearth',
    discipline: 'Brand and website',
    image: photo('photo-1561070791-2526d30994b5'),
    alt: 'Color studies and design materials on a desk',
    categories: ['freelancer', 'shops'],
    frame: 'tall',
    client: 'Hearth & Co.',
    date: 'October 2024',
    team: 'Mara Ellison — Brand, Jonah Hale — Web',
    services: 'Brand, Website, Guidelines',
    summary:
      'A new name, a short visual system, and a site that could launch with the first collection. The brand is small enough that the team can keep using it without us.',
  },
  {
    slug: 'range',
    title: 'Range',
    discipline: 'iOS product',
    image: photo('photo-1551650975-87deedd944c3'),
    alt: 'Mobile app screens laid out on a desk',
    categories: ['business-professional'],
    frame: 'square',
    client: 'Range',
    date: 'May 2025',
    team: 'Priya Shah — Engineering, Jonah Hale — Interface',
    services: 'App design, iOS, Prototype',
    summary:
      'A training app with a short loop: plan, record, review. We prototyped the loop before building the rest, so the first release stayed narrow and useful.',
  },
  {
    slug: 'sable',
    title: 'Sable',
    discipline: 'Design system',
    image: photo('photo-1531403009284-440f080d1e12'),
    alt: 'Interface sketches and wireframes pinned on a wall',
    categories: ['business-professional'],
    frame: 'wide',
    client: 'Sable',
    date: 'April 2025',
    team: 'Jonah Hale — Design systems, Priya Shah — Front-end',
    services: 'Design system, Component library, Documentation',
    summary:
      'A component library for a product team that had three versions of every button. We documented the ones worth keeping and built them so new screens start from the same parts.',
  },
]

export const services = [
  'Product strategy',
  'Web design & development',
  'App design & development',
  'Design systems',
  'Brand & interface',
]

export const team = [
  {
    name: 'Mara Ellison',
    role: 'Founder',
    image: photo('photo-1573496359142-b8d87734a5a2', 800),
  },
  {
    name: 'Jonah Hale',
    role: 'Design Director',
    image: photo('photo-1560250097-0b93528c311a', 800),
  },
  {
    name: 'Priya Shah',
    role: 'Engineering Lead',
    image: photo('photo-1580489944761-15a19d654956', 800),
  },
]

export const blogFilters = [
  'All',
  'Tech',
  'News',
  'Trending',
] as const

export type Post = {
  slug: string
  title: string
  date: string
  author: string
  category: Exclude<(typeof blogFilters)[number], 'All'>
  image: string
  excerpt: string
  tags: string
  body: string[]
}

export const posts: Post[] = [
  {
    slug: 'first-screen',
    title: 'The first screen is the product',
    date: 'Mar, 12th, 2025',
    author: 'Mara Ellison',
    category: 'Trending',
    image: photo('photo-1559028012-481c04fa702d', 1600),
    excerpt:
      'Most products lose people before the second tap. We start by making the first screen do one clear job.',
    tags: 'Product, Apps, Interface',
    body: [
      'A new app is usually introduced with a tour. People skip the tour. What they meet is the first screen, and that screen has to explain the product by being useful.',
      'We write the job of that screen in one sentence before we draw it. If the sentence needs a comma and a second idea, the screen is already too busy.',
      'The rest of the product can be deep. The entrance should not be. Depth is easier to add than a first impression is to repair.',
    ],
  },
  {
    slug: 'what-a-site-needs',
    title: 'What a company site actually has to do',
    date: 'Jan, 28th, 2025',
    author: 'Jonah Hale',
    category: 'News',
    image: photo('photo-1499951360447-b19be8fe80f5', 1600),
    excerpt:
      'A website is not a brochure and it is not an app. It has a short list of jobs, and it should do those well.',
    tags: 'Websites, Content, Design',
    body: [
      'The useful company site answers three questions: what you do, who it is for, and how to start. Everything else is support for those three.',
      'We keep the first page short enough to read on a phone without hunting. Case studies and detail live one step away, for the person who is already interested.',
      'A site that tries to say everything on the homepage usually says nothing a buyer can repeat.',
    ],
  },
  {
    slug: 'small-team-app',
    title: 'Shipping an app with a small team',
    date: 'Nov, 4th, 2024',
    author: 'Priya Shah',
    category: 'Tech',
    image: photo('photo-1519389950473-47ba0277781c', 1600),
    excerpt:
      'A small team ships faster when the first version has a boundary. Here is how we draw that line.',
    tags: 'Engineering, Apps, Process',
    body: [
      'The risk with a small team is not speed. It is scope that looks small in a meeting and large in the code. We name the version that can be used, and we stop there.',
      'Design and engineering review the same prototype. If a flow needs a new system to exist, it waits. If it can be a screen and a record, it ships.',
      'That is how a first release stays something people can open, instead of a promise about a later release.',
    ],
  },
  {
    slug: 'small-systems',
    title: 'Design systems that stay small',
    date: 'Sep, 16th, 2024',
    author: 'Jonah Hale',
    category: 'Tech',
    image: photo('photo-1531403009284-440f080d1e12', 1600),
    excerpt:
      'A library is only useful if the team will open it. We keep the set short and the rules obvious.',
    tags: 'Design systems, Product, Interface',
    body: [
      'Most design systems fail by documenting taste. The useful ones document decisions a new screen would otherwise remake: type, space, buttons, forms, empty states.',
      'We start from the screens already in production and extract the parts that repeat. New components earn a place by showing up twice.',
      'A small system that people use beats a complete one that lives in a file nobody opens.',
    ],
  },
  {
    slug: 'scoping-a-web-app',
    title: 'How we scope a web app',
    date: 'Jul, 2nd, 2025',
    author: 'Mara Ellison',
    category: 'News',
    image: photo('photo-1454165804606-c3d57bc86b40', 1600),
    excerpt:
      'A clear scope is a list of screens and the data they need. It is not a feature wishlist.',
    tags: 'Process, Web apps, Scoping',
    body: [
      'We scope by walking the job, not the menu. Who opens the app, what they need to finish, and what has to be true when they leave.',
      'Each step becomes a screen or a state of a screen. If we cannot point at it, it is not in the first build.',
      'The estimate follows that list. When the list changes, the estimate changes with it, in writing, before the work does.',
    ],
  },
  {
    slug: 'from-wireframe',
    title: 'From wireframe to the thing in production',
    date: 'May, 20th, 2025',
    author: 'Priya Shah',
    category: 'Trending',
    image: photo('photo-1522071820081-009f0129c71c', 1600),
    excerpt:
      'The handoff is where good interface work goes soft. We stay on the same screens until they are live.',
    tags: 'Engineering, Design, Delivery',
    body: [
      'A wireframe is a decision, not a delivery. We treat the designed screen as the spec: spacing, states, empty, error, and the one sentence of copy that has to be right.',
      'Engineering builds against that screen. Design reviews the build, not a new composition. The differences we keep are the ones the browser forces.',
      'The project is done when the production screen matches the decision, and the team can change it without starting over.',
    ],
  },
]

export const menu = [
  { label: 'Home', href: '/' },
  {
    label: 'About',
    href: '/about',
    children: [
      { label: 'The Studio', href: '/about' },
      { label: 'The Owner', href: '/about/owner' },
      { label: 'Our Community', href: '/community' },
    ],
  },
  { label: 'Clients', href: '/portfolio' },
  { label: 'Notes', href: '/blog' },
  { label: 'Contact', href: '/contact' },
] as const
