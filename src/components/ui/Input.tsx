import { type InputHTMLAttributes, type ReactNode, forwardRef } from 'react'
import { cn } from '@/lib/utils'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  /** Icon/button rendered inside the field's trailing edge (e.g. a password show/hide toggle). */
  trailing?: ReactNode
}

const FIELD_CLASSES =
  'w-full rounded-lg border border-line bg-well px-3.5 py-2.5 text-sm text-ink focus:border-transparent focus:outline focus:outline-2 focus:outline-net'

const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { className, trailing, ...props },
  ref,
) {
  if (!trailing) {
    return <input ref={ref} className={cn(FIELD_CLASSES, className)} {...props} />
  }
  return (
    <div className="relative flex items-center">
      <input ref={ref} className={cn(FIELD_CLASSES, 'pr-10', className)} {...props} />
      <span className="absolute right-2.5 flex items-center">{trailing}</span>
    </div>
  )
})

export default Input
