// A scripted Windows CMD environment - NOT a real machine. Docker can't run
// Windows containers on this Linux host (different kernel), so unlike
// sandbox/manager.ts's real Debian containers, this is a virtual filesystem
// + registry + service list + a command interpreter that mimics cmd.exe
// closely enough for the Session 3 tasks to be graded for real against it.
// Every command below is scoped to exactly what Session 3 teaches - this is
// not, and doesn't try to be, a general-purpose CMD clone.

export interface FileNode {
  kind: 'file'
  content: string
  hidden: boolean
  readonly: boolean
  system: boolean
  archive: boolean
}

export interface DirNode {
  kind: 'dir'
  children: Record<string, DirEntry> // keyed by lowercase name
}

export interface DirEntry {
  displayName: string
  node: FileNode | DirNode
}

export interface VmService {
  name: string
  displayName: string
  state: 'RUNNING' | 'STOPPED'
  startType: string
  binPath: string
  account: string
}

export interface VmTask {
  name: string
  command: string
  schedule: string
  runAs: string
}

export interface VmUser {
  name: string
  comment: string
  isAdmin: boolean
}

export interface RegValue {
  type: string
  data: string
}

export interface Vm {
  root: DirNode // the C: drive
  cwd: string[] // always starts with 'C:'
  registry: Record<string, Record<string, RegValue>> // uppercased key path -> values
  services: Record<string, VmService> // lowercased name -> service
  tasks: Record<string, VmTask> // lowercased name -> task
  users: VmUser[]
  groups: Record<string, string[]>
}

// This VM lives entirely in server memory for the life of the session - with
// no real OS/filesystem/kernel underneath to enforce quotas, an abusive
// scripted loop of `mkdir`/`echo ... >> file` is the actual DoS surface here
// (not "attacking someone else", since there's no real network or process
// execution at all - see `runCommand`, nothing here shells out to the host).
export const MAX_COMMAND_LENGTH = 4096
const MAX_FILE_CONTENT_LENGTH = 8192
const MAX_ENTRIES = 500

function countNodes(node: DirNode): number {
  let n = 0
  for (const e of Object.values(node.children)) {
    n++
    if (e.node.kind === 'dir') n += countNodes(e.node)
  }
  return n
}

function atCapacity(vm: Vm): boolean {
  return countNodes(vm.root) >= MAX_ENTRIES
}

function file(content: string, opts: Partial<Omit<FileNode, 'kind' | 'content'>> = {}): FileNode {
  return { kind: 'file', content, hidden: false, readonly: false, system: false, archive: true, ...opts }
}
function dir(children: Record<string, DirEntry> = {}): DirNode {
  return { kind: 'dir', children }
}
function entry(displayName: string, node: FileNode | DirNode): DirEntry {
  return { displayName, node }
}

export function createVm(): Vm {
  const root = dir({
    users: entry('Users', dir({
      student: entry('student', dir({
        desktop: entry('Desktop', dir({})),
        documents: entry('Documents', dir({})),
        'notes.bak': entry('notes.bak', file('reminder: rotate the shared deployment password after Friday\'s release', { hidden: true })),
      })),
      public: entry('Public', dir({
        'svc.exe': entry('svc.exe', file('MZ-stub-binary-public-share')),
      })),
    })),
    programdata: entry('ProgramData', dir({
      autoupdater: entry('AutoUpdater', dir({
        'svc.exe': entry('svc.exe', file('stub binary v1')),
      })),
      configs: entry('configs', dir({
        'deploy.ini': entry('deploy.ini', file(
          'app=InternalDeployTool\nenv=production\ndeploy_user=svc_deploy\ndeploy_password=R3lease!2024\n',
        )),
      })),
    })),
    'program files': entry('Program Files', dir({
      'legacy app': entry('Legacy App', dir({
        'svc.exe': entry('svc.exe', file('stub binary v1')),
      })),
    })),
    windows: entry('Windows', dir({
      system32: entry('System32', dir({})),
      temp: entry('Temp', dir({})),
    })),
  })

  return {
    root,
    cwd: ['C:', 'Users', 'student'],
    registry: {
      'HKCU\\SOFTWARE\\MICROSOFT\\WINDOWS\\CURRENTVERSION\\RUN': {
        Updater: { type: 'REG_SZ', data: 'C:\\Users\\Public\\svc.exe' },
      },
      'HKLM\\SOFTWARE\\MICROSOFT\\WINDOWS\\CURRENTVERSION\\RUN': {},
    },
    services: {
      spooler: { name: 'Spooler', displayName: 'Print Spooler', state: 'RUNNING', startType: 'AUTO_START', binPath: 'C:\\Windows\\System32\\spoolsv.exe', account: 'LocalSystem' },
      windowsautoupdatesvc: { name: 'WindowsAutoUpdateSvc', displayName: 'Windows Auto-Update Helper', state: 'STOPPED', startType: 'AUTO_START', binPath: 'C:\\ProgramData\\AutoUpdater\\svc.exe', account: 'LocalSystem' },
      legacyappsvc: { name: 'LegacyAppSvc', displayName: 'Legacy Application Service', state: 'STOPPED', startType: 'AUTO_START', binPath: 'C:\\Program Files\\Legacy App\\svc.exe', account: 'LocalSystem' },
    },
    tasks: {},
    users: [
      { name: 'student', comment: '', isAdmin: false },
      { name: 'Administrator', comment: 'Built-in account for administering the computer', isAdmin: true },
    ],
    groups: {
      Administrators: ['Administrator', 'svc_deploy'],
      Users: ['student'],
    },
  }
}

