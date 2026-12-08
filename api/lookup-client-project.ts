import type { VercelRequest, VercelResponse } from '@vercel/node'

import { backendUnavailable, requirePost } from './lib/http'
import { lookupClientProject, rowToClientProject } from './lib/studioDb'
import { isStudioBackendConfigured } from './lib/supabaseAdmin'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!requirePost(req, res)) return
  if (!isStudioBackendConfigured()) return backendUnavailable(res)

  const body = req.body as { email?: string; projectTitle?: string }
  const email = typeof body?.email === 'string' ? body.email.trim() : ''
  const projectTitle =
    typeof body?.projectTitle === 'string' ? body.projectTitle.trim() : ''

  if (!email) {
    return res.status(400).json({ error: 'Email is required' })
  }

  try {
    const row = await lookupClientProject(email, projectTitle)
    if (!row) {
      return res.status(200).json({ project: null })
    }
    return res.status(200).json({ project: rowToClientProject(row) })
  } catch (error) {
    console.error('[api] lookup-client-project', error)
    return res.status(500).json({ error: 'Lookup failed' })
  }
}