import { useState } from 'react'
import { Folder, File } from 'lucide-react'

interface FsNode {
  dir: boolean
  desc?: string
  children?: Record<string, FsNode>
}

const FS: FsNode = {
  dir: true,
  children: {
    notes: { dir: true, children: { 'recon.txt': { dir: false, desc: 'Plain text notes from an earlier recon pass.' } } },
    'todo.txt': { dir: false, desc: 'A short personal to-do list. Nothing sensitive.' },
    '.env': { dir: false, desc: 'A hidden dotfile - only shows up with ls -a. Worth a closer look.' },
  },
}
const ROOT: FsNode = {
  dir: true,
  children: {
    home: { dir: true, children: { student: FS } },
    etc: {
      dir: true,
      children: {
        passwd: { dir: false, desc: 'Lists every user account on the system, one per line.' },
        ssh: { dir: true, children: { sshd_config: { dir: false, desc: 'Configuration for the SSH server daemon.' } } },
      },
    },
    var: { dir: true, children: { log: { dir: true, children: {
      'auth.log': { dir: false, desc: 'Authentication attempts - logins, sudo use, SSH sessions.' },
      syslog: { dir: false, desc: 'General system messages from the kernel and services.' },
    } } } },
    tmp: { dir: true, children: {} },
  },
}

function fsNode(path: string[]): FsNode {
  let n = ROOT
  for (const p of path) n = n.children![p]
  return n
}

/** Click a folder to cd into it, click a breadcrumb segment to jump back up. */
export default function FilesystemExplorer() {
  const [path, setPath] = useState<string[]>(['home', 'student'])
  const [detail, setDetail] = useState<{ name: string; desc: string } | null>(null)
  const node = fsNode(path)
  const entries = Object.entries(node.children ?? {})

  return (
    <div>
      <div className="flex flex-wrap items-center gap-1 rounded-t-lg border border-line bg-well px-3 py-2 font-mono text-[13px]">
        <span className="text-greenx">student@target-02</span>
        <span className="text-[#5B7396]">:</span>
        <button className="text-net hover:underline" onClick={() => setPath([])}>/</button>
        {path.map((p, i) => (
          <span key={i}>
            <span className="text-muted">/</span>
            <button className="text-net hover:underline" onClick={() => setPath(path.slice(0, i + 1))}>{p}</button>
          </span>
        ))}
        <span className="text-[#5B7396]">$ ls</span>
      </div>
      <div className="grid grid-cols-1 gap-3 border border-t-0 border-line bg-surface p-3 sm:grid-cols-[1fr_1fr]">
        <div className="flex flex-wrap content-start gap-1.5">
          {entries.map(([name, child]) => (
            <button
              key={name}
              className={
                'flex items-center gap-1.5 rounded-md border border-line px-2.5 py-1.5 font-mono text-[13px] transition hover:border-net ' +
                (child.dir ? 'text-net' : 'text-ink')
              }
              onClick={() => {
                if (child.dir) { setPath([...path, name]); setDetail(null) }
                else setDetail({ name, desc: child.desc ?? '' })
              }}
            >
              {child.dir ? <Folder className="h-3.5 w-3.5" /> : <File className="h-3.5 w-3.5" />}
              {name}{child.dir ? '/' : ''}
            </button>
          ))}
          {entries.length === 0 && <span className="text-xs text-muted">(empty directory)</span>}
        </div>
        <div className="rounded-md border border-line bg-surface2 p-3 text-sm">
          {detail ? (
            <>
              <h4 className="font-display text-[15px] text-net">{detail.name}</h4>
              <p className="mt-1.5 text-muted">{detail.desc}</p>
              <p className="mt-2 font-mono text-xs text-muted">cat {detail.name}</p>
            </>
          ) : (
            <>
              <h4 className="font-display text-[15px] text-net">/{path.join('/')}</h4>
              <p className="mt-1.5 text-muted">{entries.length} item(s) here. Click a folder to go deeper, or a file to inspect it.</p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
