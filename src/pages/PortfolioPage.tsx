import { useSearchParams } from 'react-router-dom'

import { PortfolioIntro } from '@/components/portfolio/PortfolioIntro'
import { PortfolioMasonry } from '@/components/portfolio/PortfolioMasonry'
import { usePageTitle } from '@/hooks/usePageTitle'

export function PortfolioPage() {
  usePageTitle('Clients')
  const [params] = useSearchParams()

  return (
    <>
      <PortfolioIntro />
      <PortfolioMasonry query={params.get('q') ?? ''} />
    </>
  )
}
