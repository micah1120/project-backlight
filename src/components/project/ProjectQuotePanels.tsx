import { Check } from 'lucide-react'

import {
  BALANCE_PERCENT,
  buildProjectQuote,
  DEPOSIT_PERCENT,
  formatUsd,
  getIncludedAddOns,
  getRecommendedBundle,
  packagePriceFor,
  PROJECT_SETUP_FEE,
  retainerPolicySummary,
} from '@/data/projectPricing'
import {
  carePlans,
  CARE_PLAN_IDS,
  formatCarePlanPrice,
  type CarePlanId,
} from '@/data/carePlans'
import type { ServiceType } from '@/data/serviceKinds'
import { cn } from '@/lib/utils'

import { ShopCommerceGuide } from '@/components/project/ShopCommerceGuide'

export function IncludedFeatures({
  service,
  variant = 'rows',
}: {
  service: ServiceType
  variant?: 'rows' | 'compact'
}) {
  const included = getIncludedAddOns(service)

  if (variant === 'compact') {
    return (
      <ul className="space-y-1.5">
        {included.map((addon) => {
          const Icon = addon.icon
          return (
            <li
              key={addon.id}
              className="flex items-center gap-2 text-xs leading-5 text-[#444]"
            >
              <Icon
                className="size-3.5 shrink-0 text-black"
                strokeWidth={1.75}
                aria-hidden
              />
              <span>{addon.label}</span>
            </li>
          )
        })}
      </ul>
    )
  }

  return (
    <ul className="grid grid-cols-1 gap-2">
      {included.map((addon) => {
        const Icon = addon.icon
        return (
          <li
            key={addon.id}
            className="flex w-full items-center gap-3 rounded-lg border border-[#eee] bg-white px-3 py-3 text-left"
          >
            <Icon
              className="size-5 shrink-0 text-black"
              strokeWidth={1.5}
              aria-hidden
            />
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-2 text-sm font-semibold text-black">
                {addon.label}
                <Check
                  className="size-4 shrink-0 text-black"
                  strokeWidth={2}
                  aria-hidden
                />
              </span>
              <span className="mt-0.5 block text-xs leading-5 text-[#666]">
                {addon.description}
              </span>
            </span>
          </li>
        )
      })}
    </ul>
  )
}

export function ProjectIncludedStep({ service }: { service: ServiceType }) {
  const bundle = getRecommendedBundle(service)
  const packagePrice = packagePriceFor(service)

  return (
    <div className="mt-8">
      <p className="mx-auto max-w-2xl text-center text-sm leading-7 text-[#555]">
        <span className="font-semibold text-black">{service}</span> sites are{' '}
        <span className="font-semibold text-black">
          {formatUsd(packagePrice)}
        </span>{' '}
        +{' '}
        <span className="font-semibold text-black">
          {formatUsd(PROJECT_SETUP_FEE)}
        </span>{' '}
        one-time setup. That price is this package. Everything below is
        included.
      </p>

      <div className="mx-auto mt-6 max-w-2xl rounded-xl border border-black bg-[#fafafa] p-4 sm:p-5">
        <p className="text-[11px] font-semibold tracking-[0.14em] text-[#7a7a7a] uppercase">
          Included for {service}
        </p>
        <p className="font-display mt-1 text-lg font-bold text-black">
          {bundle.name}
        </p>
        <p className="mt-1 text-sm leading-6">{bundle.tagline}</p>
      </div>

      <div className="mx-auto mt-6 max-w-2xl">
        <IncludedFeatures service={service} />
      </div>
      {service === 'Shops' ? (
        <div className="mx-auto mt-6 max-w-2xl">
          <ShopCommerceGuide />
        </div>
      ) : null}
      <p className="mx-auto mt-4 max-w-2xl text-center text-xs leading-5 text-[#999]">
        Need something outside this package? Note it on the next steps or on your
        call — custom scope is quoted separately.
      </p>
    </div>
  )
}

