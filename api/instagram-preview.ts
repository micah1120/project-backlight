import type { VercelRequest, VercelResponse } from '@vercel/node'

import {
  INSTAGRAM_HANDLE,
  normalizeInstagramHandle,
  readInstagramPreview,
} from './instagramPreviewCore.js'

export { normalizeInstagramHandle }

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET')
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const handle = normalizeInstagramHandle(String(req.query.handle ?? ''))
  if (!INSTAGRAM_HANDLE.test(handle)) {
    return res.status(400).json({ ok: false, error: 'Enter a public Instagram handle.' })
  }

  const profile = await readInstagramPreview(handle)
  return res.status(200).json(profile)
}
