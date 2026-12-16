import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'

import { Header } from '@/components/layout/Header'
import { ReadyCta } from '@/components/layout/ReadyCta'
import { SiteFooter } from '@/components/layout/SiteFooter'
import { ClientAgreementProvider } from '@/components/layout/ClientAgreement'
import { CommunityAgreementProvider } from '@/components/layout/CommunityAgreement'
import { CommunityInquiryProvider } from '@/components/layout/CommunityInquiry'
import { ClientProjectSearchProvider } from '@/components/layout/ClientProjectSearch'
import { MakePaymentProvider } from '@/components/layout/MakePayment'
import { StripePaymentReturn } from '@/components/layout/StripePaymentReturn'
import { TransactionReceiptProvider } from '@/components/layout/TransactionReceipt'
import { ScheduleCallProvider } from '@/components/layout/ScheduleCall'
import { StartProjectProvider } from '@/components/layout/StartProject'
import { QuizProvider } from '@/components/layout/WebsiteQuiz'
import { PageIntro } from '@/components/layout/PageIntro'
import { ScrollTop } from '@/components/layout/ScrollTop'
import { useFixedFooterReveal } from '@/hooks/useFixedFooterReveal'

export function SiteLayout() {
  const { pathname } = useLocation()
  const { footerRef, footerHeight } = useFixedFooterReveal()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  const hideCta =
    pathname === '/project-start/review' ||
    pathname === '/portfolio' ||
    pathname.startsWith('/portfolio/')

  const skipPageIntro = pathname === '/login'

  return (
    <ScheduleCallProvider>
      <QuizProvider>
        <StartProjectProvider>
        <ClientProjectSearchProvider>
          <TransactionReceiptProvider>
            <MakePaymentProvider>
              <StripePaymentReturn />
              <ClientAgreementProvider>
                <CommunityInquiryProvider>
                <CommunityAgreementProvider>
                <PageIntro skip={skipPageIntro}>
                <div className="flex min-h-svh flex-col bg-white text-[#666]">
                  <Header />
                  <div className="pointer-events-none relative z-10 flex flex-1 flex-col">
                    <div className="site-scroll-cover pointer-events-auto flex flex-1 flex-col bg-white">
                      <main className="flex-1 bg-white">
                        <Outlet />
                      </main>
                      {hideCta ? null : <ReadyCta />}
                    </div>
                    <div
                      aria-hidden
                      className="site-footer-scroll-room shrink-0"
                      style={{
                        height: footerHeight > 0 ? footerHeight : '18rem',
                      }}
                    />
                  </div>
                  <SiteFooter ref={footerRef} />
                  <ScrollTop />
                </div>
                </PageIntro>
                </CommunityAgreementProvider>
                </CommunityInquiryProvider>
              </ClientAgreementProvider>
            </MakePaymentProvider>
          </TransactionReceiptProvider>
        </ClientProjectSearchProvider>
        </StartProjectProvider>
      </QuizProvider>
    </ScheduleCallProvider>
  )
}