// ---------- path helpers ----------

function segsToPath(segs: string[]): string {
  return segs.join('\\')
}

function tokenize(line: string): string[] {
  const tokens: string[] = []
  const re = /"([^"]*)"|(\S+)/g
  let m: RegExpExecArray | null
  while ((m = re.exec(line))) tokens.push(m[1] !== undefined ? m[1] : m[2])
  return tokens
}

function resolvePath(vm: Vm, input: string): string[] {
  const raw = input.replaceAll('/', '\\')
  let segs: string[]
  if (/^[a-zA-Z]:/.test(raw)) {
    segs = ['C:', ...raw.slice(2).split('\\').filter(Boolean)]
  } else if (raw.startsWith('\\')) {
    segs = ['C:', ...raw.split('\\').filter(Boolean)]
  } else {
    segs = [...vm.cwd, ...raw.split('\\').filter(Boolean)]
  }
  const out: string[] = []
  for (const s of segs) {
    if (s === '.') continue
    if (s === '..') {
      if (out.length > 1) out.pop()
      continue
    }
    out.push(s)
  }
  return out
}

function getEntry(vm: Vm, segs: string[]): DirEntry | undefined {
  if (segs.length === 0 || segs[0].toUpperCase() !== 'C:') return undefined
  let current: DirEntry = { displayName: 'C:', node: vm.root }
  for (const seg of segs.slice(1)) {
    if (current.node.kind !== 'dir') return undefined
    const child = current.node.children[seg.toLowerCase()]
    if (!child) return undefined
    current = child
  }
  return current
}

function getDir(vm: Vm, segs: string[]): DirNode | undefined {
  const e = getEntry(vm, segs)
  return e && e.node.kind === 'dir' ? e.node : undefined
}

function getFile(vm: Vm, segs: string[]): FileNode | undefined {
  const e = getEntry(vm, segs)
  return e && e.node.kind === 'file' ? e.node : undefined
}

/** Reads a file by a path relative to (or absolute from) the student's
 *  session - used by task verify() functions to check real VM state,
 *  the equivalent of Linux sandbox's `execInSandbox(userId, 'cat ~/x')`. */
export function readFileAt(vm: Vm, path: string): string | undefined {
  return getFile(vm, resolvePath(vm, path))?.content
}

export function fileFlags(vm: Vm, path: string): { hidden: boolean; readonly: boolean } | undefined {
  const f = getFile(vm, resolvePath(vm, path))
  return f ? { hidden: f.hidden, readonly: f.readonly } : undefined
}

export function regValue(vm: Vm, key: string, valueName: string): string | undefined {
  return vm.registry[normalizeRegKey(key)]?.[valueName]?.data
}

export function hasTask(vm: Vm, name: string): VmTask | undefined {
  return vm.tasks[name.toLowerCase()]
}

function normalizeRegKey(raw: string): string {
  return raw
    .replaceAll('/', '\\')
    .replace(/^HKEY_LOCAL_MACHINE/i, 'HKLM')
    .replace(/^HKEY_CURRENT_USER/i, 'HKCU')
    .replace(/^HKEY_CLASSES_ROOT/i, 'HKCR')
    .replace(/^HKEY_USERS/i, 'HKU')
    .replace(/^HKEY_CURRENT_CONFIG/i, 'HKCC')
    .toUpperCase()
    .replace(/\\+$/, '')
}

function writeFileAt(vm: Vm, path: string, content: string, append: boolean) {
  const segs = resolvePath(vm, path)
  const parentSegs = segs.slice(0, -1)
  const name = segs[segs.length - 1]
  const parent = getDir(vm, parentSegs)
  if (!parent) return
  const key = name.toLowerCase()
  const existing = parent.children[key]
  if (append && existing && existing.node.kind === 'file') {
    existing.node.content = (existing.node.content + content).slice(0, MAX_FILE_CONTENT_LENGTH)
  } else {
    if (!existing && atCapacity(vm)) return
    parent.children[key] = entry(name, file(content.slice(0, MAX_FILE_CONTENT_LENGTH)))
  }
}

