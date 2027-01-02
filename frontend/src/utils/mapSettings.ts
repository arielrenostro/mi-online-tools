/** Ajustes do mapa (linhas `#X`, `#G` e curvas de compensação): campos, posições, escalas e validação. Fonte única. */
import type { BoostGroupId, CurveId, SettingsGroupId, SettingsReference, SettingsValues, TableOrigin } from '@/types/map'

export const CURVE_POINTS = 8

export interface CurveDef {
  name:   string
  line:   string
  /** Unidade do valor. */
  unit:   string
  /** O eixo: temperatura do motor ou do ar, ou tensão da bateria. */
  x:      'CLT' | 'IAT' | 'Bateria'
  /** Só o avanço da ignição pode ser negativo. */
  signed?: boolean
}

export const CURVES: Record<CurveId, CurveDef> = {
  fuelClt:   { name: 'Combustível × temp. motor', line: '#F30', unit: '%',  x: 'CLT' },
  fuelIat:   { name: 'Combustível × temp. ar',    line: '#F31', unit: '%',  x: 'IAT' },
  fuelStart: { name: 'Partida × motor',           line: '#F32', unit: '%',  x: 'CLT' },
  deadTime:  { name: 'Tempo morto',               line: '#F40', unit: 'us', x: 'Bateria' },
  ignClt:    { name: 'Avanço × temp. motor',      line: '#I30', unit: '°',  x: 'CLT', signed: true },
  ignIat:    { name: 'Avanço × temp. ar',         line: '#I31', unit: '°',  x: 'IAT', signed: true },
  dwell:     { name: 'Dwell × bateria',           line: '#I40', unit: 'us', x: 'Bateria' },
}
export const CURVE_IDS = Object.keys(CURVES) as CurveId[]
export const isCurve = (group: SettingsGroupId): group is CurveId => group in CURVES
export const curveValueKey = (id: CurveId, i: number) => `${id}V${i}`
export const curveXKey = (id: CurveId, i: number) => `${id}X${i}`
export const curveXUnit = (id: CurveId) => (CURVES[id].x === 'Bateria' ? 'V' : '°C')

export const BOOST_IDS: BoostGroupId[] = ['boostTarget', 'boostRpm', 'boostOver', 'boostControl']
export const isBoost = (group: SettingsGroupId): group is BoostGroupId => (BOOST_IDS as SettingsGroupId[]).includes(group)

/** Os grupos que a tela mostra juntos, numa linha só. */
export const FAMILIES = [
  { id: 'fuelComp', name: 'Compensações de combustível', groups: ['fuelClt', 'fuelIat', 'fuelStart', 'deadTime'] },
  { id: 'ignComp',  name: 'Compensações de ignição',     groups: ['ignClt', 'ignIat', 'dwell'] },
  { id: 'boost',    name: 'Controle de boost',           groups: BOOST_IDS },
] as const satisfies readonly { id: string; name: string; groups: readonly SettingsGroupId[] }[]
export type FamilyId = (typeof FAMILIES)[number]['id']

/** Os campos soltos, na ordem das seções de "Ajustes do motor". */
export const MOTOR_GROUP_IDS: SettingsGroupId[] = ['fuel', 'start', 'acceleration', 'rpm', 'sensors', 'other']
export const GROUP_IDS: SettingsGroupId[] = [...MOTOR_GROUP_IDS, ...CURVE_IDS, ...BOOST_IDS, 'pedal']

const curveRecord = <T>(of: (def: CurveDef) => T) =>
  Object.fromEntries(CURVE_IDS.map(id => [id, of(CURVES[id])])) as Record<CurveId, T>

export const GROUP_NAMES: Record<SettingsGroupId, string> = {
  fuel: 'Injeção', start: 'Partida', acceleration: 'Ac. Rápida', rpm: 'Rotação', sensors: 'Sensores', other: 'Câmbio',
  boostTarget: 'Pressão por marcha', boostRpm: 'Pressão por rotação', boostOver: 'Overboost',
  boostControl: 'Controle da válvula', pedal: 'Resposta do pedal',
  ...curveRecord(def => def.name),
}

