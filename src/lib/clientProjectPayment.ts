import { DEPOSIT_PERCENT } from '@/data/projectPricing'
import type { ClientProject } from '@/lib/clientProjectsDb'

function amountString(value: number) {
  const rounded = Math.round(value * 100) / 100
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2)
}

export function retainerAmountDue(project: ClientProject) {
  const amountPaid = project.amountPaid ?? 0
  const depositDue =
    project.depositDue ??
    Math.round(project.quoteTotal * DEPOSIT_PERCENT * 100) / 100
  return Math.max(0, Math.round((depositDue - amountPaid) * 100) / 100)
}

/** Stripe checkout preset for the project retainer, or null if already satisfied. */
export function clientProjectToRetainerPreset(project: ClientProject) {
  const owed = retainerAmountDue(project)
  if (owed < 0.5) return null

  return {
    name: project.name,
    phone: project.phone,
    email: project.email,
    projectTitle: project.projectTitle,
    projectId: project.id,
    quoteTotal: project.quoteTotal,
    amountPaid: project.amountPaid ?? 0,
    amount: amountString(owed),
    amountKind: 'retainer' as const,
    paymentLabel: `Project retainer — ${project.projectTitle}`,
  }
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