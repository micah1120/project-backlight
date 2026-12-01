/** Delivery scope per quoted line item (shown on agreement + stored on sign). */
export const ADD_ON_SCOPE_BY_ID: Record<string, string> = {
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
    'CMS or Supabase-backed editing for posts and selected pages agreed at kickoff.',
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
    'Filterable portfolio with categories and lightbox; client supplies assets.',
  'scheduling-dispatch':
    'Job booking with service windows and status updates; SMS/email notifications as configured.',
  'service-area-map':
    'Map or ZIP/service-area check so visitors know coverage.',
  'sms-job-alerts':
    'Twilio (or similar) SMS alerts for bookings/leads; client pays third-party fees.',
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
    'Carrier rate/label integration (e.g. Shippo) for small catalogs; not warehouse management.',
  'inventory-sync':
    'Light inventory/catalog sync hooks; not multi-channel WMS.',
  'product-catalog-plus':
    'Categories, variants, and expanded product detail beyond base shop views.',
  'gift-cards':
    'Gift card purchase/redeem at checkout within agreed rules.',
  'pickup-locations':
    'Pickup vs. delivery zone selection at checkout.',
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