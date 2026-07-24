import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export default function Lens({
  variant,
  label,
  children,
}: {
  variant: 'red' | 'blue'
  label: string
  children: ReactNode
}) {
  return (
    <div
      className={cn(
        'mt-5 rounded-xl border p-5.5 text-[15px] shadow-sm',
        variant === 'red' && 'border-redx/40 bg-redx/6',
        variant === 'blue' && 'border-bluex/40 bg-bluex/6',
      )}
    >
      <b className={cn('font-display', variant === 'red' ? 'text-redx' : 'text-bluex')}>{label} -</b>{' '}
      {children}
    </div>
  )
}
