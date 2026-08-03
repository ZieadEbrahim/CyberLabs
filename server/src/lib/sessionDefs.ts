// Mirrors src/data/progress.ts's SESSION_PROGRESS quizTotal/secondaryTotal —
// duplicated rather than imported since the server has no business pulling
// in frontend code. Only the totals are needed here (not href/labels).
// sandboxTaskIds: practical tasks verified for real inside a student's
// Session 2 sandbox terminal (server/src/routes/sandbox.ts) - worth 1 point
// each, same as a correct quiz/FIB answer.
//
// `title` here is the ONE canonical source of truth for a session's display
// name server-side - server/src/routes/sessions.ts's GET handler upserts
// every entry below into the `sessions` table on every read, so forgetting
// to touch this file when adding a new session breaks scoring immediately
// (loud), rather than the session just silently never showing up in
// Admin > Sessions until someone manually re-runs server/db/schema.sql or
// fills in the admin "Add session" form by hand (quiet - this is exactly
// what happened to session-3 before this comment was written).
export const SESSION_DEFS = [
  { sessionId: 'session-1', title: 'Introduction to Networking', quizId: 's1-quiz', quizTotal: 18, secondaryId: 's1-fib', secondaryTotal: 12, sandboxTaskIds: [] as string[] },
  {
    // quizTotal dropped from 20 to 3 - most of the original multiple-choice
    // quiz became real terminal tasks below instead. The 3 that stayed
    // multiple-choice (systemctl, apt-get update, /tmp surviving a reboot)
    // are the ones this sandbox genuinely can't verify hands-on: no systemd
    // running as PID 1, no network, and no way to reboot the container
    // mid-check.
    sessionId: 'session-2',
    title: 'Linux Fundamentals & Core Command Line',
    quizId: 's2-quiz',
    quizTotal: 3,
    secondaryId: 's2-fib',
    secondaryTotal: 12,
    sandboxTaskIds: [
      's2-leaked-password',
      's2-harden-script',
      's2-suid-hunt',
      's2-privesc-flag',
      's2-brute-force-ip',
      's2-hidden-backdoor',
      's2-pwd-location',
      's2-hidden-ls',
      's2-cleanup-rm',
      's2-grep-recursive',
      's2-copy-here',
      's2-or-operator',
      's2-redirect-both',
      's2-pipe-count',
      's2-path-tool',
      's2-shadow-file',
      's2-passwd-uid',
      's2-su-dash',
      's2-sudo-list',
      's2-etc-count',
      's2-chmod-600',
      's2-chmod-750',
    ],
  },
  // Graded against a *scripted* Windows shell (server/src/winSandbox), not a
  // real container like Session 2's - Docker can't run Windows containers on
  // this Linux host. Verified for real against that simulated VM state all
  // the same, via server/src/routes/winSandbox.ts.
  {
    sessionId: 'session-3',
    title: 'Windows Fundamentals & Privilege Escalation',
    quizId: 's3-quiz',
    quizTotal: 24,
    secondaryId: 's3-fib',
    secondaryTotal: 18,
    sandboxTaskIds: [
      's3-whoami-priv',
      's3-hidden-notes',
      's3-leaked-ini',
      's3-attrib-lockdown',
      's3-icacls-check',
      's3-service-enum',
      's3-service-privesc',
      's3-unquoted-path',
      's3-registry-run-key',
      's3-registry-persist',
      's3-schtasks-persist',
      's3-net-user-enum',
      's3-net-localgroup',
      's3-tasklist-hunt',
    ],
  },
  // Graded against a real, network-capable Docker container (server/src/reconSandbox)
  // scanning a second, shared, isolated "target" container on a private bridge
  // network - a real IP, real nmap/curl/smbclient output, not a simulation like
  // Session 3's scripted Windows shell. See server/src/routes/reconSandbox.ts.
  {
    sessionId: 'session-4',
    title: 'Network Reconnaissance & Enumeration',
    // quizTotal is 0 on purpose - the multiple-choice quiz was removed from
    // this session's labs in favor of all-practice tasks against the real
    // recon lab; quizId/s4-quiz is kept only so nothing breaks for whatever
    // rows already exist in quiz_progress from before this change.
    quizId: 's4-quiz',
    quizTotal: 0,
    secondaryId: 's4-fib',
    secondaryTotal: 14,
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

export const TOTAL_QUESTIONS = SESSION_DEFS.reduce(
  (sum, d) => sum + d.quizTotal + d.secondaryTotal + d.sandboxTaskIds.length,
  0,
)

/** Looks up which session a quiz/FIB/sandbox-task id belongs to, so a route
 *  can check that session's `sessions.visible` flag before accepting a
 *  progress-saving write - hiding a session was previously UI-only (the
 *  page just didn't render), which let a tab left open from before the hide
 *  (or a direct API call) keep banking points the whole time it was
 *  supposedly hidden. */
export function sessionIdForQuiz(quizId: string): string | undefined {
  return SESSION_DEFS.find((d) => d.quizId === quizId)?.sessionId
}
export function sessionIdForFib(fibId: string): string | undefined {
  return SESSION_DEFS.find((d) => d.secondaryId === fibId)?.sessionId
}
export function sessionIdForTask(taskId: string): string | undefined {
  return SESSION_DEFS.find((d) => d.sandboxTaskIds.includes(taskId))?.sessionId
}

export interface QuizRow {
  user_id: string
  quiz_id: string
  correct: Record<number, boolean | null>
}
export interface FibRow {
  user_id: string
  fib_id: string
  correct: Record<number, boolean | null>
}
export interface TaskCompletionRow {
  user_id: string
  task_id: string
}

function countCorrect(correct: Record<number, boolean | null>, cap: number) {
  return Math.min(Object.values(correct).filter((v) => v === true).length, cap)
}

/** Total questions answered correctly across every session in SESSION_DEFS,
 *  for one student - the raw point count backing the leaderboard.
 *  `taskRows` defaults to [] so existing callers that don't care about
 *  sandbox tasks don't need to change. */
export function scoreStudentPoints(
  quizRows: QuizRow[],
  fibRows: FibRow[],
  userId: string,
  taskRows: TaskCompletionRow[] = [],
): number {
  let done = 0
  const completedTaskIds = new Set(taskRows.filter((r) => r.user_id === userId).map((r) => r.task_id))
  for (const def of SESSION_DEFS) {
    const quizRow = quizRows.find((r) => r.user_id === userId && r.quiz_id === def.quizId)
    const fibRow = fibRows.find((r) => r.user_id === userId && r.fib_id === def.secondaryId)
    done += countCorrect(quizRow?.correct ?? {}, def.quizTotal)
    done += countCorrect(fibRow?.correct ?? {}, def.secondaryTotal)
    done += def.sandboxTaskIds.filter((id) => completedTaskIds.has(id)).length
  }
  return done
}

/** Single 0-100 score for one student: `scoreStudentPoints` as a percentage
 *  of the total question count. Used by per-instructor aggregate stats. */
export function scoreStudent(
  quizRows: QuizRow[],
  fibRows: FibRow[],
  userId: string,
  taskRows: TaskCompletionRow[] = [],
): number {
  const done = scoreStudentPoints(quizRows, fibRows, userId, taskRows)
  return TOTAL_QUESTIONS ? Math.round((done / TOTAL_QUESTIONS) * 100) : 0
}
