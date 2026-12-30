import { useEffect, useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import { Button, buttonClass } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import type { ShellContext } from '@/components/shell/AppShell'
import { LivePanel } from '@/features/live/LivePanel'
import { SimulatorMark } from '@/features/live/SimulatorMark'
import { SignalList } from '@/features/live/SignalList'
import { useConnectionStatus } from '@/hooks/useConnectionStatus'
import { useLiveStore } from '@/store/liveStore'
import { useTelemetryStore } from '@/store/telemetryStore'

const EXIT_VISIBLE_MS = 3000

export default function PaineisPage() {
  const { immersive, exitImmersive } = useOutletContext<ShellContext>()
  const enter     = useLiveStore(s => s.enter)
  const hasValues = useTelemetryStore(s => s.values !== null)
  const streaming = useTelemetryStore(s => s.phase === 'streaming' && !s.noData)
  const { text, connected } = useConnectionStatus()
  const [showExit, setShowExit] = useState(false)

  useEffect(() => { enter() }, [enter])

  useEffect(() => {
    if (!showExit) return
    const timer = setTimeout(() => setShowExit(false), EXIT_VISIBLE_MS)
    return () => clearTimeout(timer)
  }, [showExit])
  useEffect(() => { setShowExit(immersive) }, [immersive])

  const showPanel = connected || hasValues
  // O aviso em texto acompanha os valores esmaecidos: o estado não depende só da cor.
  const stale = !connected || !streaming

  return (
    <div className="relative flex h-full flex-col" onClick={() => { if (immersive) setShowExit(true) }}>
      {/* Sem barra de título, a marca ganha uma linha própria, para não cobrir o painel. */}
      {immersive && <SimulatorMark className="mt-1 self-center" />}
      {showPanel && stale && (
        <p role="status" className="flex-shrink-0 bg-warning/15 px-3 py-1 text-center text-sm text-warning">
          {connected ? text : `ECU desconectada · ${text}`}
        </p>
      )}
      {/* A rolagem é daqui: assim o painel mede a altura visível (`cqh`) para caber inteiro. */}
      <div className="min-h-0 flex-1 overflow-auto [container-type:size]">
        {showPanel ? (
          <div className={`mx-auto flex flex-col gap-4 p-2 ${immersive ? '' : 'max-w-md sm:max-w-2xl landscape:max-w-5xl'}`}>
            <LivePanel />
            {!immersive && <SignalList />}
          </div>
        ) : (
          <EmptyState title={text} description="Os painéis mostram os sinais da Master em tempo real.">
            <Link to="/ecu" className={buttonClass()}>Conectar na ECU</Link>
          </EmptyState>
        )}
      </div>
      {immersive && showExit && (
        <Button variant="secondary" onClick={exitImmersive} className="absolute right-3 top-3 bg-surface-elevated">
          Sair da tela cheia
        </Button>
      )}
    </div>
  )
}
