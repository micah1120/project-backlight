import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import { slides } from '@/data/studio'
import { cn } from '@/lib/utils'

export function HeroSlider() {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (media.matches) return
    const id = window.setInterval(() => {
      setIndex((current) => (current + 1) % slides.length)
    }, 5500)
    return () => window.clearInterval(id)
  }, [])

  return (
    <section
      className="relative mx-3 sm:mx-4"
      aria-roledescription="carousel"
      aria-label="What we offer"
    >
      <div className="relative h-[450px] overflow-hidden md:h-[500px] lg:h-[600px] xl:h-[720px] 2xl:h-[845px]">
        {slides.map((slide, slideIndex) => {
          const active = slideIndex === index
          return (
            <div
              key={slideIndex}
              className={cn(
                'absolute inset-0 bg-cover bg-center transition-opacity duration-700',
                active ? 'opacity-100' : 'pointer-events-none opacity-0',
              )}
              style={{ backgroundImage: `url("${slide.image}")` }}
              aria-hidden={!active}
            >
              <span className="absolute inset-0 bg-gradient-to-t from-black/52 via-black/18 to-transparent" />
              {active ? (
                <div className="absolute inset-x-0 bottom-0 z-10 px-6 pb-14 text-left text-white sm:px-10 sm:pb-16 md:px-14">
                  <div className="max-w-md sm:max-w-lg">
                    {slide.highlight ? (
                      <h2 className="font-heading text-[28px] leading-[1.12] text-balance sm:text-4xl md:text-[42px]">
                        {slide.highlight}
                      </h2>
                    ) : (
                      <>
                        {slide.eyebrow ? (
                          <p className="mb-3 text-sm tracking-[8px] uppercase sm:mb-4 sm:text-base sm:tracking-[12px]">
                            {slide.eyebrow}
                          </p>
                        ) : null}
                        <h2 className="font-heading text-[26px] leading-[1.15] sm:text-4xl md:text-[40px] lg:text-5xl">
                          {slide.title}
                        </h2>
                      </>
                    )}
                    <p className="mt-3 text-sm leading-relaxed text-white/88 sm:mt-4">
                      {slide.description}
                    </p>
                    <Link
                      to={slide.cta.href}
                      className="mt-5 inline-block text-sm font-semibold tracking-[0.12em] uppercase underline underline-offset-4 sm:text-base"
                    >
                      {slide.cta.label}
                    </Link>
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
                onClick={() => setIndex(slideIndex)}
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
    </section>
  )
}
