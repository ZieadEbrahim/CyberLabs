import crypto from 'node:crypto'
import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { pool } from '../db.ts'
import { requireAdmin, type AuthedRequest } from '../middleware/auth.ts'

export const adminRouter = Router()
adminRouter.use(requireAdmin)

// Regular admins only see students in groups they own; super_admin sees
// everyone. This subquery is reused across the three list endpoints below.
const OWN_GROUP_STUDENTS_SUBQUERY = `
  group_id IN (SELECT id FROM student_groups WHERE admin_id = :adminId)
`

const USERNAME_PATTERN = /^[a-z][a-z0-9_]{2,19}$/
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Lets an admin hand a student a working, already-verified login on the
// spot - skips the normal signup/verify-email flow entirely, same
// philosophy as the super_admin instructor-creation endpoint in
// accounts.ts (admin sets the password directly, email_verified = 1).
// Unlike that endpoint, a regular admin can use this too, but only to
// create students in a group they own - super_admin can target any group.
adminRouter.post('/students', async (req: AuthedRequest, res) => {
  const { email, password, username, groupId } = req.body ?? {}
  if (
    typeof email !== 'string' ||
    typeof password !== 'string' ||
    typeof username !== 'string' ||
    typeof groupId !== 'string' ||
    !groupId.trim()
  ) {
    res.status(400).json({ error: 'Missing fields' })
    return
  }
  if (!EMAIL_PATTERN.test(email)) {
    res.status(400).json({ error: 'Please enter a valid email address.' })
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

  if (req.userRole === 'super_admin') {
    const [groupRows] = await pool.query('SELECT id FROM student_groups WHERE id = :groupId', { groupId })
    if ((groupRows as unknown[]).length === 0) {
      res.status(400).json({ error: 'Invalid group.' })
      return
    }
  } else {
    const [ownRows] = await pool.query('SELECT id FROM student_groups WHERE id = :groupId AND admin_id = :adminId', {
      groupId,
      adminId: req.userId,
    })
    if ((ownRows as unknown[]).length === 0) {
      res.status(403).json({ error: 'Forbidden' })
      return
    }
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
      `INSERT INTO users (id, email, password_hash, username, role, group_id, email_verified)
       VALUES (:id, :email, :hash, :username, 'student', :groupId, 1)`,
      { id, email, hash, username: normalizedUsername, groupId },
    )
  } catch (err) {
    // Same concurrent-signup race guard as /auth/signup and
    // /admin/accounts/instructors - the unique constraint is the real
    // guard, this just turns it into a normal error instead of a 500.
    const mysqlErr = err as { code?: string }
    if (mysqlErr.code === 'ER_DUP_ENTRY') {
      res.status(400).json({ error: 'That username or email is already taken.' })
      return
    }
    throw err
  }
  res.json({ id, email, username: normalizedUsername, groupId })
})

// Coerces MySQL's TINYINT(1) email_verified into a real boolean - same
// pattern as `visible` in sessions.ts - so the frontend can just check
// truthiness instead of caring about the wire representation.
function withVerifiedBoolean(rows: unknown[]) {
  return (rows as Array<{ email_verified: number }>).map((r) => ({ ...r, email_verified: Boolean(r.email_verified) }))
}

adminRouter.get('/students', async (req: AuthedRequest, res) => {
  if (req.userRole === 'super_admin') {
    const [rows] = await pool.query(
      "SELECT id, email, display_name, username, role, group_id, last_login, created_at, email_verified FROM users WHERE role = 'student'",
    )
    res.json(withVerifiedBoolean(rows as unknown[]))
    return
  }
  const [rows] = await pool.query(
    `SELECT id, email, display_name, username, role, group_id, last_login, created_at, email_verified FROM users
     WHERE role = 'student' AND ${OWN_GROUP_STUDENTS_SUBQUERY}`,
    { adminId: req.userId },
  )
  res.json(withVerifiedBoolean(rows as unknown[]))
})

// Lets an admin manually mark a student's email as verified - e.g. they
// never received/clicked the confirmation link. Same ownership scoping as
// the progress-reset endpoint below: a regular admin can only touch
// students in a group they own, super_admin can touch anyone.
adminRouter.patch('/students/:userId/verify', async (req: AuthedRequest, res) => {
  if (req.userRole !== 'super_admin') {
    const [rows] = await pool.query(`SELECT 1 FROM users WHERE id = :userId AND ${OWN_GROUP_STUDENTS_SUBQUERY}`, {
      userId: req.params.userId,
      adminId: req.userId,
    })
    if ((rows as unknown[]).length === 0) {
      res.status(403).json({ error: 'Forbidden' })
      return
    }
  }
  await pool.query("UPDATE users SET email_verified = 1 WHERE id = :userId AND role = 'student'", {
    userId: req.params.userId,
  })
  res.json({ ok: true })
})

adminRouter.get('/quiz-progress', async (req: AuthedRequest, res) => {
  if (req.userRole === 'super_admin') {
    const [rows] = await pool.query('SELECT user_id, quiz_id, picks, correct FROM quiz_progress')
    res.json(rows)
    return
  }
  const [rows] = await pool.query(
    `SELECT user_id, quiz_id, picks, correct FROM quiz_progress
     WHERE user_id IN (SELECT id FROM users WHERE ${OWN_GROUP_STUDENTS_SUBQUERY})`,
    { adminId: req.userId },
  )
  res.json(rows)
})

adminRouter.get('/fib-progress', async (req: AuthedRequest, res) => {
  if (req.userRole === 'super_admin') {
    const [rows] = await pool.query('SELECT user_id, fib_id, `values`, correct FROM fib_progress')
    res.json(rows)
    return
  }
  const [rows] = await pool.query(
    `SELECT user_id, fib_id, \`values\`, correct FROM fib_progress
     WHERE user_id IN (SELECT id FROM users WHERE ${OWN_GROUP_STUDENTS_SUBQUERY})`,
    { adminId: req.userId },
  )
  res.json(rows)
})

adminRouter.delete('/students/:userId/progress', async (req: AuthedRequest, res) => {
  if (req.userRole !== 'super_admin') {
    const [rows] = await pool.query(`SELECT 1 FROM users WHERE id = :userId AND ${OWN_GROUP_STUDENTS_SUBQUERY}`, {
      userId: req.params.userId,
      adminId: req.userId,
    })
    if ((rows as unknown[]).length === 0) {
      res.status(403).json({ error: 'Forbidden' })
      return
    }
  }

  const { quizId, fibId } = req.query
  if (typeof quizId === 'string') {
    await pool.query('DELETE FROM quiz_progress WHERE user_id = :userId AND quiz_id = :quizId', {
      userId: req.params.userId,
      quizId,
    })
  }
  if (typeof fibId === 'string') {
    await pool.query('DELETE FROM fib_progress WHERE user_id = :userId AND fib_id = :fibId', {
      userId: req.params.userId,
      fibId,
    })
  }
  res.json({ ok: true })
})
