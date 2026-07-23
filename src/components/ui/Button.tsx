import { type ButtonHTMLAttributes, forwardRef } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

export const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-lg font-display font-semibold transition disabled:pointer-events-none disabled:opacity-45',
  {
    variants: {
      variant: {
        primary:
          'bg-net text-white shadow-[0_0_0_1px_color-mix(in_srgb,var(--color-net)_25%,transparent),0_8px_20px_-8px_color-mix(in_srgb,var(--color-net)_35%,transparent)] hover:brightness-110',
        outline: 'border border-line text-ink hover:border-net hover:text-net',
      },
      size: {
        lg: 'px-6.5 py-3 text-[15px]',
        md: 'px-5 py-2.5 text-sm',
      },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
)

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, variant, size, ...props },
  ref,
) {
  return <button ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props} />
})

export default Button
