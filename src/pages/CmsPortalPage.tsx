import { Link } from 'react-router-dom'

import { siteConfig } from '@/config/site'
import { WebsitePortalPage } from '@/lib/inline-cms/WebsitePortalPage'
import { usePageTitle } from '@/hooks/usePageTitle'
import { isSupabaseConfigured } from '@/lib/supabase'

export function CmsPortalPage() {
  usePageTitle('Website portal', { noindex: true })
  if (!isSupabaseConfigured) {
    return (
      <div className="flex min-h-svh items-center justify-center bg-[#eef1f6] px-6">
        <div className="max-w-md rounded-2xl bg-white p-8 text-center shadow-lg">
          <h1 className="font-display text-xl font-bold text-[#1e3a5f]">
            Website Portal
          </h1>
          <p className="mt-3 text-sm leading-6 text-[#64748b]">
            Connect Supabase on this project to enable the client portal (
            <code className="text-xs">site_content</code> table and{' '}
            <code className="text-xs">site-media</code> bucket). Copy{' '}
            <code className="text-xs">src/lib/inline-cms</code> into client
            sites such as S&amp;K.
          </p>
          <Link to="/" className="mt-6 inline-block text-sm font-semibold text-[#2563eb]">
            Back home
          </Link>
        </div>
      </div>
    )
  }

  return (
    <WebsitePortalPage
      businessName={siteConfig.name}
      redirectTo="/"
      forgotPasswordHref="/contact"
    />
  )
}