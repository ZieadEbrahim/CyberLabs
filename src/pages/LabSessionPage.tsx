import { Link, useParams } from 'react-router-dom'
import Layout from '@/components/layout/Layout'
import MatchGame from '@/components/content/MatchGame'
import Quiz from '@/components/content/Quiz'
import FillInBlank from '@/components/content/FillInBlank'
import SandboxTerminal from '@/components/content/SandboxTerminal'
import SandboxTask from '@/components/content/SandboxTask'
import WinSandboxTerminal from '@/components/content/WinSandboxTerminal'
import ReconSandboxTerminal from '@/components/content/ReconSandboxTerminal'
import Card from '@/components/content/Card'
import SessionUnavailable from '@/components/content/SessionUnavailable'
import PageLoader from '@/components/layout/PageLoader'
import { useSessionVisibility } from '@/hooks/useSessionVisibility'
import { useAuth } from '@/contexts/AuthContext'
import type { QuizQuestion, FibQuestion } from '@/data/schemas'

const SESSION_TITLES: Record<string, string> = {
  'session-1': 'Session 1 · Introduction to Networking',
  'session-2': 'Session 2 · Linux Fundamentals & Core Command Line',
  'session-3': 'Session 3 · Windows Fundamentals & Privilege Escalation',
  'session-4': 'Session 4 · OSINT & Network Reconnaissance',
}

const QUIZ: QuizQuestion[] = [
  { q: 'Which of these best describes a WAN?', o: ['A single office network', 'Connects LANs that are geographically far apart', 'A wireless-only network', 'A single device\'s address'], a: 1, w: 'A Wide Area Network links LANs that are far apart - a company connecting offices in different cities, for example.' },
  { q: 'Which OSI layer do switches mainly operate at?', o: ['Layer 1 (Physical)', 'Layer 2 (Data Link)', 'Layer 3 (Network)', 'Layer 4 (Transport)'], a: 1, w: "Switches forward traffic using MAC addresses - that's Layer 2, the Data Link layer." },
  { q: 'Common interview question: what is the key functional difference between TCP and UDP?', o: ['TCP works over Wi-Fi only', 'TCP guarantees delivery and order, UDP does not', 'UDP is only used for email', 'There is no real difference'], a: 1, w: 'TCP is connection-oriented and reliable (handshake, retransmission, ordering). UDP just sends - faster, but with zero delivery guarantee.' },
  { q: 'Which of these is a private (internal-only) IP address?', o: ['8.8.8.8', '192.168.1.5', '1.1.1.1', '172.32.0.1'], a: 1, w: '192.168.x.x is a reserved private range. 172.32.0.1 is just outside the private 172.16–172.31 block, and the others are public DNS resolvers.' },
  { q: 'What does the loopback address 127.0.0.1 point to?', o: ['The default gateway', 'A public DNS server', 'The same machine you\'re on', "Your ISP's router"], a: 2, w: '127.0.0.1 (localhost) always points back at the machine you\'re running it from - it tests your own network stack, not anything on the wire.' },
  { q: 'What port does HTTPS use by default?', o: ['21', '80', '443', '22'], a: 2, w: 'HTTPS (encrypted web) uses port 443. Port 80 is plain HTTP.' },
  { q: 'Which port does SSH use by default?', o: ['21', '22', '23', '25'], a: 1, w: 'SSH (encrypted remote shell access) listens on port 22 by default.' },
  { q: 'Common interview question: what problem does NAT solve for a home or office network?', o: ['It encrypts all traffic automatically', 'It lets many private-IP devices share one public IP address', 'It assigns MAC addresses to new devices', 'It blocks all incoming connections'], a: 1, w: "NAT rewrites private source addresses to the router's one public IP on the way out, and remembers how to route replies back - which is exactly how a whole household shares one Internet connection." },
  { q: 'Which network device connects different networks and directs traffic based on IP address?', o: ['Switch', 'Router', 'Access point', 'Hub'], a: 1, w: 'A router operates at Layer 3 and forwards traffic between different networks based on IP address - a switch instead moves traffic within one network by MAC address.' },
  { q: 'What does a firewall primarily do?', o: ['Speeds up your Wi-Fi', 'Assigns IP addresses', 'Filters traffic against a rule set', 'Translates domain names to IPs'], a: 2, w: "A firewall inspects traffic and allows or blocks it based on rules - it's usually the first real obstacle between an attacker and a network." },
  { q: "What's it called when each layer wraps data in its own header on the way down the stack?", o: ['Decapsulation', 'Fragmentation', 'Encapsulation', 'Routing'], a: 2, w: "Encapsulation = wrapping data with each layer's header on the way down. Unwrapping it at the destination is decapsulation." },
  { q: "What's usually the first step when your browser loads a page by domain name?", o: ['TCP handshake', 'DNS lookup', 'HTTP request', 'Decapsulation'], a: 1, w: 'Your device first has to resolve the domain name to an IP address via DNS before it can open a connection to anything.' },
  { q: 'What does ARP resolve an IP address to?', o: ['A domain name', 'A MAC address', 'A port number', 'A subnet mask'], a: 1, w: 'ARP exists purely to answer "which MAC address does this IP belong to on the local network?"' },
  { q: "In DHCP's DORA process, which step is the initial broadcast asking for an IP?", o: ['Offer', 'Discover', 'Request', 'Acknowledge'], a: 1, w: 'Discover comes first - the new device has no IP yet, so it has to broadcast to find a DHCP server at all.' },
  { q: "Which DNS record type stores a domain's IPv4 address?", o: ['MX', 'CNAME', 'A', 'NS'], a: 2, w: 'An "A" record maps a domain name straight to an IPv4 address. AAAA is the IPv6 equivalent.' },
  { q: 'What is the correct order of the TCP 3-way handshake?', o: ['ACK, SYN, SYN-ACK', 'SYN, SYN-ACK, ACK', 'SYN-ACK, SYN, ACK', 'SYN, ACK, SYN-ACK'], a: 1, w: 'SYN opens, SYN-ACK confirms both directions, ACK finishes it - then real data can flow.' },
  { q: 'A /26 subnet has how many usable host addresses?', o: ['30', '62', '126', '254'], a: 1, w: 'A /26 leaves 6 host bits (2^6 = 64 addresses), minus 2 reserved for network and broadcast = 62 usable.' },
  { q: 'Which IP header field decrements at every router hop and causes the packet to be dropped at zero?', o: ['Checksum', 'TTL', 'Sequence number', 'Port number'], a: 1, w: "TTL (Time To Live) stops a misrouted packet from looping the Internet forever - it's also exactly what traceroute exploits to map a path hop-by-hop." },
]

