import { getSignalDef, type DisplaySignalDef } from '@/signals/signalRegistry'

/** Posições fixas do painel, na ordem da grade (2 colunas em retrato, 4 em paisagem). */
export const PANEL_SIGNALS = [
  'RPM', 'MAP', 'Boost', 'Lambda 1', 'Lambda Target', 'Lambda Corr', 'Ign. Adv.',
  'CLT', 'IAT', 'Batt Volt.', 'Pressão Óleo',
].map((name, i) => ({ def: getSignalDef(name)!, wide: i === 0 }))

/** O valor formatado como no resto do app, sem a unidade (ela fica no rótulo da célula). */
export function panelValue(def: DisplaySignalDef, value: number): string {
  const text = def.format(value)
  return def.unit && text.endsWith(def.unit) ? text.slice(0, -def.unit.length).trim() : text
}
