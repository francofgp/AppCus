import { cva, type VariantProps } from 'class-variance-authority'
import type { ButtonHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-2xl font-semibold transition-[transform,background-color,box-shadow,opacity,color] duration-150 ease-out active:scale-[0.97] disabled:pointer-events-none disabled:opacity-45 cursor-pointer',
  {
    variants: {
      variant: {
        primary: 'bg-grafito text-white shadow-[0_8px_20px_-10px_rgb(31_29_26/0.8)] hover:bg-grafito-3',
        gas: 'bg-gas text-grafito shadow-[0_8px_20px_-10px_rgb(199_148_0/0.9)] hover:bg-[#f7c51f]',
        danger: 'bg-danger text-white hover:brightness-110',
        soft: 'bg-brand-soft text-brand hover:brightness-95',
        outline: 'border border-line bg-surface text-fg hover:bg-surface-2',
        ghost: 'text-fg hover:bg-surface-2',
        white: 'bg-white text-grafito hover:bg-white/90',
      },
      size: {
        xs: 'h-8 rounded-xl px-2.5 text-xs',
        sm: 'h-9 rounded-xl px-3 text-sm',
        md: 'h-12 px-4 text-[15px]',
        lg: 'h-14 px-5 text-base',
        icon: 'size-11 rounded-full',
      },
      block: { true: 'w-full' },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
)

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof buttonVariants>

export function Button({ className, variant, size, block, type = 'button', ...props }: ButtonProps) {
  return <button type={type} className={cn(buttonVariants({ variant, size, block }), className)} {...props} />
}
