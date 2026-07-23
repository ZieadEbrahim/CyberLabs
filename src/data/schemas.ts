import { z } from 'zod'

/**
 * Runtime-validated shape for every quiz question. Zod catches content
 * authoring mistakes (wrong option count, answer index out of range) the
 * moment a session module loads, instead of failing silently in the UI.
 */
export const quizQuestionSchema = z.object({
  q: z.string().min(1),
  o: z.array(z.string().min(1)).length(4),
  a: z.number().int().min(0).max(3),
  w: z.string().min(1),
})
export type QuizQuestion = z.infer<typeof quizQuestionSchema>
export const quizSchema = z.array(quizQuestionSchema).min(1)

export const fibQuestionSchema = z.object({
  q: z.string().min(1),
  answer: z.string().min(1),
})
export type FibQuestion = z.infer<typeof fibQuestionSchema>
export const fibSchema = z.array(fibQuestionSchema).min(1)

/** Normalizes a typed answer the same way on both sides of the comparison. */
const normalizedAnswer = z.string().trim().toLowerCase()
export function answersMatch(given: string, expected: string): boolean {
  const g = normalizedAnswer.safeParse(given)
  const e = normalizedAnswer.safeParse(expected)
  if (!g.success || !e.success || !g.data) return false
  return g.data === e.data
}
