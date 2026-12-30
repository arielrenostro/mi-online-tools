import { Link, useLocation } from 'react-router-dom'
import { Icon } from '@/components/ui/Icon'
import { StatusMark } from '@/components/ui/StatusChip'
import { useConnectionStatus } from '@/hooks/useConnectionStatus'
import { useCorrectionStore } from '@/store/correctionStore'
import { useUIStore } from '@/store/uiStore'
import { DESTINATIONS, destinationFor, navTarget } from '@/utils/navigation'

/** Os cinco destinos: barra embaixo no celular em pé, trilho à esquerda no resto. */
export function NavBar() {
  const { pathname } = useLocation()
  const current = destinationFor(pathname)
  const lastTelemetry = useUIStore(s => s.telemetryScreen)
  const hasUnseenRun = useCorrectionStore(s => s.hasUnseenRun)
  const connection = useConnectionStatus()

  return (
    <nav aria-label="Principal"
         className="order-last flex flex-shrink-0 border-t border-surface-line bg-surface-elevated pb-[env(safe-area-inset-bottom)] rail:order-first rail:w-[calc(5rem+env(safe-area-inset-left))] rail:flex-col rail:gap-1 rail:overflow-y-auto rail:border-r rail:border-t-0 rail:pt-[calc(0.5rem+env(safe-area-inset-top))] rail:pb-[calc(0.5rem+env(safe-area-inset-bottom))] rail:pl-[env(safe-area-inset-left)]">
      {DESTINATIONS.map(d => {
        const active = d.id === current
        return (
          <Link
            key={d.id}
            to={navTarget(d.id, pathname, lastTelemetry)}
            aria-current={active ? 'page' : undefined}
            className={`flex min-h-touch-glance min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rail:flex-none ${active ? 'text-accent' : 'text-ink-label hover:text-ink'}`}
          >
            <span className="relative">
              <Icon name={d.icon} className="h-6 w-6" />
              {d.id === 'ecu' && connection.state !== 'off' && (
                <span className="absolute -right-2 -top-1"><StatusMark state={connection.state} /></span>
              )}
              {d.id === 'mapas' && hasUnseenRun && (
                <span title="Há um run de correção novo na aba Eficiência Volumétrica" className="absolute -right-1.5 -top-0.5 h-2 w-2 rounded-full bg-accent" />
              )}
            </span>
            <span className="text-[11px] leading-tight">{d.label}</span>
            {d.id === 'ecu' && connection.state !== 'off' && <span className="sr-only">{connection.text}</span>}
            {d.id === 'mapas' && hasUnseenRun && <span className="sr-only">Run de correção novo</span>}
          </Link>
        )
      })}
    </nav>
  )
}
