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
 *
 * `sandboxTasksDone`/`sandboxTaskIds` are optional (default 0/[]) so the
 * admin dashboard's existing call sites (AdminStudents.tsx, AdminOverview.tsx -
 * which don't currently fetch sandbox_task_completions at all) keep working
 * unchanged. Only session-4 (src/data/progress.ts) sets `sandboxTaskIds`,
 * since it has no quiz/FIB left to drive completion any other way -
 * sessions 1-3 stay exactly as they were, since adding a hard sandbox-task
 * requirement retroactively would flip already-completed students back to
 * "incomplete".
 */
export function calcSessionProgress(
  quizPicks: Record<number, number>,
  quizCorrect: Record<number, boolean | null | undefined>,
  secondaryCorrect: Record<number, boolean | null | undefined>,
  def: Pick<SessionProgressDef, 'quizTotal' | 'secondaryTotal'>,
  sandboxTasksDone = 0,
  sandboxTaskIds: string[] = [],
): SessionProgressResult {
  const quizAnswered = Object.keys(quizPicks).length
  const quizRight = Object.values(quizCorrect).filter((v) => v === true).length
  const secondaryDone = Object.values(secondaryCorrect).filter((v) => v === true).length
  const sandboxTotal = sandboxTaskIds.length
  const total = def.quizTotal + def.secondaryTotal + sandboxTotal
  const done =
    Math.min(quizRight, def.quizTotal) + Math.min(secondaryDone, def.secondaryTotal) + Math.min(sandboxTasksDone, sandboxTotal)
  const pct = total ? Math.round((done / total) * 100) : 0
  const complete = quizRight >= def.quizTotal && secondaryDone >= def.secondaryTotal && sandboxTasksDone >= sandboxTotal
  const started = quizAnswered > 0 || secondaryDone > 0 || sandboxTasksDone > 0

  return { pct, complete, started, quizRight, secondaryDone }
}
