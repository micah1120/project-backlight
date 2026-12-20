import type { VercelRequest, VercelResponse } from '@vercel/node'

const HANDLE = /^[a-zA-Z0-9._]{1,30}$/

const PREVIEW_AGENTS = [
  'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)',
  'Twitterbot/1.0',
  'Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)',
]

export function normalizeInstagramHandle(value: string) {
  const raw = value.trim()
  const fromUrl = raw.match(/instagram\.com\/([A-Za-z0-9._]+)/i)
  const handle = (fromUrl?.[1] ?? raw).replace(/^@+/, '').split(/[/?#\s]/)[0] ?? ''
  return handle.toLowerCase()
}

function jsonString(html: string, key: string) {
  const match = html.match(new RegExp(`"${key}":"((?:\\\\.|[^"\\\\])*)"`))
  if (!match) return ''
  try {
    return JSON.parse(`"${match[1]}"`) as string
  } catch {
    return ''
  }
}

function decodeHtml(value: string) {
  return value
    .replace(/&#064;/g, '@')
    .replace(/&#x2022;|&bull;/gi, '•')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#(\d+);/g, (_, digits: string) => String.fromCharCode(Number(digits)))
    .trim()
}

function metaContent(html: string, key: string) {
  const match = html.match(
    new RegExp(`(?:property|name)="${key}" content="([^"]*)"`, 'i'),
  )
  return match ? decodeHtml(match[1]) : ''
}

function prepareHtml(html: string) {
  return html
    .replace(/\\u0026/gi, '&')
    .replace(/\\u0022/gi, '"')
    .replace(/\\\//g, '/')
}

function postImages(html: string) {
  const found = html.match(/https:\/\/scontent[^"\s]+s640x640[^"\s]*/g) ?? []
  const urls: string[] = []
  const seen = new Set<string>()
  for (const raw of found) {
    const url = raw.replace(/\\u00253D/g, '%3D')
    if (!url.startsWith('https://scontent')) continue
    const key = url.split('?')[0]
    if (!key || seen.has(key)) continue
    seen.add(key)
    urls.push(url)
    if (urls.length >= 4) break
  }
  return urls
}

function profileFound(html: string, handle: string) {
  const lower = html.toLowerCase()
  const title = (html.match(/<title>([^<]*)<\/title>/i)?.[1] ?? '').toLowerCase()
  if (/page not found/.test(title)) return false
  if (lower.includes(`"username":"${handle}"`)) return true
  if (title.includes(handle) && !/log\s*in|login/.test(title)) return true
  const ogTitle = metaContent(html, 'og:title').toLowerCase()
  return ogTitle.includes(handle) && !/log\s*in|login/.test(ogTitle)
}

function profileName(html: string, handle: string) {
  const full = jsonString(html, 'full_name')
  if (full && full.toLowerCase() !== handle) return decodeHtml(full)
  const og = metaContent(html, 'og:title')
  const fromTitle = og.split(/[(@•]/)[0]?.trim() ?? ''
  if (fromTitle && !/instagram|log\s*in|login/i.test(fromTitle)) return fromTitle
  return full || handle
}

function profileBio(html: string) {
  const biography = jsonString(html, 'biography')
  if (biography) return decodeHtml(biography)
  const description = metaContent(html, 'og:description')
  if (!description || /log\s*in|login/i.test(description)) return ''
  return description
}

async function readProfile(handle: string) {
  let sawMissing = false
  for (const agent of PREVIEW_AGENTS) {
    let html = ''
    try {
      const response = await fetch(`https://www.instagram.com/${handle}/`, {
        headers: {
          'User-Agent': agent,
          Accept: 'text/html,application/xhtml+xml',
          'Accept-Language': 'en-US,en;q=0.9',
        },
        redirect: 'follow',
        signal: AbortSignal.timeout(12000),
      })
      html = prepareHtml(await response.text())
    } catch {
      continue
    }
    const title = (html.match(/<title>([^<]*)<\/title>/i)?.[1] ?? '').toLowerCase()
    if (/page not found/.test(title)) sawMissing = true
    if (!profileFound(html, handle)) continue
    const avatar = jsonString(html, 'profile_pic_url') || metaContent(html, 'og:image') || null
    const images = postImages(html)
    const userAt = html.toLowerCase().indexOf(`"username":"${handle}"`)
    const nearby =
      userAt >= 0 ? html.slice(Math.max(0, userAt - 500), userAt + 900) : ''
    const isPrivate = /"is_private":true/.test(nearby)
    return {
      ok: true as const,
      handle,
      name: profileName(html, handle),
      biography: profileBio(html),
      avatar,
      images: isPrivate ? [] : images.length ? images : avatar ? [avatar] : [],
      private: isPrivate,
    }
  }
  return {
    ok: false as const,
    handle,
    error: sawMissing
      ? 'No public account with that handle.'
      : 'I couldn’t read that public account from here. The sample uses the name you entered.',
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET')
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const handle = normalizeInstagramHandle(String(req.query.handle ?? ''))
  if (!HANDLE.test(handle)) {
    return res.status(400).json({ ok: false, error: 'Enter a public Instagram handle.' })
  }

  const profile = await readProfile(handle)
  return res.status(200).json(profile)
}
