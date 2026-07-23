import crypto from 'node:crypto'
import { Router } from 'express'
import { pool } from '../db.ts'
import { requireAdmin, type AuthedRequest } from '../middleware/auth.ts'

export const groupsRouter = Router()
groupsRouter.use(requireAdmin)

// Unambiguous charset (no 0/O, 1/I/L) — codes are read aloud/typed by hand.
const CODE_CHARSET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
const CODE_LENGTH = 6

function generateCode() {
  let code = ''
  for (let i = 0; i < CODE_LENGTH; i++) {
    code += CODE_CHARSET[crypto.randomInt(CODE_CHARSET.length)]
  }
  return code
}

const CUSTOM_CODE_PATTERN = /^[A-Z0-9_]{3,32}$/

groupsRouter.post('/', async (req: AuthedRequest, res) => {
  const { name, code: requestedCode } = req.body ?? {}
  if (typeof name !== 'string' || !name.trim()) {
    res.status(400).json({ error: 'Group name is required.' })
    return
  }
  if (requestedCode !== undefined && typeof requestedCode !== 'string') {
    res.status(400).json({ error: 'Invalid code.' })
    return
  }

  const id = crypto.randomUUID()

  if (requestedCode && requestedCode.trim()) {
    const normalizedCode = requestedCode.trim().toUpperCase()
    if (!CUSTOM_CODE_PATTERN.test(normalizedCode)) {
      res.status(400).json({
        error: 'Codes must be 3-32 characters - uppercase letters, numbers, and underscores only.',
      })
      return
    }
    try {
      await pool.query('INSERT INTO student_groups (id, name, code, admin_id) VALUES (:id, :name, :code, :adminId)', {
        id,
        name: name.trim(),
        code: normalizedCode,
        adminId: req.userId,
      })
      res.json({ id, name: name.trim(), code: normalizedCode })
    } catch (err) {
      const mysqlErr = err as { code?: string }
      if (mysqlErr.code === 'ER_DUP_ENTRY') {
        res.status(400).json({ error: 'That code is already in use.' })
        return
      }
      throw err
    }
    return
  }

  // Collisions are ~1-in-887M per attempt (31^6) — a handful of retries is
  // just defensive, not expected to ever actually loop.
  for (let attempt = 0; attempt < 5; attempt++) {
    const code = generateCode()
    try {
      await pool.query('INSERT INTO student_groups (id, name, code, admin_id) VALUES (:id, :name, :code, :adminId)', {
        id,
        name: name.trim(),
        code,
        adminId: req.userId,
      })
      res.json({ id, name: name.trim(), code })
      return
    } catch (err) {
      const mysqlErr = err as { code?: string }
      if (mysqlErr.code !== 'ER_DUP_ENTRY') throw err
    }
  }
  res.status(500).json({ error: 'Could not generate a unique group code - try again.' })
})

groupsRouter.get('/', async (req: AuthedRequest, res) => {
  if (req.userRole === 'super_admin') {
    const [rows] = await pool.query(
      `SELECT g.id, g.name, g.code, g.admin_id,
              COALESCE(u.username, u.email) AS admin_label
       FROM student_groups g
       JOIN users u ON u.id = g.admin_id`,
    )
    res.json(rows)
    return
  }

  const [rows] = await pool.query('SELECT id, name, code, admin_id FROM student_groups WHERE admin_id = :adminId', {
    adminId: req.userId,
  })
  res.json(rows)
})

/** True if req's caller may manage groupId - either they own it, or they're super_admin. */
async function canManageGroup(req: AuthedRequest, groupId: string | string[]): Promise<boolean> {
  if (req.userRole === 'super_admin') return true
  const [rows] = await pool.query('SELECT 1 FROM student_groups WHERE id = :groupId AND admin_id = :adminId', {
    groupId,
    adminId: req.userId,
  })
  return (rows as unknown[]).length > 0
}

groupsRouter.get('/:groupId/announcements/:sessionId', async (req: AuthedRequest, res) => {
  if (!(await canManageGroup(req, req.params.groupId))) {
    res.status(403).json({ error: 'Forbidden' })
    return
  }
  const [rows] = await pool.query(
    'SELECT content FROM session_group_notes WHERE group_id = :groupId AND session_id = :sessionId',
    { groupId: req.params.groupId, sessionId: req.params.sessionId },
  )
  const row = (rows as Array<{ content: string }>)[0]
  res.json({ content: row?.content ?? '' })
})

groupsRouter.put('/:groupId/announcements/:sessionId', async (req: AuthedRequest, res) => {
  if (!(await canManageGroup(req, req.params.groupId))) {
    res.status(403).json({ error: 'Forbidden' })
    return
  }
  const { content } = req.body ?? {}
  if (typeof content === 'string' && content.length > 20_000) {
    res.status(400).json({ error: 'Announcement is too long.' })
    return
  }
  await pool.query(
    `INSERT INTO session_group_notes (group_id, session_id, content)
     VALUES (:groupId, :sessionId, :content)
     ON DUPLICATE KEY UPDATE content = :content, updated_at = NOW()`,
    {
      groupId: req.params.groupId,
      sessionId: req.params.sessionId,
      content: typeof content === 'string' ? content : '',
    },
  )
  res.json({ ok: true })
})

groupsRouter.get('/:groupId/resources/:sessionId', async (req: AuthedRequest, res) => {
  if (!(await canManageGroup(req, req.params.groupId))) {
    res.status(403).json({ error: 'Forbidden' })
    return
  }
  const [rows] = await pool.query(
    'SELECT id, title, content FROM session_group_resources WHERE group_id = :groupId AND session_id = :sessionId ORDER BY created_at',
    { groupId: req.params.groupId, sessionId: req.params.sessionId },
  )
  res.json(rows)
})

groupsRouter.post('/:groupId/resources/:sessionId', async (req: AuthedRequest, res) => {
  if (!(await canManageGroup(req, req.params.groupId))) {
    res.status(403).json({ error: 'Forbidden' })
    return
  }
  const { title, content } = req.body ?? {}
  if (typeof title !== 'string' || !title.trim() || typeof content !== 'string' || !content.trim()) {
    res.status(400).json({ error: 'Title and content are required.' })
    return
  }
  if (title.length > 255 || content.length > 20_000) {
    res.status(400).json({ error: 'Title or content is too long.' })
    return
  }
  const id = crypto.randomUUID()
  await pool.query(
    'INSERT INTO session_group_resources (id, group_id, session_id, title, content) VALUES (:id, :groupId, :sessionId, :title, :content)',
    { id, groupId: req.params.groupId, sessionId: req.params.sessionId, title: title.trim(), content: content.trim() },
  )
  res.json({ id, title: title.trim(), content: content.trim() })
})

groupsRouter.delete('/:groupId/resources/:resourceId', async (req: AuthedRequest, res) => {
  if (!(await canManageGroup(req, req.params.groupId))) {
    res.status(403).json({ error: 'Forbidden' })
    return
  }
  await pool.query('DELETE FROM session_group_resources WHERE id = :resourceId AND group_id = :groupId', {
    resourceId: req.params.resourceId,
    groupId: req.params.groupId,
  })
  res.json({ ok: true })
})