const FIB: FibQuestion[] = [
  { q: 'What do we call a network that spans a single building or campus?', answer: 'LAN' },
  { q: 'What port does HTTPS use by default?', answer: '443' },
  { q: 'What port does Telnet use by default?', answer: '23' },
  { q: "What's the loopback IP address every machine has?", answer: '127.0.0.1' },
  { q: 'How many usable host addresses are in a /24 network?', answer: '254' },
  { q: 'Which OSI layer number do switches operate at?', answer: '2' },
  { q: 'Which layer of the TCP/IP model handles protocols like HTTP and DNS?', answer: 'application' },
  { q: 'What network device connects devices within the same network using MAC addresses?', answer: 'switch' },
  { q: 'What network device connects different networks based on IP address?', answer: 'router' },
  { q: "What's the term for wrapping data in a new header at each layer, going down the stack?", answer: 'encapsulation' },
  { q: 'What protocol resolves an IP address to a MAC address on a local network?', answer: 'ARP' },
  { q: "What's the acronym for DHCP's four-step process (Discover, Offer, Request, Acknowledge)?", answer: 'DORA' },
]

// Trimmed from 20 down to just the 3 questions this sandbox genuinely can't
// grade hands-on: no systemd running as PID 1 (systemctl), no network
// (apt-get update), and no way to reboot the container mid-check (/tmp
// persistence). Everything else that used to be multiple-choice is now a
// real terminal task above instead - see server/src/routes/sandbox.ts.
const LINUX_QUIZ: QuizQuestion[] = [
  { q: 'Which directory is cleared automatically on reboot?', o: ['/home', '/tmp', '/etc', '/root'], a: 1, w: '/tmp is explicitly for temporary files - nothing there is guaranteed to survive a restart.' },
  { q: 'Which command checks whether a systemd service is currently running?', o: ['systemctl enable name', 'systemctl status name', 'systemctl start name', 'systemctl list name'], a: 1, w: 'systemctl status shows whether a service is active, running, or failed, without changing its state.' },
  { q: 'Before installing new software with apt, which command should you run first?', o: ['apt-get install', 'apt-get update', 'apt-get remove', 'apt-cache search'], a: 1, w: 'apt-get update refreshes the local package list, so the install that follows isn\'t working from stale information.' },
]

const LINUX_FIB: FibQuestion[] = [
  { q: 'What command prints the name of the currently logged-in user?', answer: 'whoami' },
  { q: "What character is a shortcut for a user's home directory?", answer: '~' },
  { q: "What's the general term for feeding one command's output into another command's input?", answer: 'piping' },
  { q: 'Which file lists every group and its members on a Linux system?', answer: '/etc/group' },
  { q: 'What command switches you to another user account for the rest of the session?', answer: 'su' },
  { q: 'What command runs a single command with root privileges, without fully switching users?', answer: 'sudo' },
  { q: 'What init system does systemctl control on most modern distributions?', answer: 'systemd' },
  { q: 'What single permission number represents read + write + execute together?', answer: '7' },
  { q: 'What command searches the entire filesystem for a file by name?', answer: 'find' },
  { q: "What do we call a file or directory whose name starts with a dot?", answer: 'hidden' },
  { q: 'Which command safely edits the sudoers configuration file?', answer: 'visudo' },
  { q: 'What tool installs a standalone .deb package file directly?', answer: 'dpkg' },
]

