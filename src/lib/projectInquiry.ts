import type { ServiceType } from '@/data/serviceKinds'

export const PROJECT_INQUIRY_STORAGE_KEY = 'projectbacklight-project-inquiry'

export type ProjectInquirySubmission = {
  service: ServiceType
  name: string
  phone: string
  email: string
  businessName: string
  region: string
  comments: string
  timeline: 'ASAP' | '4 weeks' | '3-6 months'
  hasDomain: 'Yes' | 'No' | 'Not sure'
  hasLogo: 'Yes' | 'No' | 'Not sure'
  yearsInBusiness:
    | 'Less than 1 year'
    | '1-3 years'
    | '3-5 years'
    | '5+ years'
  hasWebsite: 'Yes' | 'No'
  budget: '$1,499' | '$2,999' | '$2,999 – $4,999'
  callDate: string
  callTime: string
  submittedAt: string
}

export function saveProjectInquiry(data: ProjectInquirySubmission) {
  sessionStorage.setItem(PROJECT_INQUIRY_STORAGE_KEY, JSON.stringify(data))
}

export function loadProjectInquiry(): ProjectInquirySubmission | null {
  const raw = sessionStorage.getItem(PROJECT_INQUIRY_STORAGE_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as ProjectInquirySubmission
  } catch {
    return null
  }
}