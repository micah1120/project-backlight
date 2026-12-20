import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react'
import { Link } from 'react-router-dom'

import {
  ChristmasBannerFlare,
  HolidayPriceSash,
  NewYearBannerFlare,
} from '@/components/home/HolidayPriceSash'
import { StudioStatementModal } from '@/components/home/StudioStatementModal'
import { usePageIntroDone } from '@/components/layout/PageIntro'
import {
  formatOfferUsd,
  INSTAGRAM_LEAD_LIST_PRICE,
  INSTAGRAM_LEAD_PRICE,
} from '@/data/instagramLeadOffer'
import { slides } from '@/data/studio'
import { cn } from '@/lib/utils'

const SWIPE_THRESHOLD_PX = 48
const WHEEL_STEP_COOLDOWN_MS = 450
const WHEEL_GESTURE_END_MS = 140
const WHEEL_DELTA_COMMIT = 36
const AUTOPLAY_MS = 5000
const HERO_EYEBROW_DELAY_MS = 0
const HERO_TITLE_DELAY_MS = 90
const HERO_CTA_DELAY_MS = 200
const HERO_SUBTEXT_DELAY_MS = 360

function preloadSlideImages() {
  return Promise.all(
    slides.map(
      (slide) =>
        new Promise<void>((resolve) => {
          const img = new Image()
          img.onload = () => resolve()
          img.onerror = () => resolve()
          img.src = slide.image
        }),
    ),
  )
}

