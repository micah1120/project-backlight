import { useState } from 'react'

import { HeroSlider } from '@/components/home/HeroSlider'
import { InstagramLeadInquiry } from '@/components/home/InstagramLeadInquiry'
import { InstagramLeadOffer } from '@/components/home/InstagramLeadOffer'
import { ServiceOverview } from '@/components/home/ServiceOverview'
import { pageSeo } from '@/config/seo'
import { usePageTitle } from '@/hooks/usePageTitle'

export function HomePage() {
  usePageTitle(undefined, pageSeo.home)
  const [inquiryOpen, setInquiryOpen] = useState(false)
  const [offerRequest, setOfferRequest] = useState(0)

  return (
    <>
      <HeroSlider
        onInstagramLead={() => setInquiryOpen(true)}
        onInstagramSlide={() => setOfferRequest((current) => current + 1)}
      />
      <ServiceOverview />
      <InstagramLeadOffer
        openRequest={offerRequest}
        suspended={inquiryOpen}
        onStart={() => setInquiryOpen(true)}
      />
      <InstagramLeadInquiry
        open={inquiryOpen}
        onClose={() => setInquiryOpen(false)}
      />
    </>
  )
}
