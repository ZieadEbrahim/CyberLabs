export interface RankTier {
  title: string
  /** Minimum percentage of total points needed to reach this tier. */
  minPct: number
}

// Percentage-based (not a fixed point count) so this stays meaningful as
// more sessions - and more total points - get added later, instead of
// everyone maxing out the top rank the moment a single session is added.
export const RANK_TIERS: RankTier[] = [
  { title: 'Newbie', minPct: 0 },
  { title: 'Script Kiddie', minPct: 15 },
  { title: 'Hacker', minPct: 35 },
  { title: 'Pro Hacker', minPct: 55 },
  { title: 'Elite Hacker', minPct: 75 },
  { title: 'Guru', minPct: 90 },
  { title: 'Omniscient', minPct: 100 },
]

export interface RankResult {
  title: string
  pct: number
  tierIndex: number
  /** undefined once at the top tier - there's nothing left to work toward. */
  next?: { title: string; pointsToNext: number }
}

export function getRank(earnedPoints: number, totalPoints: number): RankResult {
  const pct = totalPoints > 0 ? Math.round((earnedPoints / totalPoints) * 100) : 0
  let tierIndex = 0
  for (let i = 0; i < RANK_TIERS.length; i++) {
    if (pct >= RANK_TIERS[i].minPct) tierIndex = i
  }
  const nextTier = RANK_TIERS[tierIndex + 1]
  const next = nextTier
    ? { title: nextTier.title, pointsToNext: Math.max(0, Math.ceil((nextTier.minPct / 100) * totalPoints) - earnedPoints) }
    : undefined
  return { title: RANK_TIERS[tierIndex].title, pct, tierIndex, next }
}
