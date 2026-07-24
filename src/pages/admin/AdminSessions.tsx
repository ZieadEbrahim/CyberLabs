import { useState, type FormEvent } from 'react'
import { useOutletContext } from 'react-router-dom'
import { Eye, EyeOff, Plus, Trash2 } from 'lucide-react'
import { apiPatch, apiPost, apiDelete, ApiError } from '@/lib/api'
import { useAuth } from '@/contexts/AuthContext'
import { cn } from '@/lib/utils'
import type { AdminOutletContext } from './AdminLayout'

export default function AdminSessions() {
  const { sessions, reload } = useOutletContext<AdminOutletContext>()
  const { role } = useAuth()
  const [pending, setPending] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [newId, setNewId] = useState('')
  const [newTitle, setNewTitle] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function toggle(row: { id: string; visible: boolean }) {
    setError(null)
    setPending(row.id)
    try {
      await apiPatch(`/sessions/${row.id}`, { visible: !row.visible })
      await reload()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to update session visibility.')
    } finally {
      setPending(null)
    }
  }

  async function onCreate(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      await apiPost('/sessions', { id: newId.trim(), title: newTitle.trim() })
      setNewId('')
      setNewTitle('')
      reload()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong.')
    } finally {
      setSubmitting(false)
    }
  }

  async function remove(id: string) {
    if (!window.confirm(`Delete session "${id}"? This can't be undone.`)) return
    setError(null)
    setDeletingId(id)
    try {
      await apiDelete(`/sessions/${id}`)
      await reload()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to delete session.')
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="font-display text-2xl font-bold text-ink">Sessions</div>
      <p className="max-w-[640px] text-sm text-muted">
        Hiding a session removes it from the Home page's session list and shows a "not available yet" placeholder if
        a student navigates to it directly. This is a soft hide only - the page's code still ships to every visitor.
        It's meant to keep casual students from stumbling onto something before it's ready, not to serve as real
        access control.
      </p>

      {role === 'super_admin' && (
        <form onSubmit={onCreate} className="flex flex-wrap items-end gap-3">
          <label className="flex flex-col gap-1.5 text-sm text-ink">
            New session id
            <input
              type="text"
              required
              value={newId}
              onChange={(e) => setNewId(e.target.value)}
              placeholder="e.g. session-5"
              className="w-48 rounded-lg border border-line bg-well px-3.5 py-2.5 font-mono text-sm text-ink focus:border-transparent focus:outline focus:outline-2 focus:outline-net"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm text-ink">
            Title
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="e.g. Cloud Security Basics"
              className="w-64 rounded-lg border border-line bg-well px-3.5 py-2.5 text-sm text-ink focus:border-transparent focus:outline focus:outline-2 focus:outline-net"
            />
          </label>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-1.5 rounded-lg bg-net px-4 py-2.5 font-display text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-45"
          >
            <Plus aria-hidden="true" className="h-4 w-4" /> {submitting ? 'Adding…' : 'Add session'}
          </button>
        </form>
      )}
      {error && <div className="text-sm text-redx">{error}</div>}

      <div className="flex flex-col gap-2.5">
        {sessions.map((s) => (
          <div key={s.id} className="flex items-center gap-3 rounded-xl border border-line bg-surface2 px-4 py-3">
            <span className="flex-1 text-sm text-ink">{s.title}</span>
            <span className={cn('font-mono text-xs', s.visible ? 'text-greenx' : 'text-muted')}>
              {s.visible ? 'Visible' : 'Hidden'}
            </span>
            <button
              onClick={() => toggle(s)}
              disabled={pending === s.id}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 font-mono text-xs text-muted transition hover:border-net hover:text-net disabled:opacity-45"
            >
              {s.visible ? <EyeOff aria-hidden="true" className="h-3.5 w-3.5" /> : <Eye aria-hidden="true" className="h-3.5 w-3.5" />}
              {s.visible ? 'Hide' : 'Show'}
            </button>
            {role === 'super_admin' && (
              <button
                onClick={() => remove(s.id)}
                disabled={deletingId === s.id}
                title="Delete this session"
                className="rounded-xl border border-line p-1.5 text-muted transition hover:border-redx hover:text-redx disabled:opacity-45"
              >
                <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