function Session2Labs() {
  return (
    <>
      <SandboxTerminal />
      <SandboxTask taskId="s2-pwd-location" />
      <SandboxTask taskId="s2-hidden-ls" />
      <SandboxTask taskId="s2-leaked-password" />
      <SandboxTask taskId="s2-grep-recursive" />
      <SandboxTask taskId="s2-copy-here" />
      <SandboxTask taskId="s2-cleanup-rm" />
      <SandboxTask taskId="s2-or-operator" />
      <SandboxTask taskId="s2-redirect-both" />
      <SandboxTask taskId="s2-pipe-count" />
      <SandboxTask taskId="s2-path-tool" />
      <SandboxTask taskId="s2-passwd-uid" />
      <SandboxTask taskId="s2-shadow-file" />
      <SandboxTask taskId="s2-su-dash" />
      <SandboxTask taskId="s2-sudo-list" />
      <SandboxTask taskId="s2-etc-count" />
      <SandboxTask taskId="s2-chmod-600" />
      <SandboxTask taskId="s2-chmod-750" />
      <SandboxTask taskId="s2-harden-script" />
      <SandboxTask taskId="s2-suid-hunt" />
      <SandboxTask taskId="s2-privesc-flag" />
      <SandboxTask taskId="s2-brute-force-ip" />
      <SandboxTask taskId="s2-hidden-backdoor" />

      <div className="rounded-xl border border-line bg-surface2 p-6.5 shadow-sm">
        <h2 className="font-display text-lg text-net">Command ↔ Description - Matching Game</h2>
        <p className="mt-1.5 max-w-[760px] text-[15px] text-muted">Flip two cards to match a command with what it does. Match all pairs in as few moves as possible.</p>
        <MatchGame pairs={[
          ['ls', 'List files'],
          ['cd', 'Change directory'],
          ['pwd', 'Print directory'],
          ['grep', 'Search text'],
          ['chmod', 'Change permissions'],
          ['sudo', 'Run as root'],
          ['ps', 'List processes'],
          ['find', 'Search files'],
        ]} />
      </div>

      <div className="rounded-xl border border-line bg-surface2 p-6.5 shadow-sm">
        <h3 className="flex items-center gap-2.5 font-display text-lg">Ice Breaker <span className="rounded-full border border-amberx/40 bg-amberx/12 px-2.5 py-0.5 font-mono text-[11px] text-amberx">3 QUESTIONS</span></h3>
        <p className="mt-1 text-sm text-muted">Zero stakes. Nothing here is graded or saved to a server - it's just a quick way to check what landed.</p>
        <div className="mt-4">
          <Quiz id="s2-quiz" questions={LINUX_QUIZ} />
        </div>
      </div>

      <div className="rounded-xl border border-line bg-surface2 p-6.5 shadow-sm">
        <h3 className="flex items-center gap-2.5 font-display text-lg">Type It Out <span className="rounded-full border border-amberx/40 bg-amberx/12 px-2.5 py-0.5 font-mono text-[11px] text-amberx">12 SHORT ANSWERS</span></h3>
        <p className="mt-1 text-sm text-muted">Same idea, but you type the answer this time instead of picking one. Still no pressure.</p>
        <div className="mt-4">
          <FillInBlank id="s2-fib" questions={LINUX_FIB} />
        </div>
      </div>
    </>
  )
}

const WINDOWS_QUIZ: QuizQuestion[] = [
  { q: 'Which port does SMB use by default?', o: ['139', '445', '3389', '5985'], a: 1, w: 'SMB listens on 445 (139 is the older NetBIOS session port some legacy setups still use alongside it).' },
  { q: 'Which command lists all running processes with their PID and memory usage?', o: ['tasklist', 'netstat', 'sc query', 'schtasks'], a: 0, w: 'tasklist enumerates every running process - taskkill is what terminates one by PID afterward.' },
  { q: 'Which command forcibly terminates the process with PID 9999?', o: ['taskkill /PID 9999', 'taskkill /PID 9999 /F', 'del /PID 9999', 'sc stop 9999'], a: 1, w: 'The /F flag forces termination - without it, taskkill can fail against a process that ignores the polite request to close.' },
  { q: 'Where are local account NTLM password hashes stored?', o: ['C:\\Windows\\System32\\config\\SAM', 'C:\\Windows\\System32\\drivers\\etc\\hosts', 'C:\\Users\\Public\\hashes.txt', 'C:\\ProgramData\\ntlm.dat'], a: 0, w: 'The SAM (Security Account Manager) database at System32\\config\\SAM holds local account NTLM hashes.' },
  { q: 'What do we call authenticating with a captured NTLM hash instead of the plaintext password?', o: ['SMB Relay', 'Pass-the-Hash', 'Kerberoasting', 'DLL hijacking'], a: 1, w: 'Pass-the-Hash sends the hash itself through NTLM authentication - no cracking required.' },
  { q: 'Which registry hive holds machine-wide settings, including SAM and SECURITY?', o: ['HKCU', 'HKLM', 'HKCR', 'HKU'], a: 1, w: 'HKEY_LOCAL_MACHINE (HKLM) is the machine-wide hive - HKCU is scoped to the currently logged-in user instead.' },
  { q: 'Which registry key is a classic auto-start persistence location for the current user?', o: ['HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run', 'HKLM\\SYSTEM\\CurrentControlSet\\Services', 'HKCR\\.exe', 'HKCC'], a: 0, w: "Anything placed in this user's Run key launches automatically on every login for that account." },
  { q: "Which command shows a Windows service's binary path and run-as account?", o: ['sc query', 'sc qc <name>', 'sc start <name>', 'tasklist /svc'], a: 1, w: 'sc qc ("query config") reveals the full config, including BINARY_PATH_NAME and the account the service runs as.' },
  { q: 'An unquoted service binary path containing spaces is exploitable because...', o: ['Windows always runs it as SYSTEM regardless of ACLs', 'Windows tries each space-delimited segment in turn as a possible executable', 'Services ignore file permissions entirely', 'It automatically disables UAC'], a: 1, w: 'Given C:\\Program Files\\My App\\svc.exe, Windows will try C:\\Program.exe first if it exists - a planted binary there wins the race.' },
  { q: "Which whoami flag lists the current user's privilege tokens directly?", o: ['whoami /all', 'whoami /priv', 'whoami /user', 'whoami /groups'], a: 1, w: 'whoami /priv isolates just the privilege tokens - things like SeImpersonatePrivilege that can be a direct path to SYSTEM.' },
  { q: 'Which command creates scheduled-task persistence that runs as SYSTEM at every login?', o: ['schtasks /create /tn "x" /tr payload.exe /sc onlogon /ru SYSTEM', 'net user SYSTEM /add', 'sc create SYSTEM', 'reg add SYSTEM'], a: 0, w: 'schtasks with /ru SYSTEM and /sc onlogon is the textbook persistence pattern - runs at full privilege on every login.' },
  { q: 'Which command displays full IP configuration detail, including MAC address, for every adapter?', o: ['netstat -ano', 'ipconfig /all', 'tracert', 'ping -n 4'], a: 1, w: 'ipconfig /all gives the complete picture - plain ipconfig only shows the essentials.' },
  { q: 'What does UAC do by default, even for a user in the Administrators group?', o: ['Blocks every admin action permanently', "Runs the account with a standard token until an action is explicitly elevated", 'Encrypts the SAM database', 'Disables the Registry entirely'], a: 1, w: "Even admin accounts run with a filtered, standard-level token by default - UAC is the prompt that raises it when something actually needs elevation." },
  { q: "Which command adds user 'bob' to the local Administrators group?", o: ['net localgroup Administrators bob /add', 'net user Administrators bob /add', 'net group Administrators bob', 'sc create Administrators bob'], a: 0, w: 'net localgroup manages group membership; net user manages the account itself.' },
  { q: 'Which of these is a real, unauthenticated SMBv1 remote code execution vulnerability?', o: ['PrintNightmare', 'EternalBlue (MS17-010)', 'Kerberoasting', 'Pass-the-Hash'], a: 1, w: 'EternalBlue (MS17-010) is the SMBv1 RCE behind WannaCry and NotPetya. PrintNightmare targets the Print Spooler instead.' },
  { q: 'Which attrib flag hides a file from a plain dir listing?', o: ['+R', '+H', '+S', '+A'], a: 1, w: '+H sets the Hidden attribute. +R is read-only, +S is system, +A is the archive flag.' },
  { q: 'What Windows service holds the AD database and handles domain authentication?', o: ['Domain Controller', 'Workgroup Server', 'RADIUS Server', 'DNS Forwarder'], a: 0, w: 'A Domain Controller hosts NTDS.dit and runs Kerberos/LDAP authentication for every domain-joined machine.' },
  { q: 'Which attack requests a service ticket (TGS) for an SPN-linked account, then cracks it offline?', o: ['AS-REP Roasting', 'Kerberoasting', 'Pass-the-Hash', 'DCSync'], a: 1, w: "Kerberoasting targets service accounts specifically - any authenticated user can request a TGS for one, no admin rights required." },
  { q: "Forging a TGT using the domain's krbtgt account hash is called a...", o: ['Silver Ticket', 'Golden Ticket', 'Pass-the-Ticket', 'AS-REP Roast'], a: 1, w: 'A Golden Ticket, forged with the krbtgt hash, grants domain-wide access as anyone and survives until krbtgt is rotated twice.' },
  { q: 'Which AD abuse technique pulls password hashes directly from a Domain Controller by mimicking replication traffic?', o: ['DCSync', 'Kerberoasting', 'SMB Relay', 'LLMNR poisoning'], a: 0, w: 'DCSync abuses Replicating Directory Changes permissions to request password data as if it were another DC.' },
  { q: 'Escalating from a standard domain user to Domain Admin is an example of...', o: ['Horizontal escalation', 'Vertical escalation', 'Lateral movement only', 'Privilege containment'], a: 1, w: "Vertical escalation moves up the privilege ladder - standard user to Domain Admin is the largest possible vertical jump in a domain." },
  { q: "Compromising a coworker's account at the same privilege level to reach files your own account can't is called...", o: ['Vertical escalation', 'Privilege containment', 'Horizontal escalation', 'Token impersonation'], a: 2, w: 'Horizontal escalation moves sideways to a different account without necessarily climbing the privilege ladder at all.' },
  { q: 'In the who-am-I / what-can-I-access / what\'s-different enumeration framework, which question should be answered first?', o: ["What's different here?", 'What can I access?', 'Who am I?', 'They can be done in any order'], a: 2, w: "Identity first - a service running as SYSTEM is only interesting once you know your own account's groups and privilege tokens well enough to judge whether you can actually influence it." },
  { q: 'Which is more common in real-world Windows privilege escalation?', o: ['An unpatched kernel vulnerability with a CVE', 'A misconfiguration like a weak permission or stored password', 'Both are equally common', 'Neither - most systems are unescalatable'], a: 1, w: 'Misconfigurations (weak ACLs, stray credentials, bad service permissions) vastly outnumber exploitable kernel CVEs on a typical under-managed Windows estate.' },
]

