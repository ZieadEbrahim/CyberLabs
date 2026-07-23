import { useEffect, useState, type FormEvent } from 'react'
import { Navigate } from 'react-router-dom'
import { Plus, Trash2 } from 'lucide-react'
import { apiGet, apiPost, apiDelete, ApiError } from '@/lib/api'
import { useAuth } from '@/contexts/AuthContext'
import { formatLastLogin } from '@/lib/utils'
import type { Instructor } from '@/types/api'

export default function AdminInstructors() {
  const { role, user } = useAuth()
  const [instructors, setInstructors] = useState<Instructor[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [email, setEmail] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [newRole, setNewRole] = useState<'admin' | 'super_admin'>('admin')
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [deleting, setDeleting] = useState<string | null>(null)

  async function load() {
    setLoading(true)
    setError(null)
    try {
      const data = await apiGet<Instructor[]>('/admin/accounts/instructors')
      setInstructors(data)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  // super_admin only - a regular admin landing here (e.g. a stale link) is
  // bounced silently, same philosophy as RequireAdmin's own redirect.
  if (role !== 'super_admin') {
    return <Navigate to="/admin/overview" replace />
  }

  async function onCreate(e: FormEvent) {
    e.preventDefault()
    setFormError(null)
    setSubmitting(true)
    try {
      await apiPost('/admin/accounts/instructors', { email, password, username, role: newRole })
      setEmail('')
      setUsername('')
      setPassword('')
      setNewRole('admin')
      load()
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : 'Something went wrong.')
    } finally {
      setSubmitting(false)
    }
  }

  async function remove(instructor: Instructor) {
    if (!window.confirm(`Delete ${instructor.email}'s account? This can't be undone.`)) return
    setDeleting(instructor.id)
    setError(null)
    try {
      await apiDelete(`/admin/accounts/${instructor.id}`)
      load()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong.')
    } finally {
      setDeleting(null)
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="font-display text-2xl font-bold text-ink">Instructors</div>

      <form onSubmit={onCreate} className="flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1.5 text-sm text-ink">
          Email
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-56 rounded-lg border border-line bg-well px-3.5 py-2.5 text-sm text-ink focus:border-transparent focus:outline focus:outline-2 focus:outline-net"
          />
        </label>
        <label className="flex flex-col gap-1.5 text-sm text-ink">
          Username
          <input
            type="text"
            required
            value={username}
            onChange={(e) => setUsername(e.target.value.toLowerCase())}
            className="w-40 rounded-lg border border-line bg-well px-3.5 py-2.5 font-mono text-sm text-ink focus:border-transparent focus:outline focus:outline-2 focus:outline-net"
          />
        </label>
        <label className="flex flex-col gap-1.5 text-sm text-ink">
          Password
          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-40 rounded-lg border border-line bg-well px-3.5 py-2.5 text-sm text-ink focus:border-transparent focus:outline focus:outline-2 focus:outline-net"
          />
        </label>
        <label className="flex flex-col gap-1.5 text-sm text-ink">
          Role
          <select
            value={newRole}
            onChange={(e) => setNewRole(e.target.value as 'admin' | 'super_admin')}
            className="rounded-lg border border-line bg-well px-3.5 py-2.5 text-sm text-ink focus:border-transparent focus:outline focus:outline-2 focus:outline-net"
          >
            <option value="admin">Admin</option>
            <option value="super_admin">Super Admin</option>
          </select>
        </label>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-1.5 rounded-lg bg-net px-4 py-2.5 font-display text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-45"
        >
          <Plus aria-hidden="true" className="h-4 w-4" /> {submitting ? 'Creating…' : 'Create instructor'}
        </button>
      </form>
      {formError && <div className="text-sm text-redx">{formError}</div>}
      {error && <div className="text-sm text-redx">{error}</div>}

      {!loading && instructors.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-line">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="bg-surface2 text-muted">
                <th className="px-4 py-2.5 text-left font-mono text-xs uppercase">Instructor</th>
                <th className="px-4 py-2.5 text-left font-mono text-xs uppercase">Role</th>
                <th className="px-4 py-2.5 text-right font-mono text-xs uppercase">Groups</th>
                <th className="px-4 py-2.5 text-right font-mono text-xs uppercase">Students</th>
                <th className="px-4 py-2.5 text-right font-mono text-xs uppercase">Avg</th>
                <th className="px-4 py-2.5 text-right font-mono text-xs uppercase">Last Login</th>
                <th className="px-4 py-2.5" />
              </tr>
            </thead>
            <tbody>
              {instructors.map((instr) => (
                <tr key={instr.id} className="border-t border-line">
                  <td className="px-4 py-2.5 text-ink">
                    <div>{instr.username || instr.email}</div>
                    <div className="font-mono text-xs text-muted">{instr.email}</div>
                  </td>
                  <td className="px-4 py-2.5 font-mono text-xs text-muted">{instr.role}</td>
                  <td className="px-4 py-2.5 text-right font-mono text-ink">{instr.group_count}</td>
                  <td className="px-4 py-2.5 text-right font-mono text-ink">{instr.student_count}</td>
                  <td className="px-4 py-2.5 text-right font-mono text-net">{instr.avg_pct}%</td>
                  <td className="px-4 py-2.5 text-right font-mono text-xs text-muted">{formatLastLogin(instr.last_login)}</td>
                  <td className="px-4 py-2.5 text-right">
                    {instr.role !== 'super_admin' && instr.id !== user?.id && (
                      <button
                        onClick={() => remove(instr)}
                        disabled={deleting === instr.id}
                        title="Delete this instructor's account"
                        className="rounded-xl border border-line p-1.5 text-muted transition hover:border-redx hover:text-redx disabled:opacity-45"
                      >
                        <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
