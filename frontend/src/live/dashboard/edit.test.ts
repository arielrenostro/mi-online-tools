import { describe, expect, it } from 'vitest'
import { blockers, fits, nudge, putWidget, removeWidget, resizeGrid, widgetAt } from './edit'
import type { DashboardDoc, WidgetDoc } from './model'

const widget = (id: string, col: number, row: number, colSpan = 1): WidgetDoc =>
  ({ id, type: 'NUMERIC', col, row, colSpan, rowSpan: 1, signals: ['RPM'], options: {} })
const a = widget('a', 0, 0, 2)
const b = widget('b', 2, 2)
const doc: DashboardDoc = { schemaVersion: 2, id: 'd', name: 'D', orientation: 'PORTRAIT', columns: 3, rows: 3, widgets: [a, b] }
const cell = (col: number, row: number, colSpan = 1, rowSpan = 1) => ({ col, row, colSpan, rowSpan })

describe('edição de um painel', () => {
  it('cabe só dentro da grade e sem sobrepor', () => {
    expect(fits(doc, cell(1, 0))).toBe(false)
    expect(fits(doc, cell(1, 0), 'a')).toBe(true)
    expect(fits(doc, cell(2, 0, 2))).toBe(false)
    expect(fits(doc, cell(-1, 0))).toBe(false)
    expect(fits(doc, cell(0, 1, 0))).toBe(false)
  })
  it('acha o widget que ocupa a célula', () => {
    expect(widgetAt(doc, 1, 0)?.id).toBe('a')
    expect(widgetAt(doc, 1, 1)).toBeUndefined()
  })
  it('anda um passo por vez', () => {
    expect(nudge(cell(0, 0), 'colSpan', 1).colSpan).toBe(2)
  })
  it('troca, acrescenta e remove widget', () => {
    expect(putWidget(doc, { ...b, col: 0, row: 1 }).widgets).toHaveLength(2)
    expect(putWidget(doc, widget('c', 1, 1)).widgets).toHaveLength(3)
    expect(removeWidget(doc, 'a').widgets.map(w => w.id)).toEqual(['b'])
  })
  it('recusa diminuir a grade sobre um widget, e os limites', () => {
    expect(blockers(doc, 3, 2)).toEqual(['b'])
    expect(resizeGrid(doc, 3, 2)).toBeNull()
    expect(resizeGrid(doc, 9, 3)).toBeNull()
    expect(resizeGrid(doc, 3, 0)).toBeNull()
    expect(resizeGrid(doc, 8, 12)).toMatchObject({ columns: 8, rows: 12, widgets: doc.widgets })
  })
})
