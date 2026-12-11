import type { VercelRequest, VercelResponse } from '@vercel/node'

import { isStudioBackendConfigured } from './supabaseAdmin'
import { listClientProjects, rowToClientProject } from './studioDb'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET')
    return res.status(405).json({ error: 'Method not allowed' })
  }

  if (!isStudioBackendConfigured()) {
    return res.status(503).json({ error: 'Studio backend not configured', projects: [] })
  }

  try {
    const rows = await listClientProjects()
    if (!rows) {
      return res.status(503).json({ projects: [] })
    }
    return res.status(200).json({
      projects: rows.map(rowToClientProject),
    })
  } catch (error) {
    console.error('[api] list-client-projects', error)
    return res.status(500).json({ error: 'Could not load projects' })
  }
}