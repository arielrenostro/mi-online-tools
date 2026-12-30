import type { ConnectionState } from '@/live/status'
import { Icon } from './Icon'

/** Estado da conexão: a forma muda junto com a cor, para não depender só dela. */
export function StatusMark({ state }: { state: Exclude<ConnectionState, 'off'> }) {
  if (state === 'busy') return <span aria-hidden="true" className="block h-3 w-3 animate-spin rounded-full border-2 border-gray-600 border-t-accent" />
  return (
    <span aria-hidden="true" className={`flex h-3.5 w-3.5 items-center justify-center text-surface ${state === 'connected' ? 'rounded-full bg-connected' : 'rounded-[3px] bg-warning'}`}>
      <Icon name={state === 'connected' ? 'check' : 'alert'} className="h-3 w-3" />
    </span>
  )
}

export function StatusChip({ state, label }: { state: ConnectionState; label: string }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-chip border border-surface-line px-2 py-1 text-sm text-ink">
      {state !== 'off' && <StatusMark state={state} />}
      {label}
    </span>
  )
}
