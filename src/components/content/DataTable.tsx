import type { ReactNode } from 'react'

export default function DataTable({
  headers,
  rows,
}: {
  headers: string[]
  /** Each cell can be plain text/JSX, or {mono:true, text} for mono-styled cells */
  rows: (ReactNode | { mono: true; text: string })[][]
}) {
  return (
    <div className="mt-5 overflow-x-auto rounded-xl border border-line shadow-sm">
      <table className="w-full border-collapse bg-surface2 text-[15px]">
        <thead>
          <tr>
            {headers.map((h) => (
              <th key={h} className="bg-[#1B1B26] px-5 py-3.5 text-left font-display text-[13px] tracking-wide text-net">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="hover:[&>td]:bg-net/4">
              {row.map((cell, j) => {
                const isMono = cell !== null && typeof cell === 'object' && 'mono' in cell
                const text = isMono ? (cell as { mono: true; text: string }).text : (cell as ReactNode)
                return (
                  <td key={j} className={'border-t border-line px-5 py-3.5' + (isMono ? ' font-mono text-[13px]' : '')}>
                    {text}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