const WINDOWS_FIB: FibQuestion[] = [
  { q: 'What command lists every local user account on a Windows machine?', answer: 'net user' },
  { q: 'What is the default port SMB listens on?', answer: '445' },
  { q: 'What database stores local account NTLM password hashes?', answer: 'SAM' },
  { q: 'What do we call authenticating with a captured NTLM hash instead of a password?', answer: 'pass-the-hash' },
  { q: 'Which registry hive holds per-machine configuration, including SAM and SECURITY?', answer: 'HKLM' },
  { q: "What command shows a Windows service's full configuration, including its binary path?", answer: 'sc qc' },
  { q: "What whoami flag lists the current user's privilege tokens?", answer: '/priv' },
  { q: 'What command schedules a task to run automatically, e.g. at logon?', answer: 'schtasks' },
  { q: 'What attrib flag marks a file read-only?', answer: '+R' },
  { q: 'What is the name of the Windows prompt asking for confirmation before an elevated action?', answer: 'UAC' },
  { q: 'Which command maps a remote SMB share to a local drive letter?', answer: 'net use' },
  { q: 'What is the name of the well-known SMBv1 remote code execution vulnerability patched by MS17-010?', answer: 'EternalBlue' },
  { q: 'What is the top-level Active Directory container that forms a security boundary across domains?', answer: 'forest' },
  { q: 'What is the name of the account whose password hash lets an attacker forge a Golden Ticket?', answer: 'krbtgt' },
  { q: 'What free tool builds a graph of Active Directory attack paths from enumeration data?', answer: 'BloodHound' },
  { q: 'What term describes escalating from a standard user up to SYSTEM or Domain Admin?', answer: 'vertical' },
  { q: 'What term describes moving sideways to a different account at the same privilege level?', answer: 'horizontal' },
  { q: 'What is the more common root cause of real Windows privesc: a misconfiguration or a CVE?', answer: 'misconfiguration' },
]

