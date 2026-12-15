import { publicSiteUrl } from './notifyStudio.js'

function projectIdFromPayload(payload: Record<string, unknown>) {
  const raw = payload.clientProjectId ?? payload.projectId
  return typeof raw === 'string' && raw.trim() ? raw.trim() : undefined
}

export function projectContextLines(input: {
  projectTitle: string
  projectId?: string
  service: string
}) {
  return [
    `Project: ${input.projectTitle}`,
    input.projectId ? `Project ID: ${input.projectId}` : '',
    input.service && input.service !== '—'
      ? `Service: ${input.service}`
      : '',
  ].filter(Boolean)
}

export function callAppointmentUpdatedClientEmail(input: {
  name: string
  email: string
  projectTitle: string
  projectId?: string
  service: string
  previousLabel: string
  newLabel: string
}) {
  const greeting = input.name.trim() ? `Hi ${input.name.trim()},` : 'Hi,'
  const text = [
    greeting,
    '',
    'We updated your discovery call with Project Backlight.',
    '',
    ...projectContextLines(input),
    '',
    `Previous time: ${input.previousLabel || '—'}`,
    `New time: ${input.newLabel || '—'}`,
    '',
    'If this does not work for you, reply to this email and we will find another time.',
    '',
    publicSiteUrl(),
  ].join('\n')

  const subject = `Your call was updated — ${input.projectTitle}`

  return { subject, text, to: input.email }
}

export function callAppointmentCancelledClientEmail(input: {
  name: string
  email: string
  projectTitle: string
  projectId?: string
  service: string
  whenLabel: string
}) {
  const greeting = input.name.trim() ? `Hi ${input.name.trim()},` : 'Hi,'
  const text = [
    greeting,
    '',
    'Your scheduled discovery call with Project Backlight has been cancelled.',
    '',
    ...projectContextLines(input),
    '',
    input.whenLabel ? `Cancelled appointment: ${input.whenLabel}` : '',
    '',
    'If you still want to connect, use Schedule a call on the site or reply to this email.',
    '',
    publicSiteUrl(),
  ]
    .filter(Boolean)
    .join('\n')

  const subject = `Your call was cancelled — ${input.projectTitle}`

  return { subject, text, to: input.email }
}

export function projectIdFromCallPayload(payload: Record<string, unknown>) {
  return projectIdFromPayload(payload)
}