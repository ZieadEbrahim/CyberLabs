-- CyberLabs MySQL schema — replaces supabase/schema.sql (kept in place for reference).
-- Run once: docker exec -i cyberlabs-mysql mysql -uroot -p"$MYSQL_ROOT_PASSWORD" cyberlabs < server/db/schema.sql
-- Safe to re-run: every statement is idempotent (create-if-not-exists).

CREATE TABLE IF NOT EXISTS users (
  id CHAR(36) PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  display_name VARCHAR(255) NULL,
  -- Lowercase-only so lookups/uniqueness are case-insensitive; format enforced
  -- app-side (^[a-z][a-z0-9_]{2,19}$), mirroring the old Postgres CHECK constraint.
  username VARCHAR(20) NULL UNIQUE,
  -- 'admin' owns/sees only their own groups (below); 'super_admin' sees every
  -- group across all admins. Widened from ('student','admin') below so
  -- re-running this file against an existing DB stays safe.
  role ENUM('student', 'admin', 'super_admin') NOT NULL DEFAULT 'student',
  email_verified TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE users MODIFY COLUMN role ENUM('student', 'admin', 'super_admin') NOT NULL DEFAULT 'student';

-- Guarded so re-running this file doesn't fail with a duplicate-column error
-- (MySQL, unlike MariaDB, has no ADD COLUMN IF NOT EXISTS). NULL until the
-- first successful login - set in server/src/routes/auth.ts's /login handler.
SET @last_login_exists = (
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'users' AND COLUMN_NAME = 'last_login'
);
SET @add_last_login_sql = IF(@last_login_exists = 0,
  'ALTER TABLE users ADD COLUMN last_login TIMESTAMP NULL DEFAULT NULL',
  'SELECT 1');
PREPARE stmt FROM @add_last_login_sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Signup requires a valid group code (see student_groups below), and only an
-- admin can create a group — so the very first admin/super_admin can't come
-- through the public signup form. Bootstrap it directly instead:
--   npm run create-admin -- <email> <password> <username> <admin|super_admin>
-- Promoting an EXISTING student (who already joined a group via signup) to
-- admin is still just a manual UPDATE:
-- UPDATE users SET role = 'admin' WHERE email = 'someone@example.com';

-- ============================================================
-- student_groups — a cohort owned by one admin. Students join exactly one
-- group by supplying its `code` at signup (see server/src/routes/auth.ts).
-- A regular admin's dashboard is scoped to only the groups they own;
-- super_admin sees every group unfiltered. Named `student_groups` rather
-- than `groups` — the latter is a reserved word in MySQL 8 (window-function
-- frame syntax) and would need backticks on every single reference.
-- ============================================================

CREATE TABLE IF NOT EXISTS student_groups (
  id CHAR(36) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  code VARCHAR(16) NOT NULL UNIQUE,
  admin_id CHAR(36) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (admin_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Guarded so re-running this file doesn't fail with a duplicate-column error
-- (MySQL, unlike MariaDB, has no ADD COLUMN IF NOT EXISTS).
SET @col_exists = (
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'users' AND COLUMN_NAME = 'group_id'
);
SET @add_col_sql = IF(@col_exists = 0,
  'ALTER TABLE users ADD COLUMN group_id CHAR(36) NULL',
  'SELECT 1');
PREPARE stmt FROM @add_col_sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Guarded so re-running this file doesn't fail with a duplicate-constraint
-- error (MySQL has no ADD CONSTRAINT IF NOT EXISTS).
SET @fk_exists = (
  SELECT COUNT(*) FROM information_schema.TABLE_CONSTRAINTS
  WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = 'users' AND CONSTRAINT_NAME = 'fk_users_group'
);
SET @add_fk_sql = IF(@fk_exists = 0,
  'ALTER TABLE users ADD CONSTRAINT fk_users_group FOREIGN KEY (group_id) REFERENCES student_groups(id) ON DELETE SET NULL',
  'SELECT 1');
PREPARE stmt FROM @add_fk_sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Token-based email verification / password reset. token_hash is sha256(hex)
-- of the random token emailed to the user — the raw token is never stored.
CREATE TABLE IF NOT EXISTS auth_tokens (
  token_hash CHAR(64) PRIMARY KEY,
  user_id CHAR(36) NOT NULL,
  purpose ENUM('verify_email', 'reset_password') NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- One row per (user, quiz), full-row upsert from the client on every change —
-- mirrors the client-side Zustand practice store shape.
CREATE TABLE IF NOT EXISTS quiz_progress (
  user_id CHAR(36) NOT NULL,
  quiz_id VARCHAR(64) NOT NULL,
  picks JSON NOT NULL,     -- Record<qIndex, oIndex>
  correct JSON NOT NULL,   -- Record<qIndex, boolean>
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, quiz_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS fib_progress (
  user_id CHAR(36) NOT NULL,
  fib_id VARCHAR(64) NOT NULL,
  `values` JSON NOT NULL,  -- Record<qIndex, string>
  correct JSON NOT NULL,   -- Record<qIndex, boolean|null>
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, fib_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- One row per (user, calendar day) they had the app open — powers the streak
-- feature. Badges are derived client-side from this + quiz/fib progress.
CREATE TABLE IF NOT EXISTS activity_log (
  user_id CHAR(36) NOT NULL,
  activity_date DATE NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, activity_date),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Lightweight metadata for the admin visibility toggle. Soft UI hide only —
-- the SPA still ships every session page's code to every client regardless.
-- This seed list is also kept fresh automatically at runtime — every GET
-- /api/sessions upserts every entry from server/src/lib/sessionDefs.ts's
-- SESSION_DEFS (the same canonical list scoring depends on) before reading,
-- so a newly added session can never go missing from Admin > Sessions again
-- even if this file itself isn't re-run against an existing database.
CREATE TABLE IF NOT EXISTS sessions (
  id VARCHAR(32) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  visible TINYINT(1) NOT NULL DEFAULT 1,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

INSERT IGNORE INTO sessions (id, title) VALUES
  ('session-1', 'Introduction to Networking'),
  ('session-2', 'Linux Fundamentals & Core Command Line'),
  ('session-3', 'Windows Fundamentals & Privilege Escalation'),
  ('session-4', 'Network Reconnaissance & Enumeration');

-- One private row per (user, session) - a student's own scratchpad. No route
-- ever accepts a target user id here; every query is scoped to the caller's
-- own req.userId, so this is private by construction - not even an admin or
-- super_admin route reads this table.
CREATE TABLE IF NOT EXISTS session_notes (
  user_id CHAR(36) NOT NULL,
  session_id VARCHAR(32) NOT NULL,
  content TEXT NOT NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, session_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE
);

-- One row per (group, session) - an instructor's announcement for their own
-- group on that session, e.g. "skip Q4, covering it live Thursday." Shown to
-- every student in that group; never to other groups. Only ever written
-- through server/src/routes/groups.ts's ownership-checked admin endpoints
-- (admin must own group_id, or be super_admin).
CREATE TABLE IF NOT EXISTS session_group_notes (
  group_id CHAR(36) NOT NULL,
  session_id VARCHAR(32) NOT NULL,
  content TEXT NOT NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (group_id, session_id),
  FOREIGN KEY (group_id) REFERENCES student_groups(id) ON DELETE CASCADE,
  FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE
);

-- Multiple rows per (group, session) - an instructor's own curated reading
-- list/links for their group on a session, shown alongside the built-in
-- cheat sheets on /resources. Same ownership-checked admin endpoints as
-- session_group_notes (server/src/routes/groups.ts).
CREATE TABLE IF NOT EXISTS session_group_resources (
  id CHAR(36) PRIMARY KEY,
  group_id CHAR(36) NOT NULL,
  session_id VARCHAR(32) NOT NULL,
  title VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (group_id) REFERENCES student_groups(id) ON DELETE CASCADE,
  FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE
);

-- Records a student having verifiably completed a practical task inside
-- their Session 2 sandbox terminal (server/src/routes/sandbox.ts checks the
-- real container's filesystem before inserting a row here) - contributes to
-- their points the same way a correct quiz/FIB answer does, see
-- server/src/lib/sessionDefs.ts.
CREATE TABLE IF NOT EXISTS sandbox_task_completions (
  user_id CHAR(36) NOT NULL,
  task_id VARCHAR(64) NOT NULL,
  completed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, task_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