function Session3Labs() {
  return (
    <>
      <WinSandboxTerminal />
      <SandboxTask taskId="s3-whoami-priv" apiBase="/win-sandbox" />
      <SandboxTask taskId="s3-hidden-notes" apiBase="/win-sandbox" />
      <SandboxTask taskId="s3-leaked-ini" apiBase="/win-sandbox" />
      <SandboxTask taskId="s3-attrib-lockdown" apiBase="/win-sandbox" />
      <SandboxTask taskId="s3-icacls-check" apiBase="/win-sandbox" />
      <SandboxTask taskId="s3-service-enum" apiBase="/win-sandbox" />
      <SandboxTask taskId="s3-service-privesc" apiBase="/win-sandbox" />
      <SandboxTask taskId="s3-unquoted-path" apiBase="/win-sandbox" />
      <SandboxTask taskId="s3-registry-run-key" apiBase="/win-sandbox" />
      <SandboxTask taskId="s3-registry-persist" apiBase="/win-sandbox" />
      <SandboxTask taskId="s3-schtasks-persist" apiBase="/win-sandbox" />
      <SandboxTask taskId="s3-net-user-enum" apiBase="/win-sandbox" />
      <SandboxTask taskId="s3-net-localgroup" apiBase="/win-sandbox" />
      <SandboxTask taskId="s3-tasklist-hunt" apiBase="/win-sandbox" />

      <div className="rounded-xl border border-line bg-surface2 p-6.5 shadow-sm">
        <h2 className="font-display text-lg text-net">Command ↔ Description - Matching Game</h2>
        <p className="mt-1.5 max-w-[760px] text-[15px] text-muted">Flip two cards to match a Windows command with what it does. Match all pairs in as few moves as possible.</p>
        <MatchGame pairs={[
          ['sc qc', 'Show service config'],
          ['whoami /priv', 'List privilege tokens'],
          ['net user', 'List local users'],
          ['reg query', 'Read registry keys'],
          ['schtasks', 'Schedule a task'],
          ['tasklist', 'List processes'],
          ['netstat -ano', 'Show connections + PID'],
          ['icacls', 'Show file permissions'],
        ]} />
      </div>

      <div className="rounded-xl border border-line bg-surface2 p-6.5 shadow-sm">
        <h3 className="flex items-center gap-2.5 font-display text-lg">Ice Breaker <span className="rounded-full border border-amberx/40 bg-amberx/12 px-2.5 py-0.5 font-mono text-[11px] text-amberx">24 QUESTIONS</span></h3>
        <p className="mt-1 text-sm text-muted">Zero stakes. Nothing here is graded or saved to a server - it's just a quick way to check what landed.</p>
        <div className="mt-4">
          <Quiz id="s3-quiz" questions={WINDOWS_QUIZ} />
        </div>
      </div>

      <div className="rounded-xl border border-line bg-surface2 p-6.5 shadow-sm">
        <h3 className="flex items-center gap-2.5 font-display text-lg">Type It Out <span className="rounded-full border border-amberx/40 bg-amberx/12 px-2.5 py-0.5 font-mono text-[11px] text-amberx">18 SHORT ANSWERS</span></h3>
        <p className="mt-1 text-sm text-muted">Same idea, but you type the answer this time instead of picking one. Still no pressure.</p>
        <div className="mt-4">
          <FillInBlank id="s3-fib" questions={WINDOWS_FIB} />
        </div>
      </div>

      <Card>
        <h3 className="flex items-center gap-2 font-display text-base text-net">Prefer a Real Machine? TryHackMe Windows Fundamentals</h3>
        <p className="mt-1.5 text-sm text-muted">The shell above is scripted, not a real Windows box - a genuine per-student Windows VM is a different order of infrastructure than Session 02's real Linux container. These three free TryHackMe rooms run on an actual Windows VM if you want that too.</p>
        <ul className="mt-3 flex flex-col gap-2 text-sm">
          <li>
            <a href="https://tryhackme.com/room/windowsfundamentals1xbx" target="_blank" rel="noopener noreferrer" className="text-net underline underline-offset-2">Windows Fundamentals 1</a>
            <span className="text-muted"> - GUI, file system, UAC, Control Panel.</span>
          </li>
          <li>
            <a href="https://tryhackme.com/room/windowsfundamentals2x0x" target="_blank" rel="noopener noreferrer" className="text-net underline underline-offset-2">Windows Fundamentals 2</a>
            <span className="text-muted"> - System Configuration, Computer Management, CMD, the Registry.</span>
          </li>
          <li>
            <a href="https://tryhackme.com/room/windowsfundamentals3xzx" target="_blank" rel="noopener noreferrer" className="text-net underline underline-offset-2">Windows Fundamentals 3</a>
            <span className="text-muted"> - Security Center, Windows Update, Firewall, BitLocker.</span>
          </li>
        </ul>
      </Card>
    </>
  )
}

