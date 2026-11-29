import { useSearchParams } from 'react-router-dom'

import { StudioStatement } from '@/components/home/StudioStatement'
import { PortfolioMasonry } from '@/components/portfolio/PortfolioMasonry'
import { usePageTitle } from '@/hooks/usePageTitle'

export function PortfolioPage() {
  usePageTitle('Portfolio')
  const [params] = useSearchParams()

  return (
    <>
      <StudioStatement />
      <PortfolioMasonry query={params.get('q') ?? ''} />
    </>
  )
}
