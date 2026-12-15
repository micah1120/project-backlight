export type EmailAttachment = {
  filename: string
  /** Base64-encoded file bytes (Resend API). */
  content: string
}

type NotifyOptions = {
  subject: string
  text: string
  html?: string
  attachments?: EmailAttachment[]
}

export function publicSiteUrl() {
  const configured = process.env.SITE_URL?.trim().replace(/\/$/, '')
  if (configured) return configured
  const production = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim()
  if (production) {
    const host = production.replace(/^https?:\/\//, '').replace(/\/$/, '')
    return `https://${host}`
  }
  return 'https://projectbacklight.com'
}

export async function notifyStudio(options: NotifyOptions) {
  const to =
    process.env.STUDIO_NOTIFY_EMAIL?.trim() || 'micah@projectbacklight.com'
  return sendEmail({ ...options, to })
}

/** Email the client directly. Used for the project ID they need to come back. */
export async function sendClientEmail(to: string, options: NotifyOptions) {
  const address = to.trim()
  if (!address.includes('@')) {
    return { sent: false as const, reason: 'invalid_email' as const }
  }
  return sendEmail({ ...options, to: address })
}

async function sendEmail(options: NotifyOptions & { to: string }) {
  const apiKey = process.env.RESEND_API_KEY?.trim()
  const from =
    process.env.STUDIO_EMAIL_FROM?.trim() ||
    'Project Backlight <onboarding@resend.dev>'

  if (!apiKey) {
    console.info('[studio-email]', options.to, options.subject, options.text)
    return { sent: false as const, reason: 'no_resend_key' as const }
  }

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from,
      to: [options.to],
      subject: options.subject,
      text: options.text,
      html: options.html ?? `<pre style="font-family:system-ui;font-size:14px;white-space:pre-wrap">${escapeHtml(options.text)}</pre>`,
      attachments: options.attachments?.length ? options.attachments : undefined,
    }),
  })

  if (!response.ok) {
    const body = await response.text()
    console.error('[studio-email] resend error', response.status, body)
    return { sent: false as const, reason: 'resend_error' as const }
  }

  return { sent: true as const }
}

function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
}