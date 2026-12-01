import { GivingPledgeModal } from '@/components/home/GivingPledgeModal'
import { HeroSlider } from '@/components/home/HeroSlider'
import { ServiceOverview } from '@/components/home/ServiceOverview'
import { StudioStatement } from '@/components/home/StudioStatement'
import { usePageTitle } from '@/hooks/usePageTitle'

export function HomePage() {
  usePageTitle()

  return (
    <>
      <GivingPledgeModal />
      <HeroSlider />
      <StudioStatement />
      <ServiceOverview />
    </>
  )
}
