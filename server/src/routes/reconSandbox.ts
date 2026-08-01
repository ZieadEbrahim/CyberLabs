import { Router } from 'express'
import { pool } from '../db.ts'
import { requireAuth, type AuthedRequest } from '../middleware/auth.ts'
import { getOrCreateSession, stopSession, execInReconSandbox, TARGET_IP } from '../reconSandbox/manager.ts'
import { blockIfHidden } from '../lib/checkSessionVisible.ts'
import { sessionIdForTask } from '../lib/sessionDefs.ts'
import { sandboxStartLimiter, sandboxExecLimiter } from '../middleware/rateLimit.ts'

export const reconSandboxRouter = Router()
reconSandboxRouter.use(requireAuth)

reconSandboxRouter.post('/start', sandboxStartLimiter, async (req: AuthedRequest, res) => {
  const result = await getOrCreateSession(req.userId!)
  if ('error' in result) {
    res.status(503).json({ error: result.error })
    return
  }
  res.json({ ok: true, targetIp: TARGET_IP })
})

reconSandboxRouter.post('/stop', sandboxStartLimiter, async (req: AuthedRequest, res) => {
  await stopSession(req.userId!)
  res.json({ ok: true })
})

// Real tasks against the shared target container's actual (fake-content)
// FTP/SSH/HTTP/SMB services - not a simulation, same file-based verify()
// pattern as server/src/routes/sandbox.ts: the student is told to save
// whatever they found to a specific file inside their own attacker
// container, and verify() cats that file back and checks it for real.
interface TaskDef {
  title: string
  instructions: string
  hint: string
  difficulty: 'easy' | 'medium'
  points: number
  verify: (userId: string) => Promise<boolean>
}

