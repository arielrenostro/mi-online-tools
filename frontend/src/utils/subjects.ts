/** Os assuntos com vários itens (capabilities `mapa-compensacoes` e `mapa-boost`) e os itens de cada um. */
import type { BoostGroupId, CurveId, TableId } from '@/types/map'

export interface SubjectItem {
  /** Endereço sob a aba; `''` é o primeiro item (em Combustível e Ignição, o mapa). */
  path:   string
  label:  string
  curve?: CurveId
  boost?: BoostGroupId
}

export const SUBJECTS = {
  ve: [
    { path: '',            label: 'Mapa VE' },
    { path: 'clt',         label: 'Temp. motor',     curve: 'fuelClt' },
    { path: 'iat',         label: 'Temp. ar',        curve: 'fuelIat' },
    { path: 'partida',     label: 'Partida × motor', curve: 'fuelStart' },
    { path: 'tempo-morto', label: 'Tempo morto',     curve: 'deadTime' },
  ],
  ignition: [
    { path: '',      label: 'Mapa de ignição' },
    { path: 'clt',   label: 'Temp. motor',     curve: 'ignClt' },
    { path: 'iat',   label: 'Temp. ar',        curve: 'ignIat' },
    { path: 'dwell', label: 'Dwell × bateria', curve: 'dwell' },
  ],
  boost: [
    { path: '',         label: 'Por marcha',   boost: 'boostTarget' },
    { path: 'rotacao',  label: 'Por rotação',  boost: 'boostRpm' },
    { path: 'overboost', label: 'Overboost',   boost: 'boostOver' },
    { path: 'controle', label: 'Controle',     boost: 'boostControl' },
  ],
} as const satisfies Partial<Record<TableId | 'boost', readonly SubjectItem[]>>

export type SubjectId = keyof typeof SUBJECTS
export const isSubject = (tab: string): tab is SubjectId => tab in SUBJECTS
export const subjectItems = (subject: SubjectId): readonly SubjectItem[] => SUBJECTS[subject]

/** `/mapa/ve/clt` → o assunto e o item; `null` fora deles ou num item desconhecido. */
export function itemFromPath(pathname: string): { subject: SubjectId; item: SubjectItem } | null {
  const [, root, tab, path = '', extra] = pathname.replace(/\/+$/, '').split('/')
  if (root !== 'mapa' || extra !== undefined || !tab || !isSubject(tab)) return null
  const item = subjectItems(tab).find(i => i.path === path)
  return item ? { subject: tab, item } : null
}

/** O endereço do item, relativo a `/mapa`; um item salvo desconhecido cai no mapa. */
export function itemRoute(subject: SubjectId, saved: string): string {
  return subjectItems(subject).some(i => i.path === saved) && saved ? `${subject}/${saved}` : subject
}
