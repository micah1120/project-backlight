export function AboutPage() {
  return (
    <section className="border-border bg-muted/20 py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <h1 className="font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
          About this template
        </h1>
        <p className="mt-4 max-w-2xl text-muted-foreground">
          Use it as a GitHub template for new apps: React Router for pages,
          TanStack Query for server state, React Hook Form + Zod for forms,
          Supabase Auth when configured, and shadcn/ui for the interface.
        </p>
        <ul className="mt-8 grid gap-3 text-sm text-muted-foreground sm:grid-cols-2">
          <li className="rounded-lg border border-border bg-background px-4 py-3">
            Routing, 404, and protected routes
          </li>
          <li className="rounded-lg border border-border bg-background px-4 py-3">
            Theme toggle (light / dark / system)
          </li>
          <li className="rounded-lg border border-border bg-background px-4 py-3">
            Validated env vars with Zod
          </li>
          <li className="rounded-lg border border-border bg-background px-4 py-3">
            CI via GitHub Actions + Vitest
          </li>
        </ul>
      </div>
    </section>
  )
}