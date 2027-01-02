/** Ajustes soltos do mapa (linhas `#X`): campos, posições, escalas e validação. Fonte única. */
import type { SettingsGroupId, SettingsReference, SettingsValues, TableOrigin } from '@/types/map'

export const GROUP_IDS: SettingsGroupId[] = ['acceleration', 'rpm']
export const GROUP_NAMES: Record<SettingsGroupId, string> = { acceleration: 'Ac. Rápida', rpm: 'Rotação' }
export const GROUP_LINES: Record<SettingsGroupId, string[]> = { acceleration: ['#X05', '#X02'], rpm: ['#X02', '#X01'] }
export const IDLE_POINTS = 8
const LINE_VALUES = 16

export interface SettingsField {
  key:    string
  group:  SettingsGroupId
  line:   string
  /** 1 a 16. */
  pos:    number
  label:  string
  unit:   string
  /** Exibido = arquivo × `mul` ÷ `div` + `offset`. */
  mul:    number
  div:    number
  offset: number
}

function field(
  key: string, group: SettingsGroupId, line: string, pos: number, label: string, unit = '',
  { mul = 1, div = 1, offset = 0 } = {},
): SettingsField {
  return { key, group, line, pos, label, unit, mul, div, offset }
}

const idle = Array.from({ length: IDLE_POINTS }, (_, i) => i)

export const idleRpmKey = (i: number) => `idleRpm${i}`
export const idleCltKey = (i: number) => `idleClt${i}`

export const FIELDS: SettingsField[] = [
  field('dtpsTrigger', 'acceleration', '#X05', 10, 'dTPS Gatilho', '‰/s'),
  field('dtpsConst',   'acceleration', '#X05', 9,  'dTPS Const.', 'us x dTPS'),
  field('dtpsMax',     'acceleration', '#X05', 15, 'dTPS Adic. Max.', 'us', { mul: 20 }),
  field('rpmStart',    'acceleration', '#X05', 11, 'Rápida × RPM: 100% até', 'RPM'),
  field('rpmEnd',      'acceleration', '#X05', 12, 'Rápida × RPM: 0% a partir de', 'RPM'),
  field('tpsStart',    'acceleration', '#X05', 13, 'Rápida × Ângulo TPS: 100% até', '%', { div: 10 }),
  field('tpsEnd',      'acceleration', '#X05', 14, 'Rápida × Ângulo TPS: 0% a partir de', '%', { div: 10 }),
  field('kickPulses',  'acceleration', '#X02', 16, 'Nº Pulsos Kick'),
  field('cyclePulses', 'acceleration', '#X02', 14, 'Nº Pulsos por Ciclo'),
  field('dtpsKick',    'acceleration', '#X02', 15, 'dTPS Kick', '%', { div: 10 }),
  field('shiftLight',  'rpm', '#X02', 7, 'Shift Light', 'RPM'),
  field('maxRpm',      'rpm', '#X02', 8, 'RPM Máximo', 'RPM'),
  field('maxRpmHyst',  'rpm', '#X02', 9, 'Hister. Max. RPM', 'RPM'),
  ...idle.map(i => field(idleRpmKey(i), 'rpm', '#X01', i + 1, `Rotação na Lenta ${i + 1}`, 'RPM')),
  // O arquivo guarda a temperatura em Kelvin inteiro (°C + 273).
  ...idle.map(i => field(idleCltKey(i), 'rpm', '#X01', i + 9, `CLT ${i + 1}`, '°C', { offset: -273 })),
]

export const FIELD: Record<string, SettingsField> = Object.fromEntries(FIELDS.map(f => [f.key, f]))
export const groupFields = (group: SettingsGroupId) => FIELDS.filter(f => f.group === group)

export const toShown = (f: SettingsField, raw: number): number => (raw * f.mul) / f.div + f.offset

/** Quando o passo é maior que 1, trunca como o software oficial (2030 us → 2020). */
export function toRaw(f: SettingsField, shown: number): number {
  const raw = ((shown - f.offset) * f.div) / f.mul
  return f.mul > 1 ? Math.floor(raw + 1e-9) : Math.round(raw)
}

/** Os 16 inteiros de uma linha `#X..`, ou `null`. */
export function parseSettingsLine(line: string | null | undefined, code: string): number[] | null {
  if (!line) return null
  const [prefix, ...fields] = line.trim().split(';')
  const values = fields.filter(v => v !== '')
  if (prefix !== code || values.length !== LINE_VALUES || !values.every(v => /^-?\d+$/.test(v.trim()))) return null
  return values.map(Number)
}

