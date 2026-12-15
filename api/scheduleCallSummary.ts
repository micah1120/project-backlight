import { publicSiteUrl } from './notifyStudio.js'

export function scheduleCallSummaryText(
  payload: Record<string, unknown>,
  options?: { forClient?: boolean },
) {
  const email = typeof payload.email === 'string' ? payload.email : '—'
  const when = [payload.date ?? payload.callDate, payload.time ?? payload.callTime]
    .filter(Boolean)
    .join(' ')

  const quote =
    payload.quote &&
    typeof payload.quote === 'object' &&
    !Array.isArray(payload.quote)
      ? (payload.quote as Record<string, unknown>)
      : null

  const quiz =
    payload.quiz &&
    typeof payload.quiz === 'object' &&
    !Array.isArray(payload.quiz)
      ? (payload.quiz as Record<string, unknown>)
      : null

  const quoteLines =
    quote && Array.isArray(quote.lineItems)
      ? (quote.lineItems as unknown[])
          .map((line) => {
            if (!line || typeof line !== 'object') return null
            const row = line as Record<string, unknown>
            return row.label && row.price != null
              ? `  · ${row.label} — $${Number(row.price).toLocaleString()}`
              : null
          })
          .filter(Boolean)
      : []

  const quizAnswers = quiz && Array.isArray(quiz.answers) ? quiz.answers : []
  const quizLines = quizAnswers
    .map((item) => {
      if (!item || typeof item !== 'object') return null
      const row = item as Record<string, unknown>
      const prompt = typeof row.prompt === 'string' ? row.prompt : ''
      const answer = typeof row.answer === 'string' ? row.answer : ''
      return prompt ? `• ${prompt} ${answer}` : null
    })
    .filter(Boolean)

  const intro = options?.forClient
    ? [
        'Hi — your call request is in.',
        '',
        `We received your schedule-a-call request. I will confirm by email at ${email} within the next business day.`,
        '',
      ]
    : ['New schedule-a-call request', '']

  return [
    ...intro,
    `Name: ${payload.name ?? '—'}`,
    `Email: ${email}`,
    `Service: ${payload.service ?? '—'}`,
    when ? `When: ${when}` : '',
    quote
      ? `Quote estimate: $${Number(quote.quoteTotal ?? 0).toLocaleString()} · timeline ${quote.estimatedTimeline ?? '—'}`
      : '',
    ...(quoteLines.length ? ['Line items:', ...(quoteLines as string[])] : []),
    quiz
      ? `Quiz: ${quiz.readinessTitle ?? '—'} (score ${quiz.totalScore ?? '—'})`
      : '',
    ...(quizLines.length ? ['', ...(quizLines as string[])] : []),
    payload.question ? `Message: ${payload.question}` : '',
    options?.forClient
      ? ['', `Studio site: ${publicSiteUrl()}`]
      : [],
  ]
    .filter(Boolean)
    .join('\n')
}