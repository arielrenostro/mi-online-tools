import { useLiveStore } from '@/store/liveStore'

/** "Simulador": avisa, em qualquer tela, que os valores não são de um carro. */
export function SimulatorMark({ className = '' }: { className?: string }) {
  const simulating = useLiveStore(s => s.simulating)
  if (!simulating) return null
  return (
    <span className={`flex-shrink-0 rounded-chip border border-warning px-2 py-0.5 text-xs font-medium text-warning ${className}`}>
      Simulador
    </span>
  )
}
