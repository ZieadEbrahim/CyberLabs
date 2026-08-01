import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import Layout from '@/components/layout/Layout'
import DataTable from '@/components/content/DataTable'
import OsiStack from '@/components/content/OsiStack'
import { useSessionAnnouncement } from '@/hooks/useSessionAnnouncement'
import { useGroupResources } from '@/hooks/useGroupResources'
import { useSessionVisibility } from '@/hooks/useSessionVisibility'
import { useAuth } from '@/contexts/AuthContext'
import { apiGet, apiPost, apiPut, apiDelete } from '@/lib/api'
import { ArrowUpRight, Pin, BookOpen, Trash2, Settings2, Radio } from 'lucide-react'
import { PORT_TABLE, LINUX_COMMANDS_TABLE, CHMOD_NUMERIC_TABLE, WINDOWS_COMMANDS_TABLE, RECON_TOOLS_TABLE, RECON_METHODOLOGY_TABLE } from '@/data/resources'
import SessionUnavailable from '@/components/content/SessionUnavailable'
import PageLoader from '@/components/layout/PageLoader'
import type { Group, GroupAnnouncementResponse, GroupResource } from '@/types/api'

const SESSION_TITLES: Record<string, string> = {
  'session-1': 'Session 1 · Introduction to Networking',
  'session-2': 'Session 2 · Linux Fundamentals & Core Command Line',
  'session-3': 'Session 3 · Windows Fundamentals & Privilege Escalation',
  'session-4': 'Session 4 · Network Reconnaissance & Enumeration',
}

/** Built-in cheat sheets per session. Add a new branch here (keyed by
 *  session id) whenever a future session should get its own reference
 *  tables. */
