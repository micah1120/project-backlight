import type { CarePlanId } from '@/data/carePlans'
import { DEFAULT_CARE_PLAN_ID } from '@/data/carePlans'
import type { InstagramLeadService } from '@/data/instagramLeadOffer'
import { serviceTypes, type ServiceType } from '@/data/serviceKinds'
import type { QuoteLineItem } from '@/data/projectPricing'
import type { ScheduleCallQuoteSnapshot } from '@/lib/scheduleCallSubmit'

export const PROJECT_INQUIRY_STORAGE_KEY = 'projectbacklight-project-inquiry'

export type ProjectInquirySubmission = {
  service: ServiceType | InstagramLeadService
  selectedAddOnIds: string[]
  quoteLineItems: QuoteLineItem[]
  quoteTotal: number
  depositDue: number
  setupFee: number
  estimatedTimeline: string
  carePlanId: CarePlanId
  name: string
  phone: string
  email: string
  businessName: string
  region: string
  comments: string
  timeline: '1 week' | '2–3 weeks' | '4–6 weeks' | 'Flexible / not sure'
  /** Present for the Instagram lead-page offer. */
  instagramHandle?: string
  /** What the Instagram lead page should include, in the client's words. */
  webpageIncludes?: string[]
  /** Line from the profile, used when the public account could not be read. */
  profileLine?: string
  hasDomain: 'Yes' | 'No' | 'Not sure'
  hasLogo: 'Yes' | 'No' | 'Not sure'
  yearsInBusiness:
    | 'Less than 1 year'
    | '1-3 years'
    | '3-5 years'
    | '5+ years'
  hasWebsite: 'Yes' | 'No'
  callDate: string
  callTime: string
  submittedAt: string
  /** Private project key. Required to look the record up later. */
  clientProjectId: string
}

export function saveProjectInquiry(data: ProjectInquirySubmission) {
  sessionStorage.setItem(PROJECT_INQUIRY_STORAGE_KEY, JSON.stringify(data))
}

export async function deliverProjectInquiry(
  data: ProjectInquirySubmission,
): Promise<{
  stored: boolean
  status?: number
  projectId?: string
  errorMessage?: string
}> {
  saveProjectInquiry(data)
  try {
    const response = await fetch('/api/submit-project-inquiry', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    if (response.status === 503) return { stored: false, status: 503 }
    if (!response.ok) {
      let errorMessage: string | undefined
      try {
        const errBody = (await response.json()) as { error?: string }
        if (errBody.error) errorMessage = errBody.error
      } catch {
        /* ignore */
      }
      return { stored: false, status: response.status, errorMessage }
    }
    let body: { projectId?: string } = {}
    try {
      body = (await response.json()) as { projectId?: string }
    } catch {
      return { stored: true, projectId: data.clientProjectId }
    }
    const projectId =
      typeof body.projectId === 'string' && body.projectId
        ? body.projectId
        : data.clientProjectId
    if (projectId && projectId !== data.clientProjectId) {
      const next = { ...data, clientProjectId: projectId }
      saveProjectInquiry(next)
    }
    return { stored: true, projectId }
  } catch {
    return { stored: false, status: 0 }
  }
}

export function loadProjectInquiry(): ProjectInquirySubmission | null {
  const raw = sessionStorage.getItem(PROJECT_INQUIRY_STORAGE_KEY)
  if (!raw) return null
  try {
    const data = JSON.parse(raw) as ProjectInquirySubmission
    if (!data.carePlanId) {
      data.carePlanId = DEFAULT_CARE_PLAN_ID
    }
    return data
  } catch {
    return null
  }
}

export function inquiryToQuoteSnapshot(
  data: ProjectInquirySubmission,
): ScheduleCallQuoteSnapshot | null {
  if (!(serviceTypes as readonly string[]).includes(data.service)) return null
  return {
    service: data.service as ServiceType,
    quoteTotal: data.quoteTotal,
    depositDue: data.depositDue,
    setupFee: data.setupFee,
    estimatedTimeline: data.estimatedTimeline,
    lineItems: data.quoteLineItems,
  }
}