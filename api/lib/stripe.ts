import Stripe from 'stripe'

export function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY
  if (!key) {
    throw new Error('STRIPE_SECRET_KEY is not configured')
  }
  return new Stripe(key)
}

export function getSiteUrl(fallback?: string) {
  const configured = process.env.STUDIO_SITE_URL?.trim()
  if (configured) return configured.replace(/\/$/, '')
  if (fallback) return fallback.replace(/\/$/, '')
  return 'http://localhost:5173'
}