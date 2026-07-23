import { useMemo, useState } from 'react'

function parseIp(ip: string): number | null {
  const parts = ip.trim().split('.')
  if (parts.length !== 4) return null
  let n = 0
  for (const p of parts) {
    if (!/^\d{1,3}$/.test(p)) return null
    const v = Number(p)
    if (v < 0 || v > 255) return null
    n = (n << 8) | v
  }
  return n >>> 0
}

function toIp(n: number): string {
  return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.')
}

/** Interactive IPv4 subnet calculator - type an address and a CIDR prefix,
 *  see the network/broadcast addresses and usable host range worked out live.
 *  Pure client-side arithmetic, nothing sent anywhere. */
export default function SubnetCalculator() {
  const [ip, setIp] = useState('192.168.1.42')
  const [prefix, setPrefix] = useState(24)

  const result = useMemo(() => {
    const addr = parseIp(ip)
    if (addr === null) return null
    const maskBits = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0
    const network = (addr & maskBits) >>> 0
    const broadcast = (network | (~maskBits >>> 0)) >>> 0
    const totalHosts = 2 ** (32 - prefix)
    const usable = prefix >= 31 ? 0 : totalHosts - 2
    return {
      mask: toIp(maskBits),
      network: toIp(network),
      broadcast: toIp(broadcast),
      firstHost: prefix >= 31 ? '-' : toIp(network + 1),
      lastHost: prefix >= 31 ? '-' : toIp(broadcast - 1),
      usable,
    }
  }, [ip, prefix])

  return (
    <div className="mt-4 rounded-xl border border-line bg-surface2 p-4.5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <label className="flex-1">
          <span className="mb-1 block font-mono text-[11px] uppercase tracking-wider text-muted">IP address</span>
          <input
            type="text"
            value={ip}
            onChange={(e) => setIp(e.target.value)}
            placeholder="192.168.1.42"
            className="w-full rounded-lg border border-line bg-surface px-3 py-2 font-mono text-sm text-ink outline-none transition focus:border-net"
          />
        </label>
        <label className="sm:w-40">
          <span className="mb-1 block font-mono text-[11px] uppercase tracking-wider text-muted">CIDR prefix</span>
          <div className="flex items-center gap-2">
            <span className="font-mono text-sm text-muted">/</span>
            <input
              type="number"
              min={0}
              max={32}
              value={prefix}
              onChange={(e) => setPrefix(Math.min(32, Math.max(0, Number(e.target.value) || 0)))}
              className="w-full rounded-lg border border-line bg-surface px-3 py-2 font-mono text-sm text-ink outline-none transition focus:border-net"
            />
          </div>
        </label>
      </div>

      {result === null ? (
        <p className="mt-3.5 text-sm text-redx">That doesn't look like a valid IPv4 address yet.</p>
      ) : (
        <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 font-mono text-[13px] sm:grid-cols-3">
          <div><span className="block text-[11px] text-muted">Subnet mask</span><span className="text-ink">{result.mask}</span></div>
          <div><span className="block text-[11px] text-muted">Network address</span><span className="text-net">{result.network}</span></div>
          <div><span className="block text-[11px] text-muted">Broadcast address</span><span className="text-amberx">{result.broadcast}</span></div>
          <div><span className="block text-[11px] text-muted">Usable range</span><span className="text-ink">{result.firstHost} – {result.lastHost}</span></div>
          <div><span className="block text-[11px] text-muted">Usable hosts</span><span className="text-greenx">{result.usable.toLocaleString()}</span></div>
        </div>
      )}
    </div>
  )
}
