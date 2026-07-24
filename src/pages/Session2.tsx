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
import FigureImage from '@/components/content/FigureImage'
import Gloss from '@/components/content/Gloss'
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
  Terminal, FolderTree, Search, Wrench, Asterisk, SplitSquareHorizontal,
  CornerDownRight, Combine, Variable, Signpost, Users, FileText, ShieldAlert,
  UsersRound, UserCog, ShieldCheck, ListTree, MapPin, Lock, Hash, Settings, Package,
} from 'lucide-react'

const TOC = [
  { num: 1, title: 'Introduction to Linux & the Command Line' },
  { num: 2, title: 'Core Commands: Navigation & File Operations' },
  { num: 3, title: 'Core Commands: Searching & Monitoring' },
  { num: 4, title: 'Core Commands: Utilities' },
  { num: 5, title: 'Special Characters: Paths & Wildcards' },
  { num: 6, title: 'Special Characters: Command Separators' },
  { num: 7, title: 'Redirection' },
  { num: 8, title: 'Piping' },
  { num: 9, title: 'Environment Variables' },
  { num: 10, title: 'PATH & SHELL Deep Dive' },
  { num: 11, title: 'User Management' },
  { num: 12, title: 'Important Files: /etc/passwd' },
  { num: 13, title: 'Important Files: /etc/shadow' },
  { num: 14, title: 'Important Files: /etc/group' },
  { num: 15, title: 'Switching Users: su' },
  { num: 16, title: 'Elevating Privileges: sudo' },
  { num: 17, title: 'The Linux Filesystem Hierarchy' },
  { num: 18, title: 'Filesystem Navigation Tips' },
  { num: 19, title: 'File Permissions: chmod (Symbolic)' },
  { num: 20, title: 'File Permissions: chmod (Numeric)' },
  { num: 21, title: 'Managing Services: systemctl' },
  { num: 22, title: 'Installing Software: apt & dpkg' },
]

