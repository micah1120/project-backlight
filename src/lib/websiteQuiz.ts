export const WEBSITE_QUIZ_STORAGE_KEY = 'projectbacklight-website-quiz'

export type WebsiteQuizAnswer = {
  prompt: string
  answer: string
}

export type WebsiteQuizSnapshot = {
  name: string
  email: string
  totalScore: number
  readinessTitle: string
  readinessText: string
  answers: WebsiteQuizAnswer[]
  completedAt: string
}

export function saveWebsiteQuizSnapshot(snapshot: WebsiteQuizSnapshot) {
  sessionStorage.setItem(WEBSITE_QUIZ_STORAGE_KEY, JSON.stringify(snapshot))
}

export function loadWebsiteQuizSnapshot(): WebsiteQuizSnapshot | null {
  try {
    const raw = sessionStorage.getItem(WEBSITE_QUIZ_STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw) as WebsiteQuizSnapshot
  } catch {
    return null
  }
}

export function buildScheduleQuestionFromQuiz(quiz: WebsiteQuizSnapshot): string {
  const answerLines = quiz.answers.map((item) => `• ${item.prompt} ${item.answer}`)
  return [
    `Website readiness quiz — ${quiz.readinessTitle}.`,
    ...answerLines,
    quiz.readinessText,
    'I would like to talk through next steps on a call.',
  ].join('\n')
}

export async function submitQuizLead(
  snapshot: WebsiteQuizSnapshot,
): Promise<{ ok: true; stored: boolean }> {
  try {
    const response = await fetch('/api/submit-quiz-lead', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(snapshot),
    })
    if (response.status === 503) {
      if (import.meta.env.DEV) {
        console.info('[quiz-lead] backend not configured', snapshot)
      }
      return { ok: true, stored: false }
    }
    if (!response.ok) throw new Error('Could not save quiz lead')
    return { ok: true, stored: true }
  } catch (error) {
    if (import.meta.env.DEV) {
      console.warn('[quiz-lead] submit failed', error, snapshot)
    }
    return { ok: true, stored: false }
  }
}