import { Link } from 'react-router-dom'

import { EditableImage } from '@/lib/inline-cms/EditableImage'
import { EditableText } from '@/lib/inline-cms/EditableText'
import { useInlineCmsOptional } from '@/lib/inline-cms/InlineCmsContext'
import { usePageTitle } from '@/hooks/usePageTitle'
import { isSupabaseConfigured } from '@/lib/supabase'

/**
 * Internal preview of the simple client editing template.
 * Sign in at /portal first to see dashed outlines and modals.
 */
export function CmsDemoPage() {
  usePageTitle('Editing preview', { noindex: true })
  const cms = useInlineCmsOptional()

  if (!isSupabaseConfigured) {
    return (
      <section className="mx-auto max-w-lg px-6 py-16 text-center">
        <p className="text-sm leading-7 text-[#555]">
          Configure Supabase to preview the client editing template.
        </p>
        <Link to="/" className="mt-4 inline-block text-sm font-semibold underline">
          Home
        </Link>
      </section>
    )
  }

  return (
    <section className="mx-auto max-w-3xl px-6 py-14">
      <p className="text-[11px] font-semibold tracking-[0.18em] text-[#7a7a7a] uppercase">
        Client CMS template preview
      </p>
      {!cms?.editMode ? (
        <p className="mt-3 text-sm leading-7 text-[#555]">
          <Link to="/portal" className="font-semibold text-black underline">
            Sign in at /portal
          </Link>{' '}
          to turn on edit mode, then return here.
        </p>
      ) : (
        <p className="mt-3 text-sm leading-7 text-[#555]">
          Edit mode is on — click the outlined fields below.
        </p>
      )}

      <div className="relative mt-8 overflow-hidden rounded-2xl">
        <EditableImage
          contentKey="demo.hero.image"
          defaultSrc="/hero/studio.jpg"
          alt=""
          className="aspect-[16/9] w-full object-cover"
          changeLabel="Change background image"
        />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-6 text-left text-white">
          <EditableText
            contentKey="demo.hero.title"
            defaultValue="Sample headline for a trade client"
            as="h1"
            className="font-heading text-3xl"
          />
          <EditableText
            contentKey="demo.hero.sub"
            defaultValue="Subcopy they can fix without calling you."
            as="p"
            className="mt-2 text-sm text-white/90"
          />
        </div>
      </div>
    </section>
  )
}