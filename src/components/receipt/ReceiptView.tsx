import { siteConfig } from '@/config/site'
import { studioContact } from '@/data/studio'
import {
  formatReceiptDate,
  type ReceiptData,
} from '@/lib/receipts'
import { cn } from '@/lib/utils'

function money(amount: number) {
  return `$${amount.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

type ReceiptViewProps = {
  data: ReceiptData
  className?: string
  id?: string
}

export function ReceiptView({ data, className, id }: ReceiptViewProps) {
  const isPayment = data.kind === 'payment'
  const title = isPayment
    ? 'Payment receipt'
    : data.kind === 'community-agreement'
      ? 'Community website agreement'
      : 'Agreement confirmation'

  return (
    <article
      id={id}
      className={cn(
        'rounded-xl border border-[#eee] bg-[#fafafa] p-5 text-left sm:p-7',
        className,
      )}
    >
      <header className="border-b border-[#ddd] pb-5">
        <p className="font-logo text-xl tracking-[0.12em] text-black uppercase sm:text-2xl sm:tracking-[0.16em]">
          {siteConfig.name}
        </p>
        <p className="mt-1 text-xs text-[#888]">
          {studioContact.locationShort} · {studioContact.email}
        </p>
        <h3 className="font-heading mt-5 text-2xl text-black">{title}</h3>
        <p className="mt-2 text-xs leading-5 text-[#888]">
          Receipt #{data.receiptId}
          <br />
          {formatReceiptDate(data.issuedAt)}
        </p>
      </header>

      <dl className="mt-5 space-y-3 text-sm">
        <Row label="Client" value={data.name} />
        <Row label="Email" value={data.email} />
        <Row label="Phone" value={data.phone} />
        <Row label="Project" value={data.projectTitle} />
        {data.kind === 'agreement' && data.projectId ? (
          <Row label="Project ID" value={data.projectId} />
        ) : null}
        {data.kind === 'agreement' ? (
          <>
            {data.businessName ? (
              <Row label="Business" value={data.businessName} />
            ) : null}
            <Row label="Project type" value={data.serviceType} />
            <Row label="Project quote" value={money(data.quoteTotal)} />
            <Row label="Setup fee (in quote)" value={money(data.setupFee)} />
            {data.estimatedTimeline ? (
              <Row label="Timeline" value={data.estimatedTimeline} />
            ) : null}
            {data.carePlanName ? (
              <Row
                label="After launch"
                value={
                  data.carePlanMonthly && data.carePlanMonthly > 0
                    ? `${data.carePlanName} · $${data.carePlanMonthly}/mo`
                    : data.carePlanName
                }
              />
            ) : null}
            <Row
              label="Project retainer (50%)"
              value={money(data.depositDue)}
            />
            <Row
              label="Balance at handover (50%)"
              value={money(data.milestoneFinal)}
            />
            <Row label="Signed by" value={data.signedFullName} />
          </>
        ) : data.kind === 'community-agreement' ? (
          <>
            <Row label="Organization" value={data.organizationName} />
            <Row
              label="Program"
              value="Free community nonprofit website"
            />
            <Row
              label="Scope"
              value="3–5 pages · Home, About, News/Events, Contact, optional donations"
            />
            <Row
              label="Ongoing costs"
              value="Domain, database, and hosting — paid by the organization"
            />
            <Row label="Signed by" value={data.signedFullName} />
          </>
        ) : (
          <>
            <Row label="Amount" value={money(data.amount)} highlight />
            <Row
              label="Status"
              value="Recorded — secure checkout connecting soon"
            />
          </>
        )}
      </dl>

      {(data.kind === 'agreement' || data.kind === 'community-agreement') &&
      data.signatureDataUrl ? (
        <div className="mt-6 border-t border-[#eee] pt-5">
          <p className="text-[11px] font-semibold tracking-[0.16em] text-black uppercase">
            Signature
          </p>
          <img
            src={data.signatureDataUrl}
            alt=""
            className="mt-2 h-20 max-w-full object-contain object-left"
          />
        </div>
      ) : null}

      <p className="mt-6 text-xs leading-5 text-[#999]">
        Save, print, or download a PDF for your records. Email copies to you and
        the studio will send once delivery is connected.
      </p>
    </article>
  )
}

function Row({
  label,
  value,
  highlight,
}: {
  label: string
  value: string
  highlight?: boolean
}) {
  return (
    <div className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-6">
      <dt className="shrink-0 text-xs font-semibold tracking-wide text-[#999] uppercase">
        {label}
      </dt>
      <dd
        className={cn(
          'text-black',
          highlight && 'text-xl font-semibold font-display',
        )}
      >
        {value}
      </dd>
    </div>
  )
}
