export const CARE_PLAN_IDS = ['handoff', 'essentials', 'growth'] as const

export type CarePlanId = (typeof CARE_PLAN_IDS)[number]

export type CarePlan = {
  id: CarePlanId
  name: string
  monthlyPrice: number
  summary: string
  bullets: string[]
  recommended?: boolean
}

export const DEFAULT_CARE_PLAN_ID: CarePlanId = 'handoff'

export const carePlans: Record<CarePlanId, CarePlan> = {
  handoff: {
    id: 'handoff',
    name: 'Client-owned handoff',
    monthlyPrice: 0,
    summary:
      'You own Vercel, Supabase, and Stripe. The one-time setup fee covers connecting everything at launch.',
    bullets: [
      'Accounts registered in your name (or transferred to you at handoff)',
      'Hosting, database, third-party services, and API bills paid by you',
      'Launch documentation and a short walkthrough',
      'Studio support is separate from hosting, database, and third-party bills',
    ],
    recommended: true,
  },
  essentials: {
    id: 'essentials',
    name: 'Essentials care plan',
    monthlyPrice: 129,
    summary:
      'Studio support after launch. You still pay Vercel, Supabase, and any third-party services and APIs.',
    bullets: [
      'You pay hosting, database, domain, third-party services, and APIs directly',
      'Quarterly dependency and security updates for the project stack',
      'Hosting and database health check-ins',
      'Up to 1 hour per month of small content or bug fixes (unused hours do not roll over)',
      'Email support; response within 2 business days',
    ],
  },
  growth: {
    id: 'growth',
    name: 'Growth care plan',
    monthlyPrice: 249,
    summary:
      'More hands-on help after launch. Hosting, the database, and any third-party services and APIs stay yours.',
    bullets: [
      'You pay hosting, database, domain, third-party services, and APIs directly',
      'Everything in Essentials',
      'Up to 3 hours per month of content, design, or feature tweaks within scope',
      'Priority support; response within 1 business day',
      'Monthly analytics or conversion check-in when configured',
    ],
  },
}

export function getCarePlan(id: CarePlanId): CarePlan {
  return carePlans[id] ?? carePlans.handoff
}

export function formatCarePlanPrice(plan: CarePlan) {
  if (plan.monthlyPrice <= 0) return 'No monthly fee'
  return `$${plan.monthlyPrice}/mo`
}

export function carePlanAgreementText(plan: CarePlan): string {
  if (plan.id === 'handoff') {
    return [
      'The client will own production accounts for Vercel, Supabase (or agreed database/CMS), domain DNS, and payment processors such as Stripe.',
      `The studio's one-time setup fee covers initial provisioning and handoff documentation.`,
      'Ongoing hosting, database, domain, third-party services, and API bills are paid by the client directly to those providers. A care plan covers studio support, not those provider bills.',
    ].join(' ')
  }
  return [
    `The client has selected the ${plan.name} at ${formatCarePlanPrice(plan)} (billed monthly, separate from the project quote and from provider bills).`,
    'Production accounts for Vercel, Supabase or the agreed database, domain DNS, payment processors, and other third-party services and APIs stay in the client\'s name. The client pays those providers directly.',
    `Included: ${plan.bullets.join('; ')}.`,
    'Care plan work outside included hours is billed at the studio\'s then-current hourly rate. Either party may cancel with 30 days written notice.',
  ].join(' ')
}