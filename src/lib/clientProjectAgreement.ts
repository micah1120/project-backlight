import type { ClientProject } from '@/lib/clientProjectsDb'

/** Maps studio project records into agreement form defaults. */
export function clientProjectToAgreementPreset(project: ClientProject) {
  return {
    name: project.name,
    phone: project.phone,
    email: project.email,
    businessName: project.businessName ?? '',
    projectTitle: project.projectTitle,
    projectId: project.id,
    quoteTotal: String(project.quoteTotal),
    ...(project.serviceType ? { serviceType: project.serviceType } : {}),
  }
}