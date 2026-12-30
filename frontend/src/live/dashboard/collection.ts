import type { DashboardDoc, Orientation } from './model'

export type ActiveIds = Partial<Record<Orientation, string>>

const NEW_GRID: Record<Orientation, { columns: number; rows: number }> = {
  PORTRAIT: { columns: 2, rows: 3 },
  LANDSCAPE: { columns: 3, rows: 2 },
}

/** Sem `crypto.randomUUID`, que só existe em contexto seguro. */
export function newId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

function freeName(docs: DashboardDoc[]): string {
  const names = new Set(docs.map(d => d.name))
  let n = 1
  while (names.has(`Painel ${n}`)) n++
  return `Painel ${n}`
}

export function createDashboard(docs: DashboardDoc[], id: string, name: string, orientation: Orientation): DashboardDoc[] {
  return [...docs, { schemaVersion: 2, id, name: name.trim() || freeName(docs), orientation, ...NEW_GRID[orientation], widgets: [] }]
}

export function renameDashboard(docs: DashboardDoc[], id: string, name: string): DashboardDoc[] {
  const trimmed = name.trim()
  return trimmed ? docs.map(d => (d.id === id ? { ...d, name: trimmed } : d)) : docs
}

const sameOrientation = (docs: DashboardDoc[], orientation: Orientation) => docs.filter(d => d.orientation === orientation)

export function moveDashboard(docs: DashboardDoc[], id: string, delta: 1 | -1): DashboardDoc[] {
  const doc = docs.find(d => d.id === id)
  if (!doc) return docs
  const group = sameOrientation(docs, doc.orientation)
  const other = group[group.indexOf(doc) + delta]
  if (!other) return docs
  return docs.map(d => (d === doc ? other : d === other ? doc : d))
}

export function deleteDashboard(docs: DashboardDoc[], active: ActiveIds, id: string): { docs: DashboardDoc[]; active: ActiveIds } {
  const doc = docs.find(d => d.id === id)
  if (!doc) return { docs, active }
  const rest = docs.filter(d => d !== doc)
  if (active[doc.orientation] !== id) return { docs: rest, active }
  const group = sameOrientation(docs, doc.orientation)
  const at = group.indexOf(doc)
  const heir = group[at + 1] ?? group[at - 1]
  const next = { ...active }
  if (heir) next[doc.orientation] = heir.id
  else delete next[doc.orientation]
  return { docs: rest, active: next }
}

/** Troca o painel de mesmo id, ou acrescenta. */
export function saveDashboard(docs: DashboardDoc[], doc: DashboardDoc): DashboardDoc[] {
  return docs.some(d => d.id === doc.id) ? docs.map(d => (d.id === doc.id ? doc : d)) : [...docs, doc]
}
