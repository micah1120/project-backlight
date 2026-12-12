import {
  CalendarClock,
  CreditCard,
  FileSpreadsheet,
  Globe,
  HandCoins,
  HeartPulse,
  Home,
  Landmark,
  LineChart,
  MapPin,
  Receipt,
  ShoppingBag,
  ShoppingCart,
  Store,
  Truck,
  UtensilsCrossed,
  Users,
  type LucideIcon,
} from 'lucide-react'

import type { ServiceType } from '@/data/serviceKinds'

/** Connected-tier package. Public quotes use packagePriceFor(service). */
export const WEBSITE_PACKAGE_PRICE = 2999
/** @deprecated Use packagePriceFor */
export const BASE_PACKAGE_PRICE = WEBSITE_PACKAGE_PRICE
export const PROJECT_SETUP_FEE = 499

export const PRICE_TIERS = ['presence', 'connected', 'operations'] as const
export type PriceTier = (typeof PRICE_TIERS)[number]

/** Website package before the one-time setup fee. */
export const PACKAGE_PRICE_BY_TIER: Record<PriceTier, number> = {
  presence: 1999,
  connected: 2999,
  operations: 4499,
}

export const SERVICE_PRICE_TIER: Record<ServiceType, PriceTier> = {
  Freelancer: 'presence',
  'Skill & Trade': 'presence',
  'Business Professional': 'connected',
  Shops: 'operations',
  Food: 'operations',
  'Health & Wellness': 'connected',
  Organizations: 'connected',
  'Real Estate': 'connected',
  'Hospitality & Venues': 'operations',
}

export function getServiceTier(service: ServiceType): PriceTier {
  return SERVICE_PRICE_TIER[service]
}

export function packagePriceFor(service: ServiceType): number {
  return PACKAGE_PRICE_BY_TIER[getServiceTier(service)]
}
export const DEPOSIT_PERCENT = 0.5
export const BALANCE_PERCENT = 0.5
/** @deprecated The retainer policy replaced a flat non-refundable percent. */
export const NON_REFUNDABLE_PERCENT = 0.5
/** Most the studio may return of the retainer after work has started. */
export const RETAINER_REFUND_CAP_PERCENT = 0.25

export const retainerPolicySummary =
  'The project retainer is part of the total. It holds your start date and compensates the studio for other work set aside. Once the project has started, none of it is refunded. Up to 25% may be refunded depending on the milestone. If you cancel before any work has started, the retainer is refunded, less time already spent preparing the project.'
/** @deprecated Mid-milestone billing removed; use BALANCE_PERCENT at handover. */
export const MILESTONE_MID_PERCENT = 0
/** @deprecated Use BALANCE_PERCENT */
export const MILESTONE_FINAL_PERCENT = BALANCE_PERCENT

export type ProjectAddOn = {
  id: string
  label: string
  description: string
  price: number
  icon: LucideIcon
}

export type QuoteLineItem = {
  id: string
  label: string
  price: number
}

export type ProjectQuote = {
  service: ServiceType
  lineItems: QuoteLineItem[]
  projectSubtotal: number
  setupFee: number
  total: number
  depositDue: number
  nonRefundableAmount: number
  /** Remaining balance due at client handover (50% of total). */
  balanceDue: number
  /** @deprecated Always 0; kept for older receipt payloads. */
  milestoneMid: number
  /** @deprecated Alias for balanceDue. */
  milestoneFinal: number
  timelineLabel: string
  /** Features included for this service type (not priced separately). */
  selectedAddOnIds: string[]
}

const shared = {
  stripePayments: {
    id: 'stripe-payments',
    label: 'Payment integration',
    description: 'Stripe checkout for deposits, invoices, or simple product sales.',
    price: 950,
    icon: CreditCard,
  },
  booking: {
    id: 'online-booking',
    label: 'Online booking',
    description: 'Clients pick a time; confirmations by email.',
    price: 1150,
    icon: CalendarClock,
  },
  quoteTool: {
    id: 'quote-estimate',
    label: 'Quote & estimate tool',
    description: 'Structured request forms with totals and email routing.',
    price: 850,
    icon: FileSpreadsheet,
  },
  cmsBlog: {
    id: 'blog-cms',
    label: 'Blog & CMS',
    description: 'Post updates and edit key pages without calling the studio.',
    price: 700,
    icon: Globe,
  },
  seo: {
    id: 'seo-advanced',
    label: 'Advanced SEO package',
    description: 'Metadata, sitemap, indexing, and on-page SEO pass.',
    price: 600,
    icon: LineChart,
  },
  analytics: {
    id: 'analytics',
    label: 'Analytics dashboard',
    description: 'Simple traffic and conversion reporting after launch.',
    price: 500,
    icon: LineChart,
  },
  extraPages: {
    id: 'extra-pages',
    label: 'Extra page views (2)',
    description: 'Two additional designed routes beyond the five-view base.',
    price: 400,
    icon: Globe,
  },
} satisfies Record<string, ProjectAddOn>