const RECON_QUIZ: QuizQuestion[] = [
  { q: 'Which recon category has the lowest detection risk?', o: ['Active recon', 'Passive recon', 'Both are identical', 'Neither generates any risk'], a: 1, w: 'Passive recon uses public/third-party information only - the target never sees any of your traffic.' },
  { q: 'Which of these is an example of active recon?', o: ['Reading WHOIS records', 'Checking Shodan', 'Running an Nmap scan', 'Browsing cached search results'], a: 2, w: 'Nmap sends real packets to the target - that direct interaction is what makes it active, not passive.' },
  { q: 'What does the dig flag +norecurse do?', o: ['Forces a zone transfer', 'Asks a nameserver to answer only from its own data, not the full resolution chain', 'Randomizes the query source port', 'Queries every record type at once'], a: 1, w: '+norecurse asks one specific nameserver to answer only from what it already holds, rather than chasing the full resolution chain on your behalf.' },
  { q: 'A DNS zone transfer (AXFR) should normally only succeed between...', o: ['Any two nameservers on the internet', "A domain's own trusted primary and secondary nameservers", 'A client and any public resolver', 'A web server and its CDN'], a: 1, w: "AXFR is meant to replicate a zone from a domain's primary to its own secondaries only - allowing it from anyone is a misconfiguration." },
  { q: 'What kind of practice domain is zonetransfer.me?', o: ['A random company someone forgot to secure', 'An intentionally vulnerable domain built specifically for legal zone-transfer practice', 'A honeypot that reports scanners to police', "A domain that doesn't actually exist"], a: 1, w: 'zonetransfer.me is a real, legal, deliberately-misconfigured domain maintained specifically so students can practice AXFR safely.' },
  { q: 'Which tool is built specifically for harvesting subdomains, emails, and hosts from public sources?', o: ['theHarvester', 'netcat', 'schtasks', 'icacls'], a: 0, w: 'theHarvester queries search engines and other public sources in one pass for exactly this kind of OSINT.' },
  { q: 'Why is a forgotten dev/staging subdomain often high-value during recon?', o: ['It always has more RAM than production', "It's built for convenience rather than security, so it often skips the hardening production gets", 'Subdomains are never monitored by DNS providers', 'It always runs on a different, unpatchable OS'], a: 1, w: 'Dev/staging environments are built for speed and convenience - they routinely keep default credentials or verbose errors long after production is locked down.' },
  { q: 'What does dig -x <ip> perform?', o: ['A zone transfer', 'A forward DNS lookup', 'A reverse PTR lookup - hostname from an IP', 'A subdomain brute force'], a: 2, w: 'The -x flag reverses the usual direction: given an IP, it asks what hostname is registered to it.' },
  { q: 'Which Shodan filter narrows results to a specific open port?', o: ['host:', 'port:', 'service:', 'open:'], a: 1, w: 'port: is one of Shodan\'s composable filters - it combines with product:, os:, country:, and org: to narrow a search.' },
  { q: 'Which of these tools extracts author/software metadata from a document?', o: ['exiftool', 'dnsrecon', 'smbclient', 'tracert'], a: 0, w: 'exiftool reads embedded metadata - author names, software versions, sometimes even file paths - out of documents and images.' },
  { q: 'What does the Google Dork site:example.com filetype:pdf find?', o: ["Every subdomain of example.com", "PDF files indexed under example.com", 'Only PDFs uploaded in the last 24 hours', "Every employee's email address"], a: 1, w: 'filetype: restricts results to one file extension, combined here with site: to scope it to one domain.' },
  { q: 'What is the key practical difference between ICMP and ARP host discovery?', o: ['ICMP is always faster', 'ARP is more reliable on the local LAN, since every device must answer it to communicate at all', 'ARP only works over the internet', 'ICMP cannot be blocked by a firewall'], a: 1, w: 'Every device on a LAN must respond to ARP to function at all, regardless of any firewall rule - ICMP echo is commonly blocked instead.' },
  { q: 'Which Nmap scan type completes the full TCP three-way handshake?', o: ['SYN scan (-sS)', 'TCP connect scan (-sT)', 'UDP scan (-sU)', 'Ping scan (-sn)'], a: 1, w: 'A TCP connect scan finishes the whole handshake - it works without elevated privileges, unlike the half-open SYN scan.' },
  { q: 'A port reported as "filtered" by Nmap means...', o: ["Nothing is listening, but the host responded", 'A firewall or ACL is blocking the probe - Nmap can\'t tell if anything is even there', 'The port is definitely open', 'The scan crashed'], a: 1, w: '"Filtered" specifically means Nmap got no useful response at all - it genuinely can\'t tell whether a service is behind that block.' },
  { q: 'Why does a service banner matter to a pentester?', o: ["It's required to open any connection", 'The version string it reveals maps directly to known CVEs', 'It slows down the scan on purpose', 'Banners are purely cosmetic'], a: 1, w: "A banner's exact product and version string is often all that's needed to look up known vulnerabilities for that exact build." },
  { q: 'Anonymous FTP access being enabled is best described as...', o: ['A required feature of the FTP protocol', 'A misconfiguration - a real finding with a real fix, not a hypothetical', 'Something that only matters on Windows', 'Impossible to detect during recon'], a: 1, w: 'Anonymous login is off by default in most FTP servers for a reason - when it\'s on, it\'s almost always a misconfiguration worth flagging and fixing.' },
  { q: 'What does CVSS score 9.0-10.0 correspond to?', o: ['Low', 'Medium', 'High', 'Critical'], a: 3, w: 'CVSS bands run Low (0.1-3.9), Medium (4.0-6.9), High (7.0-8.9), and Critical (9.0-10.0).' },
  { q: 'A CVE identifier is best described as...', o: ['A working exploit for a vulnerability', 'A unique name for one publicly disclosed vulnerability, not an exploit itself', 'A CVSS score', 'A type of firewall rule'], a: 1, w: 'A CVE is just an agreed-upon identifier so every advisory, patch, and report can reference the exact same disclosed issue - it grants no permission to exploit anything.' },
  { q: 'In the vulnerability research workflow, what comes right after finding a version from a banner?', o: ['Immediately run a public exploit against it', 'Search a CVE database for that version', 'Delete the finding - banners are unreliable', 'Skip straight to writing the report'], a: 1, w: 'Version → search a CVE database → read the advisory and CVSS score → assess real risk → recommend the fix - in that order, every time.' },
  { q: 'In a professional recon report, which section holds prioritized, actionable remediation?', o: ['Target Information', 'Hosts Identified', 'Recommendations', 'Open Ports'], a: 2, w: 'Recommendations is the final section - concrete, prioritized fixes, not just a repeat of "patch everything."' },
]

