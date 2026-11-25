import { ContactForm } from '@/components/forms/ContactForm'

export function ContactPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
      <div className="max-w-xl">
        <h1 className="font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
          Contact
        </h1>
        <p className="mt-3 text-muted-foreground">
          Example form with React Hook Form and Zod. Hook it up to Supabase,
          email, or an API when you extend the project.
        </p>
        <div className="mt-8">
          <ContactForm />
        </div>
      </div>
    </section>
  )
}