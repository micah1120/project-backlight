import type { VercelRequest, VercelResponse } from '@vercel/node'

import { backendUnavailable, requirePost } from './http.js'
import { getClientProjectById, rowToClientProject } from './studioDb.js'
import { isStudioBackendConfigured } from './supabaseAdmin.js'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!requirePost(req, res)) return
  if (!isStudioBackendConfigured()) return backendUnavailable(res)

  const body = req.body as { id?: string }
  const id = typeof body?.id === 'string' ? body.id.trim() : ''

  if (!/^PB-[A-Z2-9]{8}$/i.test(id)) {
    return res.status(400).json({ error: 'Project ID is required' })
  }

  try {
    const row = await getClientProjectById(id)
    if (!row) {
      return res.status(200).json({ project: null })
    }
    return res.status(200).json({ project: rowToClientProject(row) })
  } catch (error) {
    console.error('[api] lookup-client-project', error)
    return res.status(500).json({ error: 'Lookup failed' })
  }
}