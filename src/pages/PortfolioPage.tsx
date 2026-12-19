import { useSearchParams } from 'react-router-dom'

import { PortfolioIntro } from '@/components/portfolio/PortfolioIntro'
import { PortfolioMasonry } from '@/components/portfolio/PortfolioMasonry'
import { pageSeo } from '@/config/seo'
import { usePageTitle } from '@/hooks/usePageTitle'

export function PortfolioPage() {
  usePageTitle('Clients', pageSeo.clients)
  const [params] = useSearchParams()

  return (
    <>
      <PortfolioIntro />
      <PortfolioMasonry query={params.get('q') ?? ''} />
    </>
  )
}
