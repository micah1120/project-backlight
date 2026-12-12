import { ListChecks, PhoneCall } from 'lucide-react'

import { useScheduleCall } from '@/components/layout/ScheduleCall'
import { useQuiz } from '@/components/layout/WebsiteQuiz'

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
  const { openSchedule } = useScheduleCall()
  const { openQuiz } = useQuiz()

  return (
    <section className="mt-auto w-full shrink-0">
      <div className="w-full bg-black px-6 py-14 text-center text-white sm:px-10 sm:py-16 md:py-20">
        <div className="mx-auto flex max-w-3xl flex-col items-center">
          <div className="flex w-full flex-col items-center justify-center gap-3 lg:flex-row lg:gap-4">
            <Spark />
            <h2 className="font-heading w-full text-3xl text-white sm:text-4xl md:text-5xl lg:w-auto">
              Am I website ready?
            </h2>
          </div>
          <p className="mt-5 max-w-xl text-sm leading-relaxed text-white/75 sm:text-base">
            Take a short quiz to see if you&apos;re ready to launch, and which
            kind of site fits the work.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={openQuiz}
              className="inline-flex items-center gap-2 bg-white px-5 py-3 text-[11px] font-semibold tracking-[0.16em] text-black uppercase transition-colors hover:bg-[#f3f3f3]"
            >
              <ListChecks
                className="size-3.5 shrink-0"
                strokeWidth={2}
                aria-hidden
              />
              Take the quiz
            </button>
            <button
              type="button"
              onClick={() => openSchedule()}
              className="inline-flex items-center gap-2 border border-white px-5 py-3 text-[11px] font-semibold tracking-[0.16em] text-white uppercase transition-colors hover:bg-white hover:text-black"
            >
              <PhoneCall
                className="size-3.5 shrink-0"
                strokeWidth={2}
                aria-hidden
              />
              Schedule a call
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}