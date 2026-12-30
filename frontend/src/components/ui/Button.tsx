import type { ButtonHTMLAttributes } from 'react'

const VARIANT = {
  primary:   'bg-accent text-surface font-medium hover:bg-accent-hover disabled:hover:bg-accent',
  secondary: 'border border-gray-700 text-ink hover:border-gray-500',
  text:      'text-ink-secondary underline hover:text-ink',
}

export type ButtonVariant = keyof typeof VARIANT

export function buttonClass(variant: ButtonVariant = 'primary', className = ''): string {
  return `inline-flex min-h-touch-dense items-center justify-center gap-2 rounded-control px-4 py-2 text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${VARIANT[variant]} ${className}`
}

export function Button({ variant, className, type = 'button', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant }) {
  return <button type={type} className={buttonClass(variant, className)} {...props} />
}