export function ProjectQuoteSummary({
  service,
  compact = false,
}: {
  service: ServiceType
  compact?: boolean
}) {
  const quote = buildProjectQuote(service)
  const bundle = getRecommendedBundle(service)

  return (
    <div
      className={cn(
        'rounded-2xl border border-[#eee] bg-[#fafafa]',
        compact ? 'p-5' : 'p-6 sm:p-8',
      )}
    >
      <p className="text-center text-[11px] font-semibold tracking-[0.18em] text-[#7a7a7a] uppercase">
        Your quote
      </p>
      <p className="font-heading mt-2 text-center text-3xl text-black sm:text-4xl">
        {formatUsd(quote.total)}
      </p>
      <p className="mt-2 text-center text-sm leading-6">
        {bundle.name} for {service} · includes {formatUsd(quote.setupFee)}{' '}
        setup.
      </p>

      <ul className="mt-6 space-y-2 border-t border-[#e5e5e5] pt-5 text-sm">
        {quote.lineItems.map((line) => (
          <li
            key={line.id}
            className="flex justify-between gap-4 text-[#444]"
          >
            <span className="text-black">{line.label}</span>
            <span className="shrink-0 font-medium text-black">
              {formatUsd(line.price)}
            </span>
          </li>
        ))}
      </ul>

      <dl className="mt-6 grid grid-cols-1 gap-3 border-t border-[#e5e5e5] pt-5 text-sm sm:grid-cols-2">
        <div className="rounded-lg bg-white px-4 py-3">
          <dt className="text-[11px] font-semibold tracking-[0.14em] text-[#999] uppercase">
            Project retainer ({Math.round(DEPOSIT_PERCENT * 100)}%)
          </dt>
          <dd className="mt-1 font-semibold text-black">
            {formatUsd(quote.depositDue)}
          </dd>
          <dd className="mt-1 text-xs leading-5 text-[#666]">
            Part of the total. Holds your start date.
          </dd>
        </div>
        <div className="rounded-lg bg-white px-4 py-3">
          <dt className="text-[11px] font-semibold tracking-[0.14em] text-[#999] uppercase">
            At handover ({Math.round(BALANCE_PERCENT * 100)}%)
          </dt>
          <dd className="mt-1 font-semibold text-black">
            {formatUsd(quote.balanceDue)}
          </dd>
        </div>
        <div className="rounded-lg bg-white px-4 py-3 sm:col-span-2">
          <dt className="text-[11px] font-semibold tracking-[0.14em] text-[#999] uppercase">
            Typical timeline
          </dt>
          <dd className="mt-1 font-semibold text-black">
            {quote.timelineLabel} with good consistent client communication
          </dd>
        </div>
      </dl>

      {!compact ? (
        <p className="mt-5 text-center text-xs leading-5 text-[#999]">
          Project total is one-time. Hosting (Vercel, Supabase) is billed to your
          accounts unless you choose a care plan below. {retainerPolicySummary}{' '}
          Pay the project retainer via Stripe after signing.
        </p>
      ) : null}
    </div>
  )
}

export function CarePlanPicker({
  value,
  onChange,
  compact = false,
}: {
  value: CarePlanId
  onChange: (id: CarePlanId) => void
  compact?: boolean
}) {
  return (
    <h3 className={cn('mx-auto max-w-2xl', compact ? 'mt-4' : 'mt-8')}>
      {!compact ? (
        <>
          <span className="block text-center text-[11px] font-semibold tracking-[0.18em] text-[#7a7a7a] uppercase">
            After launch
          </span>
          <span className="font-heading mt-2 block text-center text-xl text-black sm:text-2xl">
            Hosting &amp; ongoing support
          </span>
          <p className="mt-2 text-center text-sm leading-6">
            Recommended: you own your accounts. Optional care plans add monthly
            support — they are not included in the project total.
          </p>
        </>
      ) : (
        <span className="block text-[11px] font-semibold tracking-[0.16em] text-black uppercase">
          After launch
        </span>
      )}
      <ul
        className={cn(
          'mt-5 grid grid-cols-1 gap-3',
          compact ? 'sm:grid-cols-1' : 'sm:grid-cols-3',
        )}
      >
        {CARE_PLAN_IDS.map((id) => {
          const plan = carePlans[id]
          const selected = value === id
          return (
            <li key={id}>
              <button
                type="button"
                aria-pressed={selected}
                onClick={() => onChange(id)}
                className={cn(
                  'flex h-full w-full flex-col rounded-xl border p-4 text-left transition-colors',
                  selected
                    ? 'border-black bg-[#fafafa] shadow-[inset_0_0_0_1px_#000]'
                    : 'border-[#eee] bg-white hover:border-black',
                )}
              >
                {plan.recommended ? (
                  <span className="text-[10px] font-semibold tracking-[0.14em] text-[#7a7a7a] uppercase">
                    Recommended
                  </span>
                ) : (
                  <span className="text-[10px] font-semibold tracking-[0.14em] text-transparent uppercase">
                    —
                  </span>
                )}
                <span className="font-display mt-1 text-base font-bold text-black">
                  {plan.name}
                </span>
                <span className="mt-1 text-sm font-semibold text-black">
                  {formatCarePlanPrice(plan)}
                </span>
                {!compact ? (
                  <span className="mt-2 text-sm leading-6 text-[#555]">
                    {plan.summary}
                  </span>
                ) : null}
              </button>
            </li>
          )
        })}
      </ul>
      <ul
        className={cn(
          'mt-4 rounded-lg border border-[#eee] bg-white px-4 py-3 text-sm leading-6',
          compact && 'max-h-32 overflow-y-auto',
        )}
      >
        {carePlans[value].bullets.map((item) => (
          <li key={item} className="list-disc ml-4 text-[#444]">
            {item}
          </li>
        ))}
      </ul>
    </h3>
  )
}