/** Up to four focused add-ons per vertical — extras available on the call. */
export const serviceAddOns: Record<ServiceType, ProjectAddOn[]> = {
  Freelancer: [
    shared.booking,
    shared.stripePayments,
    shared.quoteTool,
    {
      id: 'portfolio-gallery',
      label: 'Portfolio gallery',
      description: 'Work samples with categories and lightbox.',
      price: 650,
      icon: Store,
    },
  ],
  'Skill & Trade': [
    shared.booking,
    shared.quoteTool,
    shared.stripePayments,
    {
      id: 'service-area-map',
      label: 'Service area map',
      description: 'Show where you work — map or ZIP check.',
      price: 500,
      icon: MapPin,
    },
  ],
  'Business Professional': [
    {
      id: 'appointment-scheduling',
      label: 'Appointments',
      description: 'Calendars, buffers, and reschedule links.',
      price: 1400,
      icon: CalendarClock,
    },
    {
      id: 'intake-forms',
      label: 'Client intake',
      description: 'Questionnaires before the first meeting.',
      price: 700,
      icon: Receipt,
    },
    shared.stripePayments,
    {
      id: 'team-directory',
      label: 'Team directory',
      description: 'Bios and booking links per person.',
      price: 500,
      icon: Users,
    },
  ],
  Shops: [
    shared.stripePayments,
    {
      id: 'product-catalog-plus',
      label: 'Product catalog & admin',
      description:
        'Up to 15 SKUs, variants, and a dashboard you use to manage products.',
      price: 800,
      icon: ShoppingBag,
    },
    {
      id: 'shipping-integrations',
      label: 'Shipping',
      description: 'Rates and labels for small-catalog orders (e.g. Shippo).',
      price: 1200,
      icon: Truck,
    },
    shared.analytics,
  ],
  Food: [
    {
      id: 'online-ordering',
      label: 'Online ordering',
      description: 'Menu cart and kitchen handoff.',
      price: 2200,
      icon: ShoppingCart,
    },
    {
      id: 'table-reservations',
      label: 'Reservations',
      description: 'Party size, times, and confirmations.',
      price: 1200,
      icon: UtensilsCrossed,
    },
    shared.stripePayments,
    {
      id: 'menu-cms',
      label: 'Menu CMS',
      description: 'Update menus without redeploying.',
      price: 600,
      icon: UtensilsCrossed,
    },
  ],
  'Health & Wellness': [
    {
      id: 'appointment-scheduling',
      label: 'Appointments',
      description: 'Sessions and classes with confirmations.',
      price: 1400,
      icon: CalendarClock,
    },
    {
      id: 'intake-forms',
      label: 'Client intake',
      description: 'Pre-visit forms and waivers.',
      price: 700,
      icon: HeartPulse,
    },
    shared.stripePayments,
    {
      id: 'team-directory',
      label: 'Provider directory',
      description: 'Practitioner bios and booking links.',
      price: 500,
      icon: Users,
    },
  ],
  Organizations: [
    {
      id: 'events-calendar',
      label: 'Events & news',
      description: 'Programs and announcements you can publish.',
      price: 750,
      icon: Landmark,
    },
    {
      id: 'membership-donations',
      label: 'Dues & donations',
      description: 'Stripe for gifts and simple recurring support.',
      price: 1100,
      icon: HandCoins,
    },
    shared.stripePayments,
    {
      id: 'member-directory',
      label: 'Member directory',
      description: 'Searchable listings with agreed fields.',
      price: 900,
      icon: Users,
    },
  ],
  'Real Estate': [
    {
      id: 'property-listings',
      label: 'Listings CMS',
      description: 'Properties with photos and inquiry forms.',
      price: 1200,
      icon: Home,
    },
    {
      id: 'lead-routing',
      label: 'Lead routing',
      description: 'Buyer/seller inquiries to the right inbox.',
      price: 550,
      icon: Receipt,
    },
    shared.quoteTool,
    shared.stripePayments,
  ],
  'Hospitality & Venues': [
    shared.booking,
    {
      id: 'table-reservations',
      label: 'Reservations',
      description: 'Tastings, tables, or stays with email confirms.',
      price: 1200,
      icon: CalendarClock,
    },
    shared.stripePayments,
    {
      id: 'private-events-quote',
      label: 'Private events',
      description: 'Tours, buyouts, and package inquiries.',
      price: 1000,
      icon: FileSpreadsheet,
    },
  ],
}

export function getAddOnsForService(service: ServiceType): ProjectAddOn[] {
  return serviceAddOns[service] ?? []
}

export type ServiceBundle = {
  id: string
  name: string
  tagline: string
  addOnIds: string[]
}

