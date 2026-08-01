/**
 * Standalone reference tables for the /resources page. Deliberately fresh
 * copies, not imported from the session pages - importing from a lazy-loaded
 * session route would pull that whole route into this page's bundle,
 * defeating code-splitting (same tradeoff src/data/progress.ts already
 * documents for its own duplicated counts).
 */

export const PORT_TABLE: (string | { mono: true; text: string })[][] = [
  [{ mono: true, text: '21' }, 'FTP', 'File transfer (unencrypted)'],
  [{ mono: true, text: '22' }, 'SSH', 'Encrypted remote shell access'],
  [{ mono: true, text: '23' }, 'Telnet', 'Remote shell access - unencrypted, effectively obsolete'],
  [{ mono: true, text: '25' }, 'SMTP', 'Sending email between mail servers'],
  [{ mono: true, text: '53' }, 'DNS', 'Translates domain names to IP addresses'],
  [{ mono: true, text: '80' }, 'HTTP', 'Unencrypted web traffic'],
  [{ mono: true, text: '443' }, 'HTTPS', 'Encrypted web traffic (HTTP + TLS)'],
  [{ mono: true, text: '3389' }, 'RDP', 'Graphical remote access to Windows machines'],
]

export const LINUX_COMMANDS_TABLE: (string | { mono: true; text: string })[][] = [
  [{ mono: true, text: 'ls -la' }, 'List every file (including hidden) with details'],
  [{ mono: true, text: 'cd / pwd' }, 'Change / print the current directory'],
  [{ mono: true, text: 'cp / mv / rm' }, 'Copy / move-rename / remove'],
  [{ mono: true, text: 'cat / less / head / tail' }, 'Read a file, in different ways'],
  [{ mono: true, text: 'grep "text" file' }, 'Search for text inside a file'],
  [{ mono: true, text: 'find / -name "x"' }, 'Search the whole filesystem by name'],
  [{ mono: true, text: 'ps aux / netstat -antp' }, 'What\'s running / what\'s listening on the network'],
  [{ mono: true, text: 'chmod 755 file' }, 'Set owner/group/other read-write-execute permissions'],
  [{ mono: true, text: 'sudo -l' }, 'List what you can run as root'],
  [{ mono: true, text: 'systemctl status name' }, 'Check whether a service is running'],
]

export const CHMOD_NUMERIC_TABLE: (string | { mono: true; text: string })[][] = [
  [{ mono: true, text: 'chmod 777 file' }, 'Everyone has every permission'],
  [{ mono: true, text: 'chmod 700 file' }, 'Only the owner can do anything'],
  [{ mono: true, text: 'chmod 755 file' }, 'Owner: all; group/others: read + execute'],
  [{ mono: true, text: 'chmod 644 file' }, 'Owner: read + write; group/others: read only'],
]

export const RECON_TOOLS_TABLE: (string | { mono: true; text: string })[][] = [
  [{ mono: true, text: 'dig +noall +answer <domain> NS/A/MX/ANY' }, 'DNS record enumeration'],
  [{ mono: true, text: 'dig @<ns> <domain> AXFR' }, 'Attempt a zone transfer against one nameserver'],
  [{ mono: true, text: 'dnsrecon -d <domain> -t axfr' }, 'Check every nameserver for a zone-transfer misconfiguration'],
  [{ mono: true, text: 'dnsrecon -d <domain> -t brt -D <wordlist>' }, 'Brute-force subdomains against a wordlist'],
  [{ mono: true, text: 'dig -x <ip>' }, 'Reverse PTR lookup - hostname from an IP'],
  [{ mono: true, text: 'curl ipinfo.io/<ip>' }, 'IP geolocation, ASN, and hosting provider'],
  [{ mono: true, text: 'nmap -sn <cidr>' }, 'Ping/ARP sweep - which hosts in a range are live'],
  [{ mono: true, text: 'nmap -sV -T4 <ip>' }, 'Port scan with service/version detection'],
  [{ mono: true, text: 'nc <ip> <port>' }, "Grab a service's raw connection banner"],
  [{ mono: true, text: 'curl -I http://<ip>' }, 'Grab HTTP response headers (server, tech stack)'],
]

export const RECON_METHODOLOGY_TABLE: (string | { mono: true; text: string })[][] = [
  ['DNS Reconnaissance', 'Records, recursion, zone transfers, and subdomain brute-forcing - passive to low-risk active'],
  ['Network Discovery', 'ICMP or ARP sweep to find which hosts on a range are actually alive'],
  ['Port Scanning', 'TCP connect/SYN or UDP scan - classify every port as open, closed, or filtered'],
  ['Service Enumeration', 'Turn each open port into concrete intelligence - shares, banners, directories, records'],
  ['Banner Grabbing', 'Read the exact product/version a service announces on connect'],
  ['Misconfiguration Review', 'Anonymous access, null sessions, open zone transfers - findings framed defensively'],
]

export const WINDOWS_COMMANDS_TABLE: (string | { mono: true; text: string })[][] = [
  [{ mono: true, text: 'dir /a' }, 'List files and folders, including hidden ones'],
  [{ mono: true, text: 'tasklist / taskkill /PID x /F' }, 'List processes / force-kill one by PID'],
  [{ mono: true, text: 'ipconfig /all / netstat -ano' }, 'Full network config / connections with owning PID'],
  [{ mono: true, text: 'net user / net localgroup' }, 'Manage local users / group membership'],
  [{ mono: true, text: 'whoami /priv' }, "Show the current user's privilege tokens"],
  [{ mono: true, text: 'sc qc <name>' }, "Show a service's binary path and run-as account"],
  [{ mono: true, text: 'reg query <key>' }, 'Read a registry key - check Run keys for persistence'],
  [{ mono: true, text: 'schtasks /query /fo LIST /v' }, 'List scheduled tasks with run-as user and command'],
  [{ mono: true, text: 'net view \\\\target / net use Z: \\\\srv\\share' }, 'Enumerate / mount an SMB share'],
  [{ mono: true, text: 'icacls file' }, "Show a file's access control list"],
]
