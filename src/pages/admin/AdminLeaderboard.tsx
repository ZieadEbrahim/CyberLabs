import { useEffect, useState } from 'react'
import { Trophy } from 'lucide-react'
import { apiGet, ApiError } from '@/lib/api'
import { cn } from '@/lib/utils'
import type { LeaderboardEntry, Group } from '@/types/api'

export default function AdminLeaderboard() {
  const [groups, setGroups] = useState<Pick<Group, 'id' | 'name'>[]>([])
  const [groupId, setGroupId] = useState('all')
  const [entries, setEntries] = useState<LeaderboardEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    apiGet<Pick<Group, 'id' | 'name'>[]>('/groups')
      .then(setGroups)
      .catch(() => {})
  }, [])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    apiGet<LeaderboardEntry[]>(`/leaderboard?groupId=${encodeURIComponent(groupId)}`)
      .then((data) => {
        if (!cancelled) setEntries(data)
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof ApiError ? err.message : 'Something went wrong.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [groupId])

  return (
    <div className="flex flex-col gap-5">
      <div className="font-display text-2xl font-bold text-ink">Leaderboard</div>

      <label className="flex w-fit flex-col gap-1.5 text-sm text-ink">
        Filter
        <select
          value={groupId}
          onChange={(e) => setGroupId(e.target.value)}
          className="rounded-lg border border-line bg-well px-3.5 py-2.5 text-sm text-ink focus:border-transparent focus:outline focus:outline-2 focus:outline-net"
        >
          <option value="all">All groups</option>
          {groups.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </select>
      </label>

      {error && <div className="text-sm text-redx">{error}</div>}

      {!loading && entries.length === 0 ? (
        <p className="text-sm text-muted">No students to rank yet.</p>
      ) : (
        <div className="overflow-hidden rounded-xl border border-line">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="bg-surface2 text-muted">
                <th className="px-4 py-2.5 text-left font-mono text-xs uppercase">Rank</th>
                <th className="px-4 py-2.5 text-left font-mono text-xs uppercase">Student</th>
                <th className="px-4 py-2.5 text-right font-mono text-xs uppercase">Points</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((e) => (
                <tr key={e.rank} className="border-t border-line">
                  <td className="px-4 py-2.5 font-mono text-muted">
                    {e.rank <= 3 ? (
                      <span className={cn('inline-flex items-center gap-1.5', e.rank === 1 && 'text-amberx')}>
                        <Trophy aria-hidden="true" className="h-3.5 w-3.5" /> {e.rank}
                      </span>
                    ) : (
                      e.rank
                    )}
                  </td>
                  <td className="px-4 py-2.5 text-ink">{e.label}</td>
                  <td className="px-4 py-2.5 text-right font-mono text-net">{e.points} pts</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
