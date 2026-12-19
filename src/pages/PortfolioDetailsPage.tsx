import { ExternalLink } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'

import { PageBanner } from '@/components/layout/PageBanner'
import { CaseStudyStack } from '@/components/portfolio/CaseStudyStack'
import { pageSeo } from '@/config/seo'
import { projects } from '@/data/studio'
import { usePageTitle } from '@/hooks/usePageTitle'

export function PortfolioDetailsPage() {
  const { slug } = useParams()
  const project = projects.find(
    (item) => item.slug === slug && !item.previewOnly,
  )
  usePageTitle(project?.title ?? 'Clients', {
    description: project?.summary ?? pageSeo.clients.description,
    keywords: project ? pageSeo.clients.keywords : undefined,
    image: project?.image,
    noindex: !project,
  })

  if (!project) {
    return (
      <section className="mx-auto max-w-3xl px-6 py-24 text-center">
        <h1 className="font-heading text-4xl text-black">Project not found</h1>
        <Link
          to="/portfolio"
          className="mt-8 inline-block text-sm font-semibold tracking-[0.2em] text-black uppercase underline"
        >
          Back to portfolio
        </Link>
      </section>
    )
  }

  const facts = [
    ['Client', project.client],
    ['Date', project.date],
    ['Team', project.team],
    ['Services', project.services],
  ]

  return (
    <>
      <PageBanner eyebrow={project.discipline} title={project.title} />
      <article className="mx-auto max-w-6xl px-6 py-10 md:py-14">
      {project.websiteUrl ? (
        <a
          href={project.websiteUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 inline-flex items-center gap-2 text-sm font-semibold tracking-[0.14em] text-black uppercase underline underline-offset-4 transition-colors hover:text-[#7a7a7a]"
        >
          Visit site
          <ExternalLink className="size-3.5" strokeWidth={1.75} aria-hidden />
        </a>
      ) : null}
      {project.stack?.length ? (
        <div className="mt-8">
          <p className="font-display text-xs font-bold tracking-[0.2em] text-black uppercase">
            Built with
          </p>
          <CaseStudyStack
            align="start"
            className="mt-3"
            pillClassName="border-black font-semibold text-black"
          />
        </div>
      ) : null}

      <div className="mt-10 grid gap-10 lg:grid-cols-[280px_1fr] lg:gap-16">
        <dl className="space-y-6">
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt className="font-display text-sm font-bold text-black uppercase">
                {label}
              </dt>
              <dd className="mt-1 text-sm leading-relaxed">{value}</dd>
            </div>
          ))}
        </dl>
        <div>
          <p className="max-w-2xl text-base leading-7 text-[#444]">
            {project.summary}
          </p>
          <img
            src={project.image}
            alt={project.alt}
            className="mt-8 w-full rounded-2xl object-cover shadow-[0_16px_40px_rgba(0,0,0,0.14)]"
          />
          {project.image.startsWith('/portfolio/') ? (
            <p className="mt-3 text-center text-xs tracking-[0.12em] text-[#999] uppercase">
              Desktop &amp; mobile preview
            </p>
          ) : null}
        </div>
      </div>

      <div className="mt-12 flex flex-col items-start justify-between gap-6 border-t border-[#eee] pt-8 sm:flex-row sm:items-center">
        <p className="text-sm text-black">
          Share: <span className="ml-3 text-[#666]">Twitter · Facebook · Pinterest</span>
        </p>
        <p className="font-heading text-lg text-black">
          Start your project with us now{' '}
          <Link to="/contact" className="underline underline-offset-4">
            Get Started
          </Link>
        </p>
      </div>
      </article>
    </>
  )
}
