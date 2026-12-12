import { HomeIntentModal } from '@/components/home/HomeIntentModal'
import { HeroSlider } from '@/components/home/HeroSlider'
import { ServiceOverview } from '@/components/home/ServiceOverview'
import { usePageTitle } from '@/hooks/usePageTitle'

export function HomePage() {
  usePageTitle()

  return (
    <>
      <HomeIntentModal />
      <HeroSlider />
      <ServiceOverview />
    </>
  )
}
