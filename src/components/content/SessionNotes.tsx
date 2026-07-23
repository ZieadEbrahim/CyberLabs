import { Lock } from 'lucide-react'
import { useSessionNotes } from '@/hooks/useSessionNotes'

/** Private per-student notes panel for a session - nobody else, including
 *  instructors and admins, can ever see this. See useSessionNotes.ts. */
export default function SessionNotes({ sessionId }: { sessionId: string }) {
  const { content, setContent, loading, saving } = useSessionNotes(sessionId)

  return (
    <div className="rounded-md border border-line bg-surface2 p-5.5">
      <div className="flex items-center gap-2 text-sm text-muted">
        <Lock aria-hidden="true" className="h-3.5 w-3.5" />
        Only you can see this - not your instructor, not an admin, nobody.
      </div>
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        disabled={loading}
        placeholder="Jot down anything you want to remember from this session..."
        rows={6}
        className="mt-3 w-full resize-y rounded-lg border border-line bg-well px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:border-transparent focus:outline focus:outline-2 focus:outline-net disabled:opacity-60"
      />
      <div className="mt-1.5 font-mono text-[11px] text-muted">{loading ? 'Loading…' : saving ? 'Saving…' : 'Saved'}</div>
    </div>
  )
}
