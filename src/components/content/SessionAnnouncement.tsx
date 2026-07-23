import { Pin } from 'lucide-react'
import { useSessionAnnouncement } from '@/hooks/useSessionAnnouncement'

/** Pinned banner for an instructor's group-scoped note on a session -
 *  renders nothing at all if there's no announcement, so most students
 *  never see this take up any space. */
export default function SessionAnnouncement({ sessionId }: { sessionId: string }) {
  const { content, loading } = useSessionAnnouncement(sessionId)
  if (loading || !content) return null

  return (
    <div className="mx-auto mt-5 max-w-[900px] px-5.5">
      <div className="flex items-start gap-3 rounded-md border border-amberx/40 bg-amberx/8 p-4">
        <Pin aria-hidden="true" className="mt-0.5 h-4 w-4 flex-none text-amberx" />
        <div>
          <div className="font-mono text-[11px] uppercase tracking-wider text-amberx">Note from your instructor</div>
          <p className="mt-1 whitespace-pre-wrap text-sm text-ink">{content}</p>
        </div>
      </div>
    </div>
  )
}