/** Posição 1 a 6 = N+1ª a 6ª marcha, como as linhas `#G03` a `#G08` e o `#G02`. */
export const GEARS = 6
export const RPM_POINTS = 16
const TARGET_LINES = Array.from({ length: GEARS }, (_, gear) => `#G0${gear + 3}`)

export const GROUP_LINES: Record<SettingsGroupId, string[]> = {
  fuel: ['#X02'], start: ['#X02'], acceleration: ['#X05', '#X02'], rpm: ['#X02', '#X01'],
  sensors: ['#X02', '#X05'], other: ['#X02', '#G02'],
  pedal: ['#T03'],
  boostTarget: TARGET_LINES, boostRpm: ['#X09'], boostOver: ['#G02', '#X08'], boostControl: ['#X10'],
  ...curveRecord(def => [def.line]),
}

/** Nomes para uma mensagem; uma família completa vira um nome só. */
export function groupList(groups: SettingsGroupId[]): string[] {
  const full = FAMILIES.filter(f => f.groups.every(g => groups.includes(g)))
  return [
    ...groups.filter(g => !full.some(f => (f.groups as readonly SettingsGroupId[]).includes(g))).map(g => GROUP_NAMES[g]),
    ...full.map(f => f.name),
  ]
}

export const IDLE_POINTS = 8
/** Sobe quando um grupo de ajustes novo precisa ser completado nos mapas salvos (`mapMigration.ts`). */
export const SETTINGS_VERSION = 7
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
  /** Campo de escolha: o valor do arquivo é o índice, contado a partir de `optionBase`. */
  options?: string[]
  optionBase: number
  /** A conversão não é exata: o valor exibido e o do arquivo são arredondados. */
  round?: boolean
  /** Passo dos botões −/+, na unidade da tela. */
  step:   number
  signed?: boolean
}

function field(
  key: string, group: SettingsGroupId, line: string, pos: number, label: string, unit = '',
  { mul = 1, div = 1, offset = 0, options, optionBase = 0, round, step = unit === 'RPM' ? 50 : 1, signed }: {
    mul?: number; div?: number; offset?: number; options?: string[]; optionBase?: number; round?: boolean
    step?: number; signed?: boolean
  } = {},
): SettingsField {
  return { key, group, line, pos, label, unit, mul, div, offset, options, optionBase, round, step, signed }
}

/** Posições 1 a 8 os valores, 9 a 16 o eixo: temperatura em Kelvin inteiro, tensão em décimos. */
function curveFields(id: CurveId): SettingsField[] {
  const def = CURVES[id]
  const volts = def.x === 'Bateria'
  return Array.from({ length: CURVE_POINTS }, (_, i) => [
    field(curveValueKey(id, i), id, def.line, i + 1, `${def.name} ${i + 1}`, def.unit, { signed: def.signed }),
    field(curveXKey(id, i), id, def.line, i + 1 + CURVE_POINTS, `${def.x} ${i + 1}`, curveXUnit(id),
      volts ? { div: 10 } : { offset: -273 }),
  ]).flat()
}

const idle = Array.from({ length: IDLE_POINTS }, (_, i) => i)

export const gearSpeedKey = (gear: number) => `gearSpeed${gear}`

export const idleRpmKey = (i: number) => `idleRpm${i}`
export const idleCltKey = (i: number) => `idleClt${i}`

const SIGNS = ['Negativo', 'Positivo']
const PHASES = [...SIGNS, 'Semi Sequencial']

