export interface SessionProgressDef {
  /** Matches the `sessions.id` row in MySQL (used for the admin visibility toggle). */
  id: string
  href: string
  quizId: string
  quizTotal: number
  secondaryId: string
  secondaryTotal: number
  secondaryLabel: string
  topicCount: number
  topicLabel: string
}

/**
 * Counts are duplicated here (not imported from the session pages) on
 * purpose - importing a session page's QUIZ/FIB arrays into Home would pull
 * that whole lazy-loaded route into Home's bundle, defeating the point of
 * code-splitting by route.
 */
export const SESSION_PROGRESS: SessionProgressDef[] = [
  { id: 'session-1', href: '/session-1', quizId: 's1-quiz', quizTotal: 18, secondaryId: 's1-fib', secondaryTotal: 12, secondaryLabel: 'short answers', topicCount: 22, topicLabel: 'topics' },
  { id: 'session-2', href: '/session-2', quizId: 's2-quiz', quizTotal: 3, secondaryId: 's2-fib', secondaryTotal: 12, secondaryLabel: 'short answers', topicCount: 22, topicLabel: 'topics' },
  { id: 'session-3', href: '/session-3', quizId: 's3-quiz', quizTotal: 24, secondaryId: 's3-fib', secondaryTotal: 18, secondaryLabel: 'short answers', topicCount: 17, topicLabel: 'topics' },
  { id: 'session-4', href: '/session-4', quizId: 's4-quiz', quizTotal: 20, secondaryId: 's4-fib', secondaryTotal: 14, secondaryLabel: 'short answers', topicCount: 20, topicLabel: 'topics' },
]