function BuiltInResources({ sessionId }: { sessionId: string }) {
  if (sessionId === 'session-1') {
    return (
      <>
        <div className="rounded-xl border border-line bg-surface2 p-5.5">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <h2 className="font-display text-lg text-net">Ports & Common Services</h2>
            <Link
              to="/session-1?jump=19"
              className="inline-flex items-center gap-1 rounded-full border border-line px-2.5 py-1 font-mono text-[11px] text-muted no-underline transition hover:border-net hover:text-net"
            >
              Open in session <ArrowUpRight aria-hidden="true" className="h-3 w-3" />
            </Link>
          </div>
          <DataTable headers={['Port', 'Service', "What it's for"]} rows={PORT_TABLE} />
        </div>

        <div className="rounded-xl border border-line bg-surface2 p-5.5">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <h2 className="font-display text-lg text-net">The OSI Model</h2>
            <Link
              to="/session-1?jump=3"
              className="inline-flex items-center gap-1 rounded-full border border-line px-2.5 py-1 font-mono text-[11px] text-muted no-underline transition hover:border-net hover:text-net"
            >
              Open in session <ArrowUpRight aria-hidden="true" className="h-3 w-3" />
            </Link>
          </div>
          <OsiStack />
        </div>
      </>
    )
  }
  if (sessionId === 'session-2') {
    return (
      <>
        <div className="rounded-xl border border-line bg-surface2 p-5.5">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <h2 className="font-display text-lg text-net">Common Commands</h2>
            <Link
              to="/session-2?jump=2"
              className="inline-flex items-center gap-1 rounded-full border border-line px-2.5 py-1 font-mono text-[11px] text-muted no-underline transition hover:border-net hover:text-net"
            >
              Open in session <ArrowUpRight aria-hidden="true" className="h-3 w-3" />
            </Link>
          </div>
          <DataTable headers={['Command', "What it's for"]} rows={LINUX_COMMANDS_TABLE} />
        </div>

        <div className="rounded-xl border border-line bg-surface2 p-5.5">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <h2 className="font-display text-lg text-net">chmod Quick Reference</h2>
            <Link
              to="/session-2?jump=20"
              className="inline-flex items-center gap-1 rounded-full border border-line px-2.5 py-1 font-mono text-[11px] text-muted no-underline transition hover:border-net hover:text-net"
            >
              Open in session <ArrowUpRight aria-hidden="true" className="h-3 w-3" />
            </Link>
          </div>
          <DataTable headers={['Command', 'Meaning']} rows={CHMOD_NUMERIC_TABLE} />
        </div>
      </>
    )
  }
  if (sessionId === 'session-3') {
    return (
      <div className="rounded-xl border border-line bg-surface2 p-5.5">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <h2 className="font-display text-lg text-net">Windows Command Quick Reference</h2>
          <Link
            to="/session-3?jump=13"
            className="inline-flex items-center gap-1 rounded-full border border-line px-2.5 py-1 font-mono text-[11px] text-muted no-underline transition hover:border-net hover:text-net"
          >
            Open in session <ArrowUpRight aria-hidden="true" className="h-3 w-3" />
          </Link>
        </div>
        <DataTable headers={['Command', "What it's for"]} rows={WINDOWS_COMMANDS_TABLE} />
      </div>
    )
  }
  if (sessionId === 'session-4') {
    return (
      <>
        <div className="rounded-xl border border-line bg-surface2 p-5.5">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <h2 className="font-display text-lg text-net">Recon Tool Quick Reference</h2>
            <Link
              to="/session-4?jump=8"
              className="inline-flex items-center gap-1 rounded-full border border-line px-2.5 py-1 font-mono text-[11px] text-muted no-underline transition hover:border-net hover:text-net"
            >
              Open in session <ArrowUpRight aria-hidden="true" className="h-3 w-3" />
            </Link>
          </div>
          <DataTable headers={['Command', "What it's for"]} rows={RECON_TOOLS_TABLE} />
        </div>

        <div className="rounded-xl border border-line bg-surface2 p-5.5">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <h2 className="font-display text-lg text-net">Recon Methodology, Stage by Stage</h2>
            <Link
              to="/session-4?jump=1"
              className="inline-flex items-center gap-1 rounded-full border border-line px-2.5 py-1 font-mono text-[11px] text-muted no-underline transition hover:border-net hover:text-net"
            >
              Open in session <ArrowUpRight aria-hidden="true" className="h-3 w-3" />
            </Link>
          </div>
          <DataTable headers={['Stage', 'What it covers']} rows={RECON_METHODOLOGY_TABLE} />
        </div>
      </>
    )
  }
  return null
}

