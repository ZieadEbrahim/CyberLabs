import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface QuizProgress {
  picks: Record<number, number>
  /** Right/wrong per question, computed at pick time (Quiz.tsx knows the
   *  answer key; nothing shared/synced does). Drives session-gating and the
   *  strength charts - "complete" means answered *correctly*, not just clicked. */
  correct: Record<number, boolean>
}
interface FibProgress {
  values: Record<number, string>
  /** undefined = not graded yet, true/false = graded result. Keep these distinct —
   *  collapsing "ungraded" into "false" makes the UI flash a wrong-answer state
   *  while the user is still mid-keystroke. */
  correct: Record<number, boolean | undefined>
}

interface PracticeState {
  quizzes: Record<string, QuizProgress>
  fibs: Record<string, FibProgress>
  pickQuizAnswer: (quizId: string, qIndex: number, oIndex: number, isCorrect: boolean) => void
  resetQuiz: (quizId: string) => void
  setFibValue: (fibId: string, qIndex: number, value: string, isCorrect: boolean | undefined) => void
  /** Bulk-overwrite a quiz/fib's progress in one shot. Only ever called by
   *  the cloud-sync layer after merging local + remote state on sign-in —
   *  never call these directly from a quiz/fib UI component. */
  hydrateQuiz: (quizId: string, picks: Record<number, number>, correct: Record<number, boolean>) => void
  hydrateFib: (fibId: string, values: Record<number, string>, correct: Record<number, boolean | undefined>) => void
}

/**
 * Keeps quiz + fill-in-the-blank progress alive across route navigation —
 * each session page unmounts when you leave it, so plain component state
 * would forget your answers the moment you go back to Home and return.
 * Persisted to localStorage so a page refresh (or coming back tomorrow)
 * doesn't wipe out everything a student already answered.
 */
export const usePracticeStore = create<PracticeState>()(
  persist(
    (set) => ({
      quizzes: {},
      fibs: {},
      pickQuizAnswer: (quizId, qIndex, oIndex, isCorrect) =>
        set((state) => {
          const prev = state.quizzes[quizId] ?? { picks: {}, correct: {} }
          if (prev.picks[qIndex] !== undefined) return state
          return {
            quizzes: {
              ...state.quizzes,
              [quizId]: {
                picks: { ...prev.picks, [qIndex]: oIndex },
                correct: { ...prev.correct, [qIndex]: isCorrect },
              },
            },
          }
        }),
      resetQuiz: (quizId) =>
        set((state) => ({ quizzes: { ...state.quizzes, [quizId]: { picks: {}, correct: {} } } })),
      setFibValue: (fibId, qIndex, value, isCorrect) =>
        set((state) => {
          const prev = state.fibs[fibId] ?? { values: {}, correct: {} }
          return {
            fibs: {
              ...state.fibs,
              [fibId]: {
                values: { ...prev.values, [qIndex]: value },
                correct: { ...prev.correct, [qIndex]: isCorrect },
              },
            },
          }
        }),
      hydrateQuiz: (quizId, picks, correct) =>
        set((state) => ({ quizzes: { ...state.quizzes, [quizId]: { picks, correct } } })),
      hydrateFib: (fibId, values, correct) =>
        set((state) => ({ fibs: { ...state.fibs, [fibId]: { values, correct } } })),
    }),
    { name: 'cyberlabs-practice-progress' },
  ),
)
