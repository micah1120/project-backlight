import type { VercelRequest, VercelResponse } from '@vercel/node'

import { methodNotAllowed } from './http.js'
import { requireStudioSession } from './studioAuth.js'
import { deleteStudioSubmission } from './studioDb.js'
import { isStudioBackendConfigured } from './supabaseAdmin.js'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'DELETE') return methodNotAllowed(res, ['DELETE'])

  const user = await requireStudioSession(req, res)
  if (!user) return

  if (!isStudioBackendConfigured()) {
    return res.status(503).json({ error: 'Studio database not configured' })
  }

  const raw = req.query.id
  const id = typeof raw === 'string' ? raw.trim() : ''
  if (!id) return res.status(400).json({ error: 'Submission id required' })

  try {
    await deleteStudioSubmission(id)
    return res.status(200).json({ ok: true })
  } catch (error) {
    const message = error instanceof Error ? error.message : ''
    if (message === 'NOT_FOUND') {
      return res.status(404).json({ error: 'Submission not found' })
    }
    console.error('[api] studio-submissions DELETE', error)
    return res.status(500).json({ error: 'Could not delete submission' })
  }
}