const TASKS: Record<string, TaskDef> = {
  's4-host-alive': {
    title: 'Host Discovery: Confirm the Target Is Alive',
    difficulty: 'easy',
    instructions:
      `You've just been handed one authorized IP for this engagement: ${TARGET_IP}. Before touching a single port, the first real step of any engagement is confirming the host actually responds - run an Nmap host-discovery sweep with the -sn flag against it (no port scan, no service probes, just "is anything there"), and save the exact command output to a file called alive.txt in your home directory as your evidence.`,
    hint: '-sn tells Nmap to skip port scanning entirely and only report whether the host is up - the same flag used to sweep an entire subnet for live hosts before scanning any of them individually.',
    points: 1,
    verify: async (userId) => {
      const result = await execInReconSandbox(userId, 'cat ~/alive.txt 2>/dev/null')
      if ('error' in result) return false
      return /host is up/i.test(result.stdout) && /\b172\.30\.0\.10\b/.test(result.stdout)
    },
  },
  's4-port-scan': {
    title: 'Full Port & Service Scan',
    difficulty: 'medium',
    instructions:
      `Run an Nmap scan against ${TARGET_IP} with service/version detection, covering at least ports 21, 22, 80, 139, 445, and 3306. Save the complete output to a file called scan.txt in your home directory.`,
    hint: 'The -sV flag adds version detection; -p can target a specific list of ports if you want to speed the scan up.',
    points: 1,
    verify: async (userId) => {
      const result = await execInReconSandbox(userId, 'cat ~/scan.txt 2>/dev/null')
      if ('error' in result) return false
      const out = result.stdout
      return (
        /21\/tcp\s+open/i.test(out) &&
        /22\/tcp\s+open/i.test(out) &&
        /80\/tcp\s+open/i.test(out) &&
        /445\/tcp\s+open/i.test(out) &&
        /3306\/tcp\s+closed/i.test(out)
      )
    },
  },
  's4-dns-zone-transfer': {
    title: 'DNS Zone Transfer (AXFR)',
    difficulty: 'medium',
    instructions: `The target is authoritative for the internal.corp zone on port 53. Attempt a full zone transfer (AXFR) against it - if the nameserver is misconfigured to allow it, this dumps every record the zone holds in one query. Find the record carrying a flag, and save it to a file called axfr-flag.txt.`,
    hint: 'dig can request a zone transfer directly - the query type is AXFR, and @<ip> tells dig which nameserver to ask.',
    points: 1,
    verify: async (userId) => {
      const result = await execInReconSandbox(userId, 'cat ~/axfr-flag.txt 2>/dev/null')
      if ('error' in result) return false
      return /FLAG\{zone_transfer_exposed\}/.test(result.stdout)
    },
  },
  's4-dns-subdomain-bruteforce': {
    title: 'Brute-Force Subdomains',
    difficulty: 'medium',
    instructions: `Not every DNS server hands itself over via a transfer - brute-force internal.corp's subdomains instead, using a wordlist against the target's nameserver. A curated wordlist is already on your box at /usr/share/wordlists/subdomains.txt. Save the full tool output to a file called subdomains-found.txt.`,
    hint: 'dnsrecon has a brute-force mode (-t brt) that takes a domain (-d), a nameserver (-n), and a wordlist (-D).',
    points: 1,
    verify: async (userId) => {
      const result = await execInReconSandbox(userId, 'cat ~/subdomains-found.txt 2>/dev/null')
      if ('error' in result) return false
      const out = result.stdout
      return /www\.internal\.corp/i.test(out) && /vpn\.internal\.corp/i.test(out) && /admin\.internal\.corp/i.test(out)
    },
  },
  's4-smb-eternalblue-check': {
    title: 'Rule Out EternalBlue (MS17-010)',
    difficulty: 'medium',
    instructions: `EternalBlue (CVE-2017-0144 / MS17-010) - the exploit behind WannaCry - only ever works against SMBv1. Before assuming any SMB target is a candidate for it, check exactly which SMB dialects the target actually offers on port 445. Save the full output to a file called smb-dialects.txt, and base your conclusion on what's really listed there, not on the port being open.`,
    hint: "Nmap's smb-protocols script (--script smb-protocols) lists every dialect a server will negotiate - SMBv1 shows up as a dialect starting with \"NT LM\", every other dialect is SMB2/3.",
    points: 1,
    verify: async (userId) => {
      const result = await execInReconSandbox(userId, 'cat ~/smb-dialects.txt 2>/dev/null')
      if ('error' in result) return false
      const out = result.stdout
      return /dialects/i.test(out) && !/NT LM/i.test(out)
    },
  },
  's4-ftp-banner': {
    title: 'Grab the FTP Banner',
    difficulty: 'easy',
    instructions: `Connect to port 21 on ${TARGET_IP} and capture the raw FTP banner it announces on connect. Save just the banner line to a file called ftp-banner.txt.`,
    hint: 'netcat connecting straight to the port shows you the banner without needing to actually log in.',
    points: 1,
    verify: async (userId) => {
      const result = await execInReconSandbox(userId, 'cat ~/ftp-banner.txt 2>/dev/null')
      if ('error' in result) return false
      return /vsftpd/i.test(result.stdout)
    },
  },
  's4-ssh-banner': {
    title: 'Grab the SSH Banner',
    difficulty: 'easy',
    instructions: `Connect to port 22 on ${TARGET_IP} and capture the SSH version banner. Save it to a file called ssh-banner.txt.`,
    hint: 'SSH sends its banner as plain text the instant a TCP connection opens - no SSH client needed to see it.',
    points: 1,
    verify: async (userId) => {
      const result = await execInReconSandbox(userId, 'cat ~/ssh-banner.txt 2>/dev/null')
      if ('error' in result) return false
      return /SSH-2\.0-OpenSSH/i.test(result.stdout)
    },
  },
  's4-http-server-header': {
    title: "Grab the Web Server's Header",
    difficulty: 'easy',
    instructions: `Request just the HTTP headers (no body) from port 80 on ${TARGET_IP}, and save the Server header line to a file called http-header.txt.`,
    hint: 'curl has a flag that fetches only the response headers, using an HTTP HEAD request.',
    points: 1,
    verify: async (userId) => {
      const result = await execInReconSandbox(userId, 'cat ~/http-header.txt 2>/dev/null')
      if ('error' in result) return false
      return /Server:\s*Apache/i.test(result.stdout)
    },
  },
  's4-ftp-anonymous-flag': {
    title: 'Exploit Anonymous FTP Access',
    difficulty: 'medium',
    instructions: `The target's FTP service allows anonymous login - a real misconfiguration, not a hypothetical one. Log in without credentials, find pub/backup-notes.txt, and save its exact contents to a file called ftp-flag.txt.`,
    hint: 'curl can speak FTP directly with a URL like ftp://<ip>/path - anonymous login is its default when no credentials are given.',
    points: 1,
    verify: async (userId) => {
      const result = await execInReconSandbox(userId, 'cat ~/ftp-flag.txt 2>/dev/null')
      if ('error' in result) return false
      return result.stdout.trim() === 'FLAG{anonymous_ftp_exposed}'
    },
  },
  's4-http-robots-flag': {
    title: 'Follow the robots.txt Trail',
    difficulty: 'medium',
    instructions: `Check robots.txt on the target's web server for a path it's telling well-behaved crawlers to avoid - then fetch exactly what's being hidden there, and save its contents to a file called robots-flag.txt.`,
    hint: 'robots.txt is just another file at the web root - nothing stops you from reading a path it tells crawlers to skip.',
    points: 1,
    verify: async (userId) => {
      const result = await execInReconSandbox(userId, 'cat ~/robots-flag.txt 2>/dev/null')
      if ('error' in result) return false
      return result.stdout.trim() === 'FLAG{robots_txt_disclosure}'
    },
  },
  's4-smb-share-flag': {
    title: 'Enumerate the Exposed SMB Share',
    difficulty: 'medium',
    instructions: `Enumerate SMB shares on the target as a guest, connect to the "public" share, and save the contents of network-notes.txt to a file called smb-flag.txt.`,
    hint: 'smbclient -L lists shares; smbclient //<ip>/<share> -N connects as a guest with no password.',
    points: 1,
    verify: async (userId) => {
      const result = await execInReconSandbox(userId, 'cat ~/smb-flag.txt 2>/dev/null')
      if ('error' in result) return false
      return /FLAG\{smb_share_exposed\}/.test(result.stdout)
    },
  },
}

