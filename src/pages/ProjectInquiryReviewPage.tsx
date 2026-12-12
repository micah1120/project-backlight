import { Link } from 'react-router-dom'

import { useClientAgreement } from '@/components/layout/ClientAgreement'
import { useScheduleCall } from '@/components/layout/ScheduleCall'
import { getCarePlan } from '@/data/carePlans'
import { formatUsd } from '@/data/projectPricing'
import { loadProjectInquiry } from '@/lib/projectInquiry'
import { usePageTitle } from '@/hooks/usePageTitle'

const labels: Record<string, string> = {
  service: 'Service type',
  name: 'Name',
  phone: 'Phone',
  email: 'Email',
  businessName: 'Business name',
  region: 'Region / area',
  comments: 'Comments',
  timeline: 'Desired timeline',
  hasDomain: 'Has a domain',
  hasLogo: 'Has a logo',
  yearsInBusiness: 'Time in business',
  hasWebsite: 'Has a website today',
  estimatedTimeline: 'Build estimate',
  carePlanId: 'After launch',
  clientProjectId: 'Project ID',
  callDate: 'Call date',
  callTime: 'Call time',
  submittedAt: 'Submitted',
}

export function ProjectInquiryReviewPage() {
  usePageTitle('Project inquiry')
  const data = loadProjectInquiry()
  const { openAgreement } = useClientAgreement()
  const { openSchedule } = useScheduleCall()

  if (!data) {
    return (
      <section className="mx-auto max-w-2xl px-6 py-16 text-center md:py-24">
        <h1 className="font-heading text-4xl text-black">No inquiry yet</h1>
        <p className="mt-4 text-sm leading-7">
          Complete the Start a project flow from the header to see your
          submission here.
        </p>
        <Link
          to="/"
          className="mt-8 inline-block bg-black px-6 py-3 text-[11px] font-semibold tracking-[0.16em] text-white uppercase hover:bg-[#7a7a7a]"
        >
          Back home
        </Link>
      </section>
    )
  }

  const formatValue = (key: string, value: string) => {
    if (key === 'callDate' && value) {
      const date = new Date(`${value}T12:00:00`)
      return date.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      })
    }
    if (key === 'submittedAt' && value) {
      return new Date(value).toLocaleString()
    }
    if (key === 'carePlanId' && value) {
      const plan = getCarePlan(value as 'handoff' | 'essentials' | 'growth')
      return plan.monthlyPrice > 0
        ? `${plan.name} · $${plan.monthlyPrice}/mo`
        : plan.name
    }
    return value || '—'
  }

  const detailKeys = (
    Object.keys(labels) as (keyof typeof labels)[]
  ).map((key) => [key, String(data[key as keyof typeof data] ?? '')] as const)

  const projectTitle =
    data.businessName.trim() ||
    (data.name ? `${data.name} — ${data.service}` : data.service)

  const startAgreement = () => {
    openAgreement({
      name: data.name,
      phone: data.phone,
      email: data.email,
      businessName: data.businessName,
      serviceType: data.service,
      projectTitle,
      projectId: data.clientProjectId,
      quoteTotal: String(data.quoteTotal),
      setupFee: data.setupFee,
      quoteLineItems: data.quoteLineItems,
      estimatedTimeline: data.estimatedTimeline,
      carePlanId: data.carePlanId,
    })
  }

  return (
    <section className="mx-auto max-w-3xl px-6 py-16 md:py-24">
      <p className="text-center text-sm font-semibold tracking-[0.18em] text-[#7a7a7a] uppercase">
        Build your quote
      </p>
      <h1 className="font-heading mt-3 text-center text-4xl text-black md:text-5xl">
        Project inquiry
      </h1>
      <p className="mt-4 text-center text-sm leading-7">
        Review your one-time estimate and after-launch plan. You&apos;ll own
        Vercel and Supabase on handoff unless you chose a care plan. Sign the
        agreement and pay the project retainer to reserve your start date.
        The retainer is part of the total. It holds the calendar and
        compensates the studio for other work set aside. Once the project has
        started, none of it is refunded. Up to 25% may be refunded depending
        on the milestone.
      </p>

      {data.clientProjectId ? (
        <div className="mx-auto mt-8 max-w-md rounded-2xl border border-black bg-white px-6 py-6 text-center">
          <p className="text-[11px] font-semibold tracking-[0.16em] text-[#7a7a7a] uppercase">
            Your project ID
          </p>
          <p className="font-display mt-2 text-3xl font-bold tracking-[0.12em] text-black">
            {data.clientProjectId}
          </p>
          <p className="mt-3 text-sm leading-6 text-[#666]">
            Save this ID. It is the only way to find your project later, so
            other clients&apos; records stay private. When your inquiry is
            delivered, a copy is emailed to you as well.
          </p>
        </div>
      ) : null}

      <h2 className="mt-10 text-center text-[11px] font-semibold tracking-[0.16em] text-black uppercase">
        Quote summary
      </h2>
      <div className="mt-4 rounded-2xl bg-white px-6 py-8 shadow-[0_10px_30px_rgba(0,0,0,0.08)] sm:px-10">
        <p className="font-heading text-center text-3xl text-black">
          {formatUsd(data.quoteTotal)}
        </p>
        <ul className="mt-6 space-y-2 border-t border-[#eee] pt-5 text-sm">
          {data.quoteLineItems.map((line) => (
            <li
              key={line.id}
              className="flex justify-between gap-4 text-[#444]"
            >
              <span>{line.label}</span>
              <span className="font-medium text-black">
                {formatUsd(line.price)}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-5 text-center text-sm">
          <span className="font-semibold text-black">50% project retainer to start:</span>{' '}
          {formatUsd(data.depositDue)} · 50% at handover · Typical build:{' '}
          {data.estimatedTimeline}
        </p>
      </div>

      <dl className="mt-10 rounded-2xl bg-white px-6 py-8 shadow-[0_10px_30px_rgba(0,0,0,0.08)] sm:px-10">
        {detailKeys.map(([key, value]) => (
          <div
            key={key}
            className="border-b border-[#eee] py-4 last:border-0"
          >
            <dt className="text-[11px] font-semibold tracking-[0.14em] text-[#999] uppercase">
              {labels[key]}
            </dt>
            <dd className="mt-1 text-base text-black">
              {formatValue(key, value)}
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={startAgreement}
          className="bg-black px-6 py-3 text-[11px] font-semibold tracking-[0.16em] text-white uppercase hover:bg-[#7a7a7a]"
        >
          Sign agreement &amp; pay retainer
        </button>
        <button
          type="button"
          onClick={() => openSchedule(data.service, { attachQuote: true })}
          className="border border-black px-5 py-3 text-[11px] font-semibold tracking-[0.16em] text-black uppercase hover:bg-[#fafafa]"
        >
          Schedule a call with quote
        </button>
        <Link
          to="/"
          className="border border-[#ccc] px-5 py-3 text-[11px] font-semibold tracking-[0.16em] text-black uppercase"
        >
          Back home
        </Link>
      </div>
    </section>
  )
}