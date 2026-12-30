import { EcuReadButton } from '@/features/mapa/EcuRead'
import { useMapStore } from '@/store/mapStore'
import OriginalMapSection from '@/features/mapa/OriginalMapSection'
import EditableMapSection from '@/features/mapa/EditableMapSection'
import { useMapSelection } from '@/features/mapa/useMapSelection'

export function IgnitionTab() {
  const originalMap         = useMapStore(s => s.originalMap)
  const editableIgnitionMap = useMapStore(s => s.editableIgnitionMap)
  const updateIgnitionCell  = useMapStore(s => s.updateIgnitionCell)
  const bulkUpdateIgnition  = useMapStore(s => s.bulkUpdateIgnitionCells)
  const resetIgnition       = useMapStore(s => s.resetIgnition)
  const isDirtyIgnition     = useMapStore(s => s.isDirtyIgnition)
  const undoIgnition        = useMapStore(s => s.undoIgnition)
  const redoIgnition        = useMapStore(s => s.redoIgnition)
  const canUndo             = useMapStore(s => s.historyIgnition.length > 0)
  const canRedo             = useMapStore(s => s.futureIgnition.length > 0)

  const { selection, setSelection, editKeyRef, delegateKey } = useMapSelection()

  if (!originalMap?.ignitionCells || !editableIgnitionMap) return null

  return (
    <div className="max-w-screen-2xl mx-auto py-4 space-y-4">
      <div className="flex justify-end px-4"><EcuReadButton tables={['ignition']} /></div>
      <OriginalMapSection
        cells={originalMap.ignitionCells}
        rpmBreakpoints={originalMap.rpmBreakpoints}
        mapBreakpoints={originalMap.mapBreakpoints}
        valueLabel="Ignição"
        selection={selection}
        onSelectionChange={setSelection}
        onKeyDelegate={delegateKey}
      />
      <EditableMapSection
        cells={editableIgnitionMap}
        originalCells={originalMap.ignitionCells}
        rpmBreakpoints={originalMap.rpmBreakpoints}
        mapBreakpoints={originalMap.mapBreakpoints}
        valueLabel="Ignição"
        selection={selection}
        onSelectionChange={setSelection}
        keyHandlerRef={editKeyRef}
        isDirty={isDirtyIgnition}
        onCellChange={updateIgnitionCell}
        onBulkChange={bulkUpdateIgnition}
        onReset={resetIgnition}
        onUndo={undoIgnition}
        onRedo={redoIgnition}
        canUndo={canUndo}
        canRedo={canRedo}
      />
    </div>
  )
}
