import type { VercelRequest, VercelResponse } from '@vercel/node'

const HANDLE = /^[a-zA-Z0-9._]{1,30}$/

function jsonString(html: string, key: string) {
  const match = html.match(new RegExp(`"${key}":"((?:\\\\.|[^"\\\\])*)"`))
  if (!match) return ''
  try {
    return JSON.parse(`"${match[1]}"`) as string
  } catch {
    return ''
  }
}

function postImages(html: string) {
  const normalized = html.replace(/\\\//g, '/')
  const found =
    normalized.match(/https:\/\/scontent[^"\s]+s640x640[^"\s]*/g) ?? []
  const urls: string[] = []
  const seen = new Set<string>()
  for (const raw of found) {
    const url = raw.replace(/\\u0026/g, '&').replace(/\\u00253D/g, '%3D')
    if (!url.startsWith('https://scontent')) continue
    const key = url.split('?')[0]
    if (!key || seen.has(key)) continue
    seen.add(key)
    urls.push(url)
    if (urls.length >= 4) break
  }
  return urls
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET')
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const handle = String(req.query.handle ?? '')
    .trim()
    .replace(/^@+/, '')
    .toLowerCase()
  if (!HANDLE.test(handle)) {
    return res.status(400).json({ ok: false, error: 'Enter a public Instagram handle.' })
  }

  let html = ''
  try {
    const response = await fetch(`https://www.instagram.com/${handle}/`, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)',
        Accept: 'text/html',
        'Accept-Language': 'en-US,en;q=0.9',
      },
      redirect: 'follow',
      signal: AbortSignal.timeout(12000),
    })
    html = await response.text()
  } catch {
    return res.status(200).json({ ok: false, handle, error: 'Could not open that account.' })
  }

  const title = html.match(/<title>([^<]*)<\/title>/i)?.[1] ?? ''
  const userAt = html.toLowerCase().indexOf(`"username":"${handle}"`)
  if (/page not found/i.test(title) || userAt < 0) {
    return res.status(200).json({ ok: false, handle, error: 'No public account with that handle.' })
  }

  const name = jsonString(html, 'full_name') || handle
  const biography = jsonString(html, 'biography')
  const avatar = jsonString(html, 'profile_pic_url') || null
  const images = postImages(html)
  const nearby = html.slice(Math.max(0, userAt - 500), userAt + 900)
  const isPrivate = /"is_private":true/.test(nearby)

  return res.status(200).json({
    ok: true,
    handle,
    name,
    biography,
    avatar,
    images: isPrivate ? [] : images,
    private: isPrivate,
  })
}
