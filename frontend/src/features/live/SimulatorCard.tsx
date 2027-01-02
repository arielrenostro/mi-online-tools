import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { useLiveStore } from '@/store/liveStore'

export function SimulatorCard({ mode }: { mode: 'offer' | 'active' }) {
  const { startSimulator, stopSimulator } = useLiveStore.getState()
  const [asking, setAsking] = useState(false)
  const active = mode === 'active'

  const start = (connected: boolean) => {
    setAsking(false)
    void startSimulator({ connected })
  }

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
      {active ? (
        <Button variant="secondary" onClick={stopSimulator}>Sair do simulador</Button>
      ) : !asking ? (
        <Button variant="secondary" onClick={() => setAsking(true)}>Usar o simulador</Button>
      ) : (
        <div role="group" aria-label="Como quer começar?" className="flex flex-col items-start gap-2">
          <p className="text-sm text-ink">Como quer começar?</p>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => start(false)}>Fluxo completo</Button>
            <Button variant="secondary" onClick={() => start(true)}>Pular para conectado</Button>
            <Button variant="text" onClick={() => setAsking(false)}>Cancelar</Button>
          </div>
        </div>
      )}
    </section>
  )
}
