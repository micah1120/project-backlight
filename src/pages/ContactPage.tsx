import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'

import { offerMessage } from '@/components/home/InstagramLeadOffer'

import { PageBanner } from '@/components/layout/PageBanner'
import { pageSeo } from '@/config/seo'
import { usePageTitle } from '@/hooks/usePageTitle'
import { jumboButtonClassName } from '@/lib/jumboButton'
import { cn } from '@/lib/utils'
import { submitContactForm } from '@/lib/contactSubmit'
import {
  type ContactFormValues,
  contactSchema,
} from '@/lib/schemas/contact'

const fieldClass =
  'w-full border-0 border-b-2 border-[#e8e8e8] bg-transparent py-3.5 text-base text-black outline-none transition-[border-color] placeholder:text-[#bbb] focus:border-black'

export function ContactPage() {
  usePageTitle('Contact', pageSeo.contact)
  const [params] = useSearchParams()
  const fromInstagramOffer = params.get('offer') === 'instagram-page'
  const form = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: '',
      email: '',
      message: fromInstagramOffer ? offerMessage : '',
    },
  })

  const onSubmit = form.handleSubmit(async (values) => {
    const result = await submitContactForm(values)
    if (!result.ok) {
      toast.error('Could not send your message', {
        description:
          result.status === 503
            ? 'Email is not configured on this environment. Try projectbacklight.com or npm run dev:api.'
            : 'Please try again in a moment or email the studio directly.',
      })
      return
    }
    toast.success('Message sent', {
      description: `Thanks, ${values.name}. I'll reply shortly.`,
    })
    form.reset()
  })

  return (
    <>
      <PageBanner
        eyebrow="Contact"
        title="What's on your mind"
        subtext="A quick note is enough. I'll follow up with questions if I need them."
      />
      <section className="mx-auto max-w-6xl px-6 pt-14 pb-14 md:pt-16 md:pb-20 lg:pt-20">
        <div className="grid items-start gap-14 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-16 xl:gap-20">
          <div>
            <img
              src="/about/micah-portrait.png"
              alt="Micah, founder of Project Backlight"
              className="mb-8 aspect-[4/5] w-full max-w-xs rounded-2xl object-cover object-[center_20%] shadow-[0_10px_30px_rgba(0,0,0,0.08)]"
            />
            <p className="text-[11px] font-semibold tracking-[0.2em] text-[#7a7a7a] uppercase">
              Start a conversation
            </p>
            <h2 className="font-heading mt-3 text-3xl text-black sm:text-4xl">
              Tell me what you&apos;re building
            </h2>
            <p className="mt-4 max-w-md text-base leading-8 text-[#666]">
              New site, redesign, or something that never quite worked—you&apos;ll
              hear back from me, not a ticket queue.
            </p>
            <p className="mt-6 max-w-sm text-base leading-8 text-[#555]">
              Whether you&apos;re sketching a new site or trying to fix one that
              never quite worked, I&apos;m happy to talk it through. I read every
              message and reply myself.
            </p>
          </div>

          <form
            onSubmit={onSubmit}
            className="rounded-2xl border border-[#eee] bg-white px-6 py-8 shadow-[0_12px_40px_rgba(0,0,0,0.07)] sm:px-9 sm:py-10"
          >
            <h2 className="font-display text-2xl font-bold text-black md:text-[1.75rem]">
              Get in touch
            </h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-[#666]">
              {fromInstagramOffer
                ? 'Your note about turning your Instagram into a website is filled in below. Add your name and I will reply within one business day.'
                : 'Share a bit about your project or question. I usually reply within one business day.'}
            </p>

            <div className="mt-8 space-y-7">
              <label className="block">
                <span className="mb-2 block text-[11px] font-semibold tracking-[0.16em] text-[#7a7a7a] uppercase">
                  Name
                </span>
                <input
                  autoComplete="name"
                  placeholder="Your name"
                  className={fieldClass}
                  aria-invalid={!!form.formState.errors.name}
                  {...form.register('name')}
                />
                {form.formState.errors.name ? (
                  <span className="mt-2 block text-xs text-red-700">
                    {form.formState.errors.name.message}
                  </span>
                ) : null}
              </label>

              <label className="block">
                <span className="mb-2 block text-[11px] font-semibold tracking-[0.16em] text-[#7a7a7a] uppercase">
                  Email
                </span>
                <input
                  type="email"
                  autoComplete="email"
                  placeholder="you@company.com"
                  className={fieldClass}
                  aria-invalid={!!form.formState.errors.email}
                  {...form.register('email')}
                />
                {form.formState.errors.email ? (
                  <span className="mt-2 block text-xs text-red-700">
                    {form.formState.errors.email.message}
                  </span>
                ) : null}
              </label>

              <label className="block">
                <span className="mb-2 block text-[11px] font-semibold tracking-[0.16em] text-[#7a7a7a] uppercase">
                  Message
                </span>
                <textarea
                  rows={5}
                  placeholder="What would you like to build or fix?"
                  className={cn(fieldClass, 'min-h-[9.5rem] resize-y leading-relaxed')}
                  aria-invalid={!!form.formState.errors.message}
                  {...form.register('message')}
                />
                {form.formState.errors.message ? (
                  <span className="mt-2 block text-xs text-red-700">
                    {form.formState.errors.message.message}
                  </span>
                ) : null}
              </label>
            </div>

            <div className="mt-10">
              <button
                type="submit"
                disabled={form.formState.isSubmitting}
                className={jumboButtonClassName()}
              >
                {form.formState.isSubmitting ? 'Sending…' : 'Submit message'}
              </button>
            </div>
          </form>
        </div>
      </section>
    </>
  )
}