const RECON_FIB: FibQuestion[] = [
  { q: 'What single word describes recon that never makes direct contact with the target?', answer: 'passive' },
  { q: 'What is the name for an unauthorized-but-successful full DNS zone copy?', answer: 'zone transfer' },
  { q: 'What tool harvests subdomains, hosts, and emails from public sources in one pass?', answer: 'theHarvester' },
  { q: 'What dig flag performs a reverse lookup from an IP to a hostname?', answer: '-x' },
  { q: 'What Shodan filter narrows results to one specific open port?', answer: 'port:' },
  { q: 'What Nmap flag performs host discovery only, without scanning any ports?', answer: '-sn' },
  { q: 'What Nmap flag adds service/version detection to a scan?', answer: '-sV' },
  { q: 'What single word describes a port state where a firewall is blocking the probe entirely?', answer: 'filtered' },
  { q: 'What tool reads embedded author/software metadata out of a document or image?', answer: 'exiftool' },
  { q: 'What does the acronym CVE stand for?', answer: 'Common Vulnerabilities and Exposures' },
  { q: 'What is the minimum CVSS score for the "Critical" severity band?', answer: '9.0' },
  { q: 'What authoritative database (run by NIST) publishes CVE and CVSS data?', answer: 'NVD' },
  { q: 'What is the name of the real, legal, intentionally-vulnerable domain used to practice zone transfers?', answer: 'zonetransfer.me' },
  { q: 'What is the final section of a professional recon report called?', answer: 'Recommendations' },
]

function LabPhase({ n, title, blurb }: { n: number; title: string; blurb: string }) {
  return (
    <div className="mt-1 flex items-center gap-3">
      <span className="flex h-8 w-8 flex-none items-center justify-center rounded-lg border border-net/40 bg-net/10 font-display text-sm font-bold text-net">{n}</span>
      <div className="min-w-0">
        <h3 className="font-display text-base font-semibold text-ink">{title}</h3>
        <p className="text-sm text-muted">{blurb}</p>
      </div>
    </div>
  )
}

function Session4Labs() {
  return (
    <>
      <Card>
        <h2 className="flex items-center gap-2 font-display text-lg text-net">Engagement Brief</h2>
        <div className="mt-3 grid grid-cols-1 gap-x-6 gap-y-1.5 text-sm text-muted sm:grid-cols-2">
          <p><b className="text-ink">Client:</b> Meridian Logistics (fictional)</p>
          <p><b className="text-ink">Scope:</b> One authorized host - {' '}<code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">172.30.0.10</code>{' '} - internal segment only, nothing else in range</p>
          <p><b className="text-ink">Engagement window:</b> This lab session</p>
          <p><b className="text-ink">Rules of engagement:</b> authorized lab target only, document every command and its real output as evidence</p>
        </div>
        <p className="mt-3 text-sm text-muted">
          You've been brought in to run the reconnaissance phase of a network penetration test. You have one IP, no other
          information, and no shortcuts - every task below runs a real command against a real (isolated, no-internet)
          target and checks the actual output your own terminal produced, exactly like a findings report would - never a
          guessed answer. Work through the phases in order, the same way a real engagement builds.
        </p>
      </Card>

      <Card>
        <h3 className="font-display text-base text-net">Field Notes - How a Pro Would Run This</h3>
        <ul className="mt-2.5 flex flex-col gap-2 text-sm text-muted">
          <li>Enumerate before you exploit - every flag below has a scan or enumeration step that has to come first, not a shortcut to skip to.</li>
          <li>Save every command's real output, not just the answer - that's the evidence a report (and the grader here) actually checks.</li>
          <li>A closed port or an empty result is still a finding - "not vulnerable" is a real, valid conclusion, not a failed task.</li>
          <li>If a task stalls, re-run the scan that feeds it - services occasionally take a few seconds to come up after "Start Machine".</li>
        </ul>
      </Card>

      <ReconSandboxTerminal />

      <LabPhase n={1} title="Host Discovery & Port Scanning" blurb="Confirm the target's alive, then map what's actually listening." />
      <SandboxTask taskId="s4-host-alive" apiBase="/recon-sandbox" />
      <SandboxTask taskId="s4-port-scan" apiBase="/recon-sandbox" />

      <LabPhase n={2} title="DNS Reconnaissance" blurb="Port 53 was open in your scan - see what the nameserver is willing to hand over." />
      <SandboxTask taskId="s4-dns-zone-transfer" apiBase="/recon-sandbox" />
      <SandboxTask taskId="s4-dns-subdomain-bruteforce" apiBase="/recon-sandbox" />

      <LabPhase n={3} title="Banner Grabbing & Service Fingerprinting" blurb="Turn every open port into a concrete product and version - and verify, don't assume." />
      <SandboxTask taskId="s4-ftp-banner" apiBase="/recon-sandbox" />
      <SandboxTask taskId="s4-ssh-banner" apiBase="/recon-sandbox" />
      <SandboxTask taskId="s4-http-server-header" apiBase="/recon-sandbox" />
      <SandboxTask taskId="s4-smb-eternalblue-check" apiBase="/recon-sandbox" />

      <LabPhase n={4} title="Exploiting Misconfigurations" blurb="Turn what you enumerated into real findings - no exploit code, just what each service already hands you." />
      <SandboxTask taskId="s4-ftp-anonymous-flag" apiBase="/recon-sandbox" />
      <SandboxTask taskId="s4-http-robots-flag" apiBase="/recon-sandbox" />
      <SandboxTask taskId="s4-smb-share-flag" apiBase="/recon-sandbox" />

      <Card>
        <h3 className="flex items-center gap-2 font-display text-base text-net">Where the Target's Service Profile Comes From</h3>
        <p className="mt-1.5 text-sm text-muted">
          The target runs real FTP, SSH, HTTP, SMB, and DNS packages on real Debian - not scripted output - so exact
          version strings may differ slightly from this session's illustrative nmap example (vsFTPd 3.0.3 / OpenSSH 8.2p1
          / Apache 2.4.41). Port 3306 stays closed because nothing is installed to listen there, and SMBv1 is disabled by
          config (not just by luck), exactly like a real hardened box should be.
        </p>
      </Card>

      <div className="rounded-xl border border-line bg-surface2 p-6.5 shadow-sm">
        <h2 className="font-display text-lg text-net">Term ↔ Meaning - Matching Game</h2>
        <p className="mt-1.5 max-w-[760px] text-[15px] text-muted">Flip two cards to match a recon term or tool with what it does. Match all pairs in as few moves as possible.</p>
        <MatchGame pairs={[
          ['dig -x', 'Reverse PTR lookup'],
          ['nmap -sn', 'Host discovery only'],
          ['nmap -sV', 'Version detection'],
          ['theHarvester', 'Subdomain/email harvesting'],
          ['exiftool', 'Document metadata'],
          ['AXFR', 'Zone transfer'],
          ['CVSS', 'Severity scoring'],
          ['Shodan', 'Internet-wide device search'],
        ]} />
      </div>

      <div className="rounded-xl border border-line bg-surface2 p-6.5 shadow-sm">
        <h3 className="flex items-center gap-2.5 font-display text-lg">Optional - Knowledge Check <span className="rounded-full border border-amberx/40 bg-amberx/12 px-2.5 py-0.5 font-mono text-[11px] text-amberx">20 QUESTIONS</span></h3>
        <p className="mt-1 text-sm text-muted">The lab above is the main event - this is just a quick, zero-stakes way to check what landed. Nothing here is graded or saved to a server.</p>
        <div className="mt-4">
          <Quiz id="s4-quiz" questions={RECON_QUIZ} />
        </div>
      </div>

      <div className="rounded-xl border border-line bg-surface2 p-6.5 shadow-sm">
        <h3 className="flex items-center gap-2.5 font-display text-lg">Optional - Type It Out <span className="rounded-full border border-amberx/40 bg-amberx/12 px-2.5 py-0.5 font-mono text-[11px] text-amberx">14 SHORT ANSWERS</span></h3>
        <p className="mt-1 text-sm text-muted">Same idea, but you type the answer this time instead of picking one. Still no pressure.</p>
        <div className="mt-4">
          <FillInBlank id="s4-fib" questions={RECON_FIB} />
        </div>
      </div>
    </>
  )
}

