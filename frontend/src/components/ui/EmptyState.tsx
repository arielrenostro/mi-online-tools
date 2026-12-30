import type { ReactNode } from 'react'

export function EmptyState({ title, description, children }: { title: string; description: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 px-6 py-10 text-center">
      <h2 className="text-base font-medium text-ink">{title}</h2>
      <p className="max-w-xs text-sm text-ink-secondary">{description}</p>
      {children}
    </div>
  )
}
