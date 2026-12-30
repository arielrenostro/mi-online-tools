import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Icon, type IconName } from './Icon'

/** Card de "ir para": ícone, título e descrição curta, com alvo de toque grande. */
export function NavCard({ to, icon, title, description }: { to: string; icon: IconName; title: string; description: ReactNode }) {
  return (
    <Link to={to} className="flex min-h-touch-glance items-center gap-4 rounded-card border border-surface-line bg-surface-elevated p-4 hover:border-gray-600">
      <Icon name={icon} className="h-7 w-7 text-accent" />
      <span className="min-w-0 flex-1">
        <span className="block text-base font-medium text-ink">{title}</span>
        <span className="block text-sm text-ink-secondary">{description}</span>
      </span>
      <Icon name="chevron" className="h-4 w-4 text-ink-label" />
    </Link>
  )
}
