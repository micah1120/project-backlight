import { HeroSlider } from '@/components/home/HeroSlider'
import { ServiceOverview } from '@/components/home/ServiceOverview'
import { pageSeo } from '@/config/seo'
import { usePageTitle } from '@/hooks/usePageTitle'

export function HomePage() {
  usePageTitle(undefined, pageSeo.home)

  return (
    <>
      <HeroSlider />
      <ServiceOverview />
    </>
  )
}
