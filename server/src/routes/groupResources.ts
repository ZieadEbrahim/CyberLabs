import { Router } from 'express'
import { pool } from '../db.ts'
import { requireAuth, type AuthedRequest } from '../middleware/auth.ts'

export const groupResourcesRouter = Router()
groupResourcesRouter.use(requireAuth)

// Student-facing read only - scoped to the caller's own group. Writing is
// admin-only, ownership checked, and lives in groups.ts alongside the rest
// of group management (same split as announcements.ts/session_group_notes).
groupResourcesRouter.get('/:sessionId', async (req: AuthedRequest, res) => {
  const [userRows] = await pool.query('SELECT group_id FROM users WHERE id = :id', { id: req.userId })
  const groupId = (userRows as Array<{ group_id: string | null }>)[0]?.group_id
  if (!groupId) {
    res.json([])
    return
  }
  const [rows] = await pool.query(
    'SELECT id, title, content FROM session_group_resources WHERE group_id = :groupId AND session_id = :sessionId ORDER BY created_at',
    { groupId, sessionId: req.params.sessionId },
  )
  res.json(rows)
})
