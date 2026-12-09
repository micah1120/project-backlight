import { DEPOSIT_PERCENT } from '@/data/projectPricing'
import type { ClientProject } from '@/lib/clientProjectsDb'

/** Defaults for Make Payment after a client picks their project on file. */
export function clientProjectToPaymentPreset(project: ClientProject) {
  const depositDue =
    project.depositDue ??
    Math.round(project.quoteTotal * DEPOSIT_PERCENT * 100) / 100

  return {
    name: project.name,
    phone: project.phone,
    email: project.email,
    projectTitle: project.projectTitle,
    amount: String(depositDue),
    paymentLabel: `Project payment — ${project.projectTitle}`,
  }
}