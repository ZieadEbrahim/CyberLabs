import { Router } from 'express'
import { pool } from '../db.ts'
import { requireAuth, type AuthedRequest } from '../middleware/auth.ts'

export const announcementsRouter = Router()
announcementsRouter.use(requireAuth)

// Student-facing read only - scoped to the caller's own group, looked up
// fresh (never trusted from the client). Writing is admin-only, ownership
// checked, and lives in groups.ts alongside the rest of group management.
announcementsRouter.get('/:sessionId', async (req: AuthedRequest, res) => {
  const [userRows] = await pool.query('SELECT group_id FROM users WHERE id = :id', { id: req.userId })
  const groupId = (userRows as Array<{ group_id: string | null }>)[0]?.group_id
  if (!groupId) {
    res.json({ content: '' })
    return
  }
  const [rows] = await pool.query(
    'SELECT content FROM session_group_notes WHERE group_id = :groupId AND session_id = :sessionId',
    { groupId, sessionId: req.params.sessionId },
  )
  const row = (rows as Array<{ content: string }>)[0]
  res.json({ content: row?.content ?? '' })
})
