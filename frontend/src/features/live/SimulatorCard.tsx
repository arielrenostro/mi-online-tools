import { Button } from '@/components/ui/Button'
import { useLiveStore } from '@/store/liveStore'

export function SimulatorCard({ mode }: { mode: 'offer' | 'active' }) {
  const { startSimulator, stopSimulator } = useLiveStore.getState()
  const active = mode === 'active'

  return (
    <section aria-label="Simulador" className="flex flex-col items-start gap-3 rounded-card border border-surface-line bg-surface-elevated p-4">
      <div>
        <h2 className="text-sm font-medium text-ink">{active ? 'Simulador ativo' : 'Simulador'}</h2>
        <p className="mt-1 text-sm text-ink-secondary">
          {active
            ? 'Os valores são simulados. Nenhum aparelho real é usado.'
            : 'Testar sem o carro: simula a ponte e uma Master com os dados de um log gravado.'}
        </p>
      </div>
      <Button variant="secondary" onClick={active ? stopSimulator : () => void startSimulator()}>
        {active ? 'Sair do simulador' : 'Usar o simulador'}
      </Button>
    </section>
  )
}
