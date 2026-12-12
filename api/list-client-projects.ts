import type { VercelRequest, VercelResponse } from '@vercel/node'

/** Catalog listing would expose other clients. Lookup is by project ID only. */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET' && req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST')
    return res.status(405).json({ error: 'Method not allowed' })
  }

  return res.status(403).json({
    error: 'Projects are private. Look up one record with its project ID.',
  })
}