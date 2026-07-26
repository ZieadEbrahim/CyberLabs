/** Curriculum domains grouping sessions across /sessions, /labs, and
 *  /resources - `indices` are positions into each page's own SESSIONS array
 *  (all three are ordered session-1..session-N the same way), and `id` is
 *  the URL segment used for that domain's own page (e.g. /sessions/domain1).
 *  Shared here (unlike each page's own SESSIONS array) since this is plain
 *  data with no component weight - importing it doesn't pull any lazy-loaded
 *  route's content into another route's bundle. Add a new domain entry (or
 *  extend an existing one's `indices`) whenever a new session is added. */
export interface DomainDef {
  id: string
  title: string
  subtitle: string
  indices: number[]
}

export const DOMAINS: DomainDef[] = [
  { id: 'domain1', title: 'Domain 1: Basics', subtitle: 'Networking, Linux, and Windows fundamentals', indices: [0, 1, 2] },
  { id: 'domain2', title: 'Domain 2: Network Pentest', subtitle: 'OSINT and network reconnaissance', indices: [3] },
]
