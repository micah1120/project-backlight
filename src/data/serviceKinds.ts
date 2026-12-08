import {
  Briefcase,
  HandHeart,
  Camera,
  HeartPulse,
  Home,
  Store,
  UtensilsCrossed,
  Wine,
  Wrench,
  type LucideIcon,
} from 'lucide-react'

export const serviceTypes = [
  'Freelancer',
  'Skill & Trade',
  'Business Professional',
  'Shops',
  'Food',
  'Health & Wellness',
  'Organizations',
  'Real Estate',
  'Hospitality & Venues',
] as const

export type ServiceType = (typeof serviceTypes)[number]

export type ServiceKind = {
  title: ServiceType
  text: string
  icon: LucideIcon
}

export const serviceKinds: ServiceKind[] = [
  {
    title: 'Freelancer',
    text: 'A personal site for independent work: who you are, what you offer, and how to hire you.',
    icon: Camera,
  },
  {
    title: 'Skill & Trade',
    text: 'For work hired by the job. Services, the area you cover, and a clear way to request a visit.',
    icon: Wrench,
  },
  {
    title: 'Business Professional',
    text: 'A firm, practice, or consultancy. Proof of the work, the services, and a path to a conversation.',
    icon: Briefcase,
  },
  {
    title: 'Shops',
    text: 'Small catalogs (up to 15 products) on our stack with Stripe and a simple admin. Larger stores integrate with Shopify — same package, smart routing at kickoff.',
    icon: Store,
  },
  {
    title: 'Food',
    text: 'Cafés, restaurants, and food brands. Menus, reservations, story, and a site that reads as inviting as the table.',
    icon: UtensilsCrossed,
  },
  {
    title: 'Health & Wellness',
    text: 'Studios, clinics, and practices. Services, team, policies, and booking that respects how clients actually schedule care.',
    icon: HeartPulse,
  },
  {
    title: 'Organizations',
    text: 'Associations, clubs, and mission-driven groups. Events, membership, donations, and stories members can trust.',
    icon: HandHeart,
  },
  {
    title: 'Real Estate',
    text: 'Agents and property brands. Listings, neighborhoods, and lead capture — marketing first, not a heavy MLS build.',
    icon: Home,
  },
  {
    title: 'Hospitality & Venues',
    text: 'Wineries, stays, and event spaces. Atmosphere, packages, reservations, and inquiries for private events.',
    icon: Wine,
  },
]