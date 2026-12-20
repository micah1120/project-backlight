import { siteConfig } from '../config/site.js'
import {
  scopeNotesForIncludedFeatures,
  scopeNotesForLineItems,
} from '../data/addOnScope.js'
import {
  DEFAULT_CARE_PLAN_ID,
  carePlanAgreementText,
  carePlans,
  getCarePlan,
  type CarePlanId,
} from '../data/carePlans.js'
import type { QuoteLineItem } from '../data/projectPricing.js'
import {
  BALANCE_PERCENT,
  DEPOSIT_PERCENT,
  RETAINER_REFUND_CAP_PERCENT,
} from '../data/projectPricing.js'
import { INSTAGRAM_LEAD_LINE_ID } from '../data/instagramLeadOffer.js'
import { shopsAgreementCommerceSection } from '../data/shopCommerce.js'
import { serviceTypes, type ServiceType } from '../data/serviceKinds.js'
function formatSignedAt(iso: string) {
  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'long',
    timeStyle: 'short',
  }).format(new Date(iso))
}

export type AgreementSection = {
  heading?: string
  paragraphs?: string[]
  bullets?: string[]
  subsections?: { label: string; text: string }[]
}

export type CommercialAgreementInput = {
  serviceType: string
  quoteTotal: number
  setupFee: number
  quoteLineItems: QuoteLineItem[]
  estimatedTimeline: string
  carePlanId: CarePlanId
  deposit: number
  balanceDue: number
  /** Instagram lead page: what the client asked the page to include. */
  webpageIncludes?: string[]
}

export type AgreementSignatureMeta = {
  signedFullName: string
  signedAt: string
  receiptId?: string
  name?: string
  email?: string
  phone?: string
  businessName?: string
  projectTitle?: string
  projectId?: string
  organizationName?: string
}

function money(amount: number) {
  return `$${amount.toLocaleString()}`
}

export function carePlanIdFromName(carePlanName: string | undefined): CarePlanId {
  if (!carePlanName?.trim()) return DEFAULT_CARE_PLAN_ID
  for (const id of Object.keys(carePlans) as CarePlanId[]) {
    if (carePlans[id].name === carePlanName) return id
  }
  return DEFAULT_CARE_PLAN_ID
}

