import path from 'node:path'

import { config as loadEnv } from 'dotenv'
import Stripe from 'stripe'

function projectRoot() {
  return process.cwd()
}

function ensureLocalEnv() {
  if (process.env.STRIPE_SECRET_KEY?.trim()) return
  const root = projectRoot()
  loadEnv({ path: path.join(root, '.env.local') })
  loadEnv({ path: path.join(root, '.env') })
}

function stripeSecretKey() {
  ensureLocalEnv()
  const raw = process.env.STRIPE_SECRET_KEY?.trim() ?? ''
  if (!raw) return ''
  if (
    (raw.startsWith('"') && raw.endsWith('"')) ||
    (raw.startsWith("'") && raw.endsWith("'"))
  ) {
    return raw.slice(1, -1)
  }
  return raw
}

export function getStripe() {
  const key = stripeSecretKey()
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