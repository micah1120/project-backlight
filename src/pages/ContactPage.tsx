import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'

import { usePageTitle } from '@/hooks/usePageTitle'
import { studioContact } from '@/data/studio'
import {
  type ContactFormValues,
  contactSchema,
} from '@/lib/schemas/contact'

const details = [
  {
    title: 'Contact Directly',
    lines: [studioContact.email, studioContact.phone],
  },
  {
    title: 'Visit the studio',
    lines: [studioContact.address],
  },
  {
    title: 'Work with us',
    lines: [
      `Send a note and work samples to ${studioContact.careersEmail}`,
    ],
  },
]

export function ContactPage() {
  usePageTitle('Contact')
  const form = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: '', email: '', message: '' },
  })

  const onSubmit = form.handleSubmit(async (values) => {
    await new Promise((resolve) => setTimeout(resolve, 400))
    toast.success('Message sent', {
      description: `Thanks, ${values.name}. We will reply shortly.`,
    })
    form.reset()
  })

  return (
    <section className="mx-auto max-w-6xl px-6 py-14 md:py-20">
      <h1 className="font-heading mx-auto max-w-3xl text-center text-3xl leading-snug text-black md:text-5xl">
        Tell us about the website or app you want to build
      </h1>

      <div className="mt-14 grid gap-12 lg:grid-cols-[1fr_1.1fr]">
        <ul className="space-y-8">
          {details.map((item) => (
            <li key={item.title}>
              <h2 className="font-display text-lg font-bold text-black">
                {item.title}
              </h2>
              {item.lines.map((line) => (
                <p key={line} className="mt-2 text-sm leading-relaxed">
                  {line}
                </p>
              ))}
            </li>
          ))}
        </ul>

        <form onSubmit={onSubmit} className="space-y-6">
          <h2 className="font-display text-2xl font-bold text-black">
            Get In Touch
          </h2>
          <label className="block">
            <span className="sr-only">Name</span>
            <input
              placeholder="Name"
              autoComplete="name"
              className="w-full border-0 border-b border-[#ddd] bg-transparent py-3 text-sm text-black outline-none placeholder:text-[#999] focus:border-black"
              {...form.register('name')}
            />
            {form.formState.errors.name ? (
              <span className="mt-1 block text-xs text-red-700">
                {form.formState.errors.name.message}
              </span>
            ) : null}
          </label>
          <label className="block">
            <span className="sr-only">Email</span>
            <input
              type="email"
              placeholder="Email"
              autoComplete="email"
              className="w-full border-0 border-b border-[#ddd] bg-transparent py-3 text-sm text-black outline-none placeholder:text-[#999] focus:border-black"
              {...form.register('email')}
            />
            {form.formState.errors.email ? (
              <span className="mt-1 block text-xs text-red-700">
                {form.formState.errors.email.message}
              </span>
            ) : null}
          </label>
          <label className="block">
            <span className="sr-only">Message</span>
            <textarea
              rows={5}
              placeholder="Message"
              className="w-full resize-y border-0 border-b border-[#ddd] bg-transparent py-3 text-sm text-black outline-none placeholder:text-[#999] focus:border-black"
              {...form.register('message')}
            />
            {form.formState.errors.message ? (
              <span className="mt-1 block text-xs text-red-700">
                {form.formState.errors.message.message}
              </span>
            ) : null}
          </label>
          <button
            type="submit"
            disabled={form.formState.isSubmitting}
            className="bg-black px-8 py-3 text-xs font-semibold tracking-[0.22em] text-white uppercase transition-colors hover:bg-[#7a7a7a] disabled:opacity-60"
          >
            {form.formState.isSubmitting ? 'Sending…' : 'Submit Message'}
          </button>
        </form>
      </div>
    </section>
  )
}