export function buildCommercialAgreementSections(
  input: CommercialAgreementInput,
): AgreementSection[] {
  const carePlan = getCarePlan(input.carePlanId)
  const instagramLead = input.quoteLineItems.some(
    (line) => line.id === INSTAGRAM_LEAD_LINE_ID,
  )
  const scopeNotes = instagramLead
    ? []
    : scopeNotesForLineItems(input.quoteLineItems)
  const includedScope =
    !instagramLead &&
    input.serviceType &&
    serviceTypes.includes(input.serviceType as ServiceType)
      ? scopeNotesForIncludedFeatures(input.serviceType as ServiceType)
      : []

  const sections: AgreementSection[] = [
    {
      paragraphs: [
        instagramLead
          ? `This agreement is between ${siteConfig.name} (the studio) and the client named in this form. It covers one website built from the client's existing Instagram account.`
          : `This agreement is between ${siteConfig.name} (the studio) and the client named in this form. It covers design and development for a ${input.serviceType || 'selected'} website or application project.`,
      ],
    },
    instagramLead
      ? {
          heading: 'Project scope',
          paragraphs: [
            `The studio will turn the public name, photos, and posts on the client's Instagram account into a website. Delivery is ${input.estimatedTimeline} from the date the retainer is received and the client has shared the account.`,
          ],
          bullets: [
            'A page that uses the account name, photos, and a short introduction',
            'A form that collects a lead: name, email, and what they want',
            ...(input.webpageIncludes?.length
              ? [`The website consists of ${input.webpageIncludes.join(', ')}.`]
              : []),
            'An admin dashboard so the client can change the copy and photos',
            'A domain, registered for the client, included in this price',
            'The first year of hosting, paid by the studio as part of this price',
            'The Instagram account stays the client\'s. The studio does not post, advertise, or manage the account.',
          ],
        }
      : {
          heading: 'Project scope',
          paragraphs: [
            `Base delivery is a 5-view React responsive web application (marketing pages, contact, and core flows), hosted on Vercel with Supabase or a headless CMS when appropriate. Typical timeline for this quote: ${input.estimatedTimeline} with good consistent client communication.`,
          ],
        },
  ]

  if (input.quoteLineItems.length > 0) {
    sections.push({
      heading: 'Quoted line items',
      bullets: input.quoteLineItems.map(
        (line) => `${line.label} — ${money(line.price)}`,
      ),
      subsections: [
        ...(scopeNotes.length
          ? [
              {
                label: 'Package scope',
                text: scopeNotes
                  .map((note) => `${note.label}: ${note.scope}`)
                  .join('\n'),
              },
            ]
          : []),
        ...(includedScope.length
          ? [
              {
                label: 'Included for this business type',
                text: includedScope
                  .map((note) => `${note.label}: ${note.scope}`)
                  .join('\n'),
              },
            ]
          : []),
      ],
    })
  }

  const quoteParagraph =
    input.quoteTotal > 0
      ? `Total project quote: ${money(input.quoteTotal)}${
          input.setupFee > 0
            ? ` (includes ${money(input.setupFee)} one-time database & hosting setup).`
            : '.'
        }`
      : 'Enter your project quote on this form if one was not already loaded from your project ID.'

  sections.push({
    paragraphs: [quoteParagraph],
  })

  sections.push(
    {
      heading: 'Project retainer',
      paragraphs: [
        `A project retainer of ${Math.round(DEPOSIT_PERCENT * 100)}%${input.deposit > 0 ? ` (${money(input.deposit)})` : ''} is due before work begins. It is part of the project total, not a fee on top. The setup fee is included in the quote. Work does not start until the retainer is received.`,
        'The retainer holds your start date. It compensates the studio for other work set aside while this project is on the calendar.',
        `Once the project has started, none of the retainer is refunded. If the project stops, the studio may refund up to ${Math.round(RETAINER_REFUND_CAP_PERCENT * 100)}% of the retainer, depending on the milestone reached and how far the work has gone. That refund is not guaranteed.`,
        'If you cancel before any work has started, the retainer is refunded, less any time already spent preparing the project.',
        `The remaining ${Math.round(BALANCE_PERCENT * 100)}%${input.balanceDue > 0 ? ` (${money(input.balanceDue)})` : ''} is due at handover, when the project is complete.`,
      ],
    },
    {
      heading: 'Technology',
      paragraphs: instagramLead
        ? [
            'The page is built on React, Supabase, and Vercel, with an admin login so the client can update the copy and photos after launch.',
          ]
        : [
            'Projects are built on a modern stack: React, Supabase, and Vercel. When appropriate, a headless CMS is used so you can manage content after launch. If a headless CMS is not the right fit, a simplified custom client portal will be built so you can log in and update content easily.',
            'For e-commerce, the studio uses a custom React storefront with Stripe and a client admin dashboard for smaller catalogs, or Shopify when inventory and store operations exceed the standard shop scope.',
            ...(input.serviceType === 'Shops'
              ? [shopsAgreementCommerceSection()]
              : []),
          ],
    },
    {
      heading: 'Hosting, accounts & care plan',
      paragraphs: instagramLead
        ? [
            'The first year of hosting is included in this quote and paid by the studio. After that year, hosting, the database, domain renewal, and any third-party services and APIs are paid by the client on accounts in the client\'s name.',
            carePlan.monthlyPrice > 0
              ? `The client selected ${carePlan.name} at $${carePlan.monthlyPrice}/mo for studio support after launch. That monthly fee is separate from this quote and from provider bills.`
              : 'No monthly care plan is selected. A care plan is optional studio support after launch. It does not cover hosting, the database, the domain, or third-party services and APIs.',
          ]
        : [carePlanAgreementText(carePlan)],
    },
    {
      heading: 'Domains & integrations',
      paragraphs: [
        'When applicable, a domain may be purchased and configured on your behalf. You authorize the studio to complete registrations, DNS, hosting, and third-party connections needed for the project.',
      ],
    },
    {
      heading: 'Sensitive information',
      paragraphs: [
        'You understand that completing the project may require sharing credentials or sensitive details (including banking, payment processor, or platform passwords) so financial setups and integrations can be initialized. You agree to provide accurate information and accept that the studio will use it only to complete the agreed scope. Handle credentials through secure channels when the studio requests them.',
      ],
    },
    {
      heading: 'Acceptance',
      paragraphs: [
        'By signing below, you agree to these terms, the project retainer, and the payment schedule.',
      ],
    },
  )

  return sections
}

