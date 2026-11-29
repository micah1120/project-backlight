import { Link } from 'react-router-dom'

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
  timeline: 'Timeline',
  hasDomain: 'Has a domain',
  hasLogo: 'Has a logo',
  yearsInBusiness: 'Time in business',
  hasWebsite: 'Has a website today',
  budget: 'Budget',
  callDate: 'Call date',
  callTime: 'Call time',
  submittedAt: 'Submitted',
}

export function ProjectInquiryReviewPage() {
  usePageTitle('Project inquiry')
  const data = loadProjectInquiry()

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
    return value || '—'
  }

  const entries = (
    Object.keys(labels) as (keyof typeof labels)[]
  ).map((key) => [key, String(data[key as keyof typeof data] ?? '')] as const)

  return (
    <section className="mx-auto max-w-3xl px-6 py-16 md:py-24">
      <p className="text-center text-sm font-semibold tracking-[0.18em] text-[#7a7a7a] uppercase">
        Test review
      </p>
      <h1 className="font-heading mt-3 text-center text-4xl text-black md:text-5xl">
        Project inquiry
      </h1>
      <p className="mt-4 text-center text-sm leading-7">
        Everything captured from the multi-step form. Database and email
        hooks come later.
      </p>

      <dl className="mt-12 rounded-2xl bg-white px-6 py-8 shadow-[0_10px_30px_rgba(0,0,0,0.08)] sm:px-10">
        {entries.map(([key, value]) => (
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
        <Link
          to="/"
          className="border border-black px-5 py-3 text-[11px] font-semibold tracking-[0.16em] text-black uppercase"
        >
          Back home
        </Link>
      </div>
    </section>
  )
}