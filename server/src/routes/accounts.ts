import crypto from 'node:crypto'
import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { pool } from '../db.ts'
import { requireAdmin, type AuthedRequest } from '../middleware/auth.ts'
import { scoreStudent, type QuizRow, type FibRow, type TaskCompletionRow } from '../lib/sessionDefs.ts'

export const accountsRouter = Router()

// Everything here is platform-owner territory — creating/deleting whole
// accounts — so requireAdmin (admin-or-above) isn't enough on its own.
accountsRouter.use(requireAdmin)
accountsRouter.use((req: AuthedRequest, res, next) => {
  if (req.userRole !== 'super_admin') {
    res.status(403).json({ error: 'Forbidden' })
    return
  }
  next()
})

const USERNAME_PATTERN = /^[a-z][a-z0-9_]{2,19}$/

const OWNED_GROUP_STUDENTS = `
  role = 'student' AND group_id IN (SELECT id FROM student_groups WHERE admin_id = :id)
`

accountsRouter.get('/instructors', async (_req, res) => {
  const [instructorRows] = await pool.query(
    "SELECT id, email, username, display_name, role, last_login, created_at FROM users WHERE role IN ('admin', 'super_admin')",
  )
  const instructors = instructorRows as Array<{
    id: string
    email: string
    username: string | null
    display_name: string | null
    role: 'admin' | 'super_admin'
    last_login: string | null
    created_at: string
  }>

  const result = []
  for (const instructor of instructors) {
    const [groupCountRows] = await pool.query(
      'SELECT COUNT(*) AS groupCount FROM student_groups WHERE admin_id = :id',
      { id: instructor.id },
    )
    const groupCount = (groupCountRows as Array<{ groupCount: number }>)[0].groupCount

    const [studentRows] = await pool.query(`SELECT id FROM users WHERE ${OWNED_GROUP_STUDENTS}`, {
      id: instructor.id,
    })
    const students = studentRows as Array<{ id: string }>

    let avgPct = 0
    if (students.length > 0) {
      const [quizRows] = await pool.query(
        `SELECT qp.user_id, qp.quiz_id, qp.correct FROM quiz_progress qp
         JOIN users u ON u.id = qp.user_id WHERE u.${OWNED_GROUP_STUDENTS}`,
        { id: instructor.id },
      )
      const [fibRows] = await pool.query(
        `SELECT fp.user_id, fp.fib_id, fp.correct FROM fib_progress fp
         JOIN users u ON u.id = fp.user_id WHERE u.${OWNED_GROUP_STUDENTS}`,
        { id: instructor.id },
      )
      const [taskRows] = await pool.query(
        `SELECT tc.user_id, tc.task_id FROM sandbox_task_completions tc
         JOIN users u ON u.id = tc.user_id WHERE u.${OWNED_GROUP_STUDENTS}`,
        { id: instructor.id },
      )
      const scores = students.map((s) =>
        scoreStudent(quizRows as QuizRow[], fibRows as FibRow[], s.id, taskRows as TaskCompletionRow[]),
      )
      avgPct = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
    }

    result.push({ ...instructor, group_count: groupCount, student_count: students.length, avg_pct: avgPct })
  }

  res.json(result)
})

accountsRouter.post('/instructors', async (req, res) => {
  const { email, password, username, role } = req.body ?? {}
  if (
    typeof email !== 'string' ||
    typeof password !== 'string' ||
    typeof username !== 'string' ||
    (role !== 'admin' && role !== 'super_admin')
  ) {
    res.status(400).json({ error: 'Missing or invalid fields.' })
    return
  }
  const normalizedUsername = username.trim().toLowerCase()
  if (!USERNAME_PATTERN.test(normalizedUsername)) {
    res.status(400).json({
      error:
        'Usernames must start with a letter and be 3-20 characters - lowercase letters, numbers, and underscores only.',
    })
    return
  }
  if (password.length < 8) {
    res.status(400).json({ error: 'Password must be at least 8 characters.' })
    return
  }

  const [existingUsername] = await pool.query('SELECT id FROM users WHERE username = :u', { u: normalizedUsername })
  if ((existingUsername as unknown[]).length > 0) {
    res.status(400).json({ error: 'That username is already taken.' })
    return
  }
  const [existingEmail] = await pool.query('SELECT id FROM users WHERE email = :e', { e: email })
  if ((existingEmail as unknown[]).length > 0) {
    res.status(400).json({ error: 'An account with that email already exists.' })
    return
  }

  const id = crypto.randomUUID()
  const hash = await bcrypt.hash(password, 10)
  try {
    await pool.query(
      'INSERT INTO users (id, email, password_hash, username, role, email_verified) VALUES (:id, :email, :hash, :username, :role, 1)',
      { id, email, hash, username: normalizedUsername, role },
    )
  } catch (err) {
    // Guards the same exists-check-then-INSERT race as signup, in case two
    // requests to create the same username/email land concurrently.
    const mysqlErr = err as { code?: string }
    if (mysqlErr.code === 'ER_DUP_ENTRY') {
      res.status(400).json({ error: 'That username or email is already taken.' })
      return
    }
    throw err
  }
  res.json({ id, email, username: normalizedUsername, role })
})

accountsRouter.delete('/:id', async (req: AuthedRequest, res) => {
  if (req.params.id === req.userId) {
    res.status(403).json({ error: 'You cannot delete your own account.' })
    return
  }
  const [rows] = await pool.query('SELECT role FROM users WHERE id = :id', { id: req.params.id })
  const target = (rows as Array<{ role: string }>)[0]
  if (!target) {
    res.status(404).json({ error: 'Not found' })
    return
  }
  if (target.role === 'super_admin') {
    res.status(403).json({ error: 'Cannot delete a super_admin account.' })
    return
  }
  await pool.query('DELETE FROM users WHERE id = :id', { id: req.params.id })
  res.json({ ok: true })
})
