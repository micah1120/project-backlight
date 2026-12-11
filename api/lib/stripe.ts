import Stripe from 'stripe'

import { loadLocalEnvFiles } from './loadLocalEnv'

export function ensureLocalEnv() {
  loadLocalEnvFiles()
}

export function getStripe() {
  if (!process.env.VERCEL) {
    loadLocalEnvFiles()
  }
  const key = process.env.STRIPE_SECRET_KEY?.trim()
  if (!key) {
    throw new Error('STRIPE_SECRET_KEY is not configured')
  }
  const bare =
    (key.startsWith('"') && key.endsWith('"')) ||
    (key.startsWith("'") && key.endsWith("'"))
      ? key.slice(1, -1)
      : key
  return new Stripe(bare)
}

export function getSiteUrl(fallback?: string) {
  const configured = process.env.STUDIO_SITE_URL?.trim()
  if (configured) return configured.replace(/\/$/, '')
  if (fallback) return fallback.replace(/\/$/, '')
  return 'http://localhost:5173'
}