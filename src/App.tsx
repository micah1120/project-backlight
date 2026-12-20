import { useLayoutEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'

import { ErrorBoundary } from '@/components/ErrorBoundary'
import { InlineCmsShell } from '@/components/inline-cms/InlineCmsShell'
import { DashboardLayout } from '@/components/dashboard/DashboardLayout'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { SiteLayout } from '@/components/layout/SiteLayout'
import { AboutPage } from '@/pages/AboutPage'
import { OwnerPage } from '@/pages/OwnerPage'
import { BlogPage } from '@/pages/BlogPage'
import { CommunityPage } from '@/pages/CommunityPage'
import { CommunityAgreementPage } from '@/pages/CommunityAgreementPage'
import { BlogPostPage } from '@/pages/BlogPostPage'
import { ContactPage } from '@/pages/ContactPage'
import { CallsPage } from '@/pages/CallsPage'
import { ClientBookPage } from '@/pages/ClientBookPage'
import { LeadsPage } from '@/pages/LeadsPage'
import { ClientProjectDetailPage } from '@/pages/ClientProjectDetailPage'
import { DashboardPage } from '@/pages/DashboardPage'
import { StripeDashboardPage } from '@/pages/StripeDashboardPage'
import { HomePage } from '@/pages/HomePage'
import { HowItWorksPage } from '@/pages/HowItWorksPage'
import { CmsDemoPage } from '@/pages/CmsDemoPage'
import { CmsPortalPage } from '@/pages/CmsPortalPage'
import { LoginPage } from '@/pages/LoginPage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { PortfolioDetailsPage } from '@/pages/PortfolioDetailsPage'
import { PortfolioPage } from '@/pages/PortfolioPage'
import { ProjectInquiryReviewPage } from '@/pages/ProjectInquiryReviewPage'
import { QuizPage } from '@/pages/QuizPage'
import { ServiceCategoryPage } from '@/pages/ServiceCategoryPage'
import {
  AgreementPage,
  MapPage,
  PaymentPage,
  PolicyPage,
  TermsPage,
} from '@/pages/SimplePages'

function resetPageScroll() {
  const root = document.documentElement
  const body = document.body
  body.style.overflow = ''
  root.style.overflow = ''
  window.scrollTo(0, 0)
  root.scrollTop = 0
  body.scrollTop = 0
}

function ScrollToTop() {
  const { pathname } = useLocation()

  useLayoutEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    resetPageScroll()
    const frame = requestAnimationFrame(resetPageScroll)
    return () => cancelAnimationFrame(frame)
  }, [pathname])

  return null
}

function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          <Route
            path="portal"
            element={
              <InlineCmsShell>
                <CmsPortalPage />
              </InlineCmsShell>
            }
          />
          <Route element={<SiteLayout />}>
            <Route
              path="cms-demo"
              element={
                <InlineCmsShell>
                  <CmsDemoPage />
                </InlineCmsShell>
              }
            />
            <Route index element={<HomePage />} />
            <Route path="portfolio" element={<PortfolioPage />} />
            <Route path="portfolio/:slug" element={<PortfolioDetailsPage />} />
            <Route path="about" element={<AboutPage />} />
            <Route path="how-it-works" element={<HowItWorksPage />} />
            <Route path="about/owner" element={<OwnerPage />} />
            <Route path="contact" element={<ContactPage />} />
            <Route path="community" element={<CommunityPage />} />
            <Route
              path="community/agreement"
              element={<CommunityAgreementPage />}
            />
            <Route path="quiz" element={<QuizPage />} />
            <Route path="services" element={<Navigate to="/" replace />} />
            <Route path="services/:slug" element={<ServiceCategoryPage />} />
            <Route
              path="project-start/review"
              element={<ProjectInquiryReviewPage />}
            />
            <Route path="blog" element={<BlogPage />} />
            <Route path="blog/:slug" element={<BlogPostPage />} />
            <Route path="payment" element={<PaymentPage />} />
            <Route path="agreement" element={<AgreementPage />} />
            <Route path="terms" element={<TermsPage />} />
            <Route path="policy" element={<PolicyPage />} />
            <Route path="map" element={<MapPage />} />
            <Route path="login" element={<LoginPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
          <Route element={<ProtectedRoute />}>
            <Route element={<DashboardLayout />}>
              <Route
                path="dashboard"
                element={<Navigate to="/dashboard/projects" replace />}
              />
              <Route path="dashboard/projects" element={<DashboardPage />} />
              <Route path="dashboard/leads" element={<LeadsPage />} />
              <Route path="dashboard/calls" element={<CallsPage />} />
              <Route path="dashboard/book" element={<ClientBookPage />} />
              <Route path="dashboard/stripe" element={<StripeDashboardPage />} />
              <Route
                path="dashboard/clients/:projectId"
                element={<ClientProjectDetailPage />}
              />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </ErrorBoundary>
  )
}

export default App
