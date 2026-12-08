type NotifyOptions = {
  subject: string
  text: string
  html?: string
}

export async function notifyStudio(options: NotifyOptions) {
  const apiKey = process.env.RESEND_API_KEY?.trim()
  const to =
    process.env.STUDIO_NOTIFY_EMAIL?.trim() || 'hello@projectbacklight.com'
  const from =
    process.env.STUDIO_EMAIL_FROM?.trim() ||
    'Project Backlight <onboarding@resend.dev>'

  if (!apiKey) {
    console.info('[studio-notify]', options.subject, options.text)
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
      to: [to],
      subject: options.subject,
      text: options.text,
      html: options.html ?? `<pre style="font-family:system-ui;font-size:14px;white-space:pre-wrap">${escapeHtml(options.text)}</pre>`,
    }),
  })

  if (!response.ok) {
    const body = await response.text()
    console.error('[studio-notify] resend error', response.status, body)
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