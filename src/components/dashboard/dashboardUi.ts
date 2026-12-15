export const studioCardClass =
  'rounded-2xl border border-[#e8e8e8] bg-white p-6 shadow-[0_12px_40px_rgba(0,0,0,0.06)]'

export function formatStudioUsd(amount: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

export function submissionKindLabel(kind: string) {
  switch (kind) {
    case 'project_inquiry':
      return 'Project inquiry'
    case 'agreement_commercial':
      return 'Commercial agreement'
    case 'agreement_community':
      return 'Community agreement'
    case 'schedule_call':
      return 'Schedule call'
    case 'contact':
      return 'Contact form'
    default:
      return kind.replace(/_/g, ' ')
  }
}