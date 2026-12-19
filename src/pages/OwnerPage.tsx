import {
  BeyondKeyboardSection,
  MeetOwnerSection,
} from '@/components/about/AboutSections'
import { PageBanner } from '@/components/layout/PageBanner'
import { pageSeo } from '@/config/seo'
import { usePageTitle } from '@/hooks/usePageTitle'

export function OwnerPage() {
  usePageTitle('The Owner', pageSeo.owner)

  return (
    <>
      <PageBanner eyebrow="About" title="The Owner" />
      <MeetOwnerSection />
      <BeyondKeyboardSection />
    </>
  )
}
