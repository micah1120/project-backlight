import type { VercelRequest, VercelResponse } from '@vercel/node'

import { isStudioBackendConfigured } from './supabaseAdmin.js'

export function methodNotAllowed(res: VercelResponse, methods: string[]) {
  res.setHeader('Allow', methods.join(', '))
  return res.status(405).json({ error: 'Method not allowed' })
}

export function requirePost(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    methodNotAllowed(res, ['POST'])
    return false
  }
  return true
}

export function backendUnavailable(res: VercelResponse) {
  return res.status(503).json({
    error: 'Studio backend not configured',
    configured: isStudioBackendConfigured(),
  })
}