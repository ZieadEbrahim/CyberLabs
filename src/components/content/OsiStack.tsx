interface OsiLayer {
  num: number
  name: string
  example: string
  func: string
  color: 'net' | 'amber' | 'red' | 'blue'
}

const COLOR_MAP: Record<OsiLayer['color'], string> = {
  net: 'var(--color-net)',
  amber: 'var(--color-amberx)',
  red: 'var(--color-redx)',
  blue: 'var(--color-bluex)',
}

const LAYERS: OsiLayer[] = [
  { num: 7, name: 'Application', example: 'HTTP · DNS · SMTP', func: 'What the user/software actually interacts with', color: 'net' },
  { num: 6, name: 'Presentation', example: 'TLS/SSL, encoding', func: 'Formats & encrypts data for the application', color: 'net' },
  { num: 5, name: 'Session', example: 'Sockets, sessions', func: 'Opens, manages & closes conversations', color: 'net' },
  { num: 4, name: 'Transport', example: 'TCP, UDP', func: 'Reliable (or fast) delivery between hosts', color: 'amber' },
  { num: 3, name: 'Network', example: 'IP, routers', func: 'Logical addressing & routing between networks', color: 'red' },
  { num: 2, name: 'Data Link', example: 'MAC, switches', func: 'Physical addressing within one network', color: 'blue' },
  { num: 1, name: 'Physical', example: 'Cables, Wi-Fi, fiber', func: 'The actual bits - voltage, light, radio', color: 'blue' },
]

export default function OsiStack() {
  return (
    <figure className="mt-4.5 rounded-md border border-line bg-surface2 p-4.5">
      {LAYERS.map((l) => (
        <div key={l.num} className="osi-row" style={{ '--row-color': COLOR_MAP[l.color] } as React.CSSProperties}>
          <div className="flex flex-wrap items-center gap-2.5">
            <b className="min-w-[18px] font-display text-[15px]" style={{ color: COLOR_MAP[l.color] }}>{l.num}</b>
            <span className="font-display text-sm font-semibold">{l.name}</span>
            <span className="ml-auto font-mono text-[10.5px] text-muted">{l.example}</span>
          </div>
          <div className="mt-1 text-[12.5px] text-muted">{l.func}</div>
        </div>
      ))}
      <figcaption className="mt-3 text-center font-mono text-xs text-muted">
        Data flows down this stack to leave a device, and back up it to arrive - layer 3 (Network) is where most of the attack surface lives.
      </figcaption>
    </figure>
  )
}
