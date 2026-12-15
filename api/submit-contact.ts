import type { VercelRequest, VercelResponse } from '@vercel/node'

import { backendUnavailable, requirePost } from './http.js'
import { notifyStudio } from './notifyStudio.js'
import { insertSubmission } from './studioDb.js'
import { isStudioBackendConfigured } from './supabaseAdmin.js'

function resendConfigured() {
  return Boolean(process.env.RESEND_API_KEY?.trim())
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!requirePost(req, res)) return
  if (!resendConfigured() && !isStudioBackendConfigured()) {
    return backendUnavailable(res)
  }

  const body = req.body
  if (!body || typeof body !== 'object') {
    return res.status(400).json({ error: 'Invalid body' })
  }

  const name =
    typeof body.name === 'string' ? body.name.trim().slice(0, 200) : ''
  const email =
    typeof body.email === 'string' ? body.email.trim().slice(0, 320) : ''
  const message =
    typeof body.message === 'string' ? body.message.trim().slice(0, 8000) : ''

  if (!name || !email.includes('@') || message.length < 10) {
    return res.status(400).json({ error: 'Invalid contact details' })
  }

  const payload = { name, email, message, submittedAt: new Date().toISOString() }

  try {
    if (isStudioBackendConfigured()) {
      const saved = await insertSubmission({
        kind: 'contact',
        payload,
        clientEmail: email,
      })
      if (!saved.stored) {
        console.warn('[api] submit-contact submission not stored')
      }
    }

    await notifyStudio({
      subject: `Contact — ${name}`,
      text: [
        'New message from projectbacklight.com/contact',
        '',
        `Name: ${name}`,
        `Email: ${email}`,
        '',
        'Message:',
        message,
        '',
        `Reply to: ${email}`,
      ].join('\n'),
      html: `<!DOCTYPE html><html><body style="font-family:system-ui,sans-serif;line-height:1.6;color:#222">
<p style="color:#666;font-size:13px">Contact form — projectbacklight.com</p>
<p><strong>${escapeHtml(name)}</strong><br/><a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a></p>
<pre style="white-space:pre-wrap;font-family:inherit;font-size:15px;background:#f5f5f4;padding:16px;border-radius:8px">${escapeHtml(message)}</pre>
</body></html>`,
    })

    return res.status(200).json({ ok: true })
  } catch (error) {
    console.error('[api] submit-contact', error)
    return res.status(500).json({ error: 'Could not send message' })
  }
}

function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}