// ---------- command implementations ----------

function cmdDir(vm: Vm, args: string[]): string {
  const flags = new Set(args.filter((a) => a.startsWith('/')).map((a) => a.toLowerCase()))
  const pathArgs = args.filter((a) => !a.startsWith('/'))
  const targetSegs = pathArgs.length ? resolvePath(vm, pathArgs[0]) : vm.cwd
  const d = getDir(vm, targetSegs)
  if (!d) return ' Volume in drive C is SYSTEM\r\nThe system cannot find the path specified.'
  const showHidden = flags.has('/a')
  const items = Object.values(d.children).filter((e) => showHidden || !(e.node.kind === 'file' && e.node.hidden))
  items.sort((a, b) => a.displayName.localeCompare(b.displayName))
  const lines = [
    ' Volume in drive C is SYSTEM',
    ' Volume Serial Number is 6A3F-9C21',
    '',
    ` Directory of ${segsToPath(targetSegs)}`,
    '',
    '11/05/2025  08:42 AM    <DIR>          .',
    '11/05/2025  08:42 AM    <DIR>          ..',
  ]
  for (const e of items) {
    if (e.node.kind === 'dir') lines.push(`11/05/2025  08:42 AM    <DIR>          ${e.displayName}`)
    else lines.push(`11/05/2025  08:42 AM    ${String(e.node.content.length).padStart(14)} ${e.displayName}`)
  }
  return lines.join('\r\n')
}

function cmdCd(vm: Vm, args: string[]): string {
  if (args.length === 0) return segsToPath(vm.cwd)
  const target = resolvePath(vm, args[0])
  const d = getDir(vm, target)
  if (!d) return 'The system cannot find the path specified.'
  vm.cwd = target
  return ''
}

function cmdType(vm: Vm, args: string[]): string {
  if (!args[0]) return 'The syntax of the command is incorrect.'
  const f = getFile(vm, resolvePath(vm, args[0]))
  if (!f) return 'The system cannot find the file specified.'
  return f.content
}

function cmdMkdir(vm: Vm, args: string[]): string {
  if (!args[0]) return 'The syntax of the command is incorrect.'
  const segs = resolvePath(vm, args[0])
  const parent = getDir(vm, segs.slice(0, -1))
  if (!parent) return 'The system cannot find the path specified.'
  const name = segs[segs.length - 1]
  const key = name.toLowerCase()
  if (parent.children[key]) return 'A subdirectory or file C:\\... already exists.'
  if (atCapacity(vm)) return 'Insufficient system resources exist to complete the requested service.'
  parent.children[key] = entry(name, dir())
  return ''
}

function cmdRmdir(vm: Vm, args: string[]): string {
  const flags = new Set(args.filter((a) => a.startsWith('/')).map((a) => a.toLowerCase()))
  const pathArgs = args.filter((a) => !a.startsWith('/'))
  if (!pathArgs[0]) return 'The syntax of the command is incorrect.'
  const segs = resolvePath(vm, pathArgs[0])
  const parent = getDir(vm, segs.slice(0, -1))
  const target = getDir(vm, segs)
  if (!parent || !target) return 'The system cannot find the path specified.'
  if (Object.keys(target.children).length > 0 && !flags.has('/s')) return 'The directory is not empty.'
  delete parent.children[segs[segs.length - 1].toLowerCase()]
  return ''
}

function cmdDel(vm: Vm, args: string[]): string {
  const pathArgs = args.filter((a) => !a.startsWith('/'))
  if (!pathArgs[0]) return 'The syntax of the command is incorrect.'
  const segs = resolvePath(vm, pathArgs[0])
  const parent = getDir(vm, segs.slice(0, -1))
  if (!parent) return 'The system cannot find the path specified.'
  const key = segs[segs.length - 1].toLowerCase()
  if (!parent.children[key]) return 'Could not find ' + pathArgs[0]
  delete parent.children[key]
  return ''
}

function cmdRen(vm: Vm, args: string[]): string {
  if (args.length < 2) return 'The syntax of the command is incorrect.'
  const segs = resolvePath(vm, args[0])
  const parent = getDir(vm, segs.slice(0, -1))
  if (!parent) return 'The system cannot find the path specified.'
  const oldKey = segs[segs.length - 1].toLowerCase()
  const existing = parent.children[oldKey]
  if (!existing) return 'The system cannot find the file specified.'
  const newName = args[1]
  delete parent.children[oldKey]
  parent.children[newName.toLowerCase()] = entry(newName, existing.node)
  return ''
}

