export const INSTAGRAM_HANDLE = /^[a-zA-Z0-9._]{1,30}$/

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

export type InstagramPreviewResult =
  | {
      ok: true
      handle: string
      name: string
      biography: string
      avatar: string | null
      images: string[]
      private: boolean
    }
  | {
      ok: false
      handle: string
      error: string
    }

type GraphMedia = {
  media_type?: string
  media_url?: string
  thumbnail_url?: string
}

type GraphDiscovery = {
  business_discovery?: {
    username?: string
    name?: string
    biography?: string
    profile_picture_url?: string
    media?: { data?: GraphMedia[] }
  }
  error?: { message?: string; code?: number }
}

function graphConfig() {
  const token = process.env.INSTAGRAM_GRAPH_TOKEN?.trim() ?? ''
  const userId = process.env.INSTAGRAM_GRAPH_USER_ID?.trim() ?? ''
  const version = process.env.INSTAGRAM_GRAPH_VERSION?.trim() || 'v25.0'
  if (!token || !userId) return null
  return { token, userId, version }
}

function graphImages(media: GraphMedia[] | undefined) {
  const urls: string[] = []
  for (const item of media ?? []) {
    const url =
      item.media_type === 'VIDEO'
        ? item.thumbnail_url || ''
        : item.media_url || item.thumbnail_url || ''
    if (!url.startsWith('https://')) continue
    urls.push(url)
    if (urls.length >= 4) break
  }
  return urls
}

async function readInstagramGraphPreview(
  handle: string,
): Promise<InstagramPreviewResult | null> {
  const config = graphConfig()
  if (!config) return null

  const fields = `business_discovery.username(${handle}){username,name,biography,profile_picture_url,media.limit(6){media_type,media_url}}`
  const url = new URL(
    `https://graph.facebook.com/${config.version}/${config.userId}`,
  )
  url.searchParams.set('fields', fields)
  url.searchParams.set('access_token', config.token)

  let payload: GraphDiscovery
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(12000) })
    payload = (await response.json()) as GraphDiscovery
  } catch {
    return null
  }

  const profile = payload.business_discovery
  if (!profile?.username) {
    const message = payload.error?.message ?? ''
    if (/invalid user|does not exist|cannot be found/i.test(message)) {
      return {
        ok: false,
        handle,
        error: 'No public account with that handle.',
      }
    }
    return null
  }

  const avatar = profile.profile_picture_url?.startsWith('https://')
    ? profile.profile_picture_url
    : null
  const images = graphImages(profile.media?.data)
  return {
    ok: true,
    handle,
    name: profile.name?.trim() || profile.username || handle,
    biography: profile.biography?.trim() || '',
    avatar,
    images: images.length ? images : avatar ? [avatar] : [],
    private: false,
  }
}

export async function readInstagramPreview(handle: string): Promise<InstagramPreviewResult> {
  const graph = await readInstagramGraphPreview(handle)
  if (graph) return graph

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
      ok: true,
      handle,
      name: profileName(html, handle),
      biography: profileBio(html),
      avatar,
      images: isPrivate ? [] : images.length ? images : avatar ? [avatar] : [],
      private: isPrivate,
    }
  }
  return {
    ok: false,
    handle,
    error: sawMissing
      ? 'No public account with that handle.'
      : 'I couldn’t read that public account from here. The sample uses the name you entered.',
  }
}
