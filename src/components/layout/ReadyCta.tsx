import { ListChecks } from 'lucide-react'

import { useQuiz } from '@/components/layout/WebsiteQuiz'
import { jumboButtonClassName } from '@/lib/jumboButton'

function Spark() {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden
      className="star-live size-16 shrink-0 text-white sm:size-[4.25rem] md:size-20 lg:size-14"
    >
      <path
        d="M22 6.5 24.2 18.2 36 20.5 24.2 22.8 22 34.5 19.8 22.8 8 20.5 19.8 18.2 22 6.5Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M35.5 8.5 36.4 12 40 12.8 36.4 13.6 35.5 17.1 34.6 13.6 31 12.8 34.6 12 35.5 8.5Z"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path
        d="M38.2 16.2 38.7 18.1 40.6 18.6 38.7 19.1 38.2 21 37.7 19.1 35.8 18.6 37.7 18.1 38.2 16.2Z"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function ReadyCta() {
  const { openQuiz } = useQuiz()

  return (
    <section className="mt-auto w-full shrink-0 px-4 pb-8 sm:px-6 md:pb-10">
      <div className="relative mx-auto w-full max-w-6xl overflow-hidden rounded-3xl px-6 py-14 text-center text-white shadow-[0_14px_40px_rgba(0,0,0,0.22)] sm:px-10 sm:py-16 md:py-20">
        <img
          src="/hero/cta-coast.jpg"
          alt=""
          className="absolute inset-0 h-full w-full object-cover object-bottom grayscale"
        />
        <div className="absolute inset-0 bg-black/55" aria-hidden />
        <div className="relative mx-auto flex max-w-3xl flex-col items-center">
          <div className="flex w-full flex-col items-center justify-center gap-3 lg:flex-row lg:gap-4">
            <Spark />
            <h2 className="font-heading w-full text-3xl text-white sm:text-4xl md:text-5xl lg:w-auto">
              Am I website ready?
            </h2>
          </div>
          <p className="mt-5 max-w-xl text-sm leading-relaxed text-white/72 sm:text-base">
            Take a short quiz to see if you&apos;re prepared to start.
          </p>
          <div className="mt-8 w-full max-w-md">
            <button
              type="button"
              onClick={openQuiz}
              className={jumboButtonClassName(
                'bg-white text-black hover:bg-[#e8e8e8]',
              )}
            >
              <ListChecks
                className="size-6 shrink-0"
                strokeWidth={1.75}
                aria-hidden
              />
              Take the quiz
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}