function cmdCopy(vm: Vm, args: string[]): string {
  if (args.length < 2) return 'The syntax of the command is incorrect.'
  const src = getFile(vm, resolvePath(vm, args[0]))
  if (!src) return 'The system cannot find the file specified.'
  const destSegs = resolvePath(vm, args[1])
  const destDir = getDir(vm, destSegs)
  let parent: DirNode | undefined
  let name: string
  if (destDir) {
    parent = destDir
    name = resolvePath(vm, args[0]).slice(-1)[0]
  } else {
    parent = getDir(vm, destSegs.slice(0, -1))
    name = destSegs[destSegs.length - 1]
  }
  if (!parent) return 'The system cannot find the path specified.'
  if (!parent.children[name.toLowerCase()] && atCapacity(vm)) return 'Insufficient system resources exist to complete the requested service.'
  parent.children[name.toLowerCase()] = entry(name, file(src.content, { hidden: src.hidden, readonly: src.readonly }))
  return '        1 file(s) copied.'
}

function cmdMove(vm: Vm, args: string[]): string {
  const result = cmdCopy(vm, args)
  if (!result.includes('copied')) return result
  const segs = resolvePath(vm, args[0])
  const parent = getDir(vm, segs.slice(0, -1))
  if (parent) delete parent.children[segs[segs.length - 1].toLowerCase()]
  return '        1 file(s) moved.'
}

function cmdAttrib(vm: Vm, args: string[]): string {
  const flagArgs = args.filter((a) => /^[+-][HRSA]$/i.test(a))
  const pathArgs = args.filter((a) => !/^[+-][HRSA]$/i.test(a))
  if (!pathArgs[0]) {
    const items = Object.values(getDir(vm, vm.cwd)?.children ?? {})
    return items
      .filter((e): e is DirEntry & { node: FileNode } => e.node.kind === 'file')
      .map((e) => `${e.node.archive ? 'A' : ' '}  ${e.node.hidden ? 'H' : ' '}  ${e.node.readonly ? 'R' : ' '}  ${e.node.system ? 'S' : ' '}   ${segsToPath(vm.cwd)}\\${e.displayName}`)
      .join('\r\n')
  }
  const segs = resolvePath(vm, pathArgs[0])
  const f = getFile(vm, segs)
  if (!f) return `File not found - ${pathArgs[0]}`
  for (const flag of flagArgs) {
    const on = flag[0] === '+'
    const letter = flag[1].toUpperCase()
    if (letter === 'H') f.hidden = on
    if (letter === 'R') f.readonly = on
    if (letter === 'S') f.system = on
    if (letter === 'A') f.archive = on
  }
  if (flagArgs.length === 0) {
    return `${f.archive ? 'A' : ' '}  ${f.hidden ? 'H' : ' '}  ${f.readonly ? 'R' : ' '}  ${f.system ? 'S' : ' '}   ${segsToPath(segs)}`
  }
  return ''
}

function cmdWhoami(_vm: Vm, args: string[]): string {
  const flags = args.map((a) => a.toLowerCase())
  if (flags.includes('/priv')) {
    return [
      'PRIVILEGES INFORMATION',
      '----------------------',
      '',
      'Privilege Name                Description                            State',
      '============================= ====================================== ========',
      'SeShutdownPrivilege           Shut down the system                    Disabled',
      'SeChangeNotifyPrivilege       Bypass traverse checking                Enabled',
      'SeUndockPrivilege             Remove computer from docking station    Disabled',
      'SeIncreaseWorkingSetPrivilege Increase a process working set          Disabled',
      'SeImpersonatePrivilege        Impersonate a client after authentication Enabled',
    ].join('\r\n')
  }
  if (flags.includes('/all') || flags.includes('/groups')) {
    return [
      'GROUP INFORMATION',
      '-----------------',
      '',
      'Group Name                            Type',
      '====================================== ================',
      'BUILTIN\\Users                          Alias',
      'NT AUTHORITY\\INTERACTIVE               Well-known group',
      'NT AUTHORITY\\Authenticated Users       Well-known group',
    ].join('\r\n')
  }
  if (flags.includes('/user')) return 'SANDBOX\\student'
  return 'sandbox\\student'
}

