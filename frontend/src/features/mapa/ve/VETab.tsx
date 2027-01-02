import { useEffect } from 'react'
import { useCorrectionStore } from '@/store/correctionStore'
import CorrectionSection from '@/features/mapa/CorrectionSection'
import { MapTableTab } from '@/features/mapa/MapTableTab'

export function VETab() {
  // Abrir a aba VE por qualquer caminho apaga o indicador de run novo em "Mapas".
  const markSeen = useCorrectionStore(s => s.markSeen)
  useEffect(() => { markSeen() }, [markSeen])

  return (
    <MapTableTab table="ve">
      {({ selection, setSelection, delegateKey }) => (
        <CorrectionSection selection={selection} onSelectionChange={setSelection} onKeyDelegate={delegateKey} />
      )}
    </MapTableTab>
  )
}
