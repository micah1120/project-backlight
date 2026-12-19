import { useEffect } from 'react'

import { PageBanner } from '@/components/layout/PageBanner'
import { useQuiz } from '@/components/layout/WebsiteQuiz'
import { usePageTitle } from '@/hooks/usePageTitle'
import { jumboButtonClassName } from '@/lib/jumboButton'

export function QuizPage() {
  usePageTitle('Quiz', {
    description:
      'A short quiz to see if you are ready to start a website with Project Backlight.',
  })
  const { openQuiz } = useQuiz()

  useEffect(() => {
    openQuiz()
  }, [openQuiz])

  return (
    <>
      <PageBanner eyebrow="Six questions" title="Am I website ready?" />
      <section className="mx-auto max-w-2xl px-6 pt-10 pb-16 text-center md:pt-14 md:pb-24">
        <p className="mx-auto max-w-md text-base leading-7">
          Answer six questions about your current site, logo, content, timeline,
          budget, and the tools you already use. Leave your name and email at the
          end if you&apos;d like a follow-up. If you schedule a call, your answers
          go with you.
        </p>
        <button
          type="button"
          onClick={openQuiz}
          className={jumboButtonClassName('mt-8')}
        >
          Take the quiz
        </button>
      </section>
    </>
  )
}