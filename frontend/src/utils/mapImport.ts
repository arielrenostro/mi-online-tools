/** Regras da importação por tabela: o que o arquivo pode substituir no mapa carregado. */
import type { MapModel, ParsedMapFile, SettingsGroupId, TableId } from '@/types/map'
import { FAMILIES, GROUP_NAMES, GROUP_IDS, MOTOR_GROUP_IDS, type FamilyId } from './mapSettings'
import { breakpointsEqual } from '@/types/correction'

export const TABLE_IDS: TableId[] = ['ve', 'ignition', 'lambda']
export const TABLE_NAMES: Record<TableId, string> = { ve: 'VE', ignition: 'Ignição', lambda: 'Lambda alvo' }

const CELLS_KEY = { ve: 'cells', ignition: 'ignitionCells', lambda: 'lambdaCells' } as const

export function tableCells(map: MapModel, id: TableId): number[][] | null {
  return map[CELLS_KEY[id]]
}

export function loadedTables(map: MapModel | null): TableId[] {
  return map ? TABLE_IDS.filter(id => tableCells(map, id) !== null) : []
}

const names = (ids: TableId[]) => ids.map(id => TABLE_NAMES[id]).join(', ')

/** O que se marca na janela: uma tabela, um grupo de ajustes ou os eixos RPM/MAP. */
export type ImportItem = TableId | SettingsGroupId | 'axes'

const isGroup = (item: ImportItem): item is SettingsGroupId => (GROUP_IDS as ImportItem[]).includes(item)

const AXES_CODES = ['#I20', '#I21']
const lineCode = (line: string) => line.trim().split(';')[0]?.trim()

/** As linhas de `base` com as linhas de eixo de `source`. */
function withAxisLines(base: string[], source: string[]): string[] {
  return base.map(line => {
    const code = lineCode(line)
    return AXES_CODES.includes(code) ? source.find(l => lineCode(l) === code) ?? line : line
  })
}

export interface ImportPlan {
  /** O arquivo passa a ser o arquivo base. */
  replacesAll: boolean
  /** Os eixos do mapa passam a ser os do arquivo (sempre, quando não há mapa). */
  takesAxes: boolean
  /** Por que não dá para importar esta seleção; `null` quando dá ou quando nada foi marcado. */
  blocked: string | null
  /** Importa, mas tabelas e eixos ficam de fontes com pontos diferentes. */
  warning: string | null
  /** O que falta marcar para sair do bloqueio. */
  required: ImportItem[]
  allowed: boolean
}

export function planImport(current: MapModel | null, file: ParsedMapFile, selection: ImportItem[]): ImportPlan {
  const tables = TABLE_IDS.filter(id => selection.includes(id))
  const kept = loadedTables(current).filter(id => !tables.includes(id))
  const takesAxes = current === null || selection.includes('axes')
  const sameGrid = current === null || breakpointsEqual(
    { map: current.mapBreakpoints, rpm: current.rpmBreakpoints },
    { map: file.mapBreakpoints, rpm: file.rpmBreakpoints },
  )
  const sameSize = current === null || (
    current.rpmBreakpoints.length === file.rpmBreakpoints.length &&
    current.mapBreakpoints.length === file.mapBreakpoints.length
  )
  // Uma leitura da ECU não tem os outros parâmetros: o arquivo base carregado continua.
  const keepsBase = current !== null && file.source === 'ecu'
  const replacesAll = !keepsBase && kept.length === 0 && (takesAxes || sameGrid)
  // Ajustes não dependem dos eixos: sozinhos, não passam pelas regras de pontos.
  const chosen = current === null ? tables.length > 0 : selection.some(item => !isGroup(item))
  const groups = selection.filter(isGroup)

  let blocked: string | null = null
  let warning: string | null = null
  let required: ImportItem[] = []
  const source = 'no arquivo'
  const coversAll = kept.length === 0 && takesAxes
  // Com outra quantidade de pontos, tabela e eixos de fontes diferentes não se encaixam.
  if (!sameSize && chosen && !coversAll) {
    const absent = kept.filter(id => !file.tables[id])
    const size = (m: { rpmBreakpoints: number[]; mapBreakpoints: number[] }) => `${m.rpmBreakpoints.length} × ${m.mapBreakpoints.length}`
    const why = `O arquivo tem ${size(file)} pontos de RPM × MAP e o mapa carregado tem ${size(current!)}, então não dá para misturar.`
    if (absent.length > 0) {
      blocked = `${why} Falta ${source}: ${names(absent)}. Para usar estes dados, remova o mapa atual antes.`
    } else {
      required = [...(takesAxes ? [] : ['axes' as const]), ...kept]
      blocked = `${why} Marque também: ${required.map(id => (id === 'axes' ? 'Eixos RPM e MAP' : isGroup(id) ? GROUP_NAMES[id] : TABLE_NAMES[id])).join(', ')}.`
    }
  } else if (!sameGrid && chosen) {
    const mixed = takesAxes ? kept : tables
    if (mixed.length > 0) {
      warning = `Os eixos RPM/MAP do arquivo são diferentes dos do mapa carregado. ${names(mixed)}: ${
        takesAxes ? 'os valores atuais passam a valer nos eixos novos' : 'os valores novos entram nos eixos atuais'
      }, sem interpolação. Importe por sua conta e risco.`
    }
  }

  return {
    replacesAll,
    takesAxes,
    blocked,
    warning,
    required,
    allowed: blocked === null && (chosen || (current !== null && groups.length > 0))
      && tables.every(id => file.tables[id] !== undefined) && groups.every(g => !!file.settings?.[g]),
  }
}

