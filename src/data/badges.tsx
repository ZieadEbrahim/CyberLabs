import type { LucideIcon } from 'lucide-react'
import { Flame, Sparkles, Crown, Footprints, Trophy } from 'lucide-react'

export interface BadgeContext {
  /** Longest streak ever reached, not the current one - a badge earned once
   *  stays earned even after the streak later breaks. */
  streakLongest: number
  completedCount: number
  /** Total sessions currently available (SESSION_PROGRESS.length) - "Course
   *  Complete" scales with this instead of a number hardcoded to whatever
   *  the session count happened to be when the badge was written. */
  totalSessions: number
}

export interface BadgeDef {
  key: string
  label: string
  description: string
  icon: LucideIcon
  earned: (ctx: BadgeContext) => boolean
}

// Only one session exists today - "halfway"/"pass N of 4" style badges from
// before Sessions 2-4 were retired are gone (they'd be permanently
// unearnable now). Add milestone badges back here as more sessions ship.
export const BADGES: BadgeDef[] = [
  { key: 'streak-3', label: 'Spark', description: 'Reach a 3-day streak', icon: Flame, earned: (c) => c.streakLongest >= 3 },
  { key: 'streak-7', label: 'On Fire', description: 'Reach a 7-day streak', icon: Sparkles, earned: (c) => c.streakLongest >= 7 },
  { key: 'streak-30', label: 'Unstoppable', description: 'Reach a 30-day streak', icon: Crown, earned: (c) => c.streakLongest >= 30 },
  { key: 'first-session', label: 'First Blood', description: 'Pass your first session', icon: Footprints, earned: (c) => c.completedCount >= 1 },
  { key: 'all-sessions', label: 'Course Complete', description: 'Pass every available session', icon: Trophy, earned: (c) => c.completedCount >= c.totalSessions },
]
