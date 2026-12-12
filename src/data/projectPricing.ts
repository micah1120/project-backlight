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
  MessageSquare,
  Receipt,
  ShoppingBag,
  ShoppingCart,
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
    price: 795,
    icon: CreditCard,
  },
  booking: {
    id: 'online-booking',
    label: 'Online booking',
    description: 'Clients pick a time; confirmations by email.',
    price: 950,
    icon: CalendarClock,
  },
  quoteTool: {
    id: 'quote-estimate',
    label: 'Quote & estimate tool',
    description: 'Structured request forms with totals and email routing.',
    price: 695,
    icon: FileSpreadsheet,
  },
  cmsBlog: {
    id: 'blog-cms',
    label: 'Blog & news',
    description:
      'A dedicated news/blog section beyond the pages and CMS already in your package.',
    price: 595,
    icon: Globe,
  },
  seo: {
    id: 'seo-advanced',
    label: 'Advanced SEO package',
    description: 'Metadata, sitemap, indexing, and on-page SEO pass.',
    price: 495,
    icon: LineChart,
  },
  analytics: {
    id: 'analytics',
    label: 'Analytics dashboard',
    description: 'Simple traffic and conversion reporting after launch.',
    price: 425,
    icon: LineChart,
  },
  extraPages: {
    id: 'extra-pages',
    label: 'Extra page views (2)',
    description: 'Two additional designed routes beyond the five-view base.',
    price: 350,
    icon: Globe,
  },
} satisfies Record<string, ProjectAddOn>

