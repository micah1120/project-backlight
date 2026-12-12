/** Delivery scope per quoted line item (shown on agreement + stored on sign). */
import type { ServiceType } from '@/data/serviceKinds'
import { getIncludedAddOns } from '@/data/projectPricing'

export const ADD_ON_SCOPE_BY_ID: Record<string, string> = {
  'website-package':
    'Up to five designed views/routes in React, responsive layout, CMS or client portal, photo galleries with lightbox on agreed pages, contact/lead capture, launch on Vercel, and the features listed below for your business type.',
  'base-package':
    'Up to five designed views/routes in React, responsive layout, contact/lead capture, launch on Vercel, and handoff documentation.',
  'setup-fee':
    'One-time Supabase/database provisioning, environment config, DNS/hosting hookup, and admin access for the studio and client.',
  'stripe-payments':
    'Stripe Checkout for agreed payment flows (deposits, milestones, or simple products) via studio-managed configuration; client provides or creates a Stripe account.',
  'online-booking':
    'Scheduling flow with email confirmations (embedded provider or lightweight custom flow); not unlimited staff calendars unless stated in writing.',
  'quote-estimate':
    'Structured estimate request forms with email routing and studio-configured field sets; not a full accounting/ERP system.',
  'blog-cms':
    'Dedicated blog/news publishing (posts, categories, agreed fields) in addition to the page CMS included in the website package.',
  'seo-advanced':
    'Metadata, sitemap, indexing setup, and an on-page SEO pass at launch; ongoing SEO retainers are separate.',
  'analytics':
    'Analytics integration (e.g. Plausible or GA4) with a simple post-launch reporting summary.',
  'growth-kit':
    'Combined metadata/sitemap/indexing SEO pass at launch plus analytics integration and a simple reporting summary.',
  'extra-pages':
    'Two additional designed routes beyond the base five-view package.',
  'client-portal':
    'Authenticated area with agreed features (files, messages, or status); scope capped at kickoff.',
  'portfolio-gallery':
    'Included in the website package: photo galleries with lightbox on agreed pages; client supplies assets.',
  'scheduling-dispatch':
    'Job booking with service windows and status updates; SMS/email notifications as configured.',
  'service-area-map':
    'Map or ZIP/service-area check so visitors know coverage.',
  'sms-job-alerts':
    'Twilio (or similar) SMS for agreed order triggers — e.g. new order to kitchen, guest confirmation or ready-for-pickup. Templates and recipient numbers capped at kickoff; client owns the Twilio account and pays per-message fees.',
  'before-after-gallery':
    'Paired before/after gallery for completed work.',
  'appointment-scheduling':
    'Staff-style booking with buffers and reschedule links within agreed calendar rules.',
  'intake-forms':
    'Pre-meeting questionnaires with secure submission handling.',
  'member-portal':
    'Login area for documents/history per agreed page list.',
  'team-directory':
    'Team bios and optional per-member booking links.',
  'shipping-integrations':
    'Carrier rate/label integration (e.g. Shippo) for small catalogs (typically ≤15 SKUs on the custom stack); not warehouse management.',
  'inventory-sync':
    'Light inventory/catalog sync hooks; not multi-channel WMS.',
  'product-catalog-plus':
    'Categories, variants, and product detail for up to 15 active SKUs at launch, plus a client admin dashboard to create, update, and hide products without redeploying. Larger catalogs use Shopify per studio shop policy.',
  'gift-cards':
    'Gift card purchase/redeem at checkout within agreed rules.',
  'pickup-locations':
    'Pickup vs. delivery at checkout with agreed zones, minimum order rules, and delivery fees; admin-editable. Does not include hiring or dispatching drivers.',
  'online-ordering':
    'Menu cart and order handoff (kitchen email/dashboard or agreed integration); not a full POS replacement.',
  'table-reservations':
    'Table booking with party size and confirmations.',
  'delivery-integration':
    'Third-party delivery handoff (e.g. DoorDash Drive) where merchant accounts are approved.',
  'catering-quotes':
    'Catering/event estimate requests with agreed fields.',
  'menu-cms':
    'Client-editable menus/specials without redeploying the app.',
  'events-calendar':
    'Events and news publishing with agreed fields and categories.',
  'membership-donations':
    'Stripe flows for memberships, gifts, or simple recurring support; client owns merchant account.',
  'member-directory':
    'Searchable directory with agreed visibility rules; not a full association management system.',
  'property-listings':
    'CMS-managed property pages with photos and inquiry forms; not live MLS/IDX unless scoped separately.',
  'lead-routing':
    'Lead forms with email routing to agreed inboxes or CRM webhooks.',
  'private-events-quote':
    'Private event and package inquiry forms with studio-configured fields.',
}

export function scopeNotesForLineItems(
  lineItems: { id: string; label: string }[],
): { id: string; label: string; scope: string }[] {
  return lineItems
    .filter((line) => line.id !== 'setup-fee')
    .map((line) => ({
      id: line.id,
      label: line.label,
      scope:
        ADD_ON_SCOPE_BY_ID[line.id] ??
        'Delivered per written kickoff notes for this line item.',
    }))
}

export function scopeNotesForIncludedFeatures(service: ServiceType) {
  return getIncludedAddOns(service).map((addon) => ({
    id: addon.id,
    label: addon.label,
    scope:
      ADD_ON_SCOPE_BY_ID[addon.id] ??
      'Delivered per written kickoff notes for this feature.',
  }))
}