function Session1Labs() {
  return (
    <>
      <div className="rounded-xl border border-line bg-surface2 p-6.5 shadow-sm">
        <h2 className="font-display text-lg text-net">Port ↔ Service - Matching Game</h2>
        <p className="mt-1.5 max-w-[760px] text-[15px] text-muted">Flip two cards to match a port with the service that runs on it. Match all pairs in as few moves as possible.</p>
        <MatchGame pairs={[
          ['21', 'FTP'],
          ['22', 'SSH'],
          ['23', 'Telnet'],
          ['25', 'SMTP'],
          ['53', 'DNS'],
          ['80', 'HTTP'],
          ['443', 'HTTPS'],
          ['3389', 'RDP'],
        ]} />
      </div>

      <div className="rounded-xl border border-line bg-surface2 p-6.5 shadow-sm">
        <h3 className="flex items-center gap-2.5 font-display text-lg">Ice Breaker <span className="rounded-full border border-amberx/40 bg-amberx/12 px-2.5 py-0.5 font-mono text-[11px] text-amberx">18 QUESTIONS</span></h3>
        <p className="mt-1 text-sm text-muted">Zero stakes. Nothing here is graded or saved to a server - it's just a quick way to check what landed.</p>
        <div className="mt-4">
          <Quiz id="s1-quiz" questions={QUIZ} />
        </div>
      </div>

      <div className="rounded-xl border border-line bg-surface2 p-6.5 shadow-sm">
        <h3 className="flex items-center gap-2.5 font-display text-lg">Type It Out <span className="rounded-full border border-amberx/40 bg-amberx/12 px-2.5 py-0.5 font-mono text-[11px] text-amberx">12 SHORT ANSWERS</span></h3>
        <p className="mt-1 text-sm text-muted">Same idea, but you type the answer this time instead of picking one. Still no pressure.</p>
        <div className="mt-4">
          <FillInBlank id="s1-fib" questions={FIB} />
        </div>
      </div>
    </>
  )
}

export default function LabSessionPage() {
  const { sessionId = '' } = useParams<{ sessionId: string }>()
  const title = SESSION_TITLES[sessionId] ?? 'Labs'
  const { isVisible, loading: visibilityLoading } = useSessionVisibility()
  const { role } = useAuth()

  if (visibilityLoading) {
    return (
      <Layout>
        <PageLoader />
      </Layout>
    )
  }

  if (!isVisible(sessionId) && role !== 'admin' && role !== 'super_admin') {
    return <SessionUnavailable sessionLabel={title} />
  }

  return (
    <Layout sessionLabel="Labs">
      <div className="mx-auto max-w-[1100px] px-5.5 pt-16 pb-20">
        <Link to="/labs" className="font-mono text-xs text-muted no-underline hover:text-net">
          ← All labs
        </Link>
        <div className="mt-3.5 font-mono text-[13px] uppercase tracking-[2.5px] text-muted"># Labs</div>
        <h1 className="mt-3 mb-7 font-display text-4xl font-bold">{title}</h1>

        <div className="flex flex-col gap-6">
          {sessionId === 'session-1' && <Session1Labs />}
          {sessionId === 'session-2' && <Session2Labs />}
          {sessionId === 'session-3' && <Session3Labs />}
          {sessionId === 'session-4' && <Session4Labs />}
          {sessionId !== 'session-1' && sessionId !== 'session-2' && sessionId !== 'session-3' && sessionId !== 'session-4' && (
            <p className="text-sm text-muted">No labs for this session yet.</p>
          )}
        </div>
      </div>
    </Layout>
  )
}