export default function Session2() {
  const { setRef, expandAll, collapseAll, jumpTo, openedIndices } = useAccordionRefs(22)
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

  if (!isVisible('session-2') && role !== 'admin' && role !== 'super_admin') {
    return <SessionUnavailable sessionLabel="Session 02 · Linux Fundamentals & Core Command Line" />
  }

  return (
    <Layout sessionLabel="Session 02 · Linux Fundamentals & Core Command Line">
      <SessionHero
        eyebrow="# Session 02"
        title="Linux Fundamentals &"
        accent="Core Command Line"
        sub="Nearly every server, pentest distro, and piece of security tooling you'll touch runs Linux. This session is the command-line foundation everything after it assumes you already have."
        meta={[{ value: '22', label: 'topics' }, { label: '~65 min read' }, { label: 'Track: Pentester & SOC' }]}
      />
      <SessionAnnouncement sessionId="session-2" />

      <div className="mx-auto mt-5 max-w-[1320px] px-5.5">
        <div className="flex flex-wrap items-start gap-3 rounded-xl border border-bluex/35 bg-bluex/6 p-4">
          <Info aria-hidden="true" className="mt-0.5 h-4 w-4 flex-none text-bluex" />
          <div className="text-sm">
            <b className="font-display text-bluex">Before you start</b>
            <p className="mt-0.5 text-muted">No prior Linux experience assumed. Every command here also works inside the isolated practice terminal on this session's Labs page - a real (if small) Linux environment that runs entirely in your browser, safe to break.</p>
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
          <SessionNotes sessionId="session-2" />
        </aside>

        <div className="order-1 min-w-0 max-w-[1020px] flex-1 lg:order-2">
        <AccordionToolbar onExpandAll={expandAll} onCollapseAll={collapseAll} />
        <div className="lg:hidden">
          <SessionToc items={TOC} onJump={jumpTo} />
        </div>

        <AccordionTask ref={setRef(0)} num={1} icon={Terminal} title="Introduction to Linux & the Command Line" defaultOpen>
          <p className="max-w-[760px] text-[16px]">
            <b>Linux</b> is a free, open-source operating system that quietly runs most of the Internet - the majority
            of web servers, nearly every cloud instance, and almost every piece of security tooling you'll ever use
            (Kali, Parrot, nmap, Metasploit, Wireshark's engine) is Linux underneath. Unlike Windows or macOS, its
            default way of getting things done isn't clicking icons - it's typing commands into a <b>shell</b>.
          </p>
          <p className="mt-3 max-w-[760px]">
            The shell is just a program that reads text commands and executes them - <b>Bash</b> (Bourne Again Shell)
            is the one you'll use almost everywhere. A <b>terminal</b> is the window that gives you a shell to type
            into. Neither is scary once you've typed a dozen commands into one - most of this session is exactly that.
          </p>
          <FigureImage
            src="https://upload.wikimedia.org/wikipedia/commons/2/29/Linux_command-line._Bash._GNOME_Terminal._screenshot.png"
            alt="A Linux terminal window running the Bash shell"
            caption="A Bash shell, running in a terminal"
            sourceHref="https://commons.wikimedia.org/wiki/File:Linux_command-line._Bash._GNOME_Terminal._screenshot.png"
          />
          <Lens variant="red" label="Red team lens">
            almost every real engagement ends up at a Linux command line eventually - the target server, the pivot box, or your own attack machine. Comfort here isn't optional; it's the baseline every other tool in this program assumes you already have.
          </Lens>
        </AccordionTask>

        <AccordionTask ref={setRef(1)} num={2} icon={FolderTree} title="Core Commands: Navigation & File Operations">
          <p className="max-w-[760px] text-[16px]">These are the commands you'll type more than any others - moving around the filesystem and doing basic file work.</p>
          <DataTable
            headers={['Command', 'Description', 'Example(s)']}
            rows={[
              [{ mono: true, text: 'ls' }, 'List files and directories', { mono: true, text: 'ls  /  ls -al  /  ls -al /home' }],
              [{ mono: true, text: 'cd' }, 'Change current directory', { mono: true, text: 'cd /home  /  cd ..' }],
              [{ mono: true, text: 'pwd' }, 'Print current directory', { mono: true, text: 'pwd' }],
              [{ mono: true, text: 'cp' }, 'Copy files', { mono: true, text: 'cp a.txt /home  /  cp a.txt b.txt' }],
              [{ mono: true, text: 'mv' }, 'Move or rename a file', { mono: true, text: 'mv a.txt /home  /  mv a.txt b.txt' }],
              [{ mono: true, text: 'rmdir' }, 'Remove an empty directory', { mono: true, text: 'rmdir test' }],
              [{ mono: true, text: 'rm' }, 'Remove a file or directory', { mono: true, text: 'rm a.txt  /  rm -r test' }],
              [{ mono: true, text: 'mkdir' }, 'Create a directory', { mono: true, text: 'mkdir test' }],
              [{ mono: true, text: 'cat' }, 'Print file content', { mono: true, text: 'cat a.txt' }],
            ]}
          />
          <Term>
            <Hl>$</Hl> pwd<br />
            /home/student<br />
            <Hl>$</Hl> mkdir test &amp;&amp; cd test<br />
            <Hl>$</Hl> pwd<br />
            /home/student/test
          </Term>
          <p className="mt-4">There's no undo for <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">rm</code> - unlike a GUI's recycle bin, a deleted file is just gone. <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">rm -r</code> (recursive) on the wrong directory is one of the most common self-inflicted disasters in Linux, so double-check the path before you hit enter.</p>
        </AccordionTask>

        <AccordionTask ref={setRef(2)} num={3} icon={Search} title="Core Commands: Searching & Monitoring">
          <p className="max-w-[760px] text-[16px]">Once you're past basic navigation, these are the commands for looking inside files and watching what the system is actually doing.</p>
          <DataTable
            headers={['Command', 'Description', 'Example(s)']}
            rows={[
              [{ mono: true, text: 'grep' }, 'Search for text in a file', { mono: true, text: 'grep "word" a.txt' }],
              [{ mono: true, text: 'head' }, 'Display the first 10 lines of a file', { mono: true, text: 'head a.txt  /  head -n 5 a.txt' }],
              [{ mono: true, text: 'tail' }, 'Display the last 10 lines of a file', { mono: true, text: 'tail a.txt  /  tail -f a.txt' }],
              [{ mono: true, text: 'less' }, 'Display a file in a paged, scrollable view', { mono: true, text: 'less a.txt' }],
              [{ mono: true, text: 'ps' }, 'Display running processes', { mono: true, text: 'ps aux' }],
              [{ mono: true, text: 'lsof' }, 'Display open files', { mono: true, text: 'lsof -i' }],
              [{ mono: true, text: 'netstat' }, 'Display network connections', { mono: true, text: 'netstat -antp' }],
              [{ mono: true, text: 'ifconfig' }, 'Display network interface information', { mono: true, text: 'ifconfig' }],
              [{ mono: true, text: 'sort' }, 'Sort file content', { mono: true, text: 'sort a.txt' }],
            ]}
          />
          <Lens variant="red" label="Red team lens">
            <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">ps aux</code> and <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">netstat -antp</code> are two of the very first commands run after landing a shell on a box - what's running, and what's listening, tells you almost immediately what the machine actually does and what else might be reachable from it.
          </Lens>
        </AccordionTask>

        <AccordionTask ref={setRef(3)} num={4} icon={Wrench} title="Core Commands: Utilities">
          <p className="max-w-[760px] text-[16px]">A grab-bag of commands you'll reach for constantly once the basics are automatic.</p>
          <DataTable
            headers={['Command', 'Description', 'Example(s)']}
            rows={[
              [{ mono: true, text: 'uniq' }, 'Remove duplicate lines (input must be sorted first)', { mono: true, text: 'uniq a.txt' }],
              [{ mono: true, text: 'stat' }, 'Display detailed file information', { mono: true, text: 'stat a.txt' }],
              [{ mono: true, text: 'ping' }, 'Test network connectivity', { mono: true, text: 'ping google.com' }],
              [{ mono: true, text: 'whoami' }, 'Display the current user', { mono: true, text: 'whoami' }],
              [{ mono: true, text: 'passwd' }, "Change a user's password", { mono: true, text: 'passwd student' }],
              [{ mono: true, text: 'kill' }, 'Terminate a process by ID', { mono: true, text: 'kill 1845' }],
              [{ mono: true, text: 'ln' }, 'Create a link to a file', { mono: true, text: 'ln -s file link  /  ln file link' }],
              [{ mono: true, text: 'find' }, 'Search the filesystem for files', { mono: true, text: 'find / -name a.txt  /  find / -name "*.txt"' }],
              [{ mono: true, text: 'nano' }, 'Simple terminal text editor', { mono: true, text: 'nano filename  (save: Ctrl+X)' }],
            ]}
          />
          <Lens variant="red" label="Red team lens">
            <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">find</code> earns its keep in privilege escalation: <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">find / -perm -4000 -type f 2&gt;/dev/null</code> lists every <Gloss term="SUID binary">a program that runs with its owner's permissions rather than the user who launched it - if that owner is root, and the binary can be abused, that's a path to a root shell.</Gloss> on the box - one of the first checks in almost any Linux privesc checklist.
          </Lens>
        </AccordionTask>

        <AccordionTask ref={setRef(4)} num={5} icon={Asterisk} title="Special Characters: Paths & Wildcards">
          <p className="max-w-[760px] text-[16px]">A handful of characters mean something special to the shell instead of being typed literally - starting with the ones used in paths and pattern matching.</p>
          <DataTable
            headers={['Character', 'Description', 'Example']}
            rows={[
              [{ mono: true, text: '/' }, 'Directory separator', { mono: true, text: 'cd /home/student' }],
              [{ mono: true, text: '\\' }, 'Escape character - treat the next character literally', { mono: true, text: 'mkdir test\\ dir' }],
              [{ mono: true, text: '.' }, 'Current directory', { mono: true, text: 'ls .  /  cat ./a.txt' }],
              [{ mono: true, text: '..' }, 'Parent directory', { mono: true, text: 'ls ..  /  cat ../a.txt' }],
              [{ mono: true, text: '~' }, "User's home directory", { mono: true, text: 'cd ~' }],
              [{ mono: true, text: '&' }, 'Run a command in the background', { mono: true, text: 'gedit &' }],
              [{ mono: true, text: '*' }, 'Match one or more characters', { mono: true, text: 'ls *.txt' }],
              [{ mono: true, text: '?' }, 'Match exactly one character', { mono: true, text: 'ls a?.txt' }],
              [{ mono: true, text: '[ ]' }, 'Match a range or set of characters', { mono: true, text: 'ls a[0-9].txt' }],
            ]}
          />
        </AccordionTask>

        <AccordionTask ref={setRef(5)} num={6} icon={SplitSquareHorizontal} title="Special Characters: Command Separators">
          <p className="max-w-[760px] text-[16px]">These let you chain multiple commands on one line - and the choice of separator controls whether the second command runs unconditionally, or depends on whether the first one succeeded.</p>
          <DataTable
            headers={['Character', 'Description', 'Behavior']}
            rows={[
              [{ mono: true, text: ';' }, 'Command separator', <><code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">pwd ; whoami</code> - always runs the second command, regardless of the first.</>],
              [{ mono: true, text: '&&' }, 'AND operator', <><code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">pwd &amp;&amp; whoami</code> - runs the second command only if the first succeeds.</>],
              [{ mono: true, text: '||' }, 'OR operator', <><code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">pwd || whoami</code> - runs the second command only if the first fails.</>],
            ]}
          />
          <p className="mt-4">A quick rule of thumb: use <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">&amp;&amp;</code> to chain commands that genuinely depend on each other succeeding in order; use <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">;</code> when you want every command to run no matter what happened before it.</p>
        </AccordionTask>

        <AccordionTask ref={setRef(6)} num={7} icon={CornerDownRight} title="Redirection">
          <p className="max-w-[760px] text-[16px]">Every running program has three standard <Gloss term="file descriptors">numbered handles a program uses to read input and write output - the shell wires them to the keyboard/terminal by default, but redirection can point them somewhere else entirely.</Gloss>, and <b>redirection</b> is how you point any of them somewhere other than the terminal.</p>
          <DataTable
            headers={['Stream', 'Number', 'Default']}
            rows={[
              ['STDIN', { mono: true, text: '0' }, 'Keyboard input'],
              ['STDOUT', { mono: true, text: '1' }, 'Terminal output'],
              ['STDERR', { mono: true, text: '2' }, 'Error output'],
            ]}
          />
          <Term>
            <Hl>$</Hl> whoami &gt; a.txt <span className="text-muted">(write stdout to a file, overwriting it)</span><br />
            <Hl>$</Hl> whoami 1&gt; a.txt <span className="text-muted">(the same thing, explicit about which stream)</span><br />
            <Hl>$</Hl> badcmd 2&gt; err.txt <span className="text-muted">(write stderr to a file)</span><br />
            <Hl>$</Hl> wc &lt; a.txt <span className="text-muted">(read stdin from a file instead of the keyboard)</span><br />
            <Hl>$</Hl> pwd &gt;&gt; a.txt <span className="text-muted">(append stdout instead of overwriting)</span><br />
            <Hl>$</Hl> ls &gt; out.txt 2&gt; err.txt <span className="text-muted">(send stdout and stderr to separate files)</span><br />
            <Hl>$</Hl> ls &gt; all.txt 2&gt;&amp;1 <span className="text-muted">(merge stderr into stdout, both into one file)</span>
          </Term>
        </AccordionTask>

        <AccordionTask ref={setRef(7)} num={8} icon={Combine} title="Piping">
          <p className="max-w-[760px] text-[16px]">The pipe operator <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">|</code> passes the output (STDOUT) of one command directly as input (STDIN) to the next - chaining commands together without ever creating a temporary file in between.</p>
          <Term>
            <Hl>$</Hl> ls -l | grep "Desktop"<br />
            <Hl>$</Hl> cat /etc/passwd | grep ":0:"<br />
            <Hl>$</Hl> ping google.com | grep "64 bytes"<br />
            <Hl>$</Hl> cat a.txt | sort | uniq
          </Term>
          <p className="mt-4">That last example is worth pausing on - three commands chained in sequence, each one's output feeding straight into the next. This is the single most powerful idea in the whole shell: small, single-purpose tools, combined.</p>
          <Lens variant="red" label="Red team lens">
            <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">cat /etc/passwd | grep ":0:"</code> is a real recon one-liner - it surfaces every account sharing UID 0 (root) with the actual <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">root</code> user, which is exactly how some backdoor accounts are planted for persistence.
          </Lens>
        </AccordionTask>

        <AccordionTask ref={setRef(8)} num={9} icon={Variable} title="Environment Variables">
          <p className="max-w-[760px] text-[16px]">An <b>environment variable</b> is a named value the shell and the programs it launches can read - configuration that lives outside any one file.</p>
          <DataTable
            headers={['Variable', 'Holds']}
            rows={[
              [{ mono: true, text: 'HOSTNAME' }, "The machine's hostname"],
              [{ mono: true, text: 'USER' }, 'The current username'],
              [{ mono: true, text: 'PWD' }, 'The present working directory'],
              [{ mono: true, text: 'PATH' }, 'Where the shell searches for executable binaries'],
              [{ mono: true, text: 'SHELL' }, 'The current shell interpreter'],
            ]}
          />
          <Term>
            <Hl>$</Hl> env <span className="text-muted">(view every variable currently set)</span><br />
            <Hl>$</Hl> echo $HOSTNAME<br />
            <Hl>$</Hl> echo $PATH<br />
            <Hl>$</Hl> echo $SHELL
          </Term>
          <h3 className="mt-5 font-display text-base text-net">Setting variables</h3>
          <DataTable
            headers={['Command', 'Effect']}
            rows={[
              [{ mono: true, text: 'MY_VAR=HelloWorld' }, 'Sets a variable for the current shell only'],
              [{ mono: true, text: 'export MY_VAR=Hello' }, 'Exports it so child processes inherit it too'],
              [{ mono: true, text: 'unset MY_VAR' }, 'Removes a variable'],
            ]}
          />
          <p className="mt-4">Both of those are temporary - gone the moment the shell closes. To make one permanent, add it to <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">~/.bashrc</code> (e.g. a line reading <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">export MY_VAR=value</code>) - that file runs every time a new interactive shell starts.</p>
        </AccordionTask>

        <AccordionTask ref={setRef(9)} num={10} icon={Signpost} title="PATH & SHELL Deep Dive">
          <h3 className="mt-1 font-display text-base text-net">PATH</h3>
          <p className="mt-1.5 max-w-[760px] text-[15px]"><code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">PATH</code> is a colon-separated list of directories - it's exactly where the shell looks for the actual program behind a command name, in order, stopping at the first match.</p>
          <Term>
            <Hl>Default PATH</Hl> (typical):<br />
            /usr/local/bin : /usr/bin : /bin : /usr/local/games : /usr/games
          </Term>
          <p className="mt-3">Add a directory to it with <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">export PATH=$PATH:/your/dir</code> - appending, so the existing PATH is never lost.</p>
          <Lens variant="red" label="Red team lens">
            <b>PATH hijacking</b> abuses the search order directly: if a writable directory sits earlier in PATH than the real one, an attacker-controlled file with the same name as a common command (say, <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">ls</code>) runs instead of the real binary the next time a victim - possibly root, via a script or cron job - types that command.
          </Lens>
          <h3 className="mt-5.5 font-display text-base text-net">SHELL</h3>
          <p className="mt-1.5 max-w-[760px] text-[15px]"><code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">SHELL</code> names the current shell interpreter itself - check it with <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">echo $SHELL</code>.</p>
          <DataTable
            headers={['Shell', 'Notes']}
            rows={[
              [{ mono: true, text: 'Bash' }, 'Bourne Again Shell - the common default almost everywhere'],
              [{ mono: true, text: 'sh' }, 'Bourne Shell - the older ancestor of Bash'],
              [{ mono: true, text: 'Dash' }, 'Debian Almquist Shell - smaller and faster, used for scripts on Debian/Ubuntu'],
              [{ mono: true, text: 'csh' }, 'C Shell - syntax closer to the C programming language'],
            ]}
          />
        </AccordionTask>

        <AccordionTask ref={setRef(10)} num={11} icon={Users} title="User Management">
          <p className="max-w-[760px] text-[16px]">Linux is multi-user by design - every process and file is owned by somebody, and these commands manage who "somebody" can be.</p>
          <DataTable
            headers={['Command', 'Effect']}
            rows={[
              [{ mono: true, text: 'useradd testuser' }, 'Create a user'],
              [{ mono: true, text: 'passwd testuser' }, "Set or change a user's password"],
              [{ mono: true, text: 'userdel testuser' }, 'Delete a user'],
              [{ mono: true, text: 'groupadd testgroup' }, 'Create a group'],
              [{ mono: true, text: 'groupdel testgroup' }, 'Delete a group'],
              [{ mono: true, text: 'gpasswd -a testuser testgroup' }, 'Add a user to a group'],
            ]}
          />
          <p className="mt-4">Three files back every one of those commands - covered in full over the next three sections:</p>
          <DataTable
            headers={['File', 'Purpose']}
            rows={[
              [{ mono: true, text: '/etc/passwd' }, 'User account info'],
              [{ mono: true, text: '/etc/shadow' }, 'Encrypted passwords'],
              [{ mono: true, text: '/etc/group' }, 'Group membership info'],
            ]}
          />
        </AccordionTask>

        <AccordionTask ref={setRef(11)} num={12} icon={FileText} title="Important Files: /etc/passwd">
          <p className="max-w-[760px] text-[16px]">Every user account on the system gets one line in <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">/etc/passwd</code>, fields separated by colons.</p>
          <DataTable
            headers={['#', 'Field', 'Holds']}
            rows={[
              [{ mono: true, text: '1' }, 'Username', 'Login name'],
              [{ mono: true, text: '2' }, 'Password', <><code className="rounded bg-surface px-1 py-0.5 font-mono text-net">x</code> - the real hash lives in <code className="rounded bg-surface px-1 py-0.5 font-mono text-net">/etc/shadow</code> instead</>],
              [{ mono: true, text: '3' }, 'UID', 'User ID number'],
              [{ mono: true, text: '4' }, 'GID', 'Primary group ID'],
              [{ mono: true, text: '5' }, 'Comment', 'Full name / description'],
              [{ mono: true, text: '6' }, 'Home dir', "User's home directory path"],
              [{ mono: true, text: '7' }, 'Shell', 'Default login shell'],
            ]}
          />
          <Term>
            <Hl>Example:</Hl> root:x:0:0:root:/root:/bin/bash
          </Term>
          <Lens variant="red" label="Red team lens">
            <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">/etc/passwd</code> is readable by absolutely everyone, by design - which makes it a free, standing list of every valid username on the box. That's exactly the input list a password-spraying attack needs, no exploitation required to get it.
          </Lens>
        </AccordionTask>

        <AccordionTask ref={setRef(12)} num={13} icon={ShieldAlert} title="Important Files: /etc/shadow">
          <p className="max-w-[760px] text-[16px]"><code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">/etc/shadow</code> stores the actual, encrypted password hashes - unlike <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">/etc/passwd</code>, it's readable only by root.</p>
          <p className="mt-3 max-w-[760px] text-[15px]">Each line holds: username, the password hash itself, the last password-change date, minimum/maximum password age, and an expiry warning period.</p>
          <DataTable
            headers={['Hash prefix', 'Algorithm']}
            rows={[
              [{ mono: true, text: '$1$' }, 'MD5'],
              [{ mono: true, text: '$2a$' }, 'Blowfish'],
              [{ mono: true, text: '$5$' }, 'SHA-256'],
              [{ mono: true, text: '$6$' }, 'SHA-512 (the most secure, and the modern default)'],
            ]}
          />
          <Term>
            <Hl>$</Hl> cat /etc/shadow <span className="text-muted">(requires root)</span>
          </Term>
          <Lens variant="red" label="Red team lens">
            being able to read <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">/etc/shadow</code> as a non-root user means one of two things: you already have root some other way, or there's a real permissions misconfiguration worth reporting. Either way, it's a checkpoint worth testing on every engagement.
          </Lens>
        </AccordionTask>

        <AccordionTask ref={setRef(13)} num={14} icon={UsersRound} title="Important Files: /etc/group">
          <p className="max-w-[760px] text-[16px]">Every group on the system gets one line in <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">/etc/group</code>, again colon-separated.</p>
          <DataTable
            headers={['Field', 'Holds']}
            rows={[
              ['Group name', 'The name of the group'],
              ['Password', 'Group password - usually empty or just "x"'],
              ['GID', 'Group ID number'],
              ['Members', 'Comma-separated list of usernames in the group'],
            ]}
          />
          <DataTable
            headers={['Command', 'Effect']}
            rows={[
              [{ mono: true, text: 'groups' }, "Show the current user's groups"],
              [{ mono: true, text: 'id' }, 'Show UID, GID, and group memberships'],
              [{ mono: true, text: 'cat /etc/group' }, 'View every group on the system'],
              [{ mono: true, text: 'grep testgroup /etc/group' }, 'Find one specific group'],
            ]}
          />
        </AccordionTask>

        <AccordionTask ref={setRef(14)} num={15} icon={UserCog} title="Switching Users: su">
          <p className="max-w-[760px] text-[16px]"><code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">su</code> ("switch user") changes which user you're acting as, for the rest of the current session.</p>
          <DataTable
            headers={['Command', 'Effect']}
            rows={[
              [{ mono: true, text: 'su' }, 'Switch to root'],
              [{ mono: true, text: 'su testuser' }, 'Switch to testuser'],
              [{ mono: true, text: 'su -' }, "Switch to root with root's own environment"],
              [{ mono: true, text: 'su - testuser' }, "Switch to testuser with their own environment"],
              [{ mono: true, text: 'su username -c command' }, 'Run a single command as another user'],
            ]}
          />
          <div className="mt-4 grid grid-cols-1 gap-3.5 md:grid-cols-2">
            <Card>
              <h3 className="font-display text-base text-net">su</h3>
              <p className="mt-1.5 text-sm text-muted">Switches the user, but keeps your current environment variables (PATH, HOME, etc.) as they were.</p>
            </Card>
            <Card>
              <h3 className="font-display text-base text-net">su -</h3>
              <p className="mt-1.5 text-sm text-muted">A full login shell - loads the target user's complete environment, as if they'd logged in directly.</p>
            </Card>
          </div>
        </AccordionTask>

        <AccordionTask ref={setRef(15)} num={16} icon={ShieldCheck} title="Elevating Privileges: sudo">
          <p className="max-w-[760px] text-[16px]"><code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">sudo</code> ("superuser do") runs a single command as root, without ever fully switching users.</p>
          <DataTable
            headers={['Command', 'Effect']}
            rows={[
              [{ mono: true, text: 'sudo cat /etc/shadow' }, 'Run one command as root'],
              [{ mono: true, text: 'sudo -i' }, 'Open a full root shell'],
              [{ mono: true, text: 'sudo -l' }, "List every command you're allowed to run as root"],
              [{ mono: true, text: 'sudo -u username command' }, 'Run a command as a specific (non-root) user'],
              [{ mono: true, text: 'visudo' }, 'Safely edit the sudoers configuration file'],
            ]}
          />
          <h3 className="mt-5 font-display text-base text-net">su vs sudo</h3>
          <DataTable
            headers={['Feature', 'su', 'sudo']}
            rows={[
              ['Password required', "The target user's password", 'Your own password'],
              ['Scope', 'Full user switch', 'Single-command elevation'],
              ['Audit trail', 'None kept', 'Logged in /var/log/auth.log'],
              ['Session', 'Persistent until you exit', 'One command at a time'],
            ]}
          />
          <Lens variant="red" label="Red team lens">
            <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">sudo -l</code> is one of the first commands run after landing any low-privilege shell - it tells you exactly what you're allowed to run as root. A misconfigured entry (a program that can be abused to spawn a shell, edit a privileged file, or read arbitrary files) is a textbook privilege-escalation path - exactly the kind of thing GTFOBins catalogs for real binaries.
          </Lens>
        </AccordionTask>

        <AccordionTask ref={setRef(16)} num={17} icon={ListTree} title="The Linux Filesystem Hierarchy">
          <p className="max-w-[760px] text-[16px]">Everything in Linux lives under one single tree, starting at <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">/</code> - there's no separate "C:\" drive concept.</p>
          <DataTable
            headers={['Directory', 'Description']}
            rows={[
              [{ mono: true, text: '/' }, 'Root - everything starts here'],
              [{ mono: true, text: '/root' }, "The root user's home directory"],
              [{ mono: true, text: '/bin' }, 'User binaries (ls, cp, cat, ...)'],
              [{ mono: true, text: '/sbin' }, 'System binaries (reboot, ifconfig, ...)'],
              [{ mono: true, text: '/etc' }, 'System configuration files'],
              [{ mono: true, text: '/home' }, 'Home directories for every regular user'],
              [{ mono: true, text: '/boot' }, 'Boot loader and kernel files'],
              [{ mono: true, text: '/lib' }, 'System libraries'],
              [{ mono: true, text: '/var' }, 'Variable data - logs, databases, and the like'],
              [{ mono: true, text: '/usr' }, 'User-installed programs and utilities'],
              [{ mono: true, text: '/mnt' }, 'Mount point for external filesystems'],
              [{ mono: true, text: '/tmp' }, 'Temporary files - cleared on reboot'],
            ]}
          />
          <FigureImage
            src="https://upload.wikimedia.org/wikipedia/commons/f/f3/Standard-unix-filesystem-hierarchy.svg"
            alt="Diagram of the standard Unix/Linux filesystem hierarchy, rooted at /"
            caption="The standard Unix/Linux filesystem hierarchy"
            sourceHref="https://commons.wikimedia.org/wiki/File:Standard-unix-filesystem-hierarchy.svg"
          />
        </AccordionTask>

        <AccordionTask ref={setRef(17)} num={18} icon={MapPin} title="Filesystem Navigation Tips">
          <h3 className="mt-1 font-display text-base text-net">Absolute vs relative paths</h3>
          <p className="mt-1.5 max-w-[760px] text-[15px]">An <b>absolute path</b> starts from <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">/</code> and always means the same thing no matter where you currently are - e.g. <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">/home/student/file.txt</code>. A <b>relative path</b> is read from your current directory - e.g. <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">../student/file.txt</code> or <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">./file.txt</code>.</p>
          <DataTable
            headers={['Shortcut', 'Goes to']}
            rows={[
              [{ mono: true, text: 'cd ~' }, 'Your home directory'],
              [{ mono: true, text: 'cd -' }, 'The previous directory you were in'],
              [{ mono: true, text: 'cd /' }, 'The filesystem root'],
              [{ mono: true, text: 'ls -la' }, 'List every file, including hidden ones, with details'],
            ]}
          />
          <h3 className="mt-5.5 font-display text-base text-net">Hidden files & directories</h3>
          <p className="mt-1.5 max-w-[760px] text-[15px]">Any file or directory whose name starts with <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">.</code> is hidden from a plain <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">ls</code> - reveal them with <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">ls -a</code> or <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">ls -la</code>.</p>
          <DataTable
            headers={['Path', 'What it is']}
            rows={[
              [{ mono: true, text: '~/.bashrc' }, "The shell's own configuration file"],
              [{ mono: true, text: '~/.bash_history' }, 'A record of every command this user has typed'],
              [{ mono: true, text: '~/.ssh/' }, 'SSH keys and known-hosts directory'],
            ]}
          />
          <Lens variant="red" label="Red team lens">
            <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">~/.bash_history</code> and <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">~/.ssh/</code> are two of the very first places to check after landing on a box - shell history routinely leaks plaintext credentials typed by hand, and a passphrase-less private key in <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">.ssh/</code> can be a direct ticket to another machine.
          </Lens>
        </AccordionTask>

        <AccordionTask ref={setRef(18)} num={19} icon={Lock} title="File Permissions: chmod (Symbolic)">
          <p className="max-w-[760px] text-[16px]">Every file has three permission groups - <b>owner</b> (<code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">u</code>), <b>group</b> (<code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">g</code>), and <b>others</b> (<code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">o</code>) - each with read (<code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">r</code>), write (<code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">w</code>), and execute (<code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">x</code>) rights. <b>chmod</b> ("change mode") is how you edit them.</p>
          <DataTable
            headers={['Command', 'Applies to', 'Effect']}
            rows={[
              [{ mono: true, text: 'chmod u+rwx file' }, 'Owner', 'Grants read, write, and execute'],
              [{ mono: true, text: 'chmod g+rw file' }, 'Group', 'Grants read and write'],
              [{ mono: true, text: 'chmod o+r file' }, 'Others', 'Grants read only'],
              [{ mono: true, text: 'chmod a-x file' }, 'Everyone', 'Removes execute from all three groups'],
              [{ mono: true, text: 'chmod go+rw file' }, 'Group & others', 'Grants read and write to both'],
            ]}
          />
        </AccordionTask>

        <AccordionTask ref={setRef(19)} num={20} icon={Hash} title="File Permissions: chmod (Numeric)">
          <p className="max-w-[760px] text-[16px]">The same permissions, written as one three-digit number instead - each digit is the sum of <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">r=4</code>, <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">w=2</code>, <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">x=1</code> for owner, group, and others in that order.</p>
          <DataTable
            headers={['Command', 'Owner', 'Group', 'Others', 'Meaning']}
            rows={[
              [{ mono: true, text: 'chmod 777 file' }, 'rwx (7)', 'rwx (7)', 'rwx (7)', 'Everyone has every permission'],
              [{ mono: true, text: 'chmod 700 file' }, 'rwx (7)', '--- (0)', '--- (0)', 'Only the owner can do anything'],
              [{ mono: true, text: 'chmod 764 file' }, 'rwx (7)', 'rw- (6)', 'r-- (4)', 'Owner: all; group: read+write; others: read'],
              [{ mono: true, text: 'chmod 755 file' }, 'rwx (7)', 'r-x (5)', 'r-x (5)', 'Owner: all; group/others: read+execute'],
              [{ mono: true, text: 'chmod 644 file' }, 'rw- (6)', 'r-- (4)', 'r-- (4)', 'Owner: read+write; group/others: read only'],
            ]}
          />
          <p className="mt-4">Formula: <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">r=4, w=2, x=1</code> - add up whichever ones you're granting, per group. <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">rwx = 4+2+1 = 7</code>.</p>
          <Lens variant="red" label="Red team lens">
            <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">chmod 777</code> on something that shouldn't have it - a script, a config file holding secrets, a web-writable upload directory - is one of the single most common real-world misconfigurations, and one of the first things both scanners and human pentesters check for.
          </Lens>
        </AccordionTask>

        <AccordionTask ref={setRef(20)} num={21} icon={Settings} title="Managing Services: systemctl">
          <p className="max-w-[760px] text-[16px]"><b>systemd</b> is the standard init system on most modern Linux distributions - <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">systemctl</code> is how you control the services it manages.</p>
          <DataTable
            headers={['Action', 'Command', 'Effect']}
            rows={[
              ['Start a service', { mono: true, text: 'systemctl start apache2' }, 'Activates it immediately'],
              ['Stop a service', { mono: true, text: 'systemctl stop apache2' }, 'Deactivates it immediately'],
              ['Restart a service', { mono: true, text: 'systemctl restart apache2' }, 'Stops it, then starts it again'],
              ['Check status', { mono: true, text: 'systemctl status apache2' }, 'Shows whether it\'s active, running, or failed'],
              ['Enable at boot', { mono: true, text: 'systemctl enable apache2' }, 'Auto-starts it on every boot'],
              ['Disable at boot', { mono: true, text: 'systemctl disable apache2' }, "Turns off auto-start, doesn't affect it now"],
            ]}
          />
          <p className="mt-4">Common services you'll see managed this way: <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">apache2</code>, <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">ssh</code>, <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">mysql</code>, <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">nginx</code>, <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">ufw</code>, <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">networking</code>.</p>
        </AccordionTask>

        <AccordionTask ref={setRef(21)} num={22} icon={Package} title="Installing Software: apt & dpkg">
          <p className="max-w-[760px] text-[16px]">Debian-based distributions (Ubuntu, Kali, Parrot) manage software two ways: <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">apt</code> for anything in a configured repository, <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">dpkg</code> for installing a standalone <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">.deb</code> file directly.</p>
          <DataTable
            headers={['Action', 'apt command', 'dpkg command (.deb files)']}
            rows={[
              ['Update repository', { mono: true, text: 'apt-get update' }, '—'],
              ['Upgrade all software', { mono: true, text: 'apt-get upgrade' }, '—'],
              ['Upgrade system/kernel', { mono: true, text: 'apt-get dist-upgrade' }, '—'],
              ['Update & upgrade', { mono: true, text: 'apt-get update && apt-get upgrade' }, '—'],
              ['Install software', { mono: true, text: 'apt-get install software-name' }, { mono: true, text: 'dpkg -i package.deb' }],
              ['Remove software', { mono: true, text: 'apt-get remove software-name' }, { mono: true, text: 'dpkg -r package-name' }],
              ['Search for software', { mono: true, text: 'apt-cache search software-name' }, { mono: true, text: 'dpkg -l | grep name' }],
            ]}
          />
          <p className="mt-4">Always run <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">apt-get update</code> before installing anything new - it refreshes the list of available packages and versions, so you're not installing against stale information.</p>

          <Card className="mt-5">
            <h3 className="flex items-center gap-2 font-display text-base text-net"><ExternalLink aria-hidden="true" className="h-4 w-4" /> Further Practice (external, optional)</h3>
            <p className="mt-1.5 text-sm text-muted">Real, self-paced rooms/wargames if you want to go beyond this session - not required, not graded, just genuinely useful:</p>
            <ul className="mt-3 flex flex-col gap-2 text-sm">
              <li>
                <a href="https://tryhackme.com/room/linuxfundamentalspart1" target="_blank" rel="noopener noreferrer" className="text-net underline underline-offset-2">TryHackMe - Linux Fundamentals Part 1-3</a>
                <span className="text-muted"> - a three-part room series covering almost exactly this session, hands-on.</span>
              </li>
              <li>
                <a href="https://overthewire.org/wargames/bandit/" target="_blank" rel="noopener noreferrer" className="text-net underline underline-offset-2">OverTheWire - Bandit wargame</a>
                <span className="text-muted"> - a full wargame built entirely around Linux command-line skills, level by level. Start at Level 0: <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">ssh bandit0@bandit.labs.overthewire.org -p 2220</code>.</span>
              </li>
            </ul>
          </Card>
        </AccordionTask>
        </div>
      </div>

      <DoneCard
        summary="You now know your way around a Linux shell: core commands for navigation, searching, and utilities; special characters, redirection, and piping; environment variables and PATH; user management and the /etc/passwd, /etc/shadow, and /etc/group files; su vs sudo; the filesystem hierarchy and navigation shortcuts; chmod permissions (symbolic and numeric); managing services with systemctl; and installing software with apt and dpkg."
        footer="CyberLabs · Session 02 · Linux Fundamentals & Core Command Line · built for Pentester & SOC tracks"
        nextHref="/labs/session-2"
        nextLabel="Test your knowledge - Labs →"
      />
    </Layout>
  )
}
