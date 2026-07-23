import { Router } from 'express'
import { pool } from '../db.ts'
import { requireAuth, type AuthedRequest } from '../middleware/auth.ts'

export const notesRouter = Router()
notesRouter.use(requireAuth)

// Private per-student scratchpad. Every query is scoped to req.userId from
// the auth middleware - there is no route that accepts or queries another
// user's id, so this is private by construction (not even an admin route
// reads this table anywhere in the codebase).
notesRouter.get('/:sessionId', async (req: AuthedRequest, res) => {
  const [rows] = await pool.query('SELECT content FROM session_notes WHERE user_id = :userId AND session_id = :sessionId', {
    userId: req.userId,
    sessionId: req.params.sessionId,
  })
  const row = (rows as Array<{ content: string }>)[0]
  res.json({ content: row?.content ?? '' })
})

notesRouter.put('/:sessionId', async (req: AuthedRequest, res) => {
  const { content } = req.body ?? {}
  await pool.query(
    `INSERT INTO session_notes (user_id, session_id, content)
     VALUES (:userId, :sessionId, :content)
     ON DUPLICATE KEY UPDATE content = :content, updated_at = NOW()`,
    {
      userId: req.userId,
      sessionId: req.params.sessionId,
      content: typeof content === 'string' ? content : '',
    },
  )
  res.json({ ok: true })
})