export const GEAR_NAMES = ['N + 1ª', '2ª', '3ª', '4ª', '5ª', '6ª']
export const targetKey = (gear: number, i: number) => `target${gear}_${i}`
export const overboostKey = (gear: number) => `overboost${gear}`
/** A linha `#X08` é a curva de overboost; a `#X09`, a normal. */
export const RPM_CURVES = [
  { id: 'boostNormal', group: 'boostRpm',  name: 'Pressão normal',    line: '#X09' },
  { id: 'boostOver',   group: 'boostOver', name: 'Pressão overboost', line: '#X08' },
] as const
export type RpmCurveId = (typeof RPM_CURVES)[number]['id']
export const rpmCurveKey = (curve: RpmCurveId, i: number) => `${curve}${i}`
/** 9999 numa pressão por rotação não limita (a Master usa o menor valor): é o máximo e o valor em branco. */
export const NO_LIMIT = 9999
/**
 * A escala de um gráfico de pressão por rotação, feita só com os limites de verdade: com o 9999 nela,
 * 170 e 200 kPa ficariam no mesmo lugar. Vai de zero a pelo menos 250 kPa.
 */
export const pressureDomain = (values: number[]): [number, number] =>
  [0, Math.ceil(Math.max(250, ...values.filter(v => v < NO_LIMIT).map(v => v * 1.2)))]
/** Índice 1 = 50 Hz. */
const VALVE_FREQUENCIES = ['50,0', '25,0', '16,7', '12,5', '10,0', '8,3', '7,1', '6,3', '5,6', '5,0']

const rpmPoints = Array.from({ length: RPM_POINTS }, (_, i) => i)
const gears = Array.from({ length: GEARS }, (_, i) => i)

const BOOST_FIELDS: SettingsField[] = [
  ...gears.flatMap(gear => rpmPoints.map(i =>
    field(targetKey(gear, i), 'boostTarget', TARGET_LINES[gear], i + 1, `Alvo ${GEAR_NAMES[gear]} ${i + 1}`, 'kPa'))),
  ...gears.map(gear =>
    field(overboostKey(gear), 'boostOver', '#G02', gear + 9, `Overboost ${GEAR_NAMES[gear]}`, '%')),
  ...RPM_CURVES.flatMap(curve => rpmPoints.map(i =>
    field(rpmCurveKey(curve.id, i), curve.group, curve.line, i + 1, `${curve.name} ${i + 1}`, 'kPa'))),
  field('maxPressure', 'boostControl', '#X10', 6, 'Max. Pressão', 'kPa'),
  field('boostTps',    'boostControl', '#X10', 2, 'TPS Contr. Boost', '%', { div: 10 }),
  field('valveFreq',   'boostControl', '#X10', 1, 'Freq. da Válvula', 'Hz', { options: VALVE_FREQUENCIES, optionBase: 1 }),
  field('gainP',       'boostControl', '#X10', 3, 'Ganho P', '‰ x Erro'),
  // O arquivo guarda o ganho I × 3,2768.
  field('gainI',       'boostControl', '#X10', 4, 'Ganho I', '‰ x s x Erro', { mul: 10000, div: 32768, round: true }),
  field('maxIAction',  'boostControl', '#X10', 5, 'Máx. Ação de I', '‰'),
]

/** A linha `#T03`: 8 aberturas de borboleta do Modo 1 e 8 do Modo 2, sobre um pedal fixo (não está na linha). */
export const PEDAL_AXIS = [0, 14, 28, 42, 57, 71, 85, 100]
export const PEDAL_MODES = ['Modo 1', 'Modo 2']
export const pedalKey = (mode: number, i: number) => `pedal${mode}_${i}`

const PEDAL_FIELDS: SettingsField[] = PEDAL_MODES.flatMap((name, mode) => PEDAL_AXIS.map((pedal, i) =>
  field(pedalKey(mode, i), 'pedal', '#T03', mode * PEDAL_AXIS.length + i + 1, `${name}, pedal ${pedal}%`, '%')))

