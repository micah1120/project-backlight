import {
  BeyondKeyboardSection,
  MeetOwnerSection,
} from '@/components/about/AboutSections'
import { PageBanner } from '@/components/layout/PageBanner'
import { usePageTitle } from '@/hooks/usePageTitle'

export function OwnerPage() {
  usePageTitle('The Owner', {
    description:
      'Micah builds custom websites and web apps from Sonoma County for North Bay and San Francisco Bay Area businesses.',
  })

  return (
    <>
      <PageBanner eyebrow="About" title="The Owner" />
      <MeetOwnerSection />
      <BeyondKeyboardSection />
    </>
  )
}
