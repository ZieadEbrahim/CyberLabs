import { Router } from 'express'
import { pool } from '../db.ts'
import { requireAuth, type AuthedRequest } from '../middleware/auth.ts'

export const groupsListRouter = Router()
groupsListRouter.use(requireAuth)

// Deliberately separate from /api/admin/groups: any signed-in user (student
// included) can list group names to populate the leaderboard's group
// filter, but never the join `code` or `admin_id` — those stay admin-only
// so a student can't harvest another group's code from this endpoint.
// A regular admin only sees their own groups here too, matching the
// scoping on /api/admin/groups and /api/leaderboard - super_admin still
// sees everything.
groupsListRouter.get('/', async (req: AuthedRequest, res) => {
  if (req.userRole === 'admin') {
    const [rows] = await pool.query('SELECT id, name FROM student_groups WHERE admin_id = :adminId ORDER BY name', {
      adminId: req.userId,
    })
    res.json(rows)
    return
  }
  const [rows] = await pool.query('SELECT id, name FROM student_groups ORDER BY name')
  res.json(rows)
})
