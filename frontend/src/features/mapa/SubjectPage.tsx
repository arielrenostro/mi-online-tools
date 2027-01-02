/** Combustível, Ignição e Boost: o menu de itens e o item aberto. */
import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Icon } from '@/components/ui/Icon'
import { ItemMenu } from '@/components/ui/ItemMenu'
import { CurveThumb, GridThumb } from '@/components/ui/Thumbnail'
import { editTables, useMapStore } from '@/store/mapStore'
import { useUIStore } from '@/store/uiStore'
import { tableCells } from '@/utils/mapImport'
import { referenceSource } from '@/utils/mapReference'
import { CURVE_POINTS, FIELD, RPM_POINTS, curveValueKey, curveXKey, pressureDomain, rpmCurveKey, toShown } from '@/utils/mapSettings'
import { targetCells } from '@/utils/boost'
import { itemFromPath, subjectItems, type SubjectId } from '@/utils/subjects'
import type { BoostGroupId, CurveId, TableId } from '@/types/map'
import { useSettings } from './settings/useSettings'

/** A edição, ou a referência mostrada quando não há edição. */
function MapThumb({ table }: { table: TableId }) {
  const edited    = useMapStore(s => editTables(s)[table])
  const fileMap   = useMapStore(s => s.fileMap)
  const ecuMap    = useMapStore(s => s.ecuMap)
  const preferred = useUIStore(s => s.referenceSource)
  const source = referenceSource(fileMap, ecuMap, table, preferred)
  const reference = source === 'ecu' ? ecuMap : source === 'file' ? fileMap : null
  return <GridThumb cells={edited ?? (reference ? tableCells(reference, table) : null)} />
}

function CurveItemThumb({ curve }: { curve: CurveId }) {
  const { values, loaded } = useSettings(curve)
  const points = !loaded ? null : Array.from({ length: CURVE_POINTS }, (_, i): [number, number] => {
    const x = curveXKey(curve, i), y = curveValueKey(curve, i)
    return [toShown(FIELD[x], values[x]), toShown(FIELD[y], values[y])]
  })
  return <CurveThumb points={points} />
}

/** A tabela por marcha e as curvas por rotação; o controle, sem formato a desenhar, leva um ícone. */
function BoostItemThumb({ group }: { group: BoostGroupId }) {
  const { values, loaded } = useSettings(group)
  if (group === 'boostTarget') return <GridThumb cells={loaded ? targetCells(values) : null} />
  if (group === 'boostControl') {
    return <span className="flex h-full items-center justify-center"><Icon name="settings" className="h-6 w-6" /></span>
  }
  if (!loaded) return null
  const curve = group === 'boostOver' ? 'boostOver' : 'boostNormal'
  const points = Array.from({ length: RPM_POINTS }, (_, i): [number, number] => [i, values[rpmCurveKey(curve, i)]])
  // Como no gráfico: o 9999 fica no topo, sem achatar os limites de verdade.
  const [, top] = pressureDomain(points.map(p => p[1]))
  return <CurveThumb points={points.map(([x, y]) => [x, Math.min(y, top)])} />
}

export function SubjectPage({ subject }: { subject: SubjectId }) {
  const { pathname } = useLocation()
  const setSubjectItem = useUIStore(s => s.setSubjectItem)
  const path = itemFromPath(pathname)?.item.path

  // Lembra o item para a aba reabrir nele.
  useEffect(() => { if (path !== undefined) setSubjectItem(subject, path) }, [subject, path, setSubjectItem])

  const items = subjectItems(subject).map(item => ({
    to:        `/mapa/${subject}${item.path && `/${item.path}`}`,
    label:     item.label,
    thumbnail: item.curve ? <CurveItemThumb curve={item.curve} />
      : item.boost ? <BoostItemThumb group={item.boost} />
      : <MapThumb table={subject as TableId} />,
  }))

  return (
    <div className="flex min-h-full flex-col lg:flex-row">
      <ItemMenu items={items} label="Itens" />
      <div className="min-w-0 flex-1 lg:border-l lg:border-gray-800"><Outlet /></div>
    </div>
  )
}