function cmdNet(vm: Vm, args: string[]): string {
  const sub = (args[0] || '').toLowerCase()
  if (sub === 'user') {
    if (args[1]) {
      const u = vm.users.find((u) => u.name.toLowerCase() === args[1].toLowerCase())
      if (!u) return 'The user name could not be found.'
      return [
        `User name                    ${u.name}`,
        `Comment                      ${u.comment}`,
        'Account active               Yes',
        `Local Group Memberships      *${u.isAdmin ? 'Administrators' : 'Users'}`,
      ].join('\r\n')
    }
    return [
      'User accounts for \\\\SANDBOX',
      '-------------------------------------------------------------------------',
      vm.users.map((u) => u.name).join('   '),
      'The command completed successfully.',
    ].join('\r\n')
  }
  if (sub === 'localgroup') {
    const groupName = args[1]
    if (!groupName) {
      return Object.keys(vm.groups).join('\r\n')
    }
    const key = Object.keys(vm.groups).find((g) => g.toLowerCase() === groupName.toLowerCase())
    if (!key) return 'The group name could not be found.'
    if (args[2] === '/add') {
      vm.groups[key] = [...vm.groups[key], args[3] ?? args[2]]
      return 'The command completed successfully.'
    }
    return [
      `Alias name     ${key}`,
      'Members',
      '-------------------------------------------------------------------------',
      ...vm.groups[key],
      'The command completed successfully.',
    ].join('\r\n')
  }
  if (sub === 'view' || sub === 'use' || sub === 'share') {
    return 'This shared-resource command is not modeled in the practice shell - see the SMB section for real syntax.'
  }
  return 'The syntax of this command is incorrect.'
}

function cmdSc(vm: Vm, args: string[]): string {
  const sub = (args[0] || '').toLowerCase()
  if (sub === 'query') {
    const services = Object.values(vm.services)
    return services
      .map((s) => `SERVICE_NAME: ${s.name}\r\nDISPLAY_NAME: ${s.displayName}\r\n        STATE              : ${s.state === 'RUNNING' ? '4  RUNNING' : '1  STOPPED'}`)
      .join('\r\n\r\n')
  }
  const name = args[1]
  const svc = name ? vm.services[name.toLowerCase()] : undefined
  if (sub === 'qc') {
    if (!svc) return 'The specified service does not exist as an installed service.'
    return [
      '[SC] QueryServiceConfig SUCCESS',
      '',
      `SERVICE_NAME: ${svc.name}`,
      '        TYPE               : 10  WIN32_OWN_PROCESS',
      `        START_TYPE         : 2   ${svc.startType}`,
      '        ERROR_CONTROL      : 1   NORMAL',
      `        BINARY_PATH_NAME   : ${svc.binPath}`,
      `        SERVICE_START_NAME : ${svc.account}`,
      `        DISPLAY_NAME       : ${svc.displayName}`,
    ].join('\r\n')
  }
  if (sub === 'start') {
    if (!svc) return 'The specified service does not exist as an installed service.'
    svc.state = 'RUNNING'
    triggerServiceExploitCheck(vm, svc)
    return `\r\nSERVICE_NAME: ${svc.name}\r\n        TYPE               : 10  WIN32_OWN_PROCESS\r\n        STATE              : 4  RUNNING\r\n                                (STOPPABLE, NOT_PAUSABLE, ACCEPTS_SHUTDOWN)`
  }
  if (sub === 'stop') {
    if (!svc) return 'The specified service does not exist as an installed service.'
    svc.state = 'STOPPED'
    return `\r\nSERVICE_NAME: ${svc.name}\r\n        TYPE               : 10  WIN32_OWN_PROCESS\r\n        STATE              : 1  STOPPED`
  }
  if (sub === 'create') {
    const binIdx = args.findIndex((a) => a.toLowerCase() === 'binpath=')
    vm.services[(name ?? '').toLowerCase()] = {
      name: name ?? 'NewService',
      displayName: name ?? 'NewService',
      state: 'STOPPED',
      startType: 'DEMAND_START',
      binPath: binIdx !== -1 ? args[binIdx + 1] : '',
      account: 'LocalSystem',
    }
    return '[SC] CreateService SUCCESS'
  }
  if (sub === 'delete') {
    if (name) delete vm.services[name.toLowerCase()]
    return '[SC] DeleteService SUCCESS'
  }
  return 'The service command is invalid.'
}

/** Simulates what a real box would do once a hijacked SYSTEM service
 *  actually executes: drop a marker file the student then has to go find
 *  and prove they read - same shape as the Linux sandbox's /root/flag.txt
 *  gated behind sudo. */