export const FIELDS: SettingsField[] = [
  field('basePulse',      'fuel', '#X02', 1,  'Pulso base', 'us', { mul: 10, step: 10 }),
  field('injectionAngle', 'fuel', '#X02', 3,  'Ângulo de injeção', '° APMS'),
  field('pumpTimer',      'fuel', '#X02', 4,  'Timer da bomba', 'x 0,1 s'),
  field('cutOffIn',       'fuel', '#X02', 10, 'Cut off in', 'RPM'),
  field('cutOffOut',      'fuel', '#X02', 11, 'Cut off out', 'RPM'),
  field('startPulse',     'start', '#X02', 2, 'Pulso de partida', 'us', { mul: 10, step: 10 }),
  field('startDwell',     'start', '#X02', 6, 'Dwell adicional', 'us', { step: 100 }),
  field('ignitionOffset', 'sensors', '#X02', 5,  'Offset de ignição', '°'),
  field('signalEdge',     'sensors', '#X05', 16, 'Borda do sinal', '', { options: SIGNS }),
  field('cylinderValue',  'sensors', '#X02', 12, 'Valor cilindro 1', '', { options: PHASES }),
  field('speedDivisor',   'other', '#X02', 13, 'Divisor de velocidade'),
  // Velocidade a 3000 RPM em cada marcha; 0 é marcha que o câmbio não tem.
  ...Array.from({ length: GEARS }, (_, i) =>
    field(gearSpeedKey(i + 1), 'other', '#G02', i + 1, `${i + 1}ª marcha`, 'km/h')),
  field('dtpsTrigger', 'acceleration', '#X05', 10, 'dTPS Gatilho', '‰/s'),
  field('dtpsConst',   'acceleration', '#X05', 9,  'dTPS Const.', 'us x dTPS'),
  field('dtpsMax',     'acceleration', '#X05', 15, 'dTPS Adic. Max.', 'us', { mul: 20, step: 20 }),
  field('rpmStart',    'acceleration', '#X05', 11, 'Rápida × RPM: 100% até', 'RPM'),
  field('rpmEnd',      'acceleration', '#X05', 12, 'Rápida × RPM: 0% a partir de', 'RPM'),
  field('tpsStart',    'acceleration', '#X05', 13, 'Rápida × Ângulo TPS: 100% até', '%', { div: 10 }),
  field('tpsEnd',      'acceleration', '#X05', 14, 'Rápida × Ângulo TPS: 0% a partir de', '%', { div: 10 }),
  field('kickPulses',  'acceleration', '#X02', 16, 'Nº Pulsos Kick'),
  field('cyclePulses', 'acceleration', '#X02', 14, 'Nº Pulsos por Ciclo'),
  field('dtpsKick',    'acceleration', '#X02', 15, 'dTPS Kick', '%', { div: 10 }),
  field('shiftLight',  'rpm', '#X02', 7, 'Shift Light', 'RPM'),
  field('maxRpm',      'rpm', '#X02', 8, 'RPM Máximo', 'RPM'),
  field('maxRpmHyst',  'rpm', '#X02', 9, 'Hister. Max. RPM', 'RPM', { step: 1 }),
  ...idle.map(i => field(idleRpmKey(i), 'rpm', '#X01', i + 1, `Rotação na Lenta ${i + 1}`, 'RPM')),
  // O arquivo guarda a temperatura em Kelvin inteiro (°C + 273).
  ...idle.map(i => field(idleCltKey(i), 'rpm', '#X01', i + 9, `CLT ${i + 1}`, '°C', { offset: -273 })),
  ...CURVE_IDS.flatMap(curveFields),
  ...BOOST_FIELDS,
  ...PEDAL_FIELDS,
]

export const FIELD: Record<string, SettingsField> = Object.fromEntries(FIELDS.map(f => [f.key, f]))
export const groupFields = (group: SettingsGroupId) => FIELDS.filter(f => f.group === group)

export const toShown = (f: SettingsField, raw: number): number => {
  const shown = (raw * f.mul) / f.div + f.offset
  return f.round ? Math.round(shown) : shown
}

/** Quando o passo é maior que 1, trunca como o software oficial (2030 us → 2020). */
export function toRaw(f: SettingsField, shown: number): number {
  const raw = ((shown - f.offset) * f.div) / f.mul
  return f.mul > 1 && !f.round ? Math.floor(raw + 1e-9) : Math.round(raw)
}

