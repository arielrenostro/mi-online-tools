/** A referência que a barra de uma tela com vários grupos de ajustes anuncia. */
import type { ReferenceSource, SettingsGroupId, SettingsReference, TableOrigin } from '@/types/map'

export function screenReference(
  groups: SettingsGroupId[], file: SettingsReference | null, ecu: SettingsReference | null, preferred: ReferenceSource,
) {
  const refs = { file, ecu }
  const has = (s: ReferenceSource) => groups.some(g => refs[s]?.values[g])
  const available = { file: has('file'), ecu: has('ecu') }
  const other: ReferenceSource = preferred === 'file' ? 'ecu' : 'file'
  const source: ReferenceSource | null = available[preferred] ? preferred : available[other] ? other : null
  const at = (o: TableOrigin) => (o.kind === 'ecu' ? o.readAt : o.importedAt)
  // A mais recente entre os grupos daquela origem.
  const origin = source
    ? groups.flatMap(g => refs[source]!.origins[g] ?? []).sort((a, b) => at(b) - at(a))[0]
    : undefined
  return { source, available, origin }
}
