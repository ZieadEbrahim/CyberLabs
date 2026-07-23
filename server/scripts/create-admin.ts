import crypto from 'node:crypto'
import bcrypt from 'bcryptjs'
import { pool } from '../src/db.ts'

const [, , email, password, username, role] = process.argv

if (!email || !password || !username || (role !== 'admin' && role !== 'super_admin')) {
  console.error('Usage: npm run create-admin -- <email> <password> <username> <admin|super_admin>')
  process.exit(1)
}

// Bootstraps an admin/super_admin directly, bypassing signup entirely — the
// public signup endpoint requires a valid group code, which only an admin
// can create, so the very first admin has no group to reference yet.
const id = crypto.randomUUID()
const hash = await bcrypt.hash(password, 10)
await pool.query(
  'INSERT INTO users (id, email, password_hash, username, role, email_verified) VALUES (:id, :email, :hash, :username, :role, 1)',
  { id, email, hash, username, role },
)
console.log(`Created ${role} ${email} (username=${username}, id=${id})`)
process.exit(0)
