import {
  Briefcase,
  Camera,
  Store,
  UtensilsCrossed,
  Wrench,
  type LucideIcon,
} from 'lucide-react'

export const serviceTypes = [
  'Freelancer',
  'Skill & Trade',
  'Business Professional',
  'Shops',
  'Food',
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
    text: 'A store for products. The catalog, the story, and a checkout that feels as considered as the goods.',
    icon: Store,
  },
  {
    title: 'Food',
    text: 'Cafés, restaurants, and food brands. Menus, reservations, story, and a site that reads as inviting as the table.',
    icon: UtensilsCrossed,
  },
]