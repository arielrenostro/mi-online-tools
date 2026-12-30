import type { InputHTMLAttributes } from 'react'

export const fieldClass = 'min-h-touch-dense w-full rounded-control border border-gray-700 bg-surface-line px-3 py-2 text-ink focus:border-accent'

export function TextField({ className = '', ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={`${fieldClass} ${className}`} {...props} />
}
