import type { SessionProgressDef } from '@/data/progress'

export interface SessionProgressResult {
  pct: number
  complete: boolean
  started: boolean
  quizRight: number
  secondaryDone: number
}

/**
 * Pure progress math shared by the student-facing useSessionProgress hook
 * and the admin dashboard, which runs this same function over rows fetched
 * from the API instead of the local Zustand store - one implementation,
 * so the two views can never silently drift apart.
 *
 * `complete` means answered *correctly*, not just attempted - it's what
 * gates access to the next session, so "clicked through every question"
 * deliberately doesn't count.
 */
export function calcSessionProgress(
  quizPicks: Record<number, number>,
  quizCorrect: Record<number, boolean | null | undefined>,
  secondaryCorrect: Record<number, boolean | null | undefined>,
  def: Pick<SessionProgressDef, 'quizTotal' | 'secondaryTotal'>,
): SessionProgressResult {
  const quizAnswered = Object.keys(quizPicks).length
  const quizRight = Object.values(quizCorrect).filter((v) => v === true).length
  const secondaryDone = Object.values(secondaryCorrect).filter((v) => v === true).length
  const total = def.quizTotal + def.secondaryTotal
  const done = Math.min(quizRight, def.quizTotal) + Math.min(secondaryDone, def.secondaryTotal)
  const pct = total ? Math.round((done / total) * 100) : 0
  const complete = quizRight >= def.quizTotal && secondaryDone >= def.secondaryTotal
  const started = quizAnswered > 0 || secondaryDone > 0

  return { pct, complete, started, quizRight, secondaryDone }
}
