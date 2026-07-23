import { Router, type Response, type NextFunction } from 'express'
import { pool } from '../db.ts'
import { requireAuth, requireAdmin, type AuthedRequest } from '../middleware/auth.ts'

export const sessionsRouter = Router()

// Curriculum structure (which sessions exist at all) is global, unlike the
// group-scoped data elsewhere — only super_admin adds/removes rows. Any
// admin can still toggle visibility (unchanged, see PATCH below).
function requireSuperAdmin(req: AuthedRequest, res: Response, next: NextFunction) {
  requireAdmin(req, res, () => {
    if (req.userRole !== 'super_admin') {
      res.status(403).json({ error: 'Forbidden' })
      return
    }
    next()
  })
}

sessionsRouter.get('/', requireAuth, async (_req, res) => {
  const [rows] = await pool.query('SELECT id, title, visible FROM sessions')
  // MySQL's TINYINT(1) comes back from mysql2 as a JS number (0/1), not a
  // boolean — cast explicitly so the API contract matches SessionRow.
  res.json((rows as Array<{ id: string; title: string; visible: number }>).map((r) => ({ ...r, visible: Boolean(r.visible) })))
})

sessionsRouter.post('/', requireSuperAdmin, async (req, res) => {
  const { id, title } = req.body ?? {}
  if (typeof id !== 'string' || !id.trim() || typeof title !== 'string' || !title.trim()) {
    res.status(400).json({ error: 'id and title are required.' })
    return
  }
  try {
    await pool.query('INSERT INTO sessions (id, title) VALUES (:id, :title)', { id: id.trim(), title: title.trim() })
    res.json({ id: id.trim(), title: title.trim(), visible: true })
  } catch (err) {
    const mysqlErr = err as { code?: string }
    if (mysqlErr.code === 'ER_DUP_ENTRY') {
      res.status(400).json({ error: 'A session with that id already exists.' })
      return
    }
    throw err
  }
})

sessionsRouter.delete('/:id', requireSuperAdmin, async (req, res) => {
  await pool.query('DELETE FROM sessions WHERE id = :id', { id: req.params.id })
  res.json({ ok: true })
})

sessionsRouter.patch('/:id', requireAdmin, async (req, res) => {
  const { visible } = req.body ?? {}
  if (typeof visible !== 'boolean') {
    res.status(400).json({ error: 'Invalid body' })
    return
  }
  await pool.query('UPDATE sessions SET visible = :visible, updated_at = NOW() WHERE id = :id', {
    visible,
    id: req.params.id,
  })
  res.json({ ok: true })
})
