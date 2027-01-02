import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { useMapStore } from '@/store/mapStore'
import { undoTargetForPath } from '@/utils/undoTarget'
import { MapaTabLink } from '@/components/MapaTabLink'
import { useUIStore } from '@/store/uiStore'
import { tabFromPath, MAPA_TABS } from '@/utils/lastTab'
import { itemRoute } from '@/utils/subjects'

export default function MapaPage() {
  const location = useLocation()
  const setMapaTab = useUIStore(s => s.setMapaTab)
  const veItem       = useUIStore(s => s.veItem)
  const ignitionItem = useUIStore(s => s.ignitionItem)
  const boostItem    = useUIStore(s => s.boostItem)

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
      const undo = target === 've' ? store.undo : target === 'ignition' ? store.undoIgnition
        : target === 'lambda' ? store.undoLambda : target === 'motor' ? store.undoMotor : () => store.undoSettings(target)
      const redo = target === 've' ? store.redo : target === 'ignition' ? store.redoIgnition
        : target === 'lambda' ? store.redoLambda : target === 'motor' ? store.redoMotor : () => store.redoSettings(target)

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
        <MapaTabLink to={itemRoute('ve', veItem)} tab="ve" label="Combustível" />
        <MapaTabLink to={itemRoute('ignition', ignitionItem)} tab="ignition" label="Ignição" />
        <MapaTabLink to="lambda" label="Lambda" />
        <MapaTabLink to={itemRoute('boost', boostItem)} tab="boost" label="Boost" />
        <MapaTabLink to="acelerador" label="Acelerador" />
        <MapaTabLink to="motor" label="Ajustes do motor" />
      </nav>

      <div className="flex-1 overflow-auto">
        <Outlet />
      </div>
    </div>
  )
}
