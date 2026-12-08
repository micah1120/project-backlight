import {
  serviceKinds,
  serviceTypes,
  type ServiceKind,
  type ServiceType,
} from '@/data/serviceKinds'

const slugByType: Record<ServiceType, string> = {
  Freelancer: 'freelancer',
  'Skill & Trade': 'skill-trade',
  'Business Professional': 'business-professional',
  Shops: 'shops',
  Food: 'food',
  'Health & Wellness': 'health-wellness',
  Organizations: 'organizations',
  'Real Estate': 'real-estate',
  'Hospitality & Venues': 'hospitality-venues',
}

const typeBySlug = Object.fromEntries(
  (serviceTypes as readonly ServiceType[]).map((type) => [
    slugByType[type],
    type,
  ]),
) as Record<string, ServiceType>

export function serviceTypeToSlug(type: ServiceType): string {
  return slugByType[type]
}

export function serviceSlugToType(slug: string): ServiceType | undefined {
  return typeBySlug[slug]
}

export function serviceCategoryHref(type: ServiceType): string {
  return `/services/${serviceTypeToSlug(type)}`
}

export function getServiceKindBySlug(slug: string): ServiceKind | undefined {
  const type = serviceSlugToType(slug)
  if (!type) return undefined
  return serviceKinds.find((kind) => kind.title === type)
}

/** Extra terms for site search (synonyms). */
export const serviceSearchTerms: Record<ServiceType, string> = {
  Freelancer: 'freelance independent consultant personal portfolio',
  'Skill & Trade': 'contractor plumber electrician trade local service',
  'Business Professional': 'law firm accountant agency consultancy practice',
  Shops: 'retail ecommerce store products shopify stripe catalog 15 products',
  Food: 'restaurant café cafe bakery catering menu reservations',
  'Health & Wellness': 'clinic yoga therapy wellness spa medical',
  Organizations: 'nonprofit non-profit association club church mission charity',
  'Real Estate': 'realtor agent listings property brokerage',
  'Hospitality & Venues': 'hotel winery venue events wedding stay lodging',
}