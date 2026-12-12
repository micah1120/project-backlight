import type { SupabaseClient } from '@supabase/supabase-js'

import type { SiteContentRow } from '@/lib/inline-cms/types'

export async function fetchContentMap(client: SupabaseClient) {
  const { data, error } = await client
    .from('site_content')
    .select('content_key, text_value, image_url, updated_at')

  if (error) throw error

  const map = new Map<string, SiteContentRow>()
  for (const row of data ?? []) {
    map.set(row.content_key, row as SiteContentRow)
  }
  return map
}

export async function upsertText(
  client: SupabaseClient,
  contentKey: string,
  text: string,
) {
  const { error } = await client.from('site_content').upsert({
    content_key: contentKey,
    text_value: text,
    updated_at: new Date().toISOString(),
  })
  if (error) throw error
}

export async function upsertImageUrl(
  client: SupabaseClient,
  contentKey: string,
  imageUrl: string,
) {
  const { error } = await client.from('site_content').upsert({
    content_key: contentKey,
    image_url: imageUrl,
    updated_at: new Date().toISOString(),
  })
  if (error) throw error
}

export async function uploadSiteImage(
  client: SupabaseClient,
  bucket: string,
  contentKey: string,
  file: File,
) {
  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg'
  const safeKey = contentKey.replace(/[^a-z0-9-_]/gi, '-')
  const path = `${safeKey}/${Date.now()}.${ext}`

  const { error: uploadError } = await client.storage
    .from(bucket)
    .upload(path, file, { upsert: true, contentType: file.type })

  if (uploadError) throw uploadError

  const { data } = client.storage.from(bucket).getPublicUrl(path)
  return data.publicUrl
}