export function buildCommunityAgreementSections(): AgreementSection[] {
  return [
    {
      paragraphs: [
        `This agreement is between ${siteConfig.name} (the studio) and the organization representative named in this form. It covers a free website for a qualifying nonprofit or community organization whose work raises awareness or serves a public good.`,
      ],
    },
    {
      heading: 'What the studio provides',
      bullets: [
        'A simple 3–5 page website: Home, About, News or Events, Contact (with a contact form), and an optional donations page or button if you want one.',
        'Domain purchase and configuration at no studio charge for the initial setup.',
        'Database configuration for the site.',
        'Web hosting setup and launch support.',
        'A simple CMS so your staff can update copy, photos, and posts after launch.',
      ],
    },
    {
      heading: 'Your responsibilities',
      paragraphs: [
        "Ongoing third-party costs remain the organization's responsibility. These may include yearly domain renewal, monthly database service fees, monthly hosting fees, and any third-party services and APIs.",
        'You agree to keep those accounts in good standing and provide timely access when the studio needs it for maintenance or handover.',
      ],
    },
    {
      heading: 'Content & eligibility',
      paragraphs: [
        'You confirm the organization is a registered nonprofit or an established community group for a good cause, not a commercial venture. You will supply accurate text, photos, and permissions needed to publish the site.',
      ],
    },
    {
      heading: 'Acceptance',
      paragraphs: [
        `By signing below, you agree to these terms and authorize ${siteConfig.name} to begin the community website project under this scope.`,
      ],
    },
  ]
}

export function sectionsToPlainText(
  title: string,
  sections: AgreementSection[],
  meta?: AgreementSignatureMeta,
): string {
  const lines: string[] = [title, '']

  if (meta) {
    const party: string[] = []
    if (meta.name) party.push(`Client: ${meta.name}`)
    if (meta.email) party.push(`Email: ${meta.email}`)
    if (meta.phone) party.push(`Phone: ${meta.phone}`)
    if (meta.businessName) party.push(`Business: ${meta.businessName}`)
    if (meta.organizationName) {
      party.push(`Organization: ${meta.organizationName}`)
    }
    if (meta.projectTitle) party.push(`Project: ${meta.projectTitle}`)
    if (meta.projectId) party.push(`Project ID: ${meta.projectId}`)
    if (meta.receiptId) party.push(`Confirmation: ${meta.receiptId}`)
    if (party.length) {
      lines.push(...party, '')
    }
  }

  for (const section of sections) {
    if (section.heading) {
      lines.push(section.heading.toUpperCase(), '')
    }
    for (const paragraph of section.paragraphs ?? []) {
      lines.push(paragraph, '')
    }
    for (const bullet of section.bullets ?? []) {
      lines.push(`• ${bullet}`)
    }
    if (section.bullets?.length) lines.push('')
    for (const sub of section.subsections ?? []) {
      lines.push(`${sub.label}:`)
      for (const line of sub.text.split('\n')) {
        lines.push(`  • ${line}`)
      }
      lines.push('')
    }
  }

  if (meta?.signedFullName && meta.signedAt) {
    lines.push(
      'SIGNATURE',
      '',
      `Signed by: ${meta.signedFullName}`,
      `Signed at: ${formatSignedAt(meta.signedAt)}`,
      '',
      'The client acknowledges reading each section above and agrees to all terms as signed.',
    )
  }

  return lines.join('\n').replace(/\n{3,}/g, '\n\n').trim()
}

export function commercialAgreementPlainText(
  input: CommercialAgreementInput,
  meta: AgreementSignatureMeta,
): string {
  const sections = buildCommercialAgreementSections(input)
  return sectionsToPlainText(
    'Web design & development agreement',
    sections,
    meta,
  )
}

export function communityAgreementPlainText(meta: AgreementSignatureMeta): string {
  return sectionsToPlainText(
    'Community nonprofit website agreement',
    buildCommunityAgreementSections(),
    meta,
  )
}