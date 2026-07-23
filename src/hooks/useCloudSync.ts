import { useEffect, useRef } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { apiGet, apiPut } from '@/lib/api'
import { usePracticeStore } from '@/store/practiceStore'
import type { QuizProgressRow, FibProgressRow } from '@/types/api'

const FIB_DEBOUNCE_MS = 900

function logSyncError(context: string, err: unknown) {
  console.error(`[CyberLabs] cloud sync (${context}):`, err)
}

// The local store distinguishes "not graded yet" from a graded result with
// `undefined` (see practiceStore's FibProgress comment); JSON has no
// `undefined`, only `null`. Convert at the two points progress crosses that
// boundary so neither side has to know about the other's representation.
function toCloudCorrect(correct: Record<number, boolean | undefined>): Record<number, boolean | null> {
  const out: Record<number, boolean | null> = {}
  for (const [k, v] of Object.entries(correct)) out[Number(k)] = v ?? null
  return out
}
function toLocalCorrect(correct: Record<number, boolean | null>): Record<number, boolean | undefined> {
  const out: Record<number, boolean | undefined> = {}
  for (const [k, v] of Object.entries(correct)) out[Number(k)] = v ?? undefined
  return out
}

// Quiz answers, unlike fib values, are never mid-entry - a question is only
// ever recorded once its correctness is known - so there's no local
// "ungraded" state to preserve. A stray cloud `null` is just dropped rather
// than represented.
function toLocalQuizCorrect(correct: Record<number, boolean | null>): Record<number, boolean> {
  const out: Record<number, boolean> = {}
  for (const [k, v] of Object.entries(correct)) if (v !== null) out[Number(k)] = v
  return out
}

/**
 * Mounted once near the app root. Two responsibilities:
 *  1. On sign-in: pull this user's cloud rows, merge with whatever's
 *     already in local storage (cloud wins per shared answer-index key,
 *     union across keys), push the merged result back, hydrate the store.
 *  2. While signed in: watch the store for changes and push them —
 *     immediately for quiz picks (single discrete clicks), debounced for
 *     fib/lab values (typed input, matches LabTask's own debounce timing).
 * Signing out stops syncing but never touches localStorage - a student's
 * answers stay visible on screen even after they sign out.
 */
export function useCloudSync() {
  const { user } = useAuth()
  const mergedForUserId = useRef<string | null>(null)

  useEffect(() => {
    if (!user) {
      mergedForUserId.current = null
    }
  }, [user])

  useEffect(() => {
    if (!user) return
    if (mergedForUserId.current === user.id) return
    mergedForUserId.current = user.id

    let cancelled = false

    async function mergeAndHydrate() {
      let cloudQuizRows: QuizProgressRow[] = []
      let cloudFibRows: FibProgressRow[] = []
      try {
        ;[cloudQuizRows, cloudFibRows] = await Promise.all([
          apiGet<QuizProgressRow[]>('/progress/quiz'),
          apiGet<FibProgressRow[]>('/progress/fib'),
        ])
      } catch (err) {
        logSyncError('pull progress', err)
        return
      }
      if (cancelled) return

      const { quizzes: localQuizzes, fibs: localFibs, hydrateQuiz, hydrateFib } = usePracticeStore.getState()

      const cloudQuizMap = new Map(cloudQuizRows.map((r) => [r.quiz_id, r]))
      const allQuizIds = new Set([...Object.keys(localQuizzes), ...cloudQuizMap.keys()])
      for (const quizId of allQuizIds) {
        const localPicks = localQuizzes[quizId]?.picks ?? {}
        const localCorrect = localQuizzes[quizId]?.correct ?? {}
        const cloudRow = cloudQuizMap.get(quizId)
        const mergedPicks = { ...localPicks, ...(cloudRow?.picks ?? {}) } // cloud wins on any key both sides have
        const mergedCorrect: Record<number, boolean | null> = { ...localCorrect, ...(cloudRow?.correct ?? {}) }
        hydrateQuiz(quizId, mergedPicks, toLocalQuizCorrect(mergedCorrect))
        try {
          await apiPut(`/progress/quiz/${quizId}`, { picks: mergedPicks, correct: mergedCorrect })
        } catch (err) {
          logSyncError('push quiz_progress', err)
        }
      }

      const cloudFibMap = new Map(cloudFibRows.map((r) => [r.fib_id, r]))
      const allFibIds = new Set([...Object.keys(localFibs), ...cloudFibMap.keys()])
      for (const fibId of allFibIds) {
        const localValues = localFibs[fibId]?.values ?? {}
        const localCorrect = localFibs[fibId]?.correct ?? {}
        const cloudRow = cloudFibMap.get(fibId)
        const mergedValues = { ...localValues, ...(cloudRow?.values ?? {}) }
        const mergedCorrect = { ...toCloudCorrect(localCorrect), ...(cloudRow?.correct ?? {}) }
        hydrateFib(fibId, mergedValues, toLocalCorrect(mergedCorrect))
        try {
          await apiPut(`/progress/fib/${fibId}`, { values: mergedValues, correct: mergedCorrect })
        } catch (err) {
          logSyncError('push fib_progress', err)
        }
      }
    }

    mergeAndHydrate()
    return () => {
      cancelled = true
    }
  }, [user])

  const fibTimers = useRef<Record<string, number>>({})

  useEffect(() => {
    if (!user) return
    const timers = fibTimers.current

    const unsubscribe = usePracticeStore.subscribe((state, prevState) => {
      if (state.quizzes !== prevState.quizzes) {
        for (const quizId of Object.keys(state.quizzes)) {
          if (state.quizzes[quizId] !== prevState.quizzes[quizId]) {
            apiPut(`/progress/quiz/${quizId}`, {
              picks: state.quizzes[quizId].picks,
              correct: state.quizzes[quizId].correct,
            }).catch((err) => logSyncError('push quiz_progress', err))
          }
        }
      }
      if (state.fibs !== prevState.fibs) {
        for (const fibId of Object.keys(state.fibs)) {
          if (state.fibs[fibId] !== prevState.fibs[fibId]) {
            window.clearTimeout(timers[fibId])
            timers[fibId] = window.setTimeout(() => {
              const fib = usePracticeStore.getState().fibs[fibId]
              if (!fib) return
              apiPut(`/progress/fib/${fibId}`, { values: fib.values, correct: toCloudCorrect(fib.correct) }).catch(
                (err) => logSyncError('push fib_progress', err),
              )
            }, FIB_DEBOUNCE_MS)
          }
        }
      }
    })

    return () => {
      unsubscribe()
      Object.values(timers).forEach((t) => window.clearTimeout(t))
    }
  }, [user])
}