function triggerServiceExploitCheck(vm: Vm, svc: VmService) {
  if (svc.name === 'WindowsAutoUpdateSvc') {
    const bin = getFile(vm, resolvePath(vm, 'C:\\ProgramData\\AutoUpdater\\svc.exe'))
    if (bin && bin.content !== 'stub binary v1') {
      const d = getDir(vm, ['C:', 'ProgramData', 'AutoUpdater'])
      if (d && !d.children['system_flag.txt']) {
        d.children['system_flag.txt'] = entry('SYSTEM_FLAG.txt', file('FLAG{service_binary_hijack}'))
      }
    }
  }
  if (svc.name === 'LegacyAppSvc') {
    const planted = getFile(vm, resolvePath(vm, 'C:\\Program.exe')) ?? getFile(vm, resolvePath(vm, 'C:\\Program Files\\Legacy.exe'))
    if (planted) {
      const d = vm.root
      if (!d.children['system_flag.txt']) {
        d.children['system_flag.txt'] = entry('SYSTEM_FLAG.txt', file('FLAG{unquoted_service_path}'))
      }
    }
  }
}

function cmdReg(vm: Vm, args: string[]): string {
  const sub = (args[0] || '').toLowerCase()
  if (sub === 'query') {
    const key = normalizeRegKey(args[1] ?? '')
    const values = vm.registry[key]
    if (!values) return 'ERROR: The system was unable to find the specified registry key or value.'
    const lines = [args[1] ?? '', ...Object.entries(values).map(([k, v]) => `    ${k}    ${v.type}    ${v.data}`)]
    return lines.join('\r\n')
  }
  if (sub === 'add') {
    const key = normalizeRegKey(args[1] ?? '')
    const vIdx = args.indexOf('/v')
    const tIdx = args.indexOf('/t')
    const dIdx = args.indexOf('/d')
    const name = vIdx !== -1 ? args[vIdx + 1] : undefined
    if (!name) return 'ERROR: Invalid syntax.'
    const type = tIdx !== -1 ? args[tIdx + 1] : 'REG_SZ'
    const data = dIdx !== -1 ? args.slice(dIdx + 1).join(' ') : ''
    if (!vm.registry[key]) vm.registry[key] = {}
    vm.registry[key][name] = { type, data }
    return 'The operation completed successfully.'
  }
  if (sub === 'delete') {
    const key = normalizeRegKey(args[1] ?? '')
    const vIdx = args.indexOf('/v')
    const name = vIdx !== -1 ? args[vIdx + 1] : undefined
    if (name && vm.registry[key]?.[name]) {
      delete vm.registry[key][name]
      return 'The operation completed successfully.'
    }
    return 'ERROR: The system was unable to find the specified registry key or value.'
  }
  if (sub === 'export') return 'The operation completed successfully.'
  return 'ERROR: Invalid syntax.'
}

function cmdSchtasks(vm: Vm, args: string[]): string {
  const lower = args.map((a) => a.toLowerCase())
  if (lower.includes('/create')) {
    const tnIdx = lower.indexOf('/tn')
    const trIdx = lower.indexOf('/tr')
    const ruIdx = lower.indexOf('/ru')
    const scIdx = lower.indexOf('/sc')
    const name = tnIdx !== -1 ? args[tnIdx + 1] : undefined
    if (!name) return 'ERROR: Invalid syntax.'
    vm.tasks[name.toLowerCase()] = {
      name,
      command: trIdx !== -1 ? args[trIdx + 1] : '',
      schedule: scIdx !== -1 ? args[scIdx + 1] : '',
      runAs: ruIdx !== -1 ? args[ruIdx + 1] : '',
    }
    return `SUCCESS: The scheduled task "${name}" has successfully been created.`
  }
  if (lower.includes('/query')) {
    const list = Object.values(vm.tasks)
    if (lower.includes('/v')) {
      return list.length
        ? list.map((t) => `TaskName:    \\${t.name}\r\nRun As User: ${t.runAs || 'SYSTEM'}\r\nTask To Run: ${t.command}`).join('\r\n\r\n')
        : 'INFO: There are no scheduled tasks presently available at this time.'
    }
    return ['TaskName                                Next Run Time', '======================================== ======================', ...list.map((t) => t.name)].join('\r\n')
  }
  if (lower.includes('/run')) {
    const tnIdx = lower.indexOf('/tn')
    const name = tnIdx !== -1 ? args[tnIdx + 1] : undefined
    if (name && vm.tasks[name.toLowerCase()]) return `SUCCESS: Attempted to run the scheduled task "${name}".`
    return 'ERROR: The system cannot find the file specified.'
  }
  if (lower.includes('/delete')) {
    const tnIdx = lower.indexOf('/tn')
    const name = tnIdx !== -1 ? args[tnIdx + 1] : undefined
    if (name && vm.tasks[name.toLowerCase()]) {
      delete vm.tasks[name.toLowerCase()]
      return `SUCCESS: The scheduled task "${name}" was successfully deleted.`
    }
    return 'ERROR: The system cannot find the file specified.'
  }
  if (lower.includes('/change')) {
    const tnIdx = lower.indexOf('/tn')
    const ruIdx = lower.indexOf('/ru')
    const name = tnIdx !== -1 ? args[tnIdx + 1] : undefined
    const task = name ? vm.tasks[name.toLowerCase()] : undefined
    if (task && ruIdx !== -1) {
      task.runAs = args[ruIdx + 1]
      return 'SUCCESS: The parameters of the scheduled task have been changed.'
    }
    return 'ERROR: The system cannot find the file specified.'
  }
  return 'ERROR: Invalid syntax.'
}