/** O que a janela de seleção mostra para uma escolha. */
export function importDialogView(
  current: MapModel | null,
  file: ParsedMapFile,
  selection: ImportItem[],
) {
  const plan = planImport(current, file, selection)
  const available: ImportItem[] = [
    'axes', ...TABLE_IDS.filter(id => file.tables[id] !== undefined), ...GROUP_IDS.filter(g => file.settings?.[g]),
  ]
  const sameGrid = current !== null && breakpointsEqual(
    { map: current.mapBreakpoints, rpm: current.rpmBreakpoints },
    { map: file.mapBreakpoints, rpm: file.rpmBreakpoints },
  )

  const axesStatus = current === null ? 'Obrigatórios: não há mapa carregado'
    : plan.required.includes('axes') ? 'Falta marcar'
    : sameGrid ? 'Iguais aos atuais'
    : selection.includes('axes') ? 'Substitui os atuais' : 'Mantém os atuais'

  function tableStatus(id: TableId): string {
    if (!file.tables[id]) {
      return file.incomplete.includes(id) ? 'Incompleta no arquivo' : 'Não está no arquivo'
    }
    if (plan.required.includes(id)) return 'Falta marcar'
    const loaded = current !== null && tableCells(current, id) !== null
    if (!selection.includes(id)) return loaded ? 'Mantém a atual' : 'Não será importada'
    if (!loaded) return 'Será importada'
    return 'Substitui a atual'
  }

  function groupOption(id: SettingsGroupId | FamilyId, label: string, members: SettingsGroupId[]) {
    const items: ImportItem[] = members.filter(g => file.settings?.[g])
    const selected = items.length > 0 && items.every(g => selection.includes(g))
    return {
      id, label, items,
      available: items.length > 0,
      locked:    false,
      selected,
      required:  false,
      status:    items.length === 0 ? 'Não está no arquivo' : selected ? 'Será importada' : 'Não será importada',
    }
  }

  return {
    /** O que "Selecionar todos" marca. */
    available,
    allSelected:  available.every(id => selection.includes(id) || (id === 'axes' && current === null)),
    noneSelected: selection.every(id => id === 'axes' && current === null),
    options: [
      {
        id:        'axes' as const,
        items:     ['axes'] as ImportItem[],
        label:     'Eixos RPM e MAP',
        available: true,
        locked:    current === null,
        selected:  plan.takesAxes,
        required:  plan.required.includes('axes'),
        status:    axesStatus,
      },
      ...TABLE_IDS.map(id => ({
        id,
        items:     [id] as ImportItem[],
        label:     TABLE_NAMES[id],
        available: file.tables[id] !== undefined,
        locked:    false,
        selected:  selection.includes(id),
        required:  plan.required.includes(id),
        status:    tableStatus(id),
      })),
      ...MOTOR_GROUP_IDS.map(g => groupOption(g, GROUP_NAMES[g], [g])),
      // Uma linha por família: marca as curvas dela que o arquivo tem.
      ...FAMILIES.map(f => groupOption(f.id, f.name, [...f.groups])),
    ],
    blocked:    plan.blocked,
    warning:    plan.warning,
    canConfirm: plan.allowed,
  }
}

/** O mapa depois de importar o que foi escolhido. Não chame com uma seleção não permitida. */
export function mergeImport(current: MapModel | null, file: ParsedMapFile, selection: ImportItem[], now: number): MapModel {
  const { replacesAll, takesAxes } = planImport(current, file, selection)
  const base = replacesAll || !current ? file : current
  const axes = takesAxes || !current ? file : current
  const next: MapModel = {
    name:           base.name,
    rawLines:       axes === base ? base.rawLines : withAxisLines(base.rawLines, axes.rawLines),
    rpmBreakpoints: axes.rpmBreakpoints,
    mapBreakpoints: axes.mapBreakpoints,
    cells:          null,
    ignitionCells:  null,
    lambdaCells:    null,
    origins:        {},
  }
  for (const id of TABLE_IDS) {
    if (selection.includes(id)) {
      next[CELLS_KEY[id]] = file.tables[id]!.map(r => [...r])
      next.origins[id] = file.source === 'ecu' ? { kind: 'ecu', readAt: now } : { kind: 'file', fileName: file.name, importedAt: now }
    } else if (!replacesAll && current) {
      next[CELLS_KEY[id]] = tableCells(current, id)
      if (current.origins[id]) next.origins[id] = current.origins[id]
    }
  }
  return next
}

/** O aviso de uma aba sem a tabela dela, nem em edição nem em referência; `null` quando há. */
export function mapNotice(loaded: boolean, hasTable: boolean, id: TableId): { title: string; message: string } | null {
  if (hasTable) return null
  if (!loaded) {
    return { title: 'Nenhum mapa carregado', message: 'Importe um arquivo CSV da MasterInjection na aba Geral, ou leia da ECU, para usar esta aba.' }
  }
  return { title: `Tabela ${TABLE_NAMES[id]} não carregada`, message: 'Importe essa tabela de um arquivo CSV na aba Geral, ou leia da ECU, para usar esta aba.' }
}
