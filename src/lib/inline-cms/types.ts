export type SiteContentRow = {
  content_key: string
  text_value: string | null
  image_url: string | null
  updated_at: string
}

export type InlineCmsTheme = {
  /** Primary CTA classes (Save & Publish, portal sign-in). */
  accentButton: string
  /** Classes applied to editable text/images in edit mode. */
  outline: string
  /** Bottom editing bar background. */
  chromeBar: string
}

export type InlineCmsConfig = {
  /** Supabase Storage bucket for image uploads (e.g. site-media). */
  storageBucket: string
  /** Client sign-in route (default `/portal`). */
  loginPath?: string
  theme?: Partial<InlineCmsTheme>
}

export type ResolvedInlineCmsConfig = InlineCmsConfig & {
  loginPath: string
  theme: InlineCmsTheme
}