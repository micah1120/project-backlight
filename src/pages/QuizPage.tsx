import { useEffect } from 'react'

import { useQuiz } from '@/components/layout/WebsiteQuiz'
import { usePageTitle } from '@/hooks/usePageTitle'

export function QuizPage() {
  usePageTitle('Quiz')
  const { openQuiz } = useQuiz()

  useEffect(() => {
    openQuiz()
  }, [openQuiz])

  return (
    <section className="mx-auto max-w-2xl px-6 py-16 text-center md:py-24">
      <p className="text-sm font-semibold tracking-[0.18em] text-[#7a7a7a] uppercase">
        Nine questions
      </p>
      <h1 className="font-heading mt-3 text-4xl text-black md:text-5xl">
        Am I website ready?
      </h1>
      <p className="mx-auto mt-4 max-w-md text-base leading-7">
        See if you&apos;re ready to launch, and which kind of site fits the
        work.
      </p>
      <button
        type="button"
        onClick={openQuiz}
        className="mt-8 bg-black px-5 py-3 text-[11px] font-semibold tracking-[0.16em] text-white uppercase hover:bg-[#7a7a7a]"
      >
        Take the quiz
      </button>
    </section>
  )
}