function cmdTasklist(): string {
  const rows: [string, string, string, string][] = [
    ['System', '4', 'Services', '176 K'],
    ['svchost.exe', '876', 'Services', '15,204 K'],
    ['explorer.exe', '1234', 'Console', '87,452 K'],
    ['MsMpEng.exe', '1876', 'Services', '62,340 K'],
    ['update.exe', '4821', 'Console', '4,200 K'],
  ]
  const lines = [
    'Image Name                     PID Session Name        Mem Usage',
    '========================= ======== ================ ============',
    ...rows.map((r) => `${r[0].padEnd(26)}${r[1].padStart(8)} ${r[2].padEnd(16)} ${r[3].padStart(12)}`),
  ]
  return lines.join('\r\n')
}

function cmdTaskkill(args: string[]): string {
  const pidIdx = args.findIndex((a) => a.toLowerCase() === '/pid')
  const pid = pidIdx !== -1 ? args[pidIdx + 1] : undefined
  if (!pid) return 'ERROR: Invalid syntax.'
  return `SUCCESS: The process with PID ${pid} has been terminated.`
}

function cmdIcacls(vm: Vm, args: string[]): string {
  const target = args.filter((a) => !a.startsWith('/'))[0] ?? '.'
  const segs = resolvePath(vm, target)
  const p = segsToPath(segs)
  if (p.toUpperCase() === 'C:\\PROGRAMDATA\\AUTOUPDATER') {
    return `${p} Everyone:(F)\r\n         NT AUTHORITY\\SYSTEM:(F)\r\n         BUILTIN\\Administrators:(F)\r\n\r\nSuccessfully processed 1 files; Failed processing 0 files.`
  }
  return `${p} NT AUTHORITY\\SYSTEM:(F)\r\n         BUILTIN\\Administrators:(F)\r\n         BUILTIN\\Users:(RX)\r\n\r\nSuccessfully processed 1 files; Failed processing 0 files.`
}

function walkFiles(node: DirNode, path: string, visit: (path: string, f: FileNode) => void) {
  for (const e of Object.values(node.children)) {
    const childPath = `${path}\\${e.displayName}`
    if (e.node.kind === 'file') visit(childPath, e.node)
    else walkFiles(e.node, childPath, visit)
  }
}

function cmdFindstr(vm: Vm, args: string[]): string {
  const flags = args.filter((a) => a.startsWith('/')).map((a) => a.toLowerCase())
  const rest = args.filter((a) => !a.startsWith('/'))
  const pattern = (rest[0] ?? '').toLowerCase()
  const target = rest[1]
  if (!pattern || !target) return 'FINDSTR: Search string missing.'
  if (flags.includes('/s')) {
    const dirArg = target.replace(/\\\*.*$/, '') || '.'
    const d = getDir(vm, resolvePath(vm, dirArg))
    if (!d) return 'File not found - ' + target
    const matches: string[] = []
    walkFiles(d, segsToPath(resolvePath(vm, dirArg)), (path, f) => {
      for (const line of f.content.split('\n')) {
        if (line.toLowerCase().includes(pattern)) matches.push(`${path}:${line}`)
      }
    })
    return matches.join('\r\n')
  }
  const f = getFile(vm, resolvePath(vm, target))
  if (!f) return 'File not found - ' + target
  return f.content
    .split('\n')
    .filter((line) => line.toLowerCase().includes(pattern))
    .join('\r\n')
}

function cmdIpconfig(args: string[]): string {
  if (args.map((a) => a.toLowerCase()).includes('/all')) {
    return [
      'Windows IP Configuration',
      '',
      'Ethernet adapter Ethernet0:',
      '',
      '   Connection-specific DNS Suffix  . : localdomain',
      '   Description . . . . . . . . . . . : Practice Virtual Adapter',
      '   Physical Address. . . . . . . . . : 00-15-5D-9A-3C-01',
      '   IPv4 Address. . . . . . . . . . . : 10.10.10.15',
      '   Subnet Mask . . . . . . . . . . . : 255.255.255.0',
      '   Default Gateway . . . . . . . . . : 10.10.10.1',
      '   DNS Servers . . . . . . . . . . . : 10.10.10.1',
    ].join('\r\n')
  }
  return ['Windows IP Configuration', '', 'Ethernet adapter Ethernet0:', '', '   IPv4 Address. . . . . . . . . . . : 10.10.10.15', '   Subnet Mask . . . . . . . . . . . : 255.255.255.0', '   Default Gateway . . . . . . . . . : 10.10.10.1'].join('\r\n')
}

