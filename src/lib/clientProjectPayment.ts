import type { ClientProject } from '@/lib/clientProjectsDb'

function amountString(value: number) {
  const rounded = Math.round(value * 100) / 100
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2)
}

/** Defaults for Make Payment after a client picks their project on file. */
export function clientProjectToPaymentPreset(project: ClientProject) {
  const amountPaid = project.amountPaid ?? 0
  const owed = Math.max(
    0,
    Math.round((project.quoteTotal - amountPaid) * 100) / 100,
  )

  return {
    name: project.name,
    phone: project.phone,
    email: project.email,
    projectTitle: project.projectTitle,
    projectId: project.id,
    quoteTotal: project.quoteTotal,
    amountPaid,
    amount: amountString(owed),
    amountKind: 'balance' as const,
    paymentLabel: `Project payment — ${project.projectTitle}`,
  }
}