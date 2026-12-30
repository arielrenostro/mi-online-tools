import type { SelectHTMLAttributes } from 'react'
import { fieldClass } from './TextField'

export function Select({ className = '', ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={`${fieldClass} ${className}`} {...props} />
}
