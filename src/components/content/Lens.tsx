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
        'mt-4 rounded-md border p-4 text-sm',
        variant === 'red' && 'border-redx/40 bg-redx/6',
        variant === 'blue' && 'border-bluex/40 bg-bluex/6',
      )}
    >
      <b className={cn('font-display', variant === 'red' ? 'text-redx' : 'text-bluex')}>{label} -</b>{' '}
      {children}
    </div>
  )
}
