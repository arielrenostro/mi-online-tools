import type { DashboardDoc, WidgetDoc } from './model'

export const MAX_COLUMNS = 8
export const MAX_ROWS = 12

export type Rect = Pick<WidgetDoc, 'col' | 'row' | 'colSpan' | 'rowSpan'>

const overlaps = (a: Rect, b: Rect) =>
  a.col < b.col + b.colSpan && b.col < a.col + a.colSpan && a.row < b.row + b.rowSpan && b.row < a.row + a.rowSpan

const inside = (r: Rect, columns: number, rows: number) =>
  r.col >= 0 && r.row >= 0 && r.colSpan >= 1 && r.rowSpan >= 1 && r.col + r.colSpan <= columns && r.row + r.rowSpan <= rows

/** O retângulo está dentro da grade e não cobre outro widget além de `ignoreId`. */
export function fits(doc: DashboardDoc, rect: Rect, ignoreId?: string): boolean {
  return inside(rect, doc.columns, doc.rows) && !doc.widgets.some(w => w.id !== ignoreId && overlaps(w, rect))
}

export function widgetAt(doc: DashboardDoc, col: number, row: number): WidgetDoc | undefined {
  return doc.widgets.find(w => overlaps(w, { col, row, colSpan: 1, rowSpan: 1 }))
}

export function nudge(rect: Rect, field: keyof Rect, delta: 1 | -1): Rect {
  return { ...rect, [field]: rect[field] + delta }
}

/** Troca o widget de mesmo id, ou acrescenta. */
export function putWidget(doc: DashboardDoc, widget: WidgetDoc): DashboardDoc {
  const known = doc.widgets.some(w => w.id === widget.id)
  return { ...doc, widgets: known ? doc.widgets.map(w => (w.id === widget.id ? widget : w)) : [...doc.widgets, widget] }
}

export function removeWidget(doc: DashboardDoc, id: string): DashboardDoc {
  return { ...doc, widgets: doc.widgets.filter(w => w.id !== id) }
}

/** Ids dos widgets que ficariam de fora de uma grade desse tamanho. */
export function blockers(doc: DashboardDoc, columns: number, rows: number): string[] {
  return doc.widgets.filter(w => !inside(w, columns, rows)).map(w => w.id)
}

export function resizeGrid(doc: DashboardDoc, columns: number, rows: number): DashboardDoc | null {
  const valid = columns >= 1 && columns <= MAX_COLUMNS && rows >= 1 && rows <= MAX_ROWS
  return valid && !blockers(doc, columns, rows).length ? { ...doc, columns, rows } : null
}
