export interface AuthUser {
  id: string
  email: string
}

export interface Profile {
  id: string
  email: string
  display_name: string | null
  username: string | null
  role: 'student' | 'admin' | 'super_admin'
  group_id: string | null
  last_login: string | null
  created_at: string
  /** Only populated on the admin student list - your own /auth/me profile
   *  doesn't need it since an unverified user can't log in in the first place. */
  email_verified?: boolean
}

export interface Group {
  id: string
  name: string
  code: string
  admin_id: string
  /** Only populated in the super_admin list view - the owning admin's
   *  username (or email if they have none). */
  admin_label?: string
}

export interface QuizProgressRow {
  quiz_id: string
  picks: Record<number, number>
  correct: Record<number, boolean | null>
}

export interface FibProgressRow {
  fib_id: string
  values: Record<number, string>
  correct: Record<number, boolean | null>
}

export interface AdminQuizProgressRow extends QuizProgressRow {
  user_id: string
}

export interface AdminFibProgressRow extends FibProgressRow {
  user_id: string
}

export interface SessionRow {
  id: string
  title: string
  visible: boolean
}

export interface LeaderboardEntry {
  rank: number
  label: string
  points: number
  total: number
}

export interface SessionNoteResponse {
  content: string
}

export interface GroupAnnouncementResponse {
  content: string
}

export interface GroupResource {
  id: string
  title: string
  content: string
}

export interface Instructor {
  id: string
  email: string
  username: string | null
  display_name: string | null
  role: 'admin' | 'super_admin'
  group_count: number
  student_count: number
  avg_pct: number
  last_login: string | null
  created_at: string
}
