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
  /** Real sandbox-task ids (server/src/lib/sessionDefs.ts's sandboxTaskIds)
   *  that count toward this session's own completion/progress bar - only
   *  set for session-4, which has no quiz/FIB left to drive completion
   *  otherwise. Left unset for sessions 1-3 so their existing quiz/FIB-only
   *  completion behavior doesn't change (those sessions' "complete" state
   *  was already reachable via quiz+FIB alone before this existed - adding
   *  a hard sandbox-task requirement retroactively would flip already-
   *  completed students back to "incomplete"). */
  sandboxTaskIds?: string[]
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
  {
    id: 'session-4',
    href: '/session-4',
    quizId: 's4-quiz',
    quizTotal: 0,
    secondaryId: 's4-fib',
    secondaryTotal: 0,
    secondaryLabel: 'short answers',
    topicCount: 13,
    topicLabel: 'topics',
    sandboxTaskIds: [
      's4-live-dns-recon',
      's4-live-zone-transfer',
      's4-host-alive',
      's4-port-scan',
      's4-dns-zone-transfer',
      's4-dns-subdomain-bruteforce',
      's4-reverse-dns',
      's4-ftp-banner',
      's4-ssh-banner',
      's4-http-server-header',
      's4-smb-eternalblue-check',
      's4-smb-share-enum',
      's4-ftp-anon-check',
    ],
  },
]
