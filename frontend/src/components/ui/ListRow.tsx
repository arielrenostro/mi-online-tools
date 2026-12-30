import type { ReactNode } from 'react'

interface Props {
  title: string
  detail?: string
  trailing?: ReactNode
  disabled?: boolean
  onClick: () => void
}

export function ListRow({ title, detail, trailing, disabled, onClick }: Props) {
  return (
    <button type="button" onClick={onClick} disabled={disabled}
            className="flex min-h-touch-glance w-full items-center justify-between gap-3 rounded-control border border-surface-line bg-surface-elevated px-4 py-2 text-left enabled:hover:border-accent disabled:opacity-60">
      <span className="min-w-0">
        <span className="block truncate text-sm text-ink">{title}</span>
        {detail && <span className="block text-xs text-ink-label">{detail}</span>}
      </span>
      {trailing}
    </button>
  )
}
