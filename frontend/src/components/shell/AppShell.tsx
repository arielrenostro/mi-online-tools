import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { DatalogPage } from '@/pages/DatalogPage'
import { ToastHost } from '@/components/ToastHost'
import { BusyHost } from '@/components/BusyHost'
import { useImmersive } from '@/hooks/useImmersive'
import { useUIStore } from '@/store/uiStore'
import { telemetryScreenFor } from '@/utils/navigation'
import { NavBar } from './NavBar'
import { TitleBar } from './TitleBar'

export interface ShellContext { immersive: boolean; exitImmersive: () => void }

export function AppShell() {
  // A seção Datalog fica montada depois da primeira visita (escondida nas outras telas): é o que
  // mantém os gráficos vivos ao ir para Mapas e voltar. As abas dela são resolvidas pelo próprio
  // `DatalogPage` a partir da rota, não por <Outlet/>.
  const { pathname } = useLocation()
  const onDatalog = telemetryScreenFor(pathname) === 'datalog'
  const [datalogVisited, setDatalogVisited] = useState(onDatalog)
  useEffect(() => { if (onDatalog) setDatalogVisited(true) }, [onDatalog])

  const setTelemetryScreen = useUIStore(s => s.setTelemetryScreen)
  useEffect(() => {
    const screen = telemetryScreenFor(pathname)
    if (screen) setTelemetryScreen(screen)
  }, [pathname, setTelemetryScreen])

  const { immersive, enter, exit } = useImmersive()

  return (
    <div className="flex h-dvh flex-col bg-surface text-ink rail:flex-row">
      {!immersive && <NavBar />}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        {!immersive && <TitleBar onFullscreen={enter} />}
        <main className="min-h-0 flex-1 overflow-auto">
          {(datalogVisited || onDatalog) && <DatalogPage visible={onDatalog} />}
          <Outlet context={{ immersive, exitImmersive: exit } satisfies ShellContext} />
        </main>
      </div>
      <ToastHost />
      <BusyHost />
    </div>
  )
}
