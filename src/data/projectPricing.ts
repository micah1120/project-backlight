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

export const BASE_PACKAGE_PRICE = 1499
export const PROJECT_SETUP_FEE = 499
export const DEPOSIT_PERCENT = 0.3
export const NON_REFUNDABLE_PERCENT = 0.25
export const MILESTONE_MID_PERCENT = 0.35
export const MILESTONE_FINAL_PERCENT = 0.35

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
  milestoneMid: number
  milestoneFinal: number
  timelineLabel: string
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
      label: 'Product catalog',
      description: 'Categories, variants, and product detail.',
      price: 800,
      icon: ShoppingBag,
    },
    {
      id: 'shipping-integrations',
      label: 'Shipping',
      description: 'Carrier rates and labels (e.g. Shippo).',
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

/** Curated picks per site type — one tap on the add-ons step. */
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

export function bundleAddOnTotal(
  service: ServiceType,
  addOnIds: string[],
): number {
  const catalog = getAddOnsForService(service)
  return addOnIds.reduce((sum, id) => {
    const item = catalog.find((addon) => addon.id === id)
    return sum + (item?.price ?? 0)
  }, 0)
}

function roundMoney(value: number) {
  return Math.round(value * 100) / 100
}

function estimateTimeline(addOnCount: number): string {
  if (addOnCount === 0) return '2–3 weeks'
  if (addOnCount <= 2) return '3–4 weeks'
  return '4–6 weeks'
}

export function buildProjectQuote(
  service: ServiceType,
  selectedAddOnIds: string[],
): ProjectQuote {
  const catalog = getAddOnsForService(service)
  const selected = catalog.filter((item) => selectedAddOnIds.includes(item.id))

  const lineItems: QuoteLineItem[] = [
    {
      id: 'base-package',
      label: 'Core package — 5-view React responsive web app',
      price: BASE_PACKAGE_PRICE,
    },
    ...selected.map((addon) => ({
      id: addon.id,
      label: addon.label,
      price: addon.price,
    })),
    {
      id: 'setup-fee',
      label: 'One-time project setup (database & hosting config)',
      price: PROJECT_SETUP_FEE,
    },
  ]

  const projectSubtotal =
    BASE_PACKAGE_PRICE +
    selected.reduce((sum, item) => sum + item.price, 0)
  const total = projectSubtotal + PROJECT_SETUP_FEE

  const depositDue = roundMoney(total * DEPOSIT_PERCENT)
  const nonRefundableAmount = roundMoney(total * NON_REFUNDABLE_PERCENT)
  const milestoneMid = roundMoney(total * MILESTONE_MID_PERCENT)
  const milestoneFinal = roundMoney(total * MILESTONE_FINAL_PERCENT)

  return {
    service,
    lineItems,
    projectSubtotal,
    setupFee: PROJECT_SETUP_FEE,
    total,
    depositDue,
    nonRefundableAmount,
    milestoneMid,
    milestoneFinal,
    timelineLabel: estimateTimeline(selected.length),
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