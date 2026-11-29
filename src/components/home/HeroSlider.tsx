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
      aria-label="Selected work"
    >
      <div className="relative h-[450px] overflow-hidden md:h-[500px] lg:h-[600px] xl:h-[720px] 2xl:h-[845px]">
        {slides.map((slide, slideIndex) => {
          const active = slideIndex === index
          return (
            <div
              key={slide.image}
              className={cn(
                'absolute inset-0 flex items-center justify-center bg-cover bg-center transition-opacity duration-700',
                active ? 'opacity-100' : 'pointer-events-none opacity-0',
              )}
              style={{ backgroundImage: `url("${slide.image}")` }}
              aria-hidden={!active}
            >
              <span className="absolute inset-0 bg-black/40" />
              {active ? (
                <div className="relative z-10 max-w-4xl px-6 text-center text-white">
                  <p className="mb-5 text-base tracking-[10px] uppercase sm:mb-8 sm:text-lg sm:tracking-[14px] xl:mb-10 xl:text-2xl xl:tracking-[20px]">
                    {slide.eyebrow}
                  </p>
                  <h2 className="font-heading text-[26px] leading-[1.2] sm:text-4xl md:text-[40px] lg:text-[44px] xl:text-[58px]">
                    {slide.title}
                  </h2>
                  <p className="mt-5 text-sm leading-relaxed sm:mt-7">
                    {slide.description}
                  </p>
                  <Link
                    to="/portfolio"
                    className="mt-5 inline-block text-base font-semibold tracking-wide uppercase underline underline-offset-4 sm:mt-10 sm:text-lg xl:mt-20"
                  >
                    Explore now
                  </Link>
                </div>
              ) : null}
            </div>
          )
        })}

        <div className="absolute inset-x-0 bottom-6 flex justify-center">
          {slides.map((slide, slideIndex) => {
            const active = slideIndex === index
            return (
              <button
                key={slide.image}
                type="button"
                aria-label={`Go to slide ${slideIndex + 1}`}
                aria-current={active ? 'true' : undefined}
                onClick={() => setIndex(slideIndex)}
                className="relative mx-2 h-3 w-3"
              >
                <span
                  className={cn(
                    'absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full transition-all',
                    active ? 'size-3 bg-[#7a7a7a]' : 'size-2 bg-[#d8d8d8]',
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
