import {
  BeyondKeyboardSection,
  MeetOwnerSection,
} from '@/components/about/AboutSections'
import { PageBanner } from '@/components/layout/PageBanner'
import { usePageTitle } from '@/hooks/usePageTitle'

export function OwnerPage() {
  usePageTitle('The Owner')

  return (
    <>
      <PageBanner eyebrow="About" title="The Owner" />
      <MeetOwnerSection />
      <BeyondKeyboardSection />
    </>
  )
}
