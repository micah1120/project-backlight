import { useEffect, useRef, type ReactNode } from 'react'
import { useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'

import { useClientAgreement } from '@/components/layout/ClientAgreement'
import { useMakePayment } from '@/components/layout/MakePayment'
import { useTransactionReceipt } from '@/components/layout/TransactionReceipt'
import { rememberProjectPayment } from '@/lib/clientProjectsDb'
import { createReceiptId } from '@/lib/receipts'
import {
  StripeCheckoutError,
  clearPendingPayment,
  loadPendingPayment,
  verifyStripeCheckoutSession,
} from '@/lib/stripeCheckout'
import { PageBanner } from '@/components/layout/PageBanner'
import { siteConfig } from '@/config/site'
import { DEPOSIT_PERCENT } from '@/data/projectPricing'
import { studioContact } from '@/data/studio'
import { usePageTitle } from '@/hooks/usePageTitle'

function LegalSection({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  return (
    <section className="space-y-4">
      <h2 className="font-display text-xl font-bold text-black md:text-2xl">
        {title}
      </h2>
      <div className="space-y-4">{children}</div>
    </section>
  )
}

function PlainPage({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  usePageTitle(title)
  return (
    <>
      <PageBanner eyebrow="Project Backlight" title={title} />
      <div className="mx-auto max-w-3xl min-h-[42vh] space-y-10 px-6 pt-28 pb-36 text-base leading-[1.85] text-[#444] sm:pt-32 md:space-y-14 md:pt-40 md:pb-48 md:text-lg md:leading-[1.9]">
        {children}
      </div>
    </>
  )
}

export function TermsPage() {
  const retainerPercent = Math.round(DEPOSIT_PERCENT * 100)
  const balancePercent = 100 - retainerPercent

  return (
    <PlainPage title="Term & Condition">
      <p className="text-[#555]">
        These terms summarize how {siteConfig.name} works with clients. They
        apply to this website and to informal inquiries. When you sign a
        project agreement, that signed document controls your specific scope,
        fees, and schedule.
      </p>

      <LegalSection title="What the studio provides">
        <p>
          {siteConfig.name} designs and builds custom websites and web
          applications for small businesses, nonprofits, and community
          organizations—primarily in Sonoma County and the wider Bay Area, and
          remotely when a project is a good fit.
        </p>
        <p>
          Services are grouped into packages on this site (presence, connected,
          and operations tiers). Each package lists typical features for a
          business type. Optional add-ons, integrations, or work beyond that
          package are quoted separately before they begin.
        </p>
        <p>
          The community program (discounted or no-cost sites for qualifying
          nonprofits) has its own agreement and intake process. Those projects
          follow the same professionalism standards but not always the same
          commercial terms as paid client work.
        </p>
      </LegalSection>

      <LegalSection title="Quotes, pricing, and payment">
        <p>
          Prices shown on this website (package totals, setup fees, and example
          quotes) are estimates for planning. Your binding quote appears in your
          inquiry review and in the agreement you sign. A one-time setup fee for
          database and hosting configuration is included in the quoted project
          total unless we agree otherwise in writing.
        </p>
        <p>
          Paid client projects use a{' '}
          <strong className="font-semibold text-black">
            {retainerPercent}% project retainer
          </strong>{' '}
          before work starts and the remaining{' '}
          <strong className="font-semibold text-black">
            {balancePercent}%
          </strong>{' '}
          at handover when the agreed scope is complete. The retainer is part of
          the project total—not an extra fee on top. Work does not begin until
          the retainer is paid.
        </p>
        <p>
          Payments are processed through{' '}
          <strong className="font-semibold text-black">Stripe Checkout</strong>.
          I do not store full card numbers on this site. Receipts and payment
          status are recorded for project accounting.
        </p>
        <p>
          Optional care plans (ongoing hosting support, updates, or monitoring)
          are described at agreement time. Third-party bills—domain registration,
          Supabase, Vercel, email providers, Stripe fees, Shopify, and similar—
          are yours unless the agreement states that I bill or manage them on
          your behalf during the project.
        </p>
      </LegalSection>

      <LegalSection title="How a project runs">
        <p>
          You provide timely content, feedback, and access (logins, brand
          assets, copy, and approvals). Delays on your side can shift the
          schedule; I will communicate if a timeline needs to change.
        </p>
        <p>
          Design and development happen in agreed phases. You review work at
          milestones. Requested changes that fit the signed scope are included;
          new features, extra pages, or integrations outside that scope are
          estimated again and require your approval before I build them.
        </p>
        <p>
          Staging or preview URLs may be used before launch. Launch happens when
          the agreed deliverables are complete, the balance is paid, and any
          launch checklist items (DNS, domain, production keys) are ready.
        </p>
      </LegalSection>

      <LegalSection title="Ownership and portfolio use">
        <p>
          Upon full payment and as stated in your agreement, deliverables
          (site code, agreed design files, and project-specific assets you
          supplied or paid for) transfer to you for use in your business. Stock
          fonts, plugins, or licensed assets may remain under their own
          licenses. I retain the right to reuse general techniques, components,
          and know-how.
        </p>
        <p>
          Unless you ask otherwise in writing, I may show the finished project
          in my portfolio, on this website, and in marketing materials, and
          credit {siteConfig.name} in the site footer or meta where appropriate.
          Confidential business information you share is not published.
        </p>
        <p>
          Work shown on this site as examples may include anonymized or
          permitted client work and studio demos—it is not an offer to resell
          those exact designs to another party.
        </p>
      </LegalSection>

      <LegalSection title="Accounts, hosting, and handover">
        <p>
          Projects are typically hosted on{' '}
          <strong className="font-semibold text-black">Vercel</strong> with{' '}
          <strong className="font-semibold text-black">Supabase</strong> or a
          headless CMS when content editing is required. Accounts are created in
          your name or transferred to you at handover so you are not locked into
          my billing.
        </p>
        <p>
          I may configure domains, DNS, email, analytics, or payment processors
          during the build. You are responsible for renewing domains and
          maintaining third-party subscriptions after launch unless a care plan
          covers that work.
        </p>
      </LegalSection>

      <LegalSection title="Cancellations and refunds">
        <p>
          If you cancel before work has started, the retainer is refunded minus
          any preparation time already spent. After work has started, the
          retainer is generally non-refundable; if a project stops mid-way, a
          partial refund of up to 25% of the retainer may be considered
          depending on milestones reached. That partial refund is not guaranteed.
          These rules are spelled out in your signed agreement.
        </p>
      </LegalSection>

      <LegalSection title="Warranties and limitations">
        <p>
          I build with care and modern practices, but I do not guarantee
          specific business results (rankings, sales, or uptime of third-party
          services). After handover, you are responsible for content you publish
          and for complying with laws that apply to your industry.
        </p>
        <p>
          To the fullest extent permitted by law, {siteConfig.name}&apos;s
          liability for any claim related to a project is limited to the fees
          you paid for that project. I am not liable for indirect or consequential
          damages.
        </p>
      </LegalSection>

      <LegalSection title="Questions">
        <p>
          For terms tied to an active project, refer to your signed agreement
          first. For general questions, contact{' '}
          <a
            href={`mailto:${studioContact.email}`}
            className="text-black underline underline-offset-4"
          >
            {studioContact.email}
          </a>
          .
        </p>
      </LegalSection>
    </PlainPage>
  )
}

export function PolicyPage() {
  return (
    <PlainPage title="Privacy Policy">
      <p className="text-[#555]">
        This policy explains how {siteConfig.name} handles information when you
        use this website, submit an inquiry, or become a client. It is written in
        plain language; your signed project agreement may add obligations about
        data in your own product.
      </p>

      <LegalSection title="Who is responsible">
        <p>
          {siteConfig.name} is operated by Developer Micah from Sonoma County,
          California. For privacy questions contact{' '}
          <a
            href={`mailto:${studioContact.email}`}
            className="text-black underline underline-offset-4"
          >
            {studioContact.email}
          </a>
          .
        </p>
      </LegalSection>

      <LegalSection title="Information this site collects">
        <p>You may provide:</p>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            Contact details (name, email, phone, message) through the contact
            form or email
          </li>
          <li>
            Project information through Start a project, schedule-a-call, quiz,
            and community inquiry flows
          </li>
          <li>
            Agreement and signature data when you sign a client or community
            agreement electronically
          </li>
          <li>
            Payment-related details when you pay through Stripe (handled by
            Stripe; I receive confirmation, amount, and contact fields needed for
            receipts)
          </li>
        </ul>
        <p>
          Like most sites, hosting logs may include IP address, browser type, and
          pages visited. I do not use invasive cross-site advertising trackers on
          this marketing site.
        </p>
      </LegalSection>

      <LegalSection title="How information is used">
        <ul className="list-disc space-y-2 pl-5">
          <li>Respond to inquiries and provide requested services</li>
          <li>Prepare quotes, agreements, and project records</li>
          <li>Process payments and send receipts</li>
          <li>Improve this website and studio operations</li>
          <li>
            Send occasional Notes updates only if you subscribe; you can
            unsubscribe anytime
          </li>
        </ul>
        <p>
          I do not sell your contact information or add you to unrelated mailing
          lists without your consent.
        </p>
      </LegalSection>

      <LegalSection title="Service providers">
        <p>
          I use trusted providers to run the business, for example:
        </p>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong className="font-semibold text-black">Stripe</strong> for
            payments
          </li>
          <li>
            <strong className="font-semibold text-black">Vercel</strong> and{' '}
            <strong className="font-semibold text-black">Supabase</strong> (or
            similar) for hosting, forms, and project infrastructure
          </li>
          <li>
            Email and notification tools to deliver messages you expect
          </li>
        </ul>
        <p>
          Those providers process data under their own privacy policies and
          agreements. I share only what is needed for them to perform the
          service.
        </p>
      </LegalSection>

      <LegalSection title="Client projects and credentials">
        <p>
          Building your site or app may require temporary access to domains,
          hosting, payment accounts, or other platforms. You agree to share
          credentials through secure channels when requested and to use accurate
          information. I use that access only to complete agreed work and do not
          retain passwords in plain text longer than necessary for handover.
        </p>
        <p>
          After launch, you control your production data. Backups, retention,
          and access for your end users are configured as part of project scope
          and documented at handover.
        </p>
      </LegalSection>

      <LegalSection title="Your website’s visitors">
        <p>
          When I build a site for you, you are generally the data controller for
          your customers’ information (contact forms, bookings, orders, accounts).
          I help implement privacy-friendly patterns (secure forms, HTTPS, sensible
          storage), but you are responsible for your own privacy policy, cookie
          notices, and compliance with laws that apply to your business. Ask if you
          need guidance during the project.
        </p>
      </LegalSection>

      <LegalSection title="Retention and deletion">
        <p>
          Inquiry and project records are kept as long as needed for legal,
          accounting, and support purposes, then deleted or anonymized when no
          longer required. You may request access, correction, or deletion of
          personal data you provided through this site by emailing{' '}
          <a
            href={`mailto:${studioContact.email}`}
            className="text-black underline underline-offset-4"
          >
            {studioContact.email}
          </a>
          . I will respond within a reasonable time unless I must retain certain
          records by law.
        </p>
      </LegalSection>

      <LegalSection title="Security">
        <p>
          I use HTTPS, access controls, and reputable infrastructure providers.
          No method of transmission or storage is perfectly secure; please use
          strong passwords on accounts I help set up and enable two-factor
          authentication where available.
        </p>
      </LegalSection>

      <LegalSection title="Changes">
        <p>
          This policy may be updated as services or tools change. The version on
          this page is current; meaningful changes will be reflected here with an
          updated effective date when appropriate.
        </p>
      </LegalSection>
    </PlainPage>
  )
}

export function PaymentPage() {
  usePageTitle('Make a payment')
  const { openPayment } = useMakePayment()
  const { showReceipt } = useTransactionReceipt()
  const [searchParams, setSearchParams] = useSearchParams()
  const flowStarted = useRef(false)

  useEffect(() => {
    if (flowStarted.current) return

    const status = searchParams.get('status')
    const sessionId = searchParams.get('session_id')

    const clearQuery = () => {
      setSearchParams({}, { replace: true })
    }

    if (status === 'success' && sessionId) {
      flowStarted.current = true
      void (async () => {
        try {
          const verified = await verifyStripeCheckoutSession(sessionId)
          const pending = loadPendingPayment()
          if (pending?.projectId) {
            rememberProjectPayment(
              pending.projectId,
              verified.amount || pending.amount || 0,
            )
          }
          showReceipt({
            data: {
              kind: 'payment',
              receiptId:
                verified.receiptId ??
                pending?.receiptId ??
                createReceiptId('payment'),
              issuedAt: new Date().toISOString(),
              name: pending?.name ?? verified.name ?? '',
              phone: pending?.phone ?? verified.phone ?? '',
              email: pending?.email ?? verified.email ?? '',
              projectTitle:
                pending?.projectTitle ?? verified.projectTitle ?? '',
              amount: verified.amount || pending?.amount || 0,
              stripeSessionId: verified.sessionId,
              paymentStatus: 'Paid via Stripe Checkout',
            },
          })
          clearPendingPayment()
          toast.success('Payment received')
        } catch (error) {
          const message =
            error instanceof StripeCheckoutError
              ? error.message
              : 'Payment could not be confirmed.'
          toast.error(message)
          openPayment()
        } finally {
          clearQuery()
        }
      })()
      return
    }

    if (status === 'cancelled') {
      flowStarted.current = true
      clearQuery()
      toast.message('Checkout cancelled — you can try again when ready.')
      openPayment()
      return
    }

    flowStarted.current = true
    openPayment()
  }, [openPayment, searchParams, setSearchParams, showReceipt])

  return null
}

export function AgreementPage() {
  usePageTitle('Sign an agreement')
  const { openAgreementLookup } = useClientAgreement()
  const opened = useRef(false)

  useEffect(() => {
    if (opened.current) return
    opened.current = true
    openAgreementLookup()
  }, [openAgreementLookup])

  return null
}

export function MapPage() {
  return (
    <PlainPage title="Map">
      <p>{studioContact.address}</p>
      <p>
        Studio visits are by appointment. Write to {studioContact.email} and I
        will confirm a time.
      </p>
    </PlainPage>
  )
}