import { env } from '@/env'

export const siteConfig = {
  name: env.appName,
  description:
    'A React + Vite template with shadcn/ui, Tailwind, and staged Supabase.',
  nav: [
    { label: 'Home', href: '/' },
    { label: 'About', href: '/about' },
    { label: 'Contact', href: '/contact' },
  ],
} as const