export type Lines = Record<string, number[]>

export const SETTINGS_CODES = [...new Set(GROUP_IDS.flatMap(g => GROUP_LINES[g]))]

export function linesFromCsv(rawLines: string[]): Lines {
  const lines: Lines = {}
  for (const raw of rawLines) {
    const code = raw.trim().split(';')[0]
    if (!SETTINGS_CODES.includes(code)) continue
    const block = parseSettingsLine(raw, code)
    if (block) lines[code] = block
  }
  return lines
}

/** Um grupo só existe com todas as linhas dele; nada é completado. */
export function valuesFromLines(group: SettingsGroupId, lines: Lines): SettingsValues | null {
  if (!GROUP_LINES[group].every(code => lines[code])) return null
  return Object.fromEntries(groupFields(group).map(f => [f.key, lines[f.line][f.pos - 1]]))
}

export function groupsFromLines(lines: Lines): Partial<Record<SettingsGroupId, SettingsValues>> {
  const groups: Partial<Record<SettingsGroupId, SettingsValues>> = {}
  for (const group of GROUP_IDS) {
    const values = valuesFromLines(group, lines)
    if (values) groups[group] = values
  }
  return groups
}

export type EditSettings = Partial<Record<SettingsGroupId, SettingsValues>>

/** A linha lida com só as posições dos grupos em edição trocadas. */
export function patchLine(code: string, block: number[], edit: EditSettings): number[] {
  const next = [...block]
  for (const group of GROUP_IDS) {
    const values = edit[group]
    if (!values) continue
    for (const f of groupFields(group)) if (f.line === code) next[f.pos - 1] = values[f.key]
  }
  return next
}

export const formatLine = (code: string, block: number[]) => `${code};${block.join(';')}`

export interface FieldIssue { level: 'error' | 'warning'; message: string }

export function validateGroup(group: SettingsGroupId, values: SettingsValues): Record<string, FieldIssue> {
  const issues: Record<string, FieldIssue> = {}
  const error = (key: string, message: string) => { issues[key] ??= { level: 'error', message } }

  for (const f of groupFields(group)) {
    const raw = values[f.key]
    if (!Number.isSafeInteger(raw) || raw < 0) {
      error(f.key, f.offset ? `Mínimo ${f.offset} ${f.unit}` : 'Não pode ser negativo')
    }
  }
  if (group === 'acceleration') {
    for (const key of ['tpsStart', 'tpsEnd', 'dtpsKick']) {
      if (toShown(FIELD[key], values[key]) > 100) error(key, 'Máximo 100%')
    }
    for (const [start, end] of [['rpmStart', 'rpmEnd'], ['tpsStart', 'tpsEnd']]) {
      if (values[start] >= values[end]) {
        error(start, 'O início precisa ser menor que o fim')
        error(end, 'O fim precisa ser maior que o início')
      }
    }
  } else {
    for (let i = 1; i < IDLE_POINTS; i++) {
      if (values[idleCltKey(i)] <= values[idleCltKey(i - 1)]) error(idleCltKey(i), 'A temperatura precisa crescer')
    }
    if (values.shiftLight >= values.maxRpm) {
      issues.shiftLight ??= { level: 'warning', message: 'Igual ou acima do RPM Máximo' }
    }
  }
  return issues
}

/** Grupos em edição com algum erro, que impede gravar e exportar. */
export function invalidGroups(edit: EditSettings, groups: SettingsGroupId[] = GROUP_IDS): SettingsGroupId[] {
  return groups.filter(group => {
    const values = edit[group]
    return !!values && Object.values(validateGroup(group, values)).some(i => i.level === 'error')
  })
}

export const EMPTY_SETTINGS: SettingsReference = { values: {}, origins: {}, lines: {} }

/** Junta uma leitura ou importação a uma referência, só nos grupos dados. */
export function mergeSettings(
  current: SettingsReference | null,
  values: EditSettings,
  origin: TableOrigin,
  lines: Lines = {},
): SettingsReference | null {
  const groups = GROUP_IDS.filter(g => values[g])
  if (groups.length === 0 && Object.keys(lines).length === 0) return current
  const base = current ?? EMPTY_SETTINGS
  return {
    values:  { ...base.values, ...values },
    origins: { ...base.origins, ...Object.fromEntries(groups.map(g => [g, origin])) },
    lines:   { ...base.lines, ...lines },
  }
}
