import { Link } from 'react-router-dom'

import { usePageTitle } from '@/hooks/usePageTitle'

export function NotFoundPage() {
  usePageTitle('Not found', {
    description: 'That page is not on the Project Backlight site.',
    noindex: true,
  })

  return (
    <section className="mx-auto flex max-w-lg flex-col items-center px-6 py-28 text-center">
      <p className="text-sm tracking-[0.25em] text-[#999] uppercase">404</p>
      <h1 className="font-heading mt-3 text-4xl text-black">Page not found</h1>
      <p className="mt-4">The page you requested does not exist or was moved.</p>
      <Link
        to="/"
        className="mt-8 text-sm font-semibold tracking-[0.2em] text-black uppercase underline"
      >
        Go home
      </Link>
    </section>
  )
}
