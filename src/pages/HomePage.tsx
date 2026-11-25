import { Link } from 'react-router-dom'

import { Button } from '@/components/ui/button'
import { siteConfig } from '@/config/site'
import { isSupabaseConfigured } from '@/lib/supabase'

export function HomePage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
      <div className="max-w-3xl">
        <p className="text-sm font-medium text-primary">Project template</p>
        <h1 className="mt-3 font-heading text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
          Start building with {siteConfig.name}
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          {siteConfig.description} Deploy to Vercel when you are ready; wire
          Supabase by adding environment variables.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button render={<Link to="/about" />} nativeButton={false}>
            Learn more
          </Button>
          <Button
            variant="outline"
            render={<Link to="/contact" />}
            nativeButton={false}
          >
            Get in touch
          </Button>
        </div>
        {!isSupabaseConfigured ? (
          <p className="mt-6 rounded-lg border border-dashed border-border bg-muted/40 px-4 py-3 text-sm text-muted-foreground">
            Supabase is staged off. Copy{' '}
            <code className="text-foreground">.env.example</code> to{' '}
            <code className="text-foreground">.env.local</code> when you need a
            backend.
          </p>
        ) : null}
      </div>
    </section>
  )
}