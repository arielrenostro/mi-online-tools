import { Icon, type IconName } from '@/components/ui/Icon'
import type { Severity } from '@/live/alarms/model'

export const SEVERITY: Record<Severity, { label: string; icon: IconName; text: string; card: string }> = {
  WARN:     { label: 'Warn',    icon: 'warning', text: 'text-warning', card: 'bg-warning text-surface' },
  CRITICAL: { label: 'Crítico', icon: 'alert',   text: 'text-danger',  card: 'bg-danger text-white' },
}

export function SeverityIcon({ severity, className = 'h-5 w-5' }: { severity: Severity; className?: string }) {
  const { label, icon, text } = SEVERITY[severity]
  return (
    <span role="img" aria-label={label} title={label} className={`flex flex-shrink-0 ${text}`}>
      <Icon name={icon} className={className} />
    </span>
  )
}
