import { describe, expect, it } from 'vitest'
import { createDashboard, deleteDashboard, moveDashboard, newId, renameDashboard, saveDashboard } from './collection'
import { DEFAULT_DASHBOARDS as docs } from './defaults'
import type { DashboardDoc, Orientation } from './model'

const ids = (list: DashboardDoc[], o: Orientation) => list.filter(d => d.orientation === o).map(d => d.id)
const last = (list: DashboardDoc[]) => list[list.length - 1]

describe('lista de painéis', () => {
  it('cria no fim, com a grade da orientação', () => {
    expect(last(createDashboard(docs, 'n', '  ', 'PORTRAIT'))).toMatchObject({ id: 'n', name: 'Painel 1', columns: 2, rows: 3, widgets: [] })
    expect(last(createDashboard(docs, 'n', ' Pista ', 'LANDSCAPE'))).toMatchObject({ name: 'Pista', columns: 3, rows: 2 })
  })
  it('nome em branco usa o menor número livre', () => {
    let list = createDashboard(docs, 'a', 'Painel 1', 'PORTRAIT')
    list = createDashboard(list, 'b', 'Painel 3', 'LANDSCAPE')
    expect(last(createDashboard(list, 'c', '', 'PORTRAIT'))!.name).toBe('Painel 2')
  })
  it('renomeia, ignorando nome em branco', () => {
    expect(renameDashboard(docs, 'rua-p', ' ')).toBe(docs)
    expect(renameDashboard(docs, 'rua-p', ' Pista ')[0]).toMatchObject({ name: 'Pista', widgets: docs[0].widgets })
  })
  it('reordena só dentro da orientação, sem passar das pontas', () => {
    const moved = moveDashboard(docs, 'acerto-p', -1)
    expect(ids(moved, 'PORTRAIT')).toEqual(['rua-p', 'acerto-p', 'monitor-p', 'turbo-p', 'saude-p'])
    expect(ids(moved, 'LANDSCAPE')).toEqual(ids(docs, 'LANDSCAPE'))
    expect(moveDashboard(docs, 'rua-p', -1)).toBe(docs)
  })
  it('apagar o ativo passa o ativo ao vizinho', () => {
    expect(deleteDashboard(docs, { PORTRAIT: 'rua-p' }, 'rua-p').active.PORTRAIT).toBe('monitor-p')
    expect(deleteDashboard(docs, { PORTRAIT: 'acerto-p' }, 'acerto-p').active.PORTRAIT).toBe('turbo-p')
    expect(deleteDashboard(docs, { PORTRAIT: 'saude-p' }, 'saude-p').active.PORTRAIT).toBe('turbo-p')
    expect(deleteDashboard(docs, { PORTRAIT: 'rua-p' }, 'acerto-p').active.PORTRAIT).toBe('rua-p')
    expect(deleteDashboard([docs[0]], { PORTRAIT: 'rua-p' }, 'rua-p')).toEqual({ docs: [], active: {} })
  })
  it('salvar troca pelo id ou acrescenta', () => {
    expect(saveDashboard(docs, { ...docs[0], name: 'X' })[0].name).toBe('X')
    expect(saveDashboard(docs, { ...docs[0], id: 'novo' })).toHaveLength(docs.length + 1)
  })
  it('gera ids distintos', () => {
    expect(newId('p')).not.toBe(newId('p'))
  })
})
