import type { VercelRequest, VercelResponse } from '@vercel/node'

import { getStripe } from '../server/stripe'

export default function handler(_req: VercelRequest, res: VercelResponse) {
  try {
    getStripe()
    return res.status(200).json({ ok: true })
  } catch (error) {
    return res.status(500).json({
      error: error instanceof Error ? error.message : 'unknown',
    })
  }
}