/** Up to four focused add-ons per vertical — extras available on the call. */
export const serviceAddOns: Record<ServiceType, ProjectAddOn[]> = {
  Freelancer: [shared.booking, shared.stripePayments, shared.quoteTool],
  'Skill & Trade': [
    shared.booking,
    shared.quoteTool,
    shared.stripePayments,
    {
      id: 'service-area-map',
      label: 'Service area map',
      description: 'Show where you work — map or ZIP check.',
      price: 425,
      icon: MapPin,
    },
  ],
  'Business Professional': [
    {
      id: 'appointment-scheduling',
      label: 'Appointments',
      description: 'Calendars, buffers, and reschedule links.',
      price: 1150,
      icon: CalendarClock,
    },
    {
      id: 'intake-forms',
      label: 'Client intake',
      description: 'Questionnaires before the first meeting.',
      price: 595,
      icon: Receipt,
    },
    shared.stripePayments,
    {
      id: 'team-directory',
      label: 'Team directory',
      description: 'Bios and booking links per person.',
      price: 425,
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
      price: 675,
      icon: ShoppingBag,
    },
    {
      id: 'shipping-integrations',
      label: 'Shipping',
      description: 'Rates and labels for small-catalog orders (e.g. Shippo).',
      price: 995,
      icon: Truck,
    },
    shared.analytics,
  ],
  Food: [
    {
      id: 'online-ordering',
      label: 'Online ordering',
      description: 'Menu cart and kitchen handoff.',
      price: 1795,
      icon: ShoppingCart,
    },
    {
      id: 'table-reservations',
      label: 'Reservations',
      description: 'Party size, times, and confirmations.',
      price: 995,
      icon: UtensilsCrossed,
    },
    shared.stripePayments,
    {
      id: 'menu-cms',
      label: 'Menu CMS',
      description: 'Update menus without redeploying.',
      price: 495,
      icon: UtensilsCrossed,
    },
    {
      id: 'pickup-locations',
      label: 'Pickup & delivery zones',
      description:
        'Pickup vs. delivery at checkout, ZIP or radius fees, and minimums you control.',
      price: 895,
      icon: Truck,
    },
    {
      id: 'sms-job-alerts',
      label: 'SMS order alerts',
      description:
        'Texts when orders land (kitchen) and confirmations for guests. Client pays Twilio usage.',
      price: 695,
      icon: MessageSquare,
    },
    {
      id: 'delivery-integration',
      label: 'Third-party delivery handoff',
      description:
        'DoorDash Drive (or similar) when the merchant account is approved — not in-house drivers.',
      price: 1495,
      icon: Truck,
    },
  ],
  'Health & Wellness': [
    {
      id: 'appointment-scheduling',
      label: 'Appointments',
      description: 'Sessions and classes with confirmations.',
      price: 1150,
      icon: CalendarClock,
    },
    {
      id: 'intake-forms',
      label: 'Client intake',
      description: 'Pre-visit forms and waivers.',
      price: 595,
      icon: HeartPulse,
    },
    shared.stripePayments,
    {
      id: 'team-directory',
      label: 'Provider directory',
      description: 'Practitioner bios and booking links.',
      price: 425,
      icon: Users,
    },
  ],
  Organizations: [
    {
      id: 'events-calendar',
      label: 'Events & news',
      description: 'Programs and announcements you can publish.',
      price: 625,
      icon: Landmark,
    },
    {
      id: 'membership-donations',
      label: 'Dues & donations',
      description: 'Stripe for gifts and simple recurring support.',
      price: 895,
      icon: HandCoins,
    },
    shared.stripePayments,
    {
      id: 'member-directory',
      label: 'Member directory',
      description: 'Searchable listings with agreed fields.',
      price: 750,
      icon: Users,
    },
  ],
  'Real Estate': [
    {
      id: 'property-listings',
      label: 'Listings CMS',
      description: 'Properties with photos and inquiry forms.',
      price: 995,
      icon: Home,
    },
    {
      id: 'lead-routing',
      label: 'Lead routing',
      description: 'Buyer/seller inquiries to the right inbox.',
      price: 450,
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
      price: 995,
      icon: CalendarClock,
    },
    shared.stripePayments,
    {
      id: 'private-events-quote',
      label: 'Private events',
      description: 'Tours, buyouts, and package inquiries.',
      price: 825,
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
    name: 'Get hired faster',
    tagline: 'Booking, quote requests, and card payments in one flow.',
    addOnIds: ['online-booking', 'quote-estimate', 'stripe-payments'],
  },
  'Skill & Trade': {
    id: 'trade-book-pay',
    name: 'Book jobs & get paid',
    tagline: 'Scheduling, estimates, and card payments.',
    addOnIds: ['online-booking', 'quote-estimate', 'stripe-payments'],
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

export function getIncludedAddOns(service: ServiceType): ProjectAddOn[] {
  const catalog = getAddOnsForService(service)
  const { addOnIds } = getRecommendedBundle(service)
  return addOnIds
    .map((id) => catalog.find((item) => item.id === id))
    .filter((item): item is ProjectAddOn => item != null)
}

/** Cross-studio upgrades (base package already includes a page CMS — see website-package scope). */
const commonOptionalAddOns: ProjectAddOn[] = [
  shared.seo,
  shared.analytics,
  shared.extraPages,
]

/** Optional add-ons for marketing — vertical-specific first, then common studio upgrades. */
export function getOptionalAddOnsForService(service: ServiceType): ProjectAddOn[] {
  const includedIds = new Set(getRecommendedBundle(service).addOnIds)
  const seen = new Set<string>()
  const result: ProjectAddOn[] = []

  const push = (addon: ProjectAddOn) => {
    if (includedIds.has(addon.id) || seen.has(addon.id)) return
    seen.add(addon.id)
    result.push(addon)
  }

  for (const addon of getAddOnsForService(service)) push(addon)
  for (const addon of commonOptionalAddOns) push(addon)

  return result.slice(0, 7)
}

const addOnCatalogById = (() => {
  const map = new Map<string, ProjectAddOn>()
  const register = (addon: ProjectAddOn) => {
    if (!map.has(addon.id)) map.set(addon.id, addon)
  }
  for (const list of Object.values(serviceAddOns)) {
    for (const addon of list) register(addon)
  }
  for (const addon of commonOptionalAddOns) register(addon)
  for (const addon of Object.values(shared)) register(addon)
  return map
})()

export function findAddOnById(id: string): ProjectAddOn | undefined {
  return addOnCatalogById.get(id)
}

function roundMoney(value: number) {
  return Math.round(value * 100) / 100
}

function estimateTimeline(tier: PriceTier): string {
  if (tier === 'operations') return '4–6 weeks'
  if (tier === 'connected') return '2–4 weeks'
  return '2–3 weeks'
}

export type BuildProjectQuoteOptions = {
  /** Optional upgrades selected on the service page (not part of the base bundle). */
  optionalAddOnIds?: string[]
}

export function buildProjectQuote(
  service: ServiceType,
  options?: BuildProjectQuoteOptions,
): ProjectQuote {
  const bundle = getRecommendedBundle(service)
  const packagePrice = packagePriceFor(service)
  const bundleIdSet = new Set(bundle.addOnIds)
  const optionalAddOnIds = (options?.optionalAddOnIds ?? []).filter(
    (id) => !bundleIdSet.has(id),
  )
  const selectedAddOnIds = [...bundle.addOnIds, ...optionalAddOnIds]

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

  let optionalSubtotal = 0
  for (const id of optionalAddOnIds) {
    const addon = findAddOnById(id)
    if (!addon) continue
    optionalSubtotal += addon.price
    lineItems.push({
      id: addon.id,
      label: `Add-on — ${addon.label}`,
      price: addon.price,
    })
  }

  const projectSubtotal = packagePrice + optionalSubtotal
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

export function optionalAddOnIdsFromSelection(
  service: ServiceType,
  selectedAddOnIds: string[],
): string[] {
  const bundleIdSet = new Set(getRecommendedBundle(service).addOnIds)
  return selectedAddOnIds.filter((id) => !bundleIdSet.has(id))
}

export function formatUsd(amount: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}