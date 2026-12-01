import { Check, Sparkles } from 'lucide-react'

import {
  BASE_PACKAGE_PRICE,
  buildProjectQuote,
  bundleAddOnTotal,
  DEPOSIT_PERCENT,
  formatUsd,
  getRecommendedBundle,
  NON_REFUNDABLE_PERCENT,
  PROJECT_SETUP_FEE,
  type ProjectAddOn,
} from '@/data/projectPricing'
import {
  carePlans,
  CARE_PLAN_IDS,
  formatCarePlanPrice,
  type CarePlanId,
} from '@/data/carePlans'
import type { ServiceType } from '@/data/serviceKinds'
import { cn } from '@/lib/utils'

export function ProjectAddOnStep({
  service,
  addOns,
  selectedIds,
  onToggle,
  onApplyBundle,
}: {
  service: ServiceType
  addOns: ProjectAddOn[]
  selectedIds: string[]
  onToggle: (id: string) => void
  onApplyBundle: (addOnIds: string[]) => void
}) {
  const bundle = getRecommendedBundle(service)
  const bundleTotal = bundleAddOnTotal(service, bundle.addOnIds)
  const bundleMatches =
    bundle.addOnIds.length === selectedIds.length &&
    bundle.addOnIds.every((id) => selectedIds.includes(id))

  return (
    <div className="mt-8">
      <p className="mx-auto max-w-2xl text-center text-sm leading-7 text-[#555]">
        <span className="font-semibold text-black">{service}</span> build — start
        with the bundle, then adjust if you need one more feature. Base from{' '}
        {formatUsd(BASE_PACKAGE_PRICE)} + {formatUsd(PROJECT_SETUP_FEE)} setup.
      </p>

      <div className="mx-auto mt-6 max-w-2xl rounded-xl border border-black bg-[#fafafa] p-4 sm:p-5">
        <div className="flex flex-wrap items-start gap-3">
          <Sparkles
            className="size-6 shrink-0 text-black"
            strokeWidth={1.5}
            aria-hidden
          />
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold tracking-[0.14em] text-[#7a7a7a] uppercase">
              Recommended bundle
            </p>
            <p className="font-display text-lg font-bold text-black">
              {bundle.name}
            </p>
            <p className="mt-1 text-sm leading-6">{bundle.tagline}</p>
            <p className="mt-2 text-sm text-[#555]">
              Adds {formatUsd(bundleTotal)} on top of core ·{' '}
              {bundle.addOnIds.length} features
            </p>
          </div>
          <button
            type="button"
            onClick={() => onApplyBundle(bundle.addOnIds)}
            disabled={bundleMatches}
            className="shrink-0 bg-black px-4 py-2.5 text-[11px] font-semibold tracking-[0.14em] text-white uppercase hover:bg-[#7a7a7a] disabled:cursor-default disabled:opacity-50"
          >
            {bundleMatches ? 'Bundle applied' : 'Apply bundle'}
          </button>
        </div>
      </div>

      <p className="mx-auto mt-8 max-w-2xl text-center text-[11px] font-semibold tracking-[0.16em] text-[#7a7a7a] uppercase">
        Adjust the bundle
      </p>
      <ul className="mx-auto mt-4 grid max-w-2xl grid-cols-1 gap-2">
        {addOns.map((addon) => {
          const selected = selectedIds.includes(addon.id)
          const Icon = addon.icon
          const inBundle = bundle.addOnIds.includes(addon.id)
          return (
            <li key={addon.id}>
              <button
                type="button"
                aria-pressed={selected}
                onClick={() => onToggle(addon.id)}
                className={cn(
                  'flex w-full items-center gap-3 rounded-lg border px-3 py-3 text-left transition-colors',
                  selected
                    ? 'border-black bg-[#fafafa]'
                    : 'border-[#eee] bg-white hover:border-black',
                )}
              >
                <Icon
                  className="size-5 shrink-0 text-black"
                  strokeWidth={1.5}
                  aria-hidden
                />
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-2">
                    <span className="text-sm font-semibold text-black">
                      {addon.label}
                      {inBundle ? (
                        <span className="ml-2 text-[10px] font-medium tracking-[0.1em] text-[#999] uppercase">
                          In bundle
                        </span>
                      ) : null}
                    </span>
                    <span className="shrink-0 text-sm font-semibold text-black">
                      +{formatUsd(addon.price)}
                    </span>
                  </span>
                  <span className="mt-0.5 block text-xs leading-5 text-[#666]">
                    {addon.description}
                  </span>
                </span>
                {selected ? (
                  <Check
                    className="size-4 shrink-0 text-black"
                    strokeWidth={2}
                    aria-hidden
                  />
                ) : null}
              </button>
            </li>
          )
        })}
      </ul>
      <p className="mx-auto mt-4 max-w-2xl text-center text-xs leading-5 text-[#999]">
        Need something else? Note it on the next step or on your call — we
        scope custom features separately.
      </p>
    </div>
  )
}

export function ProjectQuoteSummary({
  service,
  selectedIds,
  compact = false,
}: {
  service: ServiceType
  selectedIds: string[]
  compact?: boolean
}) {
  const quote = buildProjectQuote(service, selectedIds)

  return (
    <div
      className={cn(
        'rounded-2xl border border-[#eee] bg-[#fafafa]',
        compact ? 'p-5' : 'p-6 sm:p-8',
      )}
    >
      <p className="text-center text-[11px] font-semibold tracking-[0.18em] text-[#7a7a7a] uppercase">
        Your estimate
      </p>
      <p className="font-heading mt-2 text-center text-3xl text-black sm:text-4xl">
        {formatUsd(quote.total)}
      </p>
      <p className="mt-2 text-center text-sm leading-6">
        Includes core 5-view React app, selected add-ons, and{' '}
        {formatUsd(quote.setupFee)} setup.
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
            To start work
          </dt>
          <dd className="mt-1 font-semibold text-black">
            {Math.round(DEPOSIT_PERCENT * 100)}% deposit ·{' '}
            {formatUsd(quote.depositDue)}
          </dd>
        </div>
        <div className="rounded-lg bg-white px-4 py-3">
          <dt className="text-[11px] font-semibold tracking-[0.14em] text-[#999] uppercase">
            Non-refundable
          </dt>
          <dd className="mt-1 font-semibold text-black">
            {Math.round(NON_REFUNDABLE_PERCENT * 100)}% of quote ·{' '}
            {formatUsd(quote.nonRefundableAmount)}
          </dd>
        </div>
        <div className="rounded-lg bg-white px-4 py-3 sm:col-span-2">
          <dt className="text-[11px] font-semibold tracking-[0.14em] text-[#999] uppercase">
            Typical timeline
          </dt>
          <dd className="mt-1 font-semibold text-black">
            {quote.timelineLabel} (varies with scope and feedback speed)
          </dd>
        </div>
      </dl>

      {!compact ? (
        <p className="mt-5 text-center text-xs leading-5 text-[#999]">
          Project total is one-time. Hosting (Vercel, Supabase) is billed to your
          accounts unless you choose a care plan below. Pay the deposit via Stripe
          after signing to reserve your start date.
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