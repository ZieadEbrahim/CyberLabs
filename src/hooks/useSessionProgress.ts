import { usePracticeStore } from '@/store/practiceStore'
import { SESSION_PROGRESS, type SessionProgressDef } from '@/data/progress'
import { calcSessionProgress } from '@/lib/progressCalc'
import { useSandboxTaskCompletions } from './useSandboxTaskCompletions'

// Stable module-level fallbacks - never return a fresh `{}`/`[]` literal
// from a zustand selector, it breaks reference-equality checks and causes
// an infinite render loop the moment a session has no saved progress yet.
const EMPTY_PICKS: Record<number, number> = {}
const EMPTY_QUIZ_CORRECT: Record<number, boolean> = {}
const EMPTY_SECONDARY_CORRECT: Record<number, boolean | undefined> = {}

export function useSessionProgress(def: SessionProgressDef) {
  const quizState = usePracticeStore((s) => s.quizzes[def.quizId])
  const secondaryState = usePracticeStore((s) => s.fibs[def.secondaryId])
  const picks = quizState?.picks ?? EMPTY_PICKS
  const quizCorrect = quizState?.correct ?? EMPTY_QUIZ_CORRECT
  const secondaryCorrect = secondaryState?.correct ?? EMPTY_SECONDARY_CORRECT
  // Only fetched/used when a session actually sets sandboxTaskIds (currently
  // just session-4) - harmless no-op request otherwise, since the resulting
  // count is multiplied by nothing (sandboxTaskIds.length is 0).
  const { taskIds: completedTaskIds } = useSandboxTaskCompletions()
  const sandboxTaskIds = def.sandboxTaskIds ?? []
  const sandboxTasksDone = sandboxTaskIds.filter((id) => completedTaskIds.includes(id)).length

  return calcSessionProgress(picks, quizCorrect, secondaryCorrect, def, sandboxTasksDone, sandboxTaskIds)
}

/** SESSION_PROGRESS is a fixed-length module constant, so these explicit
 *  calls (never a variable-length loop) keep this rules-of-hooks safe -
 *  add one more line here whenever a new session is added. */
export function useOverallProgress() {
  const s1 = useSessionProgress(SESSION_PROGRESS[0])
  const s2 = useSessionProgress(SESSION_PROGRESS[1])
  const s3 = useSessionProgress(SESSION_PROGRESS[2])
  const s4 = useSessionProgress(SESSION_PROGRESS[3])
  const results = [s1, s2, s3, s4]
  const completedCount = results.filter((r) => r.complete).length

  // "Current" session = the one to point a resume/continue CTA at:
  // first one that's started-but-not-finished, else the first not-yet-started
  // one, else -1 once everything is done.
  const inProgressIndex = results.findIndex((r) => r.started && !r.complete)
  const notStartedIndex = results.findIndex((r) => !r.started)
  const currentIndex = inProgressIndex !== -1 ? inProgressIndex : notStartedIndex

  return { completedCount, total: results.length, results, currentIndex }
}