reconSandboxRouter.get('/tasks/:taskId', async (req: AuthedRequest, res) => {
  const taskId = String(req.params.taskId)
  const task = TASKS[taskId]
  if (!task) {
    res.status(404).json({ error: 'Unknown task' })
    return
  }
  const [rows] = await pool.query(
    'SELECT 1 FROM sandbox_task_completions WHERE user_id = :userId AND task_id = :taskId',
    { userId: req.userId, taskId },
  )
  res.json({
    title: task.title,
    instructions: task.instructions,
    hint: task.hint,
    difficulty: task.difficulty,
    points: task.points,
    completed: (rows as unknown[]).length > 0,
  })
})

reconSandboxRouter.post('/tasks/:taskId/check', sandboxExecLimiter, async (req: AuthedRequest, res) => {
  const taskId = String(req.params.taskId)
  const task = TASKS[taskId]
  if (!task) {
    res.status(404).json({ error: 'Unknown task' })
    return
  }
  const sessionId = sessionIdForTask(taskId)
  if (sessionId && (await blockIfHidden(req, res, sessionId))) return
  const correct = await task.verify(req.userId!)
  if (correct) {
    await pool.query(
      'INSERT IGNORE INTO sandbox_task_completions (user_id, task_id) VALUES (:userId, :taskId)',
      { userId: req.userId, taskId },
    )
  }
  res.json({ correct })
})
