import {
  BeyondKeyboardSection,
  MeetOwnerSection,
  ThreeRolesSection,
} from '@/components/about/AboutSections'
import { PageBanner } from '@/components/layout/PageBanner'
import { usePageTitle } from '@/hooks/usePageTitle'

export function AboutPage() {
  usePageTitle('About')

  return (
    <>
      <PageBanner
        eyebrow="About"
        title="A studio for web and apps"
        variant="inverse"
      />
      <ThreeRolesSection />
      <MeetOwnerSection />
      <BeyondKeyboardSection />
    </>
  )
}