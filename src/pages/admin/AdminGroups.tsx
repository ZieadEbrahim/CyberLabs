import { useEffect, useState, type FormEvent } from 'react'
import { useOutletContext } from 'react-router-dom'
import { Copy, Check, Plus, ChevronDown, Pin, Trash2, BookOpen } from 'lucide-react'
import { apiGet, apiPost, apiPut, apiDelete, ApiError } from '@/lib/api'
import { useAuth } from '@/contexts/AuthContext'
import { cn } from '@/lib/utils'
import type { AdminOutletContext } from './AdminLayout'
import type { GroupAnnouncementResponse, GroupResource, SessionRow } from '@/types/api'

function AnnouncementEditor({ groupId, sessionId }: { groupId: string; sessionId: string }) {
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (!sessionId) return
    let cancelled = false
    setLoading(true)
    setSaved(false)
    apiGet<GroupAnnouncementResponse>(`/admin/groups/${groupId}/announcements/${sessionId}`)
      .then((data) => {
        if (!cancelled) setContent(data.content)
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [groupId, sessionId])

  async function onSave() {
    setSaving(true)
    setSaved(false)
    try {
      await apiPut(`/admin/groups/${groupId}/announcements/${sessionId}`, { content })
      setSaved(true)
    } catch {
      // best-effort - the textarea keeps whatever was typed either way
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <div className="flex items-center gap-2 font-mono text-xs text-muted">
        <Pin aria-hidden="true" className="h-3.5 w-3.5" /> Note shown to this group's students on this session
      </div>
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        disabled={loading}
        placeholder="e.g. Skip question 4, we're covering that live on Thursday."
        rows={3}
        className="mt-2.5 w-full resize-y rounded-lg border border-line bg-well px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:border-transparent focus:outline focus:outline-2 focus:outline-net disabled:opacity-60"
      />
      <div className="mt-2 flex items-center gap-3">
        <button
          onClick={onSave}
          disabled={saving || loading}
          className="rounded-lg bg-net px-3.5 py-1.5 font-display text-xs font-semibold text-white transition hover:brightness-110 disabled:opacity-45"
        >
          {saving ? 'Saving…' : 'Save'}
        </button>
        {saved && <span className="font-mono text-xs text-greenx">Saved</span>}
      </div>
    </div>
  )
}

function ResourcesEditor({ groupId, sessionId }: { groupId: string; sessionId: string }) {
  const [resources, setResources] = useState<GroupResource[]>([])
  const [loading, setLoading] = useState(true)
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  function load() {
    if (!sessionId) return
    setLoading(true)
    apiGet<GroupResource[]>(`/admin/groups/${groupId}/resources/${sessionId}`)
      .then(setResources)
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  useEffect(load, [groupId, sessionId])

  async function onAdd(e: FormEvent) {
    e.preventDefault()
    if (!title.trim() || !content.trim()) return
    setSubmitting(true)
    try {
      await apiPost(`/admin/groups/${groupId}/resources/${sessionId}`, { title, content })
      setTitle('')
      setContent('')
      load()
    } catch {
      // best-effort
    } finally {
      setSubmitting(false)
    }
  }

  async function onDelete(resourceId: string) {
    setDeleteError(null)
    setDeletingId(resourceId)
    try {
      await apiDelete(`/admin/groups/${groupId}/resources/${resourceId}`)
      load()
    } catch (err) {
      setDeleteError(err instanceof ApiError ? err.message : 'Failed to delete resource.')
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="mt-5 border-t border-line pt-4">
      <div className="flex items-center gap-2 font-mono text-xs text-muted">
        <BookOpen aria-hidden="true" className="h-3.5 w-3.5" /> Extra resources for this group on this session
      </div>
      {!loading && resources.length > 0 && (
        <div className="mt-2.5 flex flex-col gap-1.5">
          {resources.map((r) => (
            <div key={r.id} className="flex items-start gap-2.5 rounded-lg border border-line bg-well px-3 py-2">
              <div className="min-w-0 flex-1">
                <div className="text-sm text-ink">{r.title}</div>
                <div className="mt-0.5 truncate text-xs text-muted">{r.content}</div>
              </div>
              <button
                onClick={() => onDelete(r.id)}
                disabled={deletingId === r.id}
                title="Delete this resource"
                className="flex-none rounded-lg p-1 text-muted transition hover:text-redx disabled:opacity-45"
              >
                <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
      {deleteError && <div className="mt-2 text-xs text-redx">{deleteError}</div>}
      <form onSubmit={onAdd} className="mt-2.5 flex flex-wrap items-end gap-2.5">
        <label className="flex flex-col gap-1 text-xs text-muted">
          Title
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Extra reading on subnetting"
            className="w-52 rounded-lg border border-line bg-well px-3 py-1.5 text-sm text-ink focus:border-transparent focus:outline focus:outline-2 focus:outline-net"
          />
        </label>
        <label className="flex flex-1 flex-col gap-1 text-xs text-muted">
          Link or note
          <input
            type="text"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="A URL, or just a short note"
            className="w-full rounded-lg border border-line bg-well px-3 py-1.5 text-sm text-ink focus:border-transparent focus:outline focus:outline-2 focus:outline-net"
          />
        </label>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-1.5 rounded-lg bg-net px-3.5 py-2 font-display text-xs font-semibold text-white transition hover:brightness-110 disabled:opacity-45"
        >
          <Plus aria-hidden="true" className="h-3.5 w-3.5" /> Add
        </button>
      </form>
    </div>
  )
}

function GroupSessionPanel({ groupId, sessions }: { groupId: string; sessions: SessionRow[] }) {
  const [sessionId, setSessionId] = useState(sessions[0]?.id ?? '')

  return (
    <div className="border-t border-line px-4 py-3.5">
      <select
        value={sessionId}
        onChange={(e) => setSessionId(e.target.value)}
        className="rounded-lg border border-line bg-well px-3 py-2 text-sm text-ink focus:border-transparent focus:outline focus:outline-2 focus:outline-net"
      >
        {sessions.map((s) => (
          <option key={s.id} value={s.id}>
            {s.title}
          </option>
        ))}
      </select>
      <div className="mt-3.5">
        <AnnouncementEditor groupId={groupId} sessionId={sessionId} />
        <ResourcesEditor groupId={groupId} sessionId={sessionId} />
      </div>
    </div>
  )
}

export default function AdminGroups() {
  const { groups, students, sessions, reload } = useOutletContext<AdminOutletContext>()
  const { role } = useAuth()
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [expandedGroupId, setExpandedGroupId] = useState<string | null>(null)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      await apiPost('/admin/groups', { name: name.trim(), code: code.trim() || undefined })
      setName('')
      setCode('')
      reload()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong.')
    } finally {
      setSubmitting(false)
    }
  }

  function copyCode(group: { id: string; code: string }) {
    navigator.clipboard.writeText(group.code).then(
      () => {
        setCopiedId(group.id)
        setTimeout(() => setCopiedId((id) => (id === group.id ? null : id)), 1500)
      },
      () => {
        // Clipboard API can reject (denied permission, insecure context) -
        // fall back to a manual copy instead of the button silently doing nothing.
        window.prompt('Copy this group code:', group.code)
      },
    )
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="font-display text-2xl font-bold text-ink">Groups</div>
      <form onSubmit={onSubmit} className="flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1.5 text-sm text-ink">
          New group name
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Monday Evening Batch"
            className="w-64 rounded-lg border border-line bg-well px-3.5 py-2.5 text-sm text-ink focus:border-transparent focus:outline focus:outline-2 focus:outline-net"
          />
        </label>
        <label className="flex flex-col gap-1.5 text-sm text-ink">
          Custom code (optional)
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="auto-generated if empty"
            className="w-52 rounded-lg border border-line bg-well px-3.5 py-2.5 font-mono text-sm uppercase text-ink focus:border-transparent focus:outline focus:outline-2 focus:outline-net"
          />
        </label>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-1.5 rounded-lg bg-net px-4 py-2.5 font-display text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-45"
        >
          <Plus aria-hidden="true" className="h-4 w-4" /> {submitting ? 'Creating…' : 'Create group'}
        </button>
      </form>

      {error && <div className="text-sm text-redx">{error}</div>}

      {groups.length === 0 ? (
        <p className="text-sm text-muted">No groups yet - create one above and share its code with students.</p>
      ) : (
        <div className="flex flex-col gap-2.5">
          {groups.map((g) => {
            const count = students.filter((s) => s.group_id === g.id).length
            const isOpen = expandedGroupId === g.id
            return (
              <div key={g.id} className="rounded-xl border border-line bg-surface2">
                <div className="flex items-center gap-3 px-4 py-3">
                  <span className="flex-1 text-sm text-ink">{g.name}</span>
                  {role === 'super_admin' && g.admin_label && (
                    <span className="hidden font-mono text-xs text-muted sm:inline">{g.admin_label}</span>
                  )}
                  <span className="font-mono text-xs text-muted">
                    {count} student{count === 1 ? '' : 's'}
                  </span>
                  <button
                    onClick={() => copyCode(g)}
                    title="Copy join code"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 font-mono text-xs text-net transition hover:border-net"
                  >
                    {copiedId === g.id ? (
                      <Check aria-hidden="true" className="h-3.5 w-3.5" />
                    ) : (
                      <Copy aria-hidden="true" className="h-3.5 w-3.5" />
                    )}
                    {g.code}
                  </button>
                  <button
                    onClick={() => setExpandedGroupId(isOpen ? null : g.id)}
                    title="Session notes for this group"
                    className="rounded-xl border border-line p-1.5 text-muted transition hover:border-net hover:text-net"
                  >
                    <ChevronDown aria-hidden="true" className={cn('h-4 w-4 transition-transform', isOpen && 'rotate-180')} />
                  </button>
                </div>
                {isOpen && <GroupSessionPanel groupId={g.id} sessions={sessions} />}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
