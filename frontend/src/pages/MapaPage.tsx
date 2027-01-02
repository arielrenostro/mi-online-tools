import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { useMapStore } from '@/store/mapStore'
import { undoTargetForPath } from '@/utils/undoTarget'
import { MapaTabLink } from '@/components/MapaTabLink'
import { useUIStore } from '@/store/uiStore'
import { tabFromPath, MAPA_TABS } from '@/utils/lastTab'

export default function MapaPage() {
  const location = useLocation()
  const setMapaTab = useUIStore(s => s.setMapaTab)

  // Lembra a aba para o destino "Mapas" reabrir nela.
  useEffect(() => {
    const tab = tabFromPath('mapa', location.pathname, MAPA_TABS)
    if (tab) setMapaTab(tab)
  }, [location.pathname, setMapaTab])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (!(e.ctrlKey || e.metaKey)) return
      const tag = (e.target as HTMLElement)?.tagName ?? ''
      if (tag === 'INPUT' || tag === 'TEXTAREA') return

      const target = undoTargetForPath(location.pathname)
      if (!target) return
      const store = useMapStore.getState()
      const undo = {
        ve: store.undo, ignition: store.undoIgnition, lambda: store.undoLambda,
        acceleration: () => store.undoSettings('acceleration'), rpm: () => store.undoSettings('rpm'),
      }[target]
      const redo = {
        ve: store.redo, ignition: store.redoIgnition, lambda: store.redoLambda,
        acceleration: () => store.redoSettings('acceleration'), rpm: () => store.redoSettings('rpm'),
      }[target]

      if (e.key.toLowerCase() === 'z') {
        e.preventDefault()
        if (e.shiftKey) redo(); else undo()
      }
      if (e.key.toLowerCase() === 'y' && !e.shiftKey) {
        e.preventDefault()
        redo()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [location])

  return (
    <div className="flex flex-col h-full">
      <nav className="flex items-center gap-1 px-4 pt-2 border-b border-gray-800 flex-shrink-0 overflow-x-auto">
        <MapaTabLink to="arquivo" label="Geral" />
        <MapaTabLink to="ve" label="Eficiência Volumétrica" />
        <MapaTabLink to="ignition" label="Ignição" />
        <MapaTabLink to="lambda" label="Lambda" />
        <MapaTabLink to="aceleracao" label="Ac. Rápida" />
        <MapaTabLink to="rotacao" label="Rotação" />
      </nav>

      <div className="flex-1 overflow-auto">
        <Outlet />
      </div>
    </div>
  )
}
