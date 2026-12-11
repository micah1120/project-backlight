import type { VercelRequest, VercelResponse } from '@vercel/node'
import Stripe from 'stripe'

export default function handler(_req: VercelRequest, res: VercelResponse) {
  return res.status(200).json({
    stripeSdk: typeof Stripe,
    hasSecret: Boolean(process.env.STRIPE_SECRET_KEY?.trim()),
  })
}