function InstructorPanel({ sessionId }: { sessionId: string }) {
  const [groups, setGroups] = useState<Pick<Group, 'id' | 'name'>[]>([])
  const [groupId, setGroupId] = useState('')
  const [note, setNote] = useState('')
  const [noteLoading, setNoteLoading] = useState(false)
  const [noteSaving, setNoteSaving] = useState(false)
  const [broadcasting, setBroadcasting] = useState(false)
  const [broadcastDone, setBroadcastDone] = useState(false)
  const [resources, setResources] = useState<GroupResource[]>([])
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')

  useEffect(() => {
    apiGet<Pick<Group, 'id' | 'name'>[]>('/admin/groups')
      .then((data) => {
        setGroups(data)
        setGroupId((current) => current || data[0]?.id || '')
      })
      .catch(() => {})
  }, [])

  function loadForGroup() {
    if (!groupId) return
    setNoteLoading(true)
    apiGet<GroupAnnouncementResponse>(`/admin/groups/${groupId}/announcements/${sessionId}`)
      .then((data) => setNote(data.content))
      .catch(() => {})
      .finally(() => setNoteLoading(false))
    apiGet<GroupResource[]>(`/admin/groups/${groupId}/resources/${sessionId}`)
      .then(setResources)
      .catch(() => {})
  }

  useEffect(loadForGroup, [groupId, sessionId])

  async function onSaveNote() {
    setNoteSaving(true)
    setBroadcastDone(false)
    try {
      await apiPut(`/admin/groups/${groupId}/announcements/${sessionId}`, { content: note })
    } catch {
      // best-effort
    } finally {
      setNoteSaving(false)
    }
  }

  async function onBroadcast() {
    setBroadcasting(true)
    setBroadcastDone(false)
    await Promise.all(
      groups.map((g) => apiPut(`/admin/groups/${g.id}/announcements/${sessionId}`, { content: note }).catch(() => {})),
    )
    setBroadcasting(false)
    setBroadcastDone(true)
  }

  async function onAddResource(e: FormEvent) {
    e.preventDefault()
    if (!title.trim() || !content.trim()) return
    await apiPost(`/admin/groups/${groupId}/resources/${sessionId}`, { title, content })
    setTitle('')
    setContent('')
    loadForGroup()
  }

  async function onDeleteResource(resourceId: string) {
    await apiDelete(`/admin/groups/${groupId}/resources/${resourceId}`)
    loadForGroup()
  }

  if (groups.length === 0) return null

  return (
    <div className="rounded-xl border border-net/40 bg-net/6 p-5.5">
      <h2 className="flex items-center gap-2 font-display text-lg text-net">
        <Settings2 aria-hidden="true" className="h-5 w-5" /> Manage This Session
      </h2>
      <p className="mt-1.5 text-sm text-muted">Add a note or extra resources for one of your groups - or broadcast the note to every group you own at once.</p>

      <select
        value={groupId}
        onChange={(e) => setGroupId(e.target.value)}
        className="mt-3.5 rounded-lg border border-line bg-well px-3 py-2 text-sm text-ink focus:border-transparent focus:outline focus:outline-2 focus:outline-net"
      >
        {groups.map((g) => (
          <option key={g.id} value={g.id}>
            {g.name}
          </option>
        ))}
      </select>

      <div className="mt-3.5 flex items-center gap-2 font-mono text-xs text-muted">
        <Pin aria-hidden="true" className="h-3.5 w-3.5" /> Note
      </div>
      <textarea
        value={note}
        onChange={(e) => {
          setNote(e.target.value)
          setBroadcastDone(false)
        }}
        disabled={noteLoading}
        placeholder="e.g. Skip question 4, we're covering that live on Thursday."
        rows={3}
        className="mt-2 w-full resize-y rounded-lg border border-line bg-well px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:border-transparent focus:outline focus:outline-2 focus:outline-net disabled:opacity-60"
      />
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <button
          onClick={onSaveNote}
          disabled={noteSaving || noteLoading}
          className="rounded-lg bg-net px-3.5 py-1.5 font-display text-xs font-semibold text-white transition hover:brightness-110 disabled:opacity-45"
        >
          {noteSaving ? 'Saving…' : `Save to ${groups.find((g) => g.id === groupId)?.name ?? 'this group'}`}
        </button>
        {groups.length > 1 && (
          <button
            onClick={onBroadcast}
            disabled={broadcasting || noteLoading}
            title="Save this exact note to every group you own"
            className="inline-flex items-center gap-1.5 rounded-lg border border-net px-3.5 py-1.5 font-display text-xs font-semibold text-net transition hover:bg-net/10 disabled:opacity-45"
          >
            <Radio aria-hidden="true" className="h-3.5 w-3.5" /> {broadcasting ? 'Sending…' : `Save to all ${groups.length} groups`}
          </button>
        )}
        {broadcastDone && <span className="font-mono text-xs text-greenx">Sent to all groups</span>}
      </div>

      <div className="mt-5 border-t border-line pt-4">
        <div className="flex items-center gap-2 font-mono text-xs text-muted">
          <BookOpen aria-hidden="true" className="h-3.5 w-3.5" /> Resources for {groups.find((g) => g.id === groupId)?.name ?? 'this group'}
        </div>
        {resources.length > 0 && (
          <div className="mt-2.5 flex flex-col gap-1.5">
            {resources.map((r) => (
              <div key={r.id} className="flex items-start gap-2.5 rounded-lg border border-line bg-well px-3 py-2">
                <div className="min-w-0 flex-1">
                  <div className="text-sm text-ink">{r.title}</div>
                  <div className="mt-0.5 truncate text-xs text-muted">{r.content}</div>
                </div>
                <button
                  onClick={() => onDeleteResource(r.id)}
                  title="Delete this resource"
                  className="flex-none rounded-lg p-1 text-muted transition hover:text-redx"
                >
                  <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
        <form onSubmit={onAddResource} className="mt-2.5 flex flex-wrap items-end gap-2.5">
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
            className="rounded-lg bg-net px-3.5 py-2 font-display text-xs font-semibold text-white transition hover:brightness-110"
          >
            Add
          </button>
        </form>
      </div>
    </div>
  )
}

function StudentAnnouncement({ sessionId }: { sessionId: string }): ReactNode {
  const { content, loading } = useSessionAnnouncement(sessionId)
  if (loading || !content) return null
  return (
    <div className="flex items-start gap-3 rounded-md border border-amberx/40 bg-amberx/8 p-4">
      <Pin aria-hidden="true" className="mt-0.5 h-4 w-4 flex-none text-amberx" />
      <div>
        <div className="font-mono text-[11px] uppercase tracking-wider text-amberx">Note from your instructor</div>
        <p className="mt-1 whitespace-pre-wrap text-sm text-ink">{content}</p>
      </div>
    </div>
  )
}

function StudentResources({ sessionId }: { sessionId: string }): ReactNode {
  const { resources, loading } = useGroupResources(sessionId)
  if (loading || resources.length === 0) return null
  return (
    <div className="rounded-xl border border-line bg-surface2 p-5.5">
      <h2 className="flex items-center gap-2 font-display text-lg text-net">
        <BookOpen aria-hidden="true" className="h-5 w-5" /> From Your Instructor
      </h2>
      <div className="mt-3.5 flex flex-col gap-2">
        {resources.map((r) => (
          <div key={r.id} className="rounded-lg border border-line bg-well px-3.5 py-2.5">
            <div className="text-sm text-ink">{r.title}</div>
            <div className="mt-0.5 text-xs text-muted">
              {/^https?:\/\//.test(r.content) ? (
                <a href={r.content} target="_blank" rel="noopener noreferrer" className="text-net underline underline-offset-2">
                  {r.content}
                </a>
              ) : (
                r.content
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function ResourceSessionPage() {
  const { sessionId = '' } = useParams<{ sessionId: string }>()
  const { role } = useAuth()
  const title = SESSION_TITLES[sessionId] ?? 'Resources'
  const { isVisible, loading: visibilityLoading } = useSessionVisibility()

  if (visibilityLoading) {
    return (
      <Layout>
        <PageLoader />
      </Layout>
    )
  }

  if (!isVisible(sessionId) && role !== 'admin' && role !== 'super_admin') {
    return <SessionUnavailable sessionLabel={title} />
  }

  return (
    <Layout sessionLabel="Resources">
      <div className="mx-auto max-w-[900px] px-5.5 pt-14 pb-16">
        <Link to="/resources" className="font-mono text-xs text-muted no-underline hover:text-net">
          ← All resources
        </Link>
        <div className="mt-3 font-mono text-xs uppercase tracking-[2.5px] text-muted"># Resources</div>
        <h1 className="mt-2.5 mb-6 font-display text-3xl font-bold">{title}</h1>

        <div className="flex flex-col gap-5">
          {(role === 'admin' || role === 'super_admin') && <InstructorPanel sessionId={sessionId} />}
          <StudentAnnouncement sessionId={sessionId} />
          <StudentResources sessionId={sessionId} />
          <BuiltInResources sessionId={sessionId} />
        </div>
      </div>
    </Layout>
  )
}