export function HeroSlider({
  onInstagramLead,
  onInstagramSlide,
}: {
  onInstagramLead?: () => void
  onInstagramSlide?: () => void
}) {
  const introDone = usePageIntroDone()
  const [pageReady, setPageReady] = useState(false)
  const [heroLive, setHeroLive] = useState(false)
  const [index, setIndex] = useState(0)
  const [statementOpen, setStatementOpen] = useState(false)
  const carouselRef = useRef<HTMLDivElement>(null)
  const userTookOver = useRef(false)
  const blockedLinkClick = useRef(false)

  const touchStartX = useRef<number | null>(null)
  const touchLastX = useRef<number | null>(null)
  const touchSwipeAxis = useRef<'x' | 'y' | null>(null)

  const wheelAccumX = useRef(0)
  const wheelGestureTimer = useRef<number | null>(null)
  const wheelLocked = useRef(false)

  const closeStatement = useCallback(() => setStatementOpen(false), [])

  useEffect(() => {
    const markReady = () => {
      void preloadSlideImages().then(() => setPageReady(true))
    }
    if (document.readyState === 'complete') markReady()
    else window.addEventListener('load', markReady, { once: true })
    return () => window.removeEventListener('load', markReady)
  }, [])

  useEffect(() => {
    if (!introDone || !pageReady) return
    setIndex(0)
    setHeroLive(true)
  }, [introDone, pageReady])

  const onInstagramSlideRef = useRef(onInstagramSlide)
  onInstagramSlideRef.current = onInstagramSlide

  useEffect(() => {
    if (!heroLive) return
    if (slides[index]?.cta.action === 'instagram-lead') onInstagramSlideRef.current?.()
  }, [heroLive, index])

  const step = useCallback((direction: 1 | -1, fromUser: boolean) => {
    if (fromUser) {
      userTookOver.current = true
      blockedLinkClick.current = true
      window.setTimeout(() => {
        blockedLinkClick.current = false
      }, 400)
    }
    setIndex((current) => {
      const next = current + direction
      if (next < 0) return slides.length - 1
      if (next >= slides.length) return 0
      return next
    })
  }, [])

  useEffect(() => {
    const root = carouselRef.current
    if (!root) return

    const axisLockThreshold = 14

    let touchStartY: number | null = null

    const onTouchStartWithY = (event: TouchEvent) => {
      if (event.touches.length === 0) return
      touchStartY =
        event.touches.length >= 2
          ? (event.touches[0].clientY + event.touches[1].clientY) / 2
          : event.touches[0].clientY
      const x =
        event.touches.length >= 2
          ? (event.touches[0].clientX + event.touches[1].clientX) / 2
          : event.touches[0].clientX
      touchStartX.current = x
      touchLastX.current = x
      touchSwipeAxis.current = null
    }

    const onTouchMoveWithY = (event: TouchEvent) => {
      if (touchStartX.current == null || event.touches.length === 0) return
      const x =
        event.touches.length >= 2
          ? (event.touches[0].clientX + event.touches[1].clientX) / 2
          : event.touches[0].clientX
      touchLastX.current = x

      const dx = x - touchStartX.current
      const y =
        event.touches.length >= 2
          ? (event.touches[0].clientY + event.touches[1].clientY) / 2
          : event.touches[0].clientY
      const dy = touchStartY == null ? 0 : y - touchStartY

      if (touchSwipeAxis.current == null) {
        const adx = Math.abs(dx)
        const ady = Math.abs(dy)
        if (adx > axisLockThreshold && adx > ady) {
          touchSwipeAxis.current = 'x'
          userTookOver.current = true
        } else if (ady > axisLockThreshold && ady > adx) {
          touchSwipeAxis.current = 'y'
        }
      }

      if (touchSwipeAxis.current === 'x') {
        event.preventDefault()
      }
    }

    const onTouchEnd = (event: TouchEvent) => {
      if (event.touches.length > 0) return
      if (touchStartX.current == null || touchLastX.current == null) {
        touchStartX.current = null
        touchLastX.current = null
        touchSwipeAxis.current = null
        touchStartY = null
        return
      }
      if (touchSwipeAxis.current !== 'x') {
        touchStartX.current = null
        touchLastX.current = null
        touchSwipeAxis.current = null
        touchStartY = null
        return
      }

      const delta = touchLastX.current - touchStartX.current
      touchStartX.current = null
      touchLastX.current = null
      touchSwipeAxis.current = null
      touchStartY = null

      if (Math.abs(delta) < SWIPE_THRESHOLD_PX) return
      if (delta < 0) step(1, true)
      else step(-1, true)
    }

    const commitWheelGesture = () => {
      wheelGestureTimer.current = null
      const total = wheelAccumX.current
      wheelAccumX.current = 0
      if (Math.abs(total) < WHEEL_DELTA_COMMIT) return
      if (wheelLocked.current) return
      wheelLocked.current = true
      window.setTimeout(() => {
        wheelLocked.current = false
      }, WHEEL_STEP_COOLDOWN_MS)
      if (total < 0) step(1, true)
      else step(-1, true)
    }

    const onWheel = (event: WheelEvent) => {
      const { deltaX, deltaY } = event
      const absX = Math.abs(deltaX)
      const absY = Math.abs(deltaY)
      if (absX < 2 && absY > absX) return
      if (absX < absY) return
      event.preventDefault()
      userTookOver.current = true
      wheelAccumX.current += deltaX
      if (wheelGestureTimer.current != null) {
        window.clearTimeout(wheelGestureTimer.current)
      }
      wheelGestureTimer.current = window.setTimeout(
        commitWheelGesture,
        WHEEL_GESTURE_END_MS,
      )
    }

    root.addEventListener('touchstart', onTouchStartWithY, { passive: true })
    root.addEventListener('touchmove', onTouchMoveWithY, { passive: false })
    root.addEventListener('touchend', onTouchEnd, { passive: true })
    root.addEventListener('touchcancel', onTouchEnd, { passive: true })
    root.addEventListener('wheel', onWheel, { passive: false })

    return () => {
      root.removeEventListener('touchstart', onTouchStartWithY)
      root.removeEventListener('touchmove', onTouchMoveWithY)
      root.removeEventListener('touchend', onTouchEnd)
      root.removeEventListener('touchcancel', onTouchEnd)
      root.removeEventListener('wheel', onWheel)
      if (wheelGestureTimer.current != null) {
        window.clearTimeout(wheelGestureTimer.current)
      }
    }
  }, [step])

  useEffect(() => {
    if (!heroLive) return
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (media.matches) return
    const id = window.setInterval(() => {
      if (userTookOver.current) return
      setIndex((current) => (current + 1) % slides.length)
    }, AUTOPLAY_MS)
    return () => window.clearInterval(id)
  }, [heroLive])

  return (
    <section
      className="relative mx-3 sm:mx-4"
      aria-roledescription="carousel"
      aria-label="What I offer"
    >
      <div
        ref={carouselRef}
        className={cn(
          'relative overscroll-x-none touch-pan-y h-[450px] overflow-hidden transition-opacity duration-700 md:h-[500px] lg:h-[600px] xl:h-[720px] 2xl:h-[845px]',
          heroLive ? 'opacity-100' : 'opacity-0',
        )}
      >
        {slides.map((slide, slideIndex) => {
          const active = slideIndex === index
          return (
            <div
              key={slideIndex}
              className={cn(
                'absolute inset-0 bg-cover bg-center transition-opacity duration-700',
                active && heroLive
                  ? 'opacity-100'
                  : 'pointer-events-none opacity-0',
              )}
              style={{
                backgroundImage: `url("${slide.image}")`,
                backgroundPosition: slide.backgroundPosition ?? 'center',
                filter: slide.tone === 'bright' ? 'brightness(1.08)' : undefined,
              }}
              aria-hidden={!active}
            >
              {slide.promo ? (
                slide.promo.theme === 'new-year' ? (
                  <>
                    <NewYearBannerFlare />
                    <HolidayPriceSash
                      tone="new-year"
                      offer={slide.promo.offer}
                      detail={slide.promo.detail}
                    />
                  </>
                ) : (
                  <>
                    <ChristmasBannerFlare />
                    <HolidayPriceSash offer={slide.promo.offer} detail={slide.promo.detail} />
                  </>
                )
              ) : null}
              {slide.tone === 'bright' ? (
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-0 z-[1] bg-white/10"
                />
              ) : null}
              <span
                aria-hidden
                className={cn(
                  'pointer-events-none absolute inset-0 z-[1]',
                  slide.tone === 'bright'
                    ? 'bg-[linear-gradient(to_top,rgba(0,0,0,0.52)_0%,rgba(0,0,0,0.42)_38%,rgba(0,0,0,0.28)_52%,rgba(0,0,0,0.08)_68%,transparent_80%)]'
                    : 'bg-[linear-gradient(to_top,rgba(0,0,0,0.7)_0%,rgba(0,0,0,0.62)_36%,rgba(0,0,0,0.48)_50%,rgba(0,0,0,0.16)_66%,transparent_78%)]',
                )}
              />
              <span
                aria-hidden
                className="pointer-events-none absolute bottom-0 left-0 z-[2] h-[78%] w-[min(100%,46rem)]"
                style={{
                  background:
                    'radial-gradient(ellipse 115% 100% at 0% 100%, rgba(0,0,0,0.62) 0%, rgba(0,0,0,0.4) 36%, rgba(0,0,0,0.14) 62%, transparent 78%)',
                }}
              />
              {active && heroLive ? (
                <div className="absolute inset-x-0 bottom-0 z-10 px-6 pb-14 text-left text-white sm:px-10 sm:pb-16 md:px-14">
                  <div key={`${slideIndex}-${heroLive}`} className="relative max-w-md sm:max-w-lg">
                    <div className="relative">
                    {slide.highlight ? (
                      <h2
                        className="hero-slide-title font-heading text-[28px] leading-[1.12] text-balance sm:text-4xl md:text-[42px]"
                        style={{ animationDelay: `${HERO_TITLE_DELAY_MS}ms` }}
                      >
                        {slide.highlight}
                      </h2>
                    ) : (
                      <>
                        {slide.eyebrow ? (
                          <p
                            className="hero-slide-title mb-3 text-sm tracking-[8px] uppercase sm:mb-4 sm:text-base sm:tracking-[12px]"
                            style={{ animationDelay: `${HERO_EYEBROW_DELAY_MS}ms` }}
                          >
                            {slide.eyebrow}
                          </p>
                        ) : null}
                        <h2
                          className="hero-slide-title font-heading text-[26px] leading-[1.15] sm:text-4xl md:text-[40px] lg:text-5xl"
                          style={{ animationDelay: `${HERO_TITLE_DELAY_MS}ms` }}
                        >
                          {slide.title}
                        </h2>
                      </>
                    )}
                    <p
                      className="hero-slide-rise mt-3 hidden text-sm leading-relaxed text-white/88 md:mt-4 md:block"
                      style={{ animationDelay: `${HERO_SUBTEXT_DELAY_MS}ms` }}
                    >
                      {slide.description}
                    </p>
                    {slide.cta.action === 'instagram-lead' ? (
                      <p
                        className="hero-slide-rise mt-3 flex items-baseline gap-3"
                        style={{ animationDelay: `${HERO_SUBTEXT_DELAY_MS}ms` }}
                      >
                        <span className="text-base text-white/60 line-through">
                          {formatOfferUsd(INSTAGRAM_LEAD_LIST_PRICE)}
                        </span>
                        <span className="font-display text-2xl font-bold">
                          {formatOfferUsd(INSTAGRAM_LEAD_PRICE)}
                        </span>
                      </p>
                    ) : null}
                    {slide.cta.action ? (
                      <button
                        type="button"
                        onClick={() => {
                          if (blockedLinkClick.current) return
                          if (slide.cta.action === 'statement') setStatementOpen(true)
                          if (slide.cta.action === 'instagram-lead') onInstagramLead?.()
                        }}
                        className="hero-slide-rise mt-5 inline-block cursor-pointer bg-transparent p-0 text-sm font-semibold tracking-[0.12em] text-white uppercase underline underline-offset-4 sm:text-base"
                        style={{ animationDelay: `${HERO_CTA_DELAY_MS}ms` }}
                      >
                        {slide.cta.label}
                      </button>
                    ) : (
                      <Link
                        to={slide.cta.href ?? '/contact'}
                        onClick={(event) => {
                          if (blockedLinkClick.current) {
                            event.preventDefault()
                          }
                        }}
                        className="hero-slide-rise mt-5 inline-block text-sm font-semibold tracking-[0.12em] uppercase underline underline-offset-4 sm:text-base"
                        style={{ animationDelay: `${HERO_CTA_DELAY_MS}ms` }}
                      >
                        {slide.cta.label}
                      </Link>
                    )}
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          )
        })}

        <div className="absolute right-6 bottom-6 z-10 flex sm:right-10">
          {slides.map((_, slideIndex) => {
            const active = slideIndex === index
            return (
              <button
                key={slideIndex}
                type="button"
                aria-label={`Go to slide ${slideIndex + 1}`}
                aria-current={active ? 'true' : undefined}
                onClick={() => {
                  userTookOver.current = true
                  setIndex(slideIndex)
                }}
                className="relative mx-2 h-3 w-3"
              >
                <span
                  className={cn(
                    'absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full transition-all',
                    active ? 'size-3 bg-white' : 'size-2 bg-white/70',
                  )}
                />
              </button>
            )
          })}
        </div>
      </div>
      <StudioStatementModal open={statementOpen} onClose={closeStatement} />
    </section>
  )
}