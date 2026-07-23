import { useEffect, useState } from 'react'
import { Trophy } from 'lucide-react'
import { apiGet } from '@/lib/api'
import { useAuth } from '@/contexts/AuthContext'
import type { LeaderboardEntry, Group } from '@/types/api'

function useLeaderboard(groupIdParam: string) {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    apiGet<LeaderboardEntry[]>(`/leaderboard?groupId=${encodeURIComponent(groupIdParam)}`)
      .then((data) => {
        if (!cancelled) setEntries(data)
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [groupIdParam])

  return { entries, loading }
}

function LeaderboardRows({ entries, loading, myLabel }: { entries: LeaderboardEntry[]; loading: boolean; myLabel?: string | null }) {
  return (
    <div className="mt-4 flex flex-col gap-1.5">
      {!loading && entries.length === 0 && <p className="text-sm text-muted">No ranked activity yet.</p>}
      {entries.map((entry) => (
        <div
          key={entry.rank}
          className={`flex items-center gap-3 rounded-lg px-3 py-2 ${
            entry.label === myLabel ? 'border border-net bg-net/6' : ''
          }`}
        >
          <span className="flex w-7 flex-none items-center gap-1 font-mono text-xs text-muted">
            {entry.rank <= 3 && <Trophy aria-hidden="true" className="h-3.5 w-3.5 text-amberx" />}
            {entry.rank}
          </span>
          <span className="flex-1 truncate text-sm text-ink">{entry.label}</span>
          <span className="font-mono text-xs text-net">{entry.points} pts</span>
        </div>
      ))}
    </div>
  )
}

type Scope = 'mine' | 'all'

export default function ProfileLeaderboard() {
  const { profile, role } = useAuth()
  const hasGroup = Boolean(profile?.group_id)
  const myLabel = profile?.display_name || profile?.username
  // Only admin/super_admin can narrow to an arbitrary group (students are
  // limited to "my group" or "everyone" - enforced server-side too).
  const canFilterAnyGroup = role === 'admin' || role === 'super_admin'

  const [scope, setScope] = useState<Scope>(hasGroup ? 'mine' : 'all')
  const [groups, setGroups] = useState<Pick<Group, 'id' | 'name'>[]>([])
  const [filterGroupId, setFilterGroupId] = useState('all')

  useEffect(() => {
    if (!canFilterAnyGroup) return
    apiGet<Pick<Group, 'id' | 'name'>[]>('/groups')
      .then(setGroups)
      .catch(() => {})
  }, [canFilterAnyGroup])

  const groupIdParam = scope === 'mine' ? (hasGroup ? profile!.group_id! : 'all') : canFilterAnyGroup ? filterGroupId : 'all'
  const { entries, loading } = useLeaderboard(groupIdParam)

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-lg border border-line bg-well p-1">
          {hasGroup && (
            <button
              type="button"
              onClick={() => setScope('mine')}
              className={`rounded-md px-3.5 py-1.5 font-mono text-xs uppercase tracking-[1px] transition ${
                scope === 'mine' ? 'bg-net text-white' : 'text-muted hover:text-ink'
              }`}
            >
              My Group
            </button>
          )}
          <button
            type="button"
            onClick={() => setScope('all')}
            className={`rounded-md px-3.5 py-1.5 font-mono text-xs uppercase tracking-[1px] transition ${
              scope === 'all' ? 'bg-net text-white' : 'text-muted hover:text-ink'
            }`}
          >
            All Users
          </button>
        </div>

        {scope === 'all' && canFilterAnyGroup && (
          <select
            value={filterGroupId}
            onChange={(e) => setFilterGroupId(e.target.value)}
            className="rounded-lg border border-line bg-well px-3 py-2 text-sm text-ink focus:border-transparent focus:outline focus:outline-2 focus:outline-net"
          >
            <option value="all">All groups</option>
            {groups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
        )}
      </div>

      <div className="rounded-xl border border-line bg-surface2 p-5.5">
        <h3 className="font-mono text-xs uppercase tracking-[2px] text-muted">
          {scope === 'mine' ? '# MY GROUP' : '# ALL USERS'}
        </h3>
        <p className="mt-1.5 text-sm text-muted">
          {scope === 'mine'
            ? 'How you rank against classmates in your group.'
            : canFilterAnyGroup
              ? 'Ranked across everyone - filter to a specific group if you want.'
              : 'How you rank against everyone on CyberLabs.'}
        </p>
        <LeaderboardRows entries={entries} loading={loading} myLabel={myLabel} />
      </div>
    </div>
  )
}
