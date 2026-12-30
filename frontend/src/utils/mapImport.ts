/** Regras da importação por tabela: o que o arquivo pode substituir no mapa carregado. */
import type { MapModel, ParsedMapFile, TableId } from '@/types/map'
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

/** O que se marca na janela: uma tabela ou os eixos RPM/MAP. */
export type ImportItem = TableId | 'axes'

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
  const chosen = current === null ? tables.length > 0 : selection.length > 0

  let blocked: string | null = null
  let warning: string | null = null
  let required: ImportItem[] = []
  const source = file.source === 'ecu' ? 'na ECU' : 'no arquivo'
  const coversAll = kept.length === 0 && takesAxes
  // Com outra quantidade de pontos, tabela e eixos de fontes diferentes não se encaixam.
  if (!sameSize && chosen && !coversAll) {
    const absent = kept.filter(id => !file.tables[id])
    const size = (m: { rpmBreakpoints: number[]; mapBreakpoints: number[] }) => `${m.rpmBreakpoints.length} × ${m.mapBreakpoints.length}`
    const why = `${file.source === 'ecu' ? 'A ECU' : 'O arquivo'} tem ${size(file)} pontos de RPM × MAP e o mapa carregado tem ${size(current!)}, então não dá para misturar.`
    if (absent.length > 0) {
      blocked = `${why} Falta ${source}: ${names(absent)}. Para usar estes dados, remova o mapa atual antes.`
    } else {
      required = [...(takesAxes ? [] : ['axes' as const]), ...kept]
      blocked = `${why} Marque também: ${required.map(id => (id === 'axes' ? 'Eixos RPM e MAP' : TABLE_NAMES[id])).join(', ')}.`
    }
  } else if (!sameGrid && chosen) {
    const mixed = takesAxes ? kept : tables
    if (mixed.length > 0) {
      warning = `Os eixos RPM/MAP ${file.source === 'ecu' ? 'da ECU' : 'do arquivo'} são diferentes dos do mapa carregado. ${names(mixed)}: ${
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
    allowed: blocked === null && chosen && tables.every(id => file.tables[id] !== undefined),
  }
}

/** O que a janela de seleção mostra para uma escolha. */
export function importDialogView(
  current: MapModel | null,
  file: ParsedMapFile,
  selection: ImportItem[],
  edited: Record<TableId, boolean>,
) {
  const plan = planImport(current, file, selection)
  const lost = TABLE_IDS.filter(id => selection.includes(id) && edited[id])
  const available: ImportItem[] = ['axes', ...TABLE_IDS.filter(id => file.tables[id] !== undefined)]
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
      if (file.source === 'ecu') return file.incomplete.includes(id) ? 'A ECU não respondeu' : 'Não foi lida'
      return file.incomplete.includes(id) ? 'Incompleta no arquivo' : 'Não está no arquivo'
    }
    if (plan.required.includes(id)) return 'Falta marcar'
    const loaded = current !== null && tableCells(current, id) !== null
    if (!selection.includes(id)) return loaded ? 'Mantém a atual' : 'Não será importada'
    if (!loaded) return 'Será importada'
    return edited[id] ? 'Substitui (há edições)' : 'Substitui a atual'
  }

  return {
    /** O que "Selecionar todos" marca. */
    available,
    allSelected:  available.every(id => selection.includes(id) || (id === 'axes' && current === null)),
    noneSelected: selection.every(id => id === 'axes' && current === null),
    options: [
      {
        id:        'axes' as ImportItem,
        label:     'Eixos RPM e MAP',
        available: true,
        locked:    current === null,
        selected:  plan.takesAxes,
        required:  plan.required.includes('axes'),
        status:    axesStatus,
      },
      ...TABLE_IDS.map(id => ({
        id:        id as ImportItem,
        label:     TABLE_NAMES[id],
        available: file.tables[id] !== undefined,
        locked:    false,
        selected:  selection.includes(id),
        required:  plan.required.includes(id),
        status:    tableStatus(id),
      })),
    ],
    lostEdits:  lost.length > 0 ? `As edições destas tabelas serão perdidas: ${names(lost)}. Exporte antes se quiser guardá-las.` : null,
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

/**
 * Uma leitura da ECU entra direto quando não há o que decidir; com eixos diferentes ou edição numa
 * tabela lida, abre a mesma janela da importação.
 */
export function readingNeedsChoice(current: MapModel | null, file: ParsedMapFile, edited: Record<TableId, boolean>): boolean {
  if (!current) return false
  const sameGrid = breakpointsEqual(
    { map: current.mapBreakpoints, rpm: current.rpmBreakpoints },
    { map: file.mapBreakpoints, rpm: file.rpmBreakpoints },
  )
  return !sameGrid || TABLE_IDS.some(id => file.tables[id] !== undefined && edited[id])
}

/** O aviso de uma aba que precisa de uma tabela que não está carregada; `null` quando está. */
export function mapNotice(map: MapModel | null, id: TableId): { title: string; message: string } | null {
  if (!map) {
    return { title: 'Nenhum mapa carregado', message: 'Importe um arquivo CSV da MasterInjection na aba Arquivo para usar esta aba.' }
  }
  if (tableCells(map, id)) return null
  return { title: `Tabela ${TABLE_NAMES[id]} não carregada`, message: 'Importe essa tabela de um arquivo CSV na aba Arquivo para usar esta aba.' }
}
