import type { VercelRequest, VercelResponse } from '@vercel/node'

import { backendUnavailable, requirePost } from './http.js'
import { notifyStudio } from './notifyStudio.js'
import { insertSubmission } from './studioDb.js'
import { isStudioBackendConfigured } from './supabaseAdmin.js'

const AGREEMENT_PATH = '/community/agreement'

function agreementUrl() {
  const configured = process.env.SITE_URL?.trim().replace(/\/$/, '')
  if (configured) return `${configured}${AGREEMENT_PATH}`
  const production = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim()
  if (production) return `https://${production}${AGREEMENT_PATH}`
  return `https://projectbacklight.com${AGREEMENT_PATH}`
}

function textField(payload: Record<string, unknown>, key: string) {
  const value = payload[key]
  return typeof value === 'string' ? value.trim() : ''
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!requirePost(req, res)) return
  if (!isStudioBackendConfigured()) return backendUnavailable(res)

  const body = req.body
  if (!body || typeof body !== 'object') {
    return res.status(400).json({ error: 'Invalid body' })
  }

  const payload = body as Record<string, unknown>
  const name = textField(payload, 'name')
  const email = textField(payload, 'email')
  const phone = textField(payload, 'phone')
  const organizationName = textField(payload, 'organizationName')
  const organizationUrl = textField(payload, 'organizationUrl')
  const cause = textField(payload, 'cause')
  const siteNeeds = textField(payload, 'siteNeeds')
  const date = textField(payload, 'date')
  const time = textField(payload, 'time')

  if (
    !name ||
    !email.includes('@') ||
    !phone ||
    !organizationName ||
    cause.length < 10 ||
    siteNeeds.length < 10 ||
    !date ||
    !time
  ) {
    return res.status(400).json({ error: 'Missing inquiry details' })
  }

  const record = {
    name,
    email,
    phone,
    organizationName,
    organizationUrl,
    cause,
    siteNeeds,
    date,
    time,
  }

  try {
    await insertSubmission({
      kind: 'community_inquiry',
      payload: record,
      clientEmail: email,
      projectTitle: organizationName,
    })

    await notifyStudio({
      subject: `Community discovery — ${organizationName} — ${email}`,
      text: [
        'New community website discovery request.',
        'Confirm the organization is legitimate before sending the agreement.',
        '',
        `Name: ${name}`,
        `Email: ${email}`,
        `Phone: ${phone}`,
        `Organization: ${organizationName}`,
        `Public page: ${organizationUrl || '—'}`,
        `Requested call: ${date} ${time} (Pacific)`,
        '',
        `Cause: ${cause}`,
        '',
        `Site needs: ${siteNeeds}`,
        '',
        `Agreement link to send after you confirm them: ${agreementUrl()}`,
      ].join('\n'),
    })

    return res.status(200).json({ ok: true, stored: true })
  } catch (error) {
    console.error('[api] submit-community-inquiry', error)
    return res.status(500).json({ error: 'Could not save inquiry' })
  }
}
