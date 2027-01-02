/** O que uma aba de ajustes mostra: a edição, ou a referência quando ainda não há edição. */
import { useMapStore } from '@/store/mapStore'
import { useUIStore } from '@/store/uiStore'
import { FIELD, validateGroup, type FieldIssue } from '@/utils/mapSettings'
import type { ReferenceSource, SettingsGroupId, SettingsValues } from '@/types/map'

export function useSettings(group: SettingsGroupId) {
  const edit      = useMapStore(s => s.editSettings[group])
  const fileRef   = useMapStore(s => s.fileSettings?.values[group])
  const ecuRef    = useMapStore(s => s.ecuSettings?.values[group])
  const origins   = useMapStore(s => s.fileSettings?.origins[group])
  const ecuOrigin = useMapStore(s => s.ecuSettings?.origins[group])
  const update    = useMapStore(s => s.updateSettings)
  const preferred = useUIStore(s => s.referenceSource)

  const refs = { file: fileRef, ecu: ecuRef }
  const other: ReferenceSource = preferred === 'file' ? 'ecu' : 'file'
  const source: ReferenceSource | null = refs[preferred] ? preferred : refs[other] ? other : null
  const reference = source ? refs[source]! : null
  const values = edit ?? reference
  const issues: Record<string, FieldIssue> = values ? validateGroup(group, values) : {}

  return {
    values,
    reference,
    source,
    available: { file: !!fileRef, ecu: !!ecuRef },
    origin:    source === 'file' ? origins : source === 'ecu' ? ecuOrigin : undefined,
    editing:   !!edit,
    issues,
    /** `raw` nas unidades do arquivo. */
    set: (key: string, raw: number) => update(FIELD[key].group, { [key]: raw }),
    /** Vários campos do grupo num passo de desfazer só. */
    setMany: (patch: SettingsValues) => update(group, patch),
  }
}

export type Settings = ReturnType<typeof useSettings>
