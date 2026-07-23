#!/usr/bin/env node
// Weekly dependency vulnerability scan - run via cron (see crontab -l).
// Only sends an email when something is actually found; every run (clean or
// not) still logs one line, so "is this even running?" is answerable by
// checking audit-check.log instead of waiting for an alert that never comes.
import { execSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import nodemailer from 'nodemailer'

const PROJECT_ROOT = path.join(import.meta.dirname, '..')
const NOTIFY_TO = 'ziead.ebrahim@darkentry.net'

function loadEnv(filePath) {
  const env = {}
  for (const line of readFileSync(filePath, 'utf8').split('\n')) {
    const m = line.match(/^([A-Z_][A-Z0-9_]*)=(.*)$/)
    if (m) env[m[1]] = m[2].replace(/^"(.*)"$/, '$1')
  }
  return env
}

function runAudit() {
  try {
    return execSync('npm audit --json', { cwd: PROJECT_ROOT, encoding: 'utf8' })
  } catch (err) {
    // npm audit exits non-zero the moment it finds anything - stdout still
    // has the full JSON report either way.
    return err.stdout?.toString() ?? '{}'
  }
}

const report = JSON.parse(runAudit())
const vulns = report.metadata?.vulnerabilities ?? {}
const total = Object.values(vulns).reduce((sum, n) => sum + n, 0)
const timestamp = new Date().toISOString()

console.log(`[audit-check] ${timestamp} - ${total} vulnerabilities (${JSON.stringify(vulns)})`)

if (total === 0) {
  process.exit(0)
}

const advisories = Object.values(report.vulnerabilities ?? {})
  .map((v) => {
    const titles = (v.via ?? []).map((x) => (typeof x === 'string' ? x : x.title)).filter(Boolean)
    const fix = v.fixAvailable
      ? typeof v.fixAvailable === 'object'
        ? `npm install ${v.fixAvailable.name}@${v.fixAvailable.version}`
        : 'npm audit fix'
      : 'no automatic fix available yet'
    return `- ${v.name} (${v.severity}): ${titles.join(', ')} — fix: ${fix}`
  })
  .join('\n')

const env = loadEnv(path.join(PROJECT_ROOT, 'server/.env'))
const transport = nodemailer.createTransport({
  host: env.SMTP_HOST,
  port: Number(env.SMTP_PORT ?? 587),
  secure: Number(env.SMTP_PORT) === 465,
  auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : undefined,
})

await transport.sendMail({
  from: env.SMTP_FROM,
  to: NOTIFY_TO,
  subject: `[CyberLabs] npm audit found ${total} vulnerabilit${total === 1 ? 'y' : 'ies'}`,
  text: `Weekly dependency scan on cyberlabs-react found ${total} vulnerabilit${total === 1 ? 'y' : 'ies'}:\n\n${advisories}\n\nRun "npm audit" in the project directory for full details, or "npm audit fix" to attempt automatic fixes.\n\nChecked at: ${timestamp}`,
})

console.log('[audit-check] notification email sent')
