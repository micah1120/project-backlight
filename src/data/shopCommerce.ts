/**
 * Default commerce path for the Shops package — keeps small catalogs on the
 * studio stack and sends larger stores to Shopify without custom ERP work.
 */
export const CUSTOM_SHOP_MAX_PRODUCTS = 15

export const shopCommercePolicy = {
  headline: 'Small catalog on your stack · larger stores on Shopify',
  summary:
    'Up to 15 products (or one flagship offer with a few extras) ships as a React storefront with Stripe checkout and a simple admin dashboard you own. More than 15 SKUs, heavy variants, or full store operations move to Shopify — we integrate branding, domain, and launch; the client runs catalog and orders in Shopify.',
  customIncludes: [
    'Marketing pages plus product catalog (cap of 15 active SKUs at launch)',
    'Stripe checkout for agreed payment flows',
    'Client admin dashboard: add, edit, hide, and update products (CRUD) without redeploying',
    'Light shipping setup (e.g. flat rate or Shippo) suited to small catalogs',
  ],
  shopifyWhen: [
    'More than 15 products or rapid catalog growth expected',
    'Complex variants, inventory, discounts, gift cards, or multi-location stock',
    'Client wants Shopify admin, apps, POS, or marketplace channels',
  ],
  singleProduct:
    'One specialty product to highlight: we lead with story and a direct buy path (Stripe), still under the same package when the catalog stays small.',
} as const

export function shopsAgreementCommerceSection(): string {
  return [
    `For shop projects, the standard package covers a custom storefront with up to ${CUSTOM_SHOP_MAX_PRODUCTS} active products at launch, Stripe checkout, and a simple client-owned admin for product CRUD.`,
    `Catalogs above ${CUSTOM_SHOP_MAX_PRODUCTS} products, or stores that need full commerce operations, are built on Shopify (client-owned account). The studio delivers branded integration, domain/DNS, and launch training — not a custom replacement for Shopify inventory and order management.`,
    'If scope at kickoff exceeds these limits, the studio will confirm Shopify or a written custom quote before work begins.',
  ].join(' ')
}