function cmdNetstat(): string {
  return [
    'Active Connections',
    '',
    '  Proto  Local Address          Foreign Address        State           PID',
    '  TCP    10.10.10.15:445        0.0.0.0:0              LISTENING       4',
    '  TCP    10.10.10.15:3389       0.0.0.0:0              LISTENING       876',
    '  TCP    10.10.10.15:49668      198.51.100.23:443      ESTABLISHED     4821',
  ].join('\r\n')
}

function cmdPing(args: string[]): string {
  const host = args.filter((a) => !a.startsWith('-'))[0] ?? '127.0.0.1'
  const lines = [`Pinging ${host} with 32 bytes of data:`]
  for (let i = 0; i < 4; i++) lines.push(`Reply from ${host}: bytes=32 time=1ms TTL=64`)
  lines.push('', `Ping statistics for ${host}:`, '    Packets: Sent = 4, Received = 4, Lost = 0 (0% loss)')
  return lines.join('\r\n')
}

function cmdTracert(args: string[]): string {
  const host = args[0] ?? '127.0.0.1'
  return [`Tracing route to ${host} over a maximum of 30 hops:`, '', '  1    <1 ms    <1 ms    <1 ms  10.10.10.1', '  2     2 ms     1 ms     2 ms  ' + host, '', 'Trace complete.'].join('\r\n')
}

export function runCommand(vm: Vm, rawLine: string): string {
  const line = rawLine.trim()
  if (!line) return ''

  const redirMatch = line.match(/^(.*?)\s*(>>|>)\s*(\S+)\s*$/)
  const commandPart = redirMatch ? redirMatch[1] : line
  const redirect = redirMatch ? { append: redirMatch[2] === '>>', file: redirMatch[3] } : undefined

  const tokens = tokenize(commandPart)
  if (tokens.length === 0) return ''
  const cmd = tokens[0].toLowerCase()
  const args = tokens.slice(1)

  let output: string
  switch (cmd) {
    case 'dir': output = cmdDir(vm, args); break
    case 'cd': case 'chdir': output = cmdCd(vm, args); break
    case 'type': output = cmdType(vm, args); break
    case 'echo': output = args.join(' '); break
    case 'mkdir': case 'md': output = cmdMkdir(vm, args); break
    case 'rmdir': case 'rd': output = cmdRmdir(vm, args); break
    case 'del': case 'erase': output = cmdDel(vm, args); break
    case 'ren': case 'rename': output = cmdRen(vm, args); break
    case 'copy': output = cmdCopy(vm, args); break
    case 'move': output = cmdMove(vm, args); break
    case 'attrib': output = cmdAttrib(vm, args); break
    case 'whoami': output = cmdWhoami(vm, args); break
    case 'net': output = cmdNet(vm, args); break
    case 'sc': output = cmdSc(vm, args); break
    case 'reg': output = cmdReg(vm, args); break
    case 'schtasks': output = cmdSchtasks(vm, args); break
    case 'tasklist': output = cmdTasklist(); break
    case 'taskkill': output = cmdTaskkill(args); break
    case 'icacls': output = cmdIcacls(vm, args); break
    case 'findstr': output = cmdFindstr(vm, args); break
    case 'ipconfig': output = cmdIpconfig(args); break
    case 'netstat': output = cmdNetstat(); break
    case 'ping': output = cmdPing(args); break
    case 'tracert': output = cmdTracert(args); break
    case 'cls': return '\x1b[2J\x1b[H'
    case 'help': case '?':
      output = 'Supported: dir cd type echo mkdir rmdir del ren copy move attrib whoami net sc reg schtasks tasklist taskkill icacls findstr ipconfig netstat ping tracert cls'
      break
    case 'exit':
      output = 'Use the "Stop Machine" button to end this session.'
      break
    default:
      output = `'${tokens[0]}' is not recognized as an internal or external command,\r\noperable program or batch file.`
  }

  if (redirect) {
    writeFileAt(vm, redirect.file, output, redirect.append)
    return ''
  }
  return output
}

export function promptFor(vm: Vm): string {
  return `${segsToPath(vm.cwd)}>`
}