/** Included capabilities per site type (bundled into that type's package price). */
export const recommendedBundles: Record<ServiceType, ServiceBundle> = {
  Freelancer: {
    id: 'freelancer-hire',
    name: 'Get hired',
    tagline: 'A portfolio and a straightforward way to request work.',
    addOnIds: ['portfolio-gallery'],
  },
  'Skill & Trade': {
    id: 'trade-book-pay',
    name: 'Show the work',
    tagline: 'Services, the area you cover, and a request for a visit.',
    addOnIds: ['service-area-map'],
  },
  'Business Professional': {
    id: 'pro-client-ready',
    name: 'Client-ready practice',
    tagline: 'Appointments, intake, and payments.',
    addOnIds: ['appointment-scheduling', 'intake-forms', 'stripe-payments'],
  },
  Shops: {
    id: 'shop-sell-ship',
    name: 'Sell & ship',
    tagline: 'Checkout, catalog, and shipping labels.',
    addOnIds: [
      'stripe-payments',
      'product-catalog-plus',
      'shipping-integrations',
    ],
  },
  Food: {
    id: 'food-essentials',
    name: 'Restaurant essentials',
    tagline: 'Ordering, reservations, and payments.',
    addOnIds: ['online-ordering', 'table-reservations', 'stripe-payments'],
  },
  'Health & Wellness': {
    id: 'wellness-book-care',
    name: 'Book & care',
    tagline: 'Scheduling, intake, and payments.',
    addOnIds: ['appointment-scheduling', 'intake-forms', 'stripe-payments'],
  },
  Organizations: {
    id: 'org-engage',
    name: 'Engage members',
    tagline: 'Events, giving, and payments.',
    addOnIds: ['events-calendar', 'membership-donations', 'stripe-payments'],
  },
  'Real Estate': {
    id: 'realty-leads',
    name: 'Listings & leads',
    tagline: 'Properties on the site and routed inquiries.',
    addOnIds: ['property-listings', 'lead-routing', 'stripe-payments'],
  },
  'Hospitality & Venues': {
    id: 'venue-host',
    name: 'Host & reserve',
    tagline: 'Booking, reservations, and deposits.',
    addOnIds: ['online-booking', 'table-reservations', 'stripe-payments'],
  },
}

export function getRecommendedBundle(service: ServiceType): ServiceBundle {
  return recommendedBundles[service]
}

/** Named extras. Not included in the package price. */
const packageSideNotes: Partial<Record<ServiceType, readonly string[]>> = {
  'Skill & Trade': ['A text when a new job request comes in'],
  Food: [
    'A menu you can edit yourself',
    'A Toast menu that stays in sync with their system',
    'A text when an order is ready',
  ],
  'Hospitality & Venues': [
    'A room calendar for a small inn, with nightly stays and a meal package',
    'A text when a reservation comes in',
  ],
}

export function getPackageSideNotes(service: ServiceType): readonly string[] {
  return packageSideNotes[service] ?? []
}

export function getIncludedAddOns(service: ServiceType): ProjectAddOn[] {
  const catalog = getAddOnsForService(service)
  const { addOnIds } = getRecommendedBundle(service)
  return addOnIds
    .map((id) => catalog.find((item) => item.id === id))
    .filter((item): item is ProjectAddOn => item != null)
}

function roundMoney(value: number) {
  return Math.round(value * 100) / 100
}

function estimateTimeline(tier: PriceTier): string {
  if (tier === 'operations') return '4–6 weeks'
  if (tier === 'connected') return '2–4 weeks'
  return '2–3 weeks'
}

export function buildProjectQuote(service: ServiceType): ProjectQuote {
  const bundle = getRecommendedBundle(service)
  const packagePrice = packagePriceFor(service)
  const selectedAddOnIds = [...bundle.addOnIds]

  const lineItems: QuoteLineItem[] = [
    {
      id: 'website-package',
      label: `${service} website package — React app + included features`,
      price: packagePrice,
    },
    {
      id: 'setup-fee',
      label: 'One-time project setup (database & hosting config)',
      price: PROJECT_SETUP_FEE,
    },
  ]

  const projectSubtotal = packagePrice
  const total = projectSubtotal + PROJECT_SETUP_FEE

  const depositDue = roundMoney(total * DEPOSIT_PERCENT)
  const nonRefundableAmount = roundMoney(total * NON_REFUNDABLE_PERCENT)
  const balanceDue = roundMoney(total * BALANCE_PERCENT)

  return {
    service,
    lineItems,
    projectSubtotal,
    setupFee: PROJECT_SETUP_FEE,
    total,
    depositDue,
    nonRefundableAmount,
    balanceDue,
    milestoneMid: 0,
    milestoneFinal: balanceDue,
    timelineLabel: estimateTimeline(getServiceTier(service)),
    selectedAddOnIds,
  }
}

export function formatUsd(amount: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}