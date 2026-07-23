import type { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import { pool } from '../db.ts'

export interface AuthedRequest extends Request {
  userId?: string
  userRole?: 'student' | 'admin' | 'super_admin'
}

export async function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const token = req.cookies?.session
  if (!token) {
    res.status(401).json({ error: 'Not authenticated' })
    return
  }
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET!) as { sub: string }
    const [rows] = await pool.query('SELECT id, role FROM users WHERE id = :id', { id: payload.sub })
    const user = (rows as Array<{ id: string; role: 'student' | 'admin' | 'super_admin' }>)[0]
    if (!user) {
      res.status(401).json({ error: 'Not authenticated' })
      return
    }
    req.userId = user.id
    req.userRole = user.role
    next()
  } catch {
    res.status(401).json({ error: 'Not authenticated' })
  }
}

/** Passes for 'admin' or 'super_admin' — i.e. "admin or above". Route
 *  handlers that need to distinguish the two (group-scoping in admin.ts,
 *  groups.ts) check `req.userRole === 'super_admin'` themselves. */
export function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction) {
  requireAuth(req, res, () => {
    if (req.userRole !== 'admin' && req.userRole !== 'super_admin') {
      res.status(403).json({ error: 'Forbidden' })
      return
    }
    next()
  })
}
