import { ListChecks, PhoneCall } from 'lucide-react'
import { Link } from 'react-router-dom'

import { useScheduleCall } from '@/components/layout/ScheduleCall'

function Spark() {
  return (
    <svg
      width="42"
      height="42"
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden
      className="shrink-0 text-white"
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

  return (
    <section className="mt-auto w-full shrink-0">
      <div className="w-full bg-black px-6 py-14 text-center text-white sm:px-10 sm:py-16 md:py-20">
        <div className="mx-auto flex max-w-3xl flex-col items-center">
          <div className="flex items-center justify-center gap-3 sm:gap-4">
            <Spark />
            <h2 className="font-heading text-3xl text-white sm:text-4xl md:text-5xl">
              Am I website ready?
            </h2>
          </div>
          <p className="mt-5 max-w-xl text-sm leading-relaxed text-white/75 sm:text-base">
            Take our quick 6-question quiz to find your best-fit service and
            see if you&apos;re ready to launch.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/quiz"
              className="inline-flex items-center gap-2 bg-white px-5 py-3 text-[11px] font-semibold tracking-[0.16em] text-black uppercase transition-colors hover:bg-[#f3f3f3]"
            >
              <ListChecks
                className="size-3.5 shrink-0"
                strokeWidth={2}
                aria-hidden
              />
              Take the quiz
            </Link>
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