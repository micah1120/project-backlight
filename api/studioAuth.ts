import type { VercelRequest, VercelResponse } from '@vercel/node'
import { createClient } from '@supabase/supabase-js'

function supabaseAuthClient() {
  const url =
    process.env.SUPABASE_URL?.trim() ||
    process.env.VITE_SUPABASE_URL?.trim() ||
    ''
  const anonKey =
    process.env.SUPABASE_ANON_KEY?.trim() ||
    process.env.VITE_SUPABASE_ANON_KEY?.trim() ||
    ''
  if (!url || !anonKey) return null
  return createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}

export function studioAllowedEmails(): string[] {
  const fromList =
    process.env.STUDIO_DASHBOARD_EMAILS?.split(',')
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean) ?? []
  const notify = process.env.STUDIO_NOTIFY_EMAIL?.trim().toLowerCase()
  if (notify && !fromList.includes(notify)) fromList.push(notify)
  return fromList
}

export async function requireStudioSession(
  req: VercelRequest,
  res: VercelResponse,
) {
  const header = req.headers.authorization
  const token =
    typeof header === 'string' && header.startsWith('Bearer ')
      ? header.slice(7).trim()
      : ''
  if (!token) {
    res.status(401).json({ error: 'Sign in required' })
    return null
  }

  const client = supabaseAuthClient()
  if (!client) {
    res.status(503).json({ error: 'Auth not configured' })
    return null
  }

  const { data, error } = await client.auth.getUser(token)
  if (error || !data.user?.email) {
    res.status(401).json({ error: 'Invalid session' })
    return null
  }

  const email = data.user.email.toLowerCase()
  const allowed = studioAllowedEmails()
  if (allowed.length > 0 && !allowed.includes(email)) {
    res.status(403).json({ error: 'Not authorized for studio dashboard' })
    return null
  }

  return data.user
}