/*
 * A "Máx. Ação de I" é guardada como valor × 500 ÷ Ganho I: a conversão depende do grupo inteiro.
 * Use `shownValue`/`rawValue`/`patchValue` onde o campo pode ser ela. Com Ganho I zero (inválido) a
 * posição guarda o próprio valor exibido, para ele não se perder enquanto o ganho é corrigido.
 */
const gainI = (values: SettingsValues) => toShown(FIELD.gainI, values.gainI)
const maxIScale = (values: SettingsValues) => (gainI(values) > 0 ? 500 / gainI(values) : 1)

export function shownValue(f: SettingsField, values: SettingsValues): number {
  return f.key === 'maxIAction' ? Math.round(values[f.key] / maxIScale(values)) : toShown(f, values[f.key])
}

export function rawValue(f: SettingsField, shown: number, values: SettingsValues): number {
  return f.key === 'maxIAction' ? Math.round(shown * maxIScale(values)) : toRaw(f, shown)
}

/** O que muda ao gravar `raw` num campo: mudar o Ganho I mantém a Máx. Ação de I exibida. */
export function patchValue(values: SettingsValues, key: string, raw: number): SettingsValues {
  if (key !== 'gainI') return { [key]: raw }
  const maxI = shownValue(FIELD.maxIAction, values)
  return { gainI: raw, maxIAction: rawValue(FIELD.maxIAction, maxI, { ...values, gainI: raw }) }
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
    if (!Number.isSafeInteger(raw) || (raw < 0 && !f.signed)) {
      error(f.key, f.offset ? `Mínimo ${f.offset} ${f.unit}` : 'Não pode ser negativo')
    } else if (f.options && !f.options[raw - f.optionBase]) {
      error(f.key, `Valor não reconhecido: ${raw}`)
    }
  }
  if (isCurve(group)) {
    const volts = CURVES[group].x === 'Bateria'
    for (let i = 0; i < CURVE_POINTS; i++) {
      const key = curveXKey(group, i)
      if (volts && values[key] % 10 !== 0) error(key, 'Use volts inteiros')
      if (i > 0 && values[key] <= values[curveXKey(group, i - 1)]) {
        error(key, volts ? 'A tensão precisa crescer' : 'A temperatura precisa crescer')
      }
    }
  } else if (group === 'boostRpm' || group === 'boostOver') {
    for (const f of groupFields(group)) if (f.line.startsWith('#X') && values[f.key] > NO_LIMIT) error(f.key, `Máximo ${NO_LIMIT}`)
  } else if (group === 'boostControl') {
    for (const [key, max] of [['boostTps', 100], ['gainP', 500], ['gainI', 1000], ['maxIAction', 1500]] as const) {
      if (shownValue(FIELD[key], values) > max) error(key, `Máximo ${max}`)
    }
    // Com zero, o software oficial quebra numa divisão por zero.
    if (gainI(values) < 1) error('gainI', 'Mínimo 1')
  } else if (group === 'acceleration') {
    for (const key of ['tpsStart', 'tpsEnd', 'dtpsKick']) {
      if (toShown(FIELD[key], values[key]) > 100) error(key, 'Máximo 100%')
    }
    for (const [start, end] of [['rpmStart', 'rpmEnd'], ['tpsStart', 'tpsEnd']]) {
      if (values[start] >= values[end]) {
        error(start, 'O início precisa ser menor que o fim')
        error(end, 'O fim precisa ser maior que o início')
      }
    }
  } else if (group === 'pedal') {
    PEDAL_MODES.forEach((_, mode) => PEDAL_AXIS.forEach((_, i) => {
      const key = pedalKey(mode, i)
      if (values[key] > 100) error(key, 'Máximo 100%')
      else if (i > 0 && values[key] < values[pedalKey(mode, i - 1)]) {
        issues[key] ??= { level: 'warning', message: 'Abaixo do ponto anterior' }
      }
    }))
  } else if (group === 'rpm') {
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
