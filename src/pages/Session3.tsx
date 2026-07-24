import { useEffect, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import Layout from '@/components/layout/Layout'
import SessionHero from '@/components/content/SessionHero'
import AccordionToolbar from '@/components/content/AccordionToolbar'
import AccordionTask from '@/components/content/AccordionTask'
import SessionToc from '@/components/content/SessionToc'
import SessionSidebarNav from '@/components/content/SessionSidebarNav'
import Lens from '@/components/content/Lens'
import Card from '@/components/content/Card'
import DataTable from '@/components/content/DataTable'
import Term, { Hl } from '@/components/content/Term'
import SessionNotes from '@/components/content/SessionNotes'
import SessionAnnouncement from '@/components/content/SessionAnnouncement'
import DoneCard from '@/components/content/DoneCard'
import SessionUnavailable from '@/components/content/SessionUnavailable'
import PageLoader from '@/components/layout/PageLoader'
import { useAccordionRefs } from '@/hooks/useAccordionRefs'
import { useSessionVisibility } from '@/hooks/useSessionVisibility'
import { useAuth } from '@/contexts/AuthContext'
import {
  Info, ExternalLink,
  Crosshair, HardDrive, Terminal, Network, Activity, Eye, Users,
  KeyRound, Database, Cog, Clock, Share2, ListChecks, Building2,
  TrendingUp, Search, AlertTriangle,
} from 'lucide-react'

const TOC = [
  { num: 1, title: 'Windows Architecture & the Enterprise Attack Surface' },
  { num: 2, title: 'The C:\\ Drive: Windows File System Structure' },
  { num: 3, title: 'Navigating & Managing Files: Core CMD Commands' },
  { num: 4, title: 'Networking & Diagnostic Commands' },
  { num: 5, title: 'Process Management: tasklist & taskkill' },
  { num: 6, title: 'File Attributes & Linking: attrib, ren, mklink' },
  { num: 7, title: 'Users, Groups & Windows Permissions' },
  { num: 8, title: 'Authentication & Security: UAC, SAM & NTLM' },
  { num: 9, title: 'The Windows Registry & Persistence' },
  { num: 10, title: 'Services Management: sc' },
  { num: 11, title: 'Task Scheduling & Persistence: schtasks' },
  { num: 12, title: 'Windows Networking & SMB File Sharing' },
  { num: 13, title: 'Active Directory Fundamentals for Pentesters' },
  { num: 14, title: 'What Is Privilege Escalation? Vertical vs Horizontal' },
  { num: 15, title: 'The Enumeration Mindset: Think Before You Exploit' },
  { num: 16, title: "Misconfiguration vs Vulnerability: Why Privesc Isn't Usually a CVE" },
  { num: 17, title: 'Putting It Together: A Privilege Escalation Checklist' },
]

export default function Session3() {
  const { setRef, expandAll, collapseAll, jumpTo, openedIndices } = useAccordionRefs(17)
  const { isVisible, loading: visibilityLoading } = useSessionVisibility()
  const { role } = useAuth()
  const [searchParams] = useSearchParams()
  const jumpedRef = useRef(false)

  useEffect(() => {
    if (jumpedRef.current || visibilityLoading) return
    const jump = searchParams.get('jump')
    if (!jump) return
    const idx = TOC.findIndex((item) => String(item.num) === jump)
    if (idx === -1) return
    jumpedRef.current = true
    jumpTo(idx)
  }, [visibilityLoading, searchParams, jumpTo])

  if (visibilityLoading) {
    return (
      <Layout>
        <PageLoader />
      </Layout>
    )
  }

  if (!isVisible('session-3') && role !== 'admin' && role !== 'super_admin') {
    return <SessionUnavailable sessionLabel="Session 03 · Windows Fundamentals & Privilege Escalation" />
  }

  return (
    <Layout sessionLabel="Session 03 · Windows Fundamentals & Privilege Escalation">
      <SessionHero
        eyebrow="# Session 03"
        title="Windows Fundamentals for"
        accent="Pentesters & Privilege Escalation"
        sub="Windows Server and Active Directory sit behind most enterprise networks you'll ever be paid to test. This session builds the command-line and OS-internals foundation - file system, registry, services, SAM/NTLM - that nearly every real Windows privilege escalation path is built on."
        meta={[{ value: '17', label: 'topics' }, { label: '~65 min read' }, { label: 'Track: Pentester & Red Team' }]}
      />
      <SessionAnnouncement sessionId="session-3" />

      <div className="mx-auto mt-5 max-w-[1320px] px-5.5">
        <div className="flex flex-wrap items-start gap-3 rounded-xl border border-bluex/35 bg-bluex/6 p-4">
          <Info aria-hidden="true" className="mt-0.5 h-4 w-4 flex-none text-bluex" />
          <div className="text-sm">
            <b className="font-display text-bluex">Before you start</b>
            <p className="mt-0.5 text-muted">No prior Windows administration experience assumed - just the command-line habits from Session 02, carried over to a different shell. Everything here is scoped to authorized lab and engagement use: TryHackMe's Windows Fundamentals rooms (linked at the end) are the safe, legal place to run these commands hands-on.</p>
          </div>
        </div>
      </div>

      <div className="mx-auto mt-5 max-w-[1320px] px-5.5">
        <div className="flex items-center justify-between font-mono text-xs text-muted">
          <span>Reading progress</span>
          <span>{openedIndices.size}/{TOC.length} sections</span>
        </div>
        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuenow={openedIndices.size} aria-valuemin={0} aria-valuemax={TOC.length} aria-label="Reading progress">
          <div className="h-full rounded-full bg-gradient-to-r from-net to-greenx transition-all" style={{ width: `${(openedIndices.size / TOC.length) * 100}%` }} />
        </div>
      </div>

      <div className="mx-auto flex max-w-[1320px] flex-col gap-6 px-5.5 lg:flex-row lg:items-start">
        <aside className="order-2 w-full flex-none lg:sticky lg:top-24 lg:order-1 lg:w-80">
          <div className="hidden lg:block">
            <SessionSidebarNav items={TOC} onJump={jumpTo} openedIndices={openedIndices} />
          </div>
          <div className="mt-4 mb-1.5 font-mono text-xs uppercase tracking-[2px] text-muted lg:mt-5"># My Notes</div>
          <SessionNotes sessionId="session-3" />
        </aside>

        <div className="order-1 min-w-0 max-w-[1020px] flex-1 lg:order-2">
        <AccordionToolbar onExpandAll={expandAll} onCollapseAll={collapseAll} />
        <div className="lg:hidden">
          <SessionToc items={TOC} onJump={jumpTo} />
        </div>

        <AccordionTask ref={setRef(0)} num={1} icon={Crosshair} title="Windows Architecture & the Enterprise Attack Surface" defaultOpen>
          <p className="max-w-[760px] text-[16px]">
            <b>Windows</b> isn't just a desktop OS - it's the backbone of most corporate networks. Roughly <b>72% of enterprise
            desktops</b> and <b>80% of Fortune 500 server estates</b> run some version of Windows, and it's consistently the
            <b> most targeted operating system</b> in enterprise attacks. Active Directory, Exchange, SharePoint, and IIS all
            run on Windows Server - which means most real-world engagements eventually put you in front of a Windows box,
            whether that's a domain controller, a file server, or a user's workstation.
          </p>
          <p className="mt-3 max-w-[760px]">
            Understanding the OS deeply is what lets a tester enumerate users, escalate privileges, and move laterally instead
            of stalling out at an initial low-privilege shell. Everything in this session builds toward that.
          </p>
          <DataTable
            headers={['Port', 'Service', 'Why it matters to a pentester']}
            rows={[
              [{ mono: true, text: '445' }, 'SMB', 'File sharing - EternalBlue, null sessions, and pass-the-hash all live here'],
              [{ mono: true, text: '3389' }, 'RDP', 'Graphical remote access - credential stuffing and BlueKeep-class targets'],
              [{ mono: true, text: '5985' }, 'WinRM', 'Remote PowerShell management - a common lateral-movement channel'],
              [{ mono: true, text: '389' }, 'LDAP', 'Active Directory queries - user/group enumeration, Kerberoasting setup'],
              [{ mono: true, text: '88' }, 'Kerberos', 'AD authentication - Kerberoasting and AS-REP roasting target this'],
              [{ mono: true, text: '137-139' }, 'NetBIOS', 'Legacy name resolution and session services - still enabled almost everywhere'],
            ]}
          />
          <Lens variant="red" label="Red team lens">
            Known Windows-specific weaknesses worth recognizing by name going in: <b>EternalBlue</b> (MS17-010, unauthenticated SMBv1 RCE), <b>PrintNightmare</b> (Print Spooler privilege escalation/RCE), <b>Pass-the-Hash</b> (authenticate with a captured NTLM hash, no cracking required), and <b>token impersonation</b> attacks. None of them require guessing - they're the first things worth checking for on any Windows target.
          </Lens>
        </AccordionTask>

        <AccordionTask ref={setRef(1)} num={2} icon={HardDrive} title="The C:\ Drive: Windows File System Structure">
          <p className="max-w-[760px] text-[16px]">Where Linux has one tree rooted at <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">/</code>, Windows organizes itself under drive letters - <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">C:\</code> being the primary local disk. Knowing what lives where - and which of those locations are worth a pentester's attention - is essential before touching a single command.</p>
          <DataTable
            headers={['Directory', 'What it holds', 'Pentest angle']}
            rows={[
              [{ mono: true, text: 'C:\\Windows' }, 'Core OS files - System32, SysWOW64, drivers, fonts', 'SAM database at System32\\config\\SAM - local account NTLM hashes'],
              [{ mono: true, text: 'C:\\Users\\<name>' }, 'User profiles - Desktop, Downloads, Documents, AppData', 'AppData\\Roaming - config files, saved credentials, browser data'],
              [{ mono: true, text: 'C:\\Program Files' }, '64-bit installed applications', 'Weak folder ACLs can allow DLL hijacking or binary replacement'],
              [{ mono: true, text: 'C:\\ProgramData' }, 'Application data - accessible by every user', 'Often writable - useful for persistence via config poisoning'],
              [{ mono: true, text: 'C:\\Windows\\Temp / %TEMP%' }, 'Temporary files from running operations', 'Common staging area for malware droppers and exploit payloads'],
            ]}
          />
          <Lens variant="red" label="Red team lens">
            Three checks worth running the moment you land a shell: is <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">C:\Program Files\...</code> writable by your current user (weak ACL → DLL hijack or binary swap), is anything under <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">C:\ProgramData</code> writable (persistence via a poisoned config), and can you read <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">System32\config\SAM</code> directly or via a shadow copy.
          </Lens>
        </AccordionTask>

        <AccordionTask ref={setRef(2)} num={3} icon={Terminal} title="Navigating & Managing Files: Core CMD Commands">
          <p className="max-w-[760px] text-[16px]">The Windows equivalents of the Linux navigation commands from Session 02 - same jobs, different syntax.</p>
          <DataTable
            headers={['Command', 'Syntax', 'Description']}
            rows={[
              [{ mono: true, text: 'dir' }, { mono: true, text: 'dir [path] [/a] [/s]' }, 'List files and folders. /a shows hidden entries, /s recurses into subfolders.'],
              [{ mono: true, text: 'cd' }, { mono: true, text: 'cd <folder>  /  cd ..' }, 'Change directory. cd .. moves up one level, cd \\ jumps to the drive root.'],
              [{ mono: true, text: 'mkdir' }, { mono: true, text: 'mkdir <name>' }, 'Create a new directory.'],
              [{ mono: true, text: 'rmdir' }, { mono: true, text: 'rmdir /s /q <folder>' }, 'Remove a directory and its contents. /s recursive, /q silent (no confirmation).'],
              [{ mono: true, text: 'copy' }, { mono: true, text: 'copy <src> <dest>' }, 'Copy a file to a destination, e.g. copy file.txt C:\\Backup\\.'],
              [{ mono: true, text: 'move' }, { mono: true, text: 'move <src> <dest>' }, 'Move or rename a file to a new location.'],
              [{ mono: true, text: 'del' }, { mono: true, text: 'del [/f] [/q] <file>' }, 'Delete files. /f forces deletion of read-only files, /q suppresses the prompt.'],
              [{ mono: true, text: 'type' }, { mono: true, text: 'type <filename>' }, "Print a text file's contents - the Windows equivalent of cat."],
              [{ mono: true, text: 'echo' }, { mono: true, text: 'echo text > file.txt' }, 'Print text or write it to a file. >> appends instead of overwriting.'],
            ]}
          />
          <Term>
            <Hl>C:\Users\student&gt;</Hl> dir /a<br />
            &nbsp;Volume in drive C is SYSTEM<br />
            &nbsp;Directory of C:\Users\student<br />
            <br />
            11/05/2025&nbsp;&nbsp;08:42&nbsp;&nbsp;&lt;DIR&gt;&nbsp;&nbsp;.<br />
            11/05/2025&nbsp;&nbsp;08:42&nbsp;&nbsp;&lt;DIR&gt;&nbsp;&nbsp;..<br />
            &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;hidden_data<br />
            &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;Desktop<br />
            &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;Documents
          </Term>
          <Lens variant="red" label="Red team lens">
            <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">dir /a</code> surfaces hidden files a plain <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">dir</code> misses - the same instinct as <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">ls -la</code> on Linux. Run it in every directory you land in, especially a user's home folder.
          </Lens>
        </AccordionTask>

        <AccordionTask ref={setRef(3)} num={4} icon={Network} title="Networking & Diagnostic Commands">
          <p className="max-w-[760px] text-[16px]">Monitoring network state and connectivity from the command line - the Windows counterparts to Session 02's <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">ifconfig</code>, <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">netstat</code>, and <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">ping</code>.</p>
          <DataTable
            headers={['Command', 'Description', 'Example']}
            rows={[
              [{ mono: true, text: 'ipconfig' }, 'Display IP, subnet, gateway, and DNS for every adapter', { mono: true, text: 'ipconfig /all' }],
              [{ mono: true, text: 'netstat' }, 'Show active TCP/UDP connections and listening ports', { mono: true, text: 'netstat -ano' }],
              [{ mono: true, text: 'ping' }, 'Test connectivity to a host with ICMP echo packets', { mono: true, text: 'ping -n 4 8.8.8.8' }],
              [{ mono: true, text: 'tracert' }, 'Trace the route packets take to a destination, hop by hop', { mono: true, text: 'tracert google.com' }],
            ]}
          />
          <Lens variant="red" label="Red team lens">
            <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">netstat -ano</code> is one of the first commands run after landing a shell - it adds the owning PID to every connection, letting you tie a suspicious listener straight back to <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">tasklist</code> output in the next section.
          </Lens>
        </AccordionTask>

        <AccordionTask ref={setRef(4)} num={5} icon={Activity} title="Process Management: tasklist & taskkill">
          <p className="max-w-[760px] text-[16px]">Enumerating and controlling what's actually running is a core part of both system administration and post-exploitation triage.</p>
          <Term>
            <Hl>C:\&gt;</Hl> tasklist<br />
            Image Name&nbsp;&nbsp;&nbsp;&nbsp;PID&nbsp;&nbsp;&nbsp;Session&nbsp;&nbsp;&nbsp;Mem Usage<br />
            System&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;4&nbsp;&nbsp;&nbsp;Services&nbsp;&nbsp;176 K<br />
            svchost.exe&nbsp;&nbsp;876&nbsp;&nbsp;&nbsp;Services&nbsp;&nbsp;15,204 K<br />
            explorer.exe&nbsp;1234&nbsp;&nbsp;Console&nbsp;&nbsp;&nbsp;87,452 K<br />
            malware.exe&nbsp;&nbsp;9999&nbsp;&nbsp;Console&nbsp;&nbsp;&nbsp;4,200 K<br />
            <br />
            <Hl>C:\&gt;</Hl> tasklist /svc /fi "PID eq 876" <span className="text-muted">(which services this process hosts)</span><br />
            <Hl>C:\&gt;</Hl> taskkill /PID 9999 /F<br />
            SUCCESS: The process with PID 9999 has been terminated.
          </Term>
          <Lens variant="red" label="Red team lens">
            Look for unusual process names, processes running from <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">Temp</code> or a user profile instead of <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">Program Files</code>, or a process with no matching legitimate service - all classic host-based indicators, whether you're the one who planted it or you're hunting for someone who did.
          </Lens>
        </AccordionTask>

        <AccordionTask ref={setRef(5)} num={6} icon={Eye} title="File Attributes & Linking: attrib, ren, mklink">
          <h3 className="mt-1 font-display text-base text-net">attrib - file attributes</h3>
          <DataTable
            headers={['Flag', 'Effect']}
            rows={[
              [{ mono: true, text: '+H / -H' }, 'Set / remove Hidden - hides the file from a plain dir listing'],
              [{ mono: true, text: '+R / -R' }, 'Set / remove Read-Only - blocks modification or deletion'],
              [{ mono: true, text: '+S / -S' }, 'Set / remove System - marks the file as an OS system file'],
              [{ mono: true, text: '+A / -A' }, 'Archive flag - indicates the file changed since the last backup'],
            ]}
          />
          <Term>
            <Hl>C:\&gt;</Hl> attrib +H +R secret.txt<br />
            <Hl>C:\&gt;</Hl> attrib<br />
            A&nbsp;&nbsp;H&nbsp;&nbsp;R&nbsp;&nbsp;&nbsp;&nbsp;C:\Users\user\secret.txt
          </Term>
          <h3 className="mt-5 font-display text-base text-net">ren - rename</h3>
          <Term>
            <Hl>C:\&gt;</Hl> ren oldname.txt newname.txt<br />
            <Hl>C:\&gt;</Hl> ren "My Folder" "New Folder"
          </Term>
          <h3 className="mt-5 font-display text-base text-net">mklink - symbolic & hard links</h3>
          <DataTable
            headers={['Flag', 'Link type']}
            rows={[
              [{ mono: true, text: '(none)' }, 'Soft symbolic link to a file - behaves like a shortcut'],
              [{ mono: true, text: '/D' }, 'Symbolic link to a directory'],
              [{ mono: true, text: '/H' }, 'Hard link - shares the same data on disk as the target'],
              [{ mono: true, text: '/J' }, 'Junction point - a directory-level hard link'],
            ]}
          />
          <Lens variant="red" label="Red team lens">
            Symlinks and junctions can be abused to escape a restricted directory or trick a process running as SYSTEM into reading or writing an attacker-controlled path instead of the one it expects - the same bug class behind several real Windows local-privilege-escalation CVEs involving arbitrary file writes.
          </Lens>
        </AccordionTask>

        <AccordionTask ref={setRef(6)} num={7} icon={Users} title="Users, Groups & Windows Permissions">
          <p className="max-w-[760px] text-[16px]">Windows access control: who can do what, and where.</p>
          <DataTable
            headers={['Command', 'Effect']}
            rows={[
              [{ mono: true, text: 'net user' }, 'List every local user account'],
              [{ mono: true, text: 'net user admin' }, "View one account's details"],
              [{ mono: true, text: 'net user bob pass /add' }, "Create user 'bob' with a password"],
              [{ mono: true, text: 'net user bob /delete' }, 'Delete a user account'],
              [{ mono: true, text: 'net localgroup' }, 'List every local group'],
              [{ mono: true, text: 'net localgroup Administrators' }, 'List members of the Administrators group'],
              [{ mono: true, text: 'net localgroup Administrators bob /add' }, "Add 'bob' to Administrators"],
            ]}
          />
          <h3 className="mt-5 font-display text-base text-net">ACL permission levels, most to least privileged</h3>
          <DataTable
            headers={['Level', 'Scope']}
            rows={[
              ['SYSTEM', 'Highest privilege - kernel and OS-level operations'],
              ['Administrators', 'Full control over the machine'],
              ['Power Users', 'Can install software and manage printers'],
              ['Users', 'Standard day-to-day operations'],
              ['Guests', 'Minimal, highly restricted access'],
            ]}
          />
          <p className="mt-4"><code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">icacls &lt;file&gt;</code> shows a file's permissions. <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">whoami /all</code> shows the current user's groups and privileges; <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">whoami /priv</code> shows privilege tokens specifically.</p>
          <Lens variant="red" label="Red team lens">
            <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">whoami /priv</code> is worth running on every new shell - an enabled token like <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">SeImpersonatePrivilege</code> on a low-privileged account is a well-documented, near-automatic path to SYSTEM via the Potato family of exploits; <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">SeBackupPrivilege</code>/<code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">SeRestorePrivilege</code> let you read or overwrite files - including the SAM hive - that ACLs would otherwise block.
          </Lens>
        </AccordionTask>

        <AccordionTask ref={setRef(7)} num={8} icon={KeyRound} title="Authentication & Security: UAC, SAM & NTLM">
          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
            <Card>
              <h3 className="font-display text-base text-net">UAC - User Account Control</h3>
              <p className="mt-1.5 text-sm text-muted">Prompts for confirmation before allowing an elevated action - even an admin account runs with a standard token by default until it's raised.</p>
              <p className="mt-1.5 text-sm text-muted"><b>Pentest:</b> UAC bypass techniques let an already-compromised standard token silently regain admin rights, no prompt shown.</p>
            </Card>
            <Card>
              <h3 className="font-display text-base text-net">RunAs - Elevation</h3>
              <p className="mt-1.5 text-sm text-muted">Runs a process under a different user's context:</p>
              <p className="mt-1.5 font-mono text-sm text-net">runas /user:DOMAIN\admin cmd.exe</p>
              <p className="mt-1.5 text-sm text-muted"><b>Pentest:</b> used with captured credentials to reach restricted areas without a full logon.</p>
            </Card>
            <Card>
              <h3 className="font-display text-base text-net">SAM - Security Account Manager</h3>
              <p className="mt-1.5 text-sm text-muted">Local database storing NTLM password hashes for local accounts, at <span className="font-mono text-net">C:\Windows\System32\config\SAM</span>.</p>
              <p className="mt-1.5 text-sm text-muted"><b>Pentest:</b> dumped with Mimikatz, Impacket's <span className="font-mono text-net">secretsdump.py</span>, or a Volume Shadow Copy when the file itself is locked.</p>
            </Card>
            <Card>
              <h3 className="font-display text-base text-net">NTLM - Authentication Protocol</h3>
              <p className="mt-1.5 text-sm text-muted">A challenge-response protocol - sends an NTLMv2 hash over the wire, never the plaintext password.</p>
              <p className="mt-1.5 text-sm text-muted"><b>Pentest:</b> Pass-the-Hash attacks authenticate directly with a captured hash - no cracking required.</p>
            </Card>
          </div>
          <Term>
            Login Request&nbsp;→&nbsp;NTLM Challenge&nbsp;→&nbsp;NTLM Response&nbsp;→&nbsp;Access Token&nbsp;→&nbsp;Resource Access
          </Term>
        </AccordionTask>

        <AccordionTask ref={setRef(8)} num={9} icon={Database} title="The Windows Registry & Persistence">
          <p className="max-w-[760px] text-[16px]">The <b>Registry</b> is the hierarchical database storing OS and application configuration - Windows has no single config-files-in-a-tree equivalent to <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">/etc</code>; this is it.</p>
          <DataTable
            headers={['Hive', 'Holds']}
            rows={[
              [{ mono: true, text: 'HKEY_LOCAL_MACHINE (HKLM)' }, 'Machine-wide config - SOFTWARE, SYSTEM, SAM, SECURITY subkeys'],
              [{ mono: true, text: 'HKEY_CURRENT_USER (HKCU)' }, "The logged-in user's own settings - SOFTWARE\\Microsoft, Environment, Console"],
              [{ mono: true, text: 'HKEY_CLASSES_ROOT (HKCR)' }, 'File association and COM class registration'],
              [{ mono: true, text: 'HKEY_USERS (HKU)' }, 'Settings for every loaded user profile on the machine'],
              [{ mono: true, text: 'HKEY_CURRENT_CONFIG (HKCC)' }, 'The current hardware profile'],
            ]}
          />
          <h3 className="mt-5 font-display text-base text-net">Persistence via the registry</h3>
          <DataTable
            headers={['Key', 'Path', 'Effect']}
            rows={[
              ['Run Key (HKCU)', { mono: true, text: 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run' }, 'Runs on this user\'s every login - no admin needed'],
              ['Run Key (HKLM)', { mono: true, text: 'HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Run' }, 'Runs on any user\'s login - requires admin to write'],
              ['Services', { mono: true, text: 'HKLM\\SYSTEM\\CurrentControlSet\\Services' }, 'Registers a binary as a Windows service'],
            ]}
          />
          <Term>
            <Hl>C:\&gt;</Hl> reg query HKCU\Environment<br />
            <Hl>C:\&gt;</Hl> reg add HKCU\Run /v Persist /t REG_SZ /d "cmd.exe"<br />
            <Hl>C:\&gt;</Hl> reg delete HKLM\Run /v OldEntry /f<br />
            <Hl>C:\&gt;</Hl> reg export HKLM backup.reg <span className="text-muted">(backs up the whole hive)</span>
          </Term>
          <Lens variant="red" label="Red team lens">
            The HKCU and HKLM Run keys are one of the most common persistence mechanisms in real malware - and equally, one of the first things blue teamers and IR analysts check with a plain <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">reg query</code>. It's a checkpoint that matters from both sides of the table.
          </Lens>
        </AccordionTask>

        <AccordionTask ref={setRef(9)} num={10} icon={Cog} title="Services Management: sc">
          <p className="max-w-[760px] text-[16px]"><code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">sc</code> ("service control") queries and manages Windows services - the rough equivalent of <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">systemctl</code> from Session 02.</p>
          <DataTable
            headers={['Command', 'Effect']}
            rows={[
              [{ mono: true, text: 'sc query' }, 'List all services and their states (RUNNING / STOPPED)'],
              [{ mono: true, text: 'sc query type= all' }, 'Include driver-type services too'],
              [{ mono: true, text: 'sc qc <name>' }, 'Show full service config - binary path, run-as account, startup type'],
              [{ mono: true, text: 'sc start <name>' }, 'Start a stopped service'],
              [{ mono: true, text: 'sc stop <name>' }, 'Stop a running service'],
              [{ mono: true, text: 'sc create <name> binPath= <exe>' }, 'Create a new service entry (requires admin)'],
              [{ mono: true, text: 'sc delete <name>' }, 'Delete a service permanently'],
            ]}
          />
          <Lens variant="red" label="Red team lens">
            <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">sc qc</code> reveals whether a service runs as <b>LocalSystem</b> and shows its exact binary path - two concrete privesc angles follow directly: a <b>weak folder ACL</b> on that binary's location lets you replace it and restart the service to get SYSTEM outright; an <b>unquoted service path</b> containing spaces (e.g. <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">C:\Program Files\My App\svc.exe</code>) makes Windows try each space-delimited segment in turn - a planted <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">C:\Program.exe</code> can win that race.
          </Lens>
        </AccordionTask>

        <AccordionTask ref={setRef(10)} num={11} icon={Clock} title="Task Scheduling & Persistence: schtasks">
          <p className="max-w-[760px] text-[16px]">Automated execution - genuinely useful for IT teams, and a double-edged sword the moment an attacker gets to it too.</p>
          <DataTable
            headers={['Command', 'Effect']}
            rows={[
              [{ mono: true, text: 'schtasks /query' }, 'List all scheduled tasks'],
              [{ mono: true, text: 'schtasks /query /fo LIST /v' }, 'Detailed list - shows the run-as user and command for each task'],
              [{ mono: true, text: 'schtasks /create /tn "Task" /tr cmd.exe /sc daily /st 09:00' }, 'Create a task running cmd.exe daily at 9 AM'],
              [{ mono: true, text: 'schtasks /run /tn "Task"' }, 'Immediately trigger a scheduled task'],
              [{ mono: true, text: 'schtasks /delete /tn "Task" /f' }, 'Delete a task silently, no confirmation'],
              [{ mono: true, text: 'schtasks /change /tn "Task" /ru SYSTEM' }, 'Change a task to run as SYSTEM (requires admin)'],
            ]}
          />
          <div className="mt-4 grid grid-cols-1 gap-3.5 md:grid-cols-2">
            <Card>
              <h3 className="font-display text-base text-net">Legitimate IT use</h3>
              <p className="mt-1.5 text-sm text-muted">Daily backup scripts, antivirus definition updates, log rotation and cleanup, scheduled system health checks.</p>
            </Card>
            <Card>
              <h3 className="font-display text-base text-net">Persistence technique</h3>
              <p className="mt-1.5 text-sm text-muted">Malware creates a task on boot or login, runs it as SYSTEM for full privilege, and often hides it inside an XML task definition rather than a plain command.</p>
            </Card>
          </div>
          <Term>
            <Hl>C:\&gt;</Hl> schtasks /create /tn "WindowsUpdate" /tr "C:\Temp\payload.exe" /sc onlogon /ru SYSTEM<br />
            SUCCESS: The scheduled task "WindowsUpdate" has been successfully created.
          </Term>
        </AccordionTask>

        <AccordionTask ref={setRef(11)} num={12} icon={Share2} title="Windows Networking & SMB File Sharing">
          <p className="max-w-[760px] text-[16px]"><b>SMB</b> (Server Message Block, port 445) is how Windows shares files and printers over a network - and one of the single richest attack surfaces on any Windows estate.</p>
          <DataTable
            headers={['Command', 'Effect']}
            rows={[
              [{ mono: true, text: 'net view \\\\target' }, 'List shares exposed by a target host'],
              [{ mono: true, text: 'net use Z: \\\\srv\\share' }, 'Map a remote share to local drive letter Z:'],
              [{ mono: true, text: 'net use Z: /delete' }, 'Disconnect a mapped drive'],
              [{ mono: true, text: 'net share' }, 'List shares hosted by the local machine'],
              [{ mono: true, text: 'net share Data=C:\\Data /grant:Everyone,FULL' }, 'Create a new share (rarely this permissive on purpose)'],
            ]}
          />
          <Lens variant="red" label="Red team lens">
            SMB pentest angles worth checking on every engagement: <b>EternalBlue</b> (MS17-010) - unauthenticated RCE via SMBv1; <b>Pass-the-Hash</b> - authenticate with an NTLM hash, no plaintext password needed; <b>SMB Relay</b> - relay a captured authentication attempt straight through to a second host. From a Linux attack box, <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">smbclient</code> and <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">enum4linux</code> enumerate shares the same way <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">net use</code> does from Windows - always check for null sessions and unauthenticated access first.
          </Lens>
        </AccordionTask>

        <AccordionTask ref={setRef(12)} num={13} icon={Building2} title="Active Directory Fundamentals for Pentesters">
          <p className="max-w-[760px] text-[16px]">
            Everything so far has been one machine at a time. <b>Active Directory (AD)</b> is what ties an entire enterprise
            together - a centralized directory of every user, computer, and group, and the authentication/authorization
            system every domain-joined machine trusts by default. Most real engagements against a Windows enterprise are, in
            practice, engagements against AD - a compromised laptop is rarely the goal, it's the first foothold toward it.
          </p>
          <DataTable
            headers={['Concept', 'What it is']}
            rows={[
              ['Domain Controller (DC)', 'The server holding the AD database and handling Kerberos/LDAP authentication for the domain'],
              ['Forest', 'The top-level container - a security boundary that can span multiple domains'],
              ['Domain', 'A management boundary inside a forest - holds users, computers, and Organizational Units'],
              ['Organizational Unit (OU)', 'A container used to group objects and apply Group Policy to them'],
              [{ mono: true, text: 'NTDS.dit' }, "The database file on a DC storing every AD object - including every user's password hash"],
              [{ mono: true, text: 'SYSVOL' }, 'A shared folder replicated across DCs, holding logon scripts and Group Policy - historically leaked credentials via Group Policy Preferences (cpassword)'],
            ]}
          />
          <h3 className="mt-5 font-display text-base text-net">Living-off-the-land enumeration</h3>
          <DataTable
            headers={['Command', 'Effect']}
            rows={[
              [{ mono: true, text: 'net user /domain' }, 'List every domain user account (instead of just local ones)'],
              [{ mono: true, text: 'net group /domain' }, 'List every domain group'],
              [{ mono: true, text: 'net group "Domain Admins" /domain' }, 'List members of the highest-value group in the domain'],
              [{ mono: true, text: 'nltest /domain_trusts' }, 'List trust relationships with other domains/forests'],
              [{ mono: true, text: 'klist' }, "Show this session's cached Kerberos tickets"],
            ]}
          />
          <p className="mt-4">Beyond built-in commands, <b>PowerView</b> and <b>BloodHound</b>/<b>SharpHound</b> are the standard tools for this - BloodHound in particular turns raw enumeration data into a graph of every possible attack path to Domain Admin, which is usually far shorter than it looks from the outside.</p>
          <h3 className="mt-5 font-display text-base text-net">Kerberos, in an AD context</h3>
          <p className="mt-1.5 max-w-[760px] text-[15px]">Session 08 covered NTLM's simple challenge-response flow. AD authentication normally goes through Kerberos instead, via the DC acting as the Key Distribution Center (KDC):</p>
          <Term>
            Client&nbsp;→&nbsp;KDC (AS-REQ)&nbsp;→&nbsp;TGT issued&nbsp;→&nbsp;KDC (TGS-REQ, using the TGT)&nbsp;→&nbsp;Service ticket (TGS)&nbsp;→&nbsp;Access to service
          </Term>
          <DataTable
            headers={['Attack', 'What it abuses']}
            rows={[
              ['Kerberoasting', 'Request a TGS for any account with an SPN, then crack it offline - no admin rights needed to ask for the ticket'],
              ['AS-REP Roasting', 'Targets accounts with Kerberos pre-authentication disabled - their AS-REP is crackable offline, no ticket request needed at all'],
              ['Pass-the-Ticket', 'Reuse a stolen Kerberos ticket (TGT or TGS) to authenticate as the user it belongs to'],
              ['Golden Ticket', "Forge a TGT using the domain's krbtgt account hash - grants domain-wide access as anyone, and survives until krbtgt is rotated twice"],
              ['Silver Ticket', "Forge a TGS for one specific service using that service account's hash - narrower than a Golden Ticket, but never touches the DC so it's harder to detect"],
              ['DCSync', 'Abuse replication permissions (Get-Changes / Get-Changes-All) to pull password hashes straight from a DC by mimicking another DC'],
            ]}
          />
          <Lens variant="red" label="Red team lens">
            Treat AD as its own discipline, not just "Windows with a domain login." The realistic path to Domain Admin is almost never a flashy zero-day - it's a chain of ordinary misconfigurations (an over-permissioned group, an unconstrained-delegation host, a service account with a weak password and an SPN) that BloodHound maps out for you. This section is the map's legend, not the whole map - a dedicated AD attack-paths session goes considerably deeper.
          </Lens>
        </AccordionTask>

        <AccordionTask ref={setRef(13)} num={14} icon={TrendingUp} title="What Is Privilege Escalation? Vertical vs Horizontal">
          <p className="max-w-[760px] text-[16px]">
            Every technique in this session so far has been building toward one goal: <b>privilege escalation</b> - taking
            the limited access you land with (a low-privileged user shell, a service account, a guest login) and turning it
            into something more useful. It's rarely optional. Almost no real engagement hands you SYSTEM or Domain Admin on
            the initial foothold, so this is the step that turns "I have a shell" into "I have something worth reporting."
          </p>
          <p className="mt-3 max-w-[760px]">Escalation moves in one of two directions, and it's worth being precise about which one you're doing:</p>
          <div className="mt-3.5 grid grid-cols-1 gap-3.5 md:grid-cols-2">
            <Card>
              <h3 className="font-display text-base text-net">Vertical escalation</h3>
              <p className="mt-1.5 text-sm text-muted">Moving <b>up</b> the privilege ladder - standard user → local admin → SYSTEM, or domain user → Domain Admin. This is what most people mean by "privesc," and what most of this session's techniques (weak service ACLs, SeImpersonatePrivilege, unquoted paths) target.</p>
            </Card>
            <Card>
              <h3 className="font-display text-base text-net">Horizontal escalation</h3>
              <p className="mt-1.5 text-sm text-muted">Moving <b>sideways</b> to a different account at roughly the same privilege level - compromising a coworker's account to reach files or systems your current account can't. No privilege ladder is climbed, but new access is gained all the same.</p>
            </Card>
          </div>
          <DataTable
            headers={['Scenario', 'Direction', 'Why']}
            rows={[
              ['Standard user → local Administrator via a weak service ACL', 'Vertical', 'Higher privilege level on the same box'],
              ['Compromised HR laptop → finance user\'s cached credentials', 'Horizontal', 'Same privilege tier, different account with different access'],
              ['Domain user → Domain Admin via Kerberoasting', 'Vertical', 'Highest privilege tier in the domain'],
              ['Web app account → a different web app account with DB access', 'Horizontal', 'Sideways move to reach a resource the first account lacked'],
            ]}
          />
          <Lens variant="red" label="Red team lens">
            Real engagements chain both. A horizontal move to a better-positioned account is often what makes the next vertical jump possible - e.g. moving sideways into an IT support account that happens to have local admin rights on every workstation, which is itself a vertical escalation waiting to be used elsewhere.
          </Lens>
        </AccordionTask>

        <AccordionTask ref={setRef(14)} num={15} icon={Search} title="The Enumeration Mindset: Think Before You Exploit">
          <p className="max-w-[760px] text-[16px]">
            The single biggest difference between a student who gets stuck at a low-privilege shell and one who
            consistently escalates isn't tool knowledge - it's a <b>mindset</b>. Privilege escalation is not a list of
            exploits to try one by one; it's a habit of asking the same three questions on every box, in order, before
            touching a single exploit.
          </p>
          <DataTable
            headers={['Question', 'What it answers', 'Commands from this session']}
            rows={[
              ['Who am I?', 'Current user, group memberships, and enabled privilege tokens', { mono: true, text: 'whoami /all, whoami /priv' }],
              ['What can I access?', 'Files, folders, shares, and services this account can read or write', { mono: true, text: 'icacls, net share, dir /a' }],
              ["What's different here?", 'Anything non-default: an odd service, a writable Program Files folder, a stray config file', { mono: true, text: 'sc qc, reg query, schtasks /query' }],
            ]}
          />
          <p className="mt-4 max-w-[760px]">
            Notice the order: identity first, access second, anomalies last. Skipping straight to "what's different" without
            first establishing who you are and what your account is entitled to means chasing red herrings - a service
            running as SYSTEM is only interesting if <i>you</i> can also influence it.
          </p>
          <Term>
            <Hl>C:\Users\student&gt;</Hl> whoami /priv<br />
            PRIVILEGES INFORMATION<br />
            ----------------------<br />
            Privilege Name&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;State<br />
            SeImpersonatePrivilege&nbsp;&nbsp;Enabled<br />
            <span className="text-muted">↳ answered "who am I" - now go check what that privilege actually unlocks before running any tool</span>
          </Term>
          <Lens variant="blue" label="Manual vs automated">
            WinPEAS, PowerUp, and Seatbelt automate exactly these three questions at scale - they don't do anything a human
            couldn't do manually, just faster and across more surface area. Run one early to save time, but treat its output
            as a set of leads to verify by hand, not a verdict. False positives are common, and understanding <i>why</i> a
            finding matters is what turns a tool's wall of text into an actual escalation path.
          </Lens>
          <Card className="mt-5">
            <h3 className="font-display text-base text-net">Common beginner mistakes</h3>
            <p className="mt-1.5 text-sm text-muted">The failure modes that stall students out at a low-privilege shell aren't usually a knowledge gap - they're habits. Watch for these specifically:</p>
            <ul className="mt-3 flex flex-col gap-2.5 text-sm text-muted">
              <li><b className="text-ink">Running an exploit you haven't read.</b> Copy-pasting a random script off GitHub is how boxes crash and how backdoored "PoCs" get you owned back - skim it first, understand what it actually does.</li>
              <li><b className="text-ink">Guessing instead of enumerating.</b> Jumping straight to "let me try the Potato exploit" without first confirming the token, service, or permission it depends on actually exists wastes far more time than the enumeration step would have.</li>
              <li><b className="text-ink">Chasing the first interesting thing you see.</b> An oddly-named process or an open port is a lead, not a finding - confirm it's actually reachable and actually yours to abuse before building a plan around it.</li>
              <li><b className="text-ink">Not re-running the framework on every new box.</b> What worked on the last machine (a specific weak service, a specific stray credential) rarely transfers - who-am-I/what-can-I-access/what's-different starts over every time.</li>
            </ul>
          </Card>
        </AccordionTask>

        <AccordionTask ref={setRef(15)} num={16} icon={AlertTriangle} title="Misconfiguration vs Vulnerability: Why Privesc Isn't Usually a CVE">
          <p className="max-w-[760px] text-[16px]">
            New students often picture privilege escalation as finding some exotic unpatched exploit. In practice, the
            overwhelming majority of real-world Windows privescs are <b>misconfigurations</b> - ordinary settings someone
            got wrong - not a piece of vulnerable code with a CVE number. Knowing which bucket you're dealing with changes
            where you should even start looking.
          </p>
          <DataTable
            headers={['', 'Misconfiguration', 'Vulnerability']}
            rows={[
              ['What it is', 'A setting, permission, or password that was never locked down correctly', 'A flaw in the software itself'],
              ['Example', 'A service running as SYSTEM with a folder anyone can write to', 'An unpatched kernel bug like a specific CVE'],
              ['How it\'s fixed', 'Reconfigure - tighten a permission, rotate a password, remove a stale Run key', 'Patch the binary'],
              ['How common in the wild', 'Very - present on most under-managed Windows boxes', 'Rare - most estates patch known kernel CVEs reasonably fast'],
              ['Where it appears in this session', 'Weak service/folder ACLs, unquoted paths, Run-key persistence, null SMB sessions', 'Not covered here - out of scope for a fundamentals session'],
            ]}
          />
          <Lens variant="red" label="Red team lens">
            This is why the checklist in the next section leads with permissions, ACLs, and configuration checks instead
            of "look for a kernel exploit." A misconfiguration is reliable, doesn't require a working public exploit for
            the exact patch level in front of you, and is far less likely to crash the box. Default to hunting for one
            first - a vulnerability-based escalation is the fallback, not the first move.
          </Lens>
        </AccordionTask>

        <AccordionTask ref={setRef(16)} num={17} icon={ListChecks} title="Putting It Together: A Privilege Escalation Checklist">
          <p className="max-w-[760px] text-[16px]">Every concrete escalation angle from this session, in the order worth checking on a real low-privilege Windows shell:</p>
          <DataTable
            headers={['#', 'Check', 'What it can get you']}
            rows={[
              [{ mono: true, text: '1' }, { mono: true, text: 'whoami /priv' }, 'SeImpersonate / SeAssignPrimaryToken enabled → Potato-family exploits to SYSTEM'],
              [{ mono: true, text: '2' }, { mono: true, text: 'sc qc <every LocalSystem service>' }, 'Weak binary ACL or unquoted path → replace the binary, restart as SYSTEM'],
              [{ mono: true, text: '3' }, { mono: true, text: 'icacls' }, 'Writable folder under Program Files / ProgramData → DLL hijack or config poisoning'],
              [{ mono: true, text: '4' }, { mono: true, text: 'reg query' }, 'Autologon credentials, or a Run key pointing at a writable path'],
              [{ mono: true, text: '5' }, { mono: true, text: 'schtasks /query /fo LIST /v' }, 'A task running as SYSTEM that calls a script or binary you can modify'],
              [{ mono: true, text: '6' }, { mono: true, text: 'SAM + NTLM' }, 'Dumped local hashes → pass-the-hash to another machine sharing that password'],
              [{ mono: true, text: '7' }, { mono: true, text: 'net view / smbclient -L' }, 'A null-session share holding a config file with plaintext credentials'],
            ]}
          />
          <p className="mt-4">Automated enumeration scripts - <b>WinPEAS</b>, <b>PowerUp</b>/<b>PrivescCheck</b> (PowerShell), and <b>Seatbelt</b> - check all of the above (and more) in seconds. Run one first on any box you land on in a lab or engagement, then use this session to actually understand what it's reporting instead of trusting its output blindly - false positives are common, and knowing *why* a finding matters is what separates a real escalation from a wasted afternoon.</p>

          <h3 className="mt-6 font-display text-base text-net">Worked example: the mindset framework end-to-end</h3>
          <p className="mt-1.5 max-w-[760px] text-[15px] text-muted">
            One concrete walkthrough, using nothing but what this session already covered, to show the who-am-I/what-can-I-access/what's-different
            framework from section 15 actually driving a real decision instead of staying theoretical.
          </p>
          <p className="mt-3 max-w-[760px]"><b>Scenario:</b> you've landed a low-privilege shell as <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">websvc</code> on a file server after a successful web app exploit. No further access has been handed to you - everything from here is enumeration.</p>
          <Term>
            <Hl>C:\Users\websvc&gt;</Hl> whoami /priv<br />
            <span className="text-muted">↳ Step 1 - Who am I? Nothing enabled here worth a Potato-style exploit. Move on.</span><br />
            <br />
            <Hl>C:\Users\websvc&gt;</Hl> icacls "C:\Apps\ReportingSvc"<br />
            C:\Apps\ReportingSvc BUILTIN\Users:(OI)(CI)(F)<br />
            <span className="text-muted">↳ Step 2 - What can I access? BUILTIN\Users has Full control (F) over this folder - and websvc is a member of Users.</span><br />
            <br />
            <Hl>C:\Users\websvc&gt;</Hl> sc qc ReportingSvc<br />
            SERVICE_NAME: ReportingSvc<br />
            &nbsp;&nbsp;&nbsp;BINARY_PATH_NAME&nbsp;&nbsp;: C:\Apps\ReportingSvc\svc.exe<br />
            &nbsp;&nbsp;&nbsp;START_TYPE&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;: AUTO_START<br />
            &nbsp;&nbsp;&nbsp;SERVICE_START_NAME : LocalSystem<br />
            <span className="text-muted">↳ Step 3 - What's different? A service running as SYSTEM, set to auto-start, whose entire folder your account can write to.</span>
          </Term>
          <p className="mt-3.5 max-w-[760px]">
            The chain writes itself once the three answers are lined up: <b>writable folder</b> + <b>SYSTEM-level service</b> + <b>auto-start</b> means
            replacing <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">svc.exe</code> with a payload of your own and triggering a restart -
            a reboot, a crash, or (with the right rights) <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">sc stop</code> / <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">sc start</code> - hands
            back a shell running as SYSTEM. This is checklist items 2 and 3 above, arrived at the same way every time: identity, then access, then the one
            thing that's actually misconfigured - never the other order.
          </p>

          <Card className="mt-5">
            <h3 className="flex items-center gap-2 font-display text-base text-net"><ExternalLink aria-hidden="true" className="h-4 w-4" /> Further Practice (external, optional)</h3>
            <p className="mt-1.5 text-sm text-muted">Real, self-paced TryHackMe rooms if you want to go beyond this session - not required, not graded, just genuinely useful. Complete all three in order; roughly 3 hours total.</p>
            <ul className="mt-3 flex flex-col gap-2 text-sm">
              <li>
                <a href="https://tryhackme.com/room/windowsfundamentals1xbx" target="_blank" rel="noopener noreferrer" className="text-net underline underline-offset-2">TryHackMe - Windows Fundamentals 1</a>
                <span className="text-muted"> - the Windows GUI, file system, user account control, and Control Panel.</span>
              </li>
              <li>
                <a href="https://tryhackme.com/room/windowsfundamentals2x0x" target="_blank" rel="noopener noreferrer" className="text-net underline underline-offset-2">TryHackMe - Windows Fundamentals 2</a>
                <span className="text-muted"> - System Configuration, Computer Management, Resource Monitor, CMD, and the Registry.</span>
              </li>
              <li>
                <a href="https://tryhackme.com/room/windowsfundamentals3xzx" target="_blank" rel="noopener noreferrer" className="text-net underline underline-offset-2">TryHackMe - Windows Fundamentals 3</a>
                <span className="text-muted"> - Security Center, Windows Update, Firewall, BitLocker, and system protection.</span>
              </li>
            </ul>
          </Card>
        </AccordionTask>
        </div>
      </div>

      <DoneCard
        summary="You now know your way around a Windows host with a pentester's eye: the enterprise attack surface and key ports (SMB, RDP, WinRM, LDAP, Kerberos); the C:\ file system and where credentials and DLL-hijack targets hide; core CMD navigation, networking, and process commands; file attributes and link abuse; users, groups, and ACL levels; UAC, RunAs, SAM, and NTLM/pass-the-hash; the registry and Run-key persistence; service enumeration and unquoted-path/weak-ACL privesc; schtasks persistence; SMB file sharing and its classic attack angles; Active Directory fundamentals - domains, Kerberos, and Kerberoasting/Golden Ticket/DCSync-class attacks; the vertical-vs-horizontal escalation mindset; a repeatable who-am-I/what-can-I-access/what's-different enumeration framework; why real privesc is usually a misconfiguration rather than a CVE; and a consolidated privilege escalation checklist tying all of it together."
        footer="CyberLabs · Session 03 · Windows Fundamentals & Privilege Escalation · built for Pentester & Red Team tracks"
        nextHref="/labs/session-3"
        nextLabel="Test your knowledge - Labs →"
      />
    </Layout>
  )
}
