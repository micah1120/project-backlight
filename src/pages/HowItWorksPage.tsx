import {
  LogIn,
  LogOut,
  PenLine,
  RefreshCw,
  Save,
  Trash2,
} from 'lucide-react'

import { PageBanner } from '@/components/layout/PageBanner'
import { CmsDashboardReveal } from '@/components/cms/CmsDashboardReveal'
import { pageSeo } from '@/config/seo'
import { usePageTitle } from '@/hooks/usePageTitle'

const steps = [
  {
    icon: LogIn,
    label: 'Log in',
    text: 'Open your dashboard with the email and password for your site.',
  },
  {
    icon: RefreshCw,
    label: 'Updates',
    text: 'Find the page or post you want to change.',
  },
  {
    icon: PenLine,
    label: 'Edit',
    text: 'Change a headline, a paragraph, or a photo.',
  },
  {
    icon: Trash2,
    label: 'Delete',
    text: 'Remove a post or a photo you no longer want.',
  },
  {
    icon: Save,
    label: 'Save',
    text: 'Keep the change. It shows on your website.',
  },
  {
    icon: LogOut,
    label: 'Log out',
    text: 'Leave the dashboard. The site stays up for visitors.',
  },
]

export function HowItWorksPage() {
  usePageTitle('How it works', pageSeo.howItWorks)

  return (
    <>
      <PageBanner eyebrow="Easy to manage" title="How it works" />
      <section className="mx-auto max-w-3xl px-6 py-16 md:py-20">
        <CmsDashboardReveal />
        <div className="mt-12 space-y-5 text-base leading-8">
          <p>
            A CMS is the private dashboard behind your website. The letters
            stand for content management system. It holds the words, photos,
            and pages, separate from the public site people visit.
          </p>
          <p>
            As a new owner, that is how you run the site after launch. A new
            photo, a changed hour, or a post you want gone does not wait on a
            developer. You sign in, make the change, and save.
          </p>
        </div>
        <ol className="mt-12">
          {steps.map(({ icon: Icon, label, text }, index) => (
            <li key={label} className="flex gap-4">
              <div className="flex flex-col items-center">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-[#e6e6e6] text-black">
                  <Icon className="size-4" strokeWidth={1.5} aria-hidden />
                </span>
                {index < steps.length - 1 ? (
                  <span className="my-1 w-px flex-1 bg-[#ececec]" aria-hidden />
                ) : null}
              </div>
              <div className={index < steps.length - 1 ? 'pb-7' : undefined}>
                <p className="text-sm font-semibold text-black">{label}</p>
                <p className="mt-1 text-sm leading-6 text-[#555]">{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </>
  )
}
