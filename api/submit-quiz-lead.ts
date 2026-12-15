import type { VercelRequest, VercelResponse } from '@vercel/node'

import { backendUnavailable, requirePost } from './http.js'
import { notifyStudio } from './notifyStudio.js'
import { insertSubmission } from './studioDb.js'
import { isStudioBackendConfigured } from './supabaseAdmin.js'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!requirePost(req, res)) return
  if (!isStudioBackendConfigured()) return backendUnavailable(res)

  const body = req.body
  if (!body || typeof body !== 'object') {
    return res.status(400).json({ error: 'Invalid body' })
  }

  const payload = body as Record<string, unknown>
  const email = typeof payload.email === 'string' ? payload.email : ''

  try {
    await insertSubmission({
      kind: 'quiz_lead',
      payload,
      clientEmail: email,
    })

    const answers = Array.isArray(payload.answers) ? payload.answers : []
    const answerLines = answers
      .map((item) => {
        if (!item || typeof item !== 'object') return null
        const row = item as Record<string, unknown>
        const prompt = typeof row.prompt === 'string' ? row.prompt : ''
        const answer = typeof row.answer === 'string' ? row.answer : ''
        return prompt ? `• ${prompt} ${answer}` : null
      })
      .filter(Boolean)

    await notifyStudio({
      subject: `Quiz lead — ${payload.readinessTitle ?? 'readiness'} — ${email}`,
      text: [
        `Name: ${payload.name ?? '—'}`,
        `Email: ${email}`,
        `Score: ${payload.totalScore ?? '—'}`,
        `Result: ${payload.readinessTitle ?? '—'}`,
        '',
        ...(answerLines.length ? answerLines : ['(no answers)']),
        '',
        typeof payload.readinessText === 'string' ? payload.readinessText : '',
      ].join('\n'),
    })

    return res.status(200).json({ ok: true, stored: true })
  } catch (error) {
    console.error('[api] submit-quiz-lead', error)
    return res.status(500).json({ error: 'Could not save quiz lead' })
  }
}