import { useEffect, useState } from 'react'
import { Link, useNavigate, useOutletContext } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import type { ShellContext } from '@/components/shell/AppShell'
import { DashboardPager } from '@/features/live/dashboard/DashboardPager'
import { RecordingMark } from '@/features/recordings/RecordingMark'
import { SimulatorMark } from '@/features/live/SimulatorMark'
import { SignalList } from '@/features/live/SignalList'
import { useConnectionStatus } from '@/hooks/useConnectionStatus'
import { useOrientation } from '@/hooks/useOrientation'
import { activeIndex, dashboardsFor } from '@/live/dashboard/defaults'
import { liveFeed } from '@/live/dashboard/liveFeed'
import { selectDashboards, useDashboardStore } from '@/store/dashboardStore'
import { useSessionStore } from '@/store/sessionStore'
import { useLiveStore } from '@/store/liveStore'
import { useTelemetryStore } from '@/store/telemetryStore'
import { MANAGE_PATH } from '@/utils/navigation'

const EXIT_VISIBLE_MS = 3000

export default function PaineisPage() {
  const { immersive, exitImmersive, chromeHidden, revealChrome } = useOutletContext<ShellContext>()
  const orientation = useOrientation()
  const isRestoring = useSessionStore(s => s.isRestoring)
  const docs = dashboardsFor(orientation, useDashboardStore(selectDashboards))
  const navigate = useNavigate()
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

  const showList = (connected || hasValues) && !immersive
  // Sem dados os widgets ficam em "--"; o aviso em texto diz por quê.
  const stale = !connected || !streaming

  function onIndex(index: number) {
    useDashboardStore.getState().setActive(orientation, docs[index].id)
    revealChrome()
  }

  return (
    <div className="relative flex h-full flex-col" onClick={() => { if (immersive) setShowExit(true) }}>
      {/* Sem barra de título, a marca ganha uma linha própria, para não cobrir o painel. */}
      {(immersive || chromeHidden) && (
        <div className="flex items-center justify-center gap-2 empty:hidden">
          <RecordingMark className="mt-1" />
          <SimulatorMark className="mt-1" />
        </div>
      )}
      {stale && (
        <p role="status" className="flex flex-shrink-0 flex-wrap items-center justify-center gap-x-3 bg-warning/15 px-3 py-1 text-center text-sm text-warning">
          {text}
          {!connected && <Link to="/ecu" className="font-medium underline">Conectar na ECU</Link>}
        </p>
      )}
      {/* A rolagem é daqui: assim a grade mede a altura visível (`cqh`) para caber inteira. */}
      <div className="min-h-0 flex-1 overflow-auto [container-type:size]">
        <div className="h-[100cqh] min-h-[11rem] p-1">
          {docs.length ? (
            <DashboardPager
              key={`${orientation}-${isRestoring}-${docs.map(d => d.id).join()}`}
              docs={docs}
              feed={liveFeed}
              initialIndex={activeIndex(docs, useDashboardStore.getState().active[orientation])}
              onIndex={onIndex}
              dotsVisible={!chromeHidden && !immersive}
            />
          ) : (
            <EmptyState title="Nenhum painel" description={`Não há painel para a tela ${orientation === 'PORTRAIT' ? 'em pé' : 'deitada'}.`}>
              <Button onClick={() => navigate(MANAGE_PATH, { state: { create: orientation } })}>Criar painel</Button>
            </EmptyState>
          )}
        </div>
        {showList && (
          <div className="mx-auto max-w-md p-2 [contain-intrinsic-size:auto_600px] [content-visibility:auto] sm:max-w-2xl landscape:max-w-5xl">
            <SignalList />
          </div>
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
