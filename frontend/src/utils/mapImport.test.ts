import { describe, it, expect } from 'vitest'
import { importDialogView, mapNotice, mergeImport, planImport } from './mapImport'
import type { MapModel, ParsedMapFile, TableId } from '@/types/map'

const grid = [[1, 1], [1, 1]]
const clean = { ve: false, ignition: false, lambda: false }
const ALL: TableId[] = ['ve', 'ignition', 'lambda']

const loaded = (over: Partial<MapModel> = {}): MapModel => ({
  name: 'a.csv', rawLines: [], rpmBreakpoints: [1, 2], mapBreakpoints: [40, 20],
  cells: grid, ignitionCells: grid, lambdaCells: null, origins: {}, ...over,
})

const file = (ids: TableId[] = ALL, rpm = [1, 2], incomplete: TableId[] = []): ParsedMapFile => ({
  name: 'b.csv', rawLines: [], rpmBreakpoints: rpm, mapBreakpoints: [40, 20], incomplete,
  tables: Object.fromEntries(ids.map(id => [id, grid])),
})

describe('janela de seleção', () => {
  const statuses = (view: ReturnType<typeof importDialogView>) => view.options.map(o => o.status)

  it('oferece o que o arquivo tem e diz por que o resto não dá', () => {
    const view = importDialogView(null, file(['ve'], [1, 2], ['ignition']), ['axes', 've'])
    expect(view.options.map(o => [o.id, o.available, o.selected])).toEqual([
      ['axes', true, true], ['ve', true, true], ['ignition', false, false], ['lambda', false, false],
      ['fuel', false, false], ['start', false, false],
      ['acceleration', false, false], ['rpm', false, false],
      ['sensors', false, false], ['other', false, false],
      ['fuelComp', false, false], ['ignComp', false, false],
    ])
    expect(statuses(view).slice(1, 4)).toEqual(['Será importada', 'Incompleta no arquivo', 'Não está no arquivo'])
    expect(view.canConfirm).toBe(true)
  })

  it('sem mapa os eixos são obrigatórios e sozinhos não confirmam', () => {
    const view = importDialogView(null, file(), [])
    expect(view.options[0]).toMatchObject({ locked: true, selected: true })
    expect([view.noneSelected, view.canConfirm]).toEqual([true, false])
  })

  it('diz o que acontece com cada item', () => {
    const view = importDialogView(loaded(), file(), ['ve', 'lambda'])
    expect(statuses(view).slice(0, 4)).toEqual(['Iguais aos atuais', 'Substitui a atual', 'Mantém a atual', 'Será importada'])
  })

  it('selecionar todos marca os eixos e só o que o arquivo tem', () => {
    const view = importDialogView(loaded(), file(['ve', 'lambda']), ['ve'])
    expect(view.available).toEqual(['axes', 've', 'lambda'])
    expect([view.allSelected, view.noneSelected]).toEqual([false, false])
    expect(importDialogView(loaded(), file(['ve', 'lambda']), view.available).allSelected).toBe(true)
  })

  it('nada marcado não confirma', () => {
    expect(importDialogView(loaded(), file(), []).canConfirm).toBe(false)
  })

})

describe('eixos diferentes', () => {
  const other = file(ALL, [3, 4])

  it('só tabelas: avisa e mantém os eixos atuais', () => {
    const plan = planImport(loaded(), other, ['ve'])
    expect(plan).toMatchObject({ allowed: true, blocked: null })
    expect(plan.warning).toContain('VE: os valores novos entram nos eixos atuais')
    expect(mergeImport(loaded(), other, ['ve'], 1).rpmBreakpoints).toEqual([1, 2])
  })

  it('com os eixos e sem todas as tabelas: avisa e troca os eixos, também no arquivo base', () => {
    const current = loaded({ rawLines: ['#I20;1;2', '#X;a'] })
    const source = { ...other, rawLines: ['#I20;3;4', '#X;b'] }
    expect(planImport(current, source, ['axes', 've']).warning).toContain('Ignição: os valores atuais')
    const merged = mergeImport(current, source, ['axes', 've'], 1)
    expect([merged.rpmBreakpoints, merged.name, merged.rawLines]).toEqual([[3, 4], 'a.csv', ['#I20;3;4', '#X;a']])
  })

  it('eixos e todas as tabelas carregadas: sem aviso', () => {
    expect(planImport(loaded(), other, ['axes', 've', 'ignition'])).toMatchObject({ allowed: true, replacesAll: true, warning: null })
  })

  it('dá para importar só os eixos', () => {
    const merged = mergeImport(loaded(), other, ['axes'], 1)
    expect([merged.rpmBreakpoints, merged.cells]).toEqual([[3, 4], grid])
  })

  it('outra quantidade de pontos não mistura, dizendo o que marcar', () => {
    const plan = planImport(loaded(), file(ALL, [3, 4, 5]), ['ve'])
    expect([plan.allowed, plan.required]).toEqual([false, ['axes', 'ignition']])
    expect(plan.blocked).toContain('Marque também: Eixos RPM e MAP, Ignição')
  })

  it('outra quantidade e arquivo sem uma tabela carregada: explica que não dá', () => {
    expect(planImport(loaded(), file(['ve'], [3, 4, 5]), ['axes', 've']).blocked).toContain('Falta no arquivo: Ignição')
  })

  it('eixos iguais aceitam seleção parcial sem aviso', () => {
    expect(planImport(loaded(), file(), ['ve'])).toMatchObject({ allowed: true, replacesAll: false, blocked: null, warning: null })
  })
})

describe('origens', () => {
  it('cada tabela guarda o arquivo de onde veio', () => {
    const a = mergeImport(null, { ...file(), name: 'a.csv' }, ALL, 1)
    const b = mergeImport(a, file(), ['ve'], 2)
    const from = (o: typeof b.origins.ve) => (o?.kind === 'file' ? o.fileName : o?.kind)
    expect([from(b.origins.ve), from(b.origins.ignition), b.name]).toEqual(['b.csv', 'a.csv', 'a.csv'])
  })
})

describe('mapNotice', () => {
  it('distingue sem mapa de tabela não carregada', () => {
    expect(mapNotice(false, false, 've')?.title).toBe('Nenhum mapa carregado')
    expect(mapNotice(true, false, 'lambda')?.title).toBe('Tabela Lambda alvo não carregada')
    expect(mapNotice(true, true, 've')).toBeNull()
  })
})

describe('importar ajustes', () => {
  const rpm = { shiftLight: 6100 }

  it('com mapa carregado, dá para importar só um grupo, mesmo com outros eixos', () => {
    const map = mergeImport(null, file(), ['axes', 've'], 1)
    const other = { ...file(['ve'], [9, 9, 9]), settings: { rpm } }
    expect(planImport(map, other, ['rpm']).allowed).toBe(true)
    expect(planImport(map, other, ['acceleration']).allowed).toBe(false)
  })
})

describe('compensações na janela', () => {
  const values = { fuelClt: {}, deadTime: {} }
  const partial = { ...file(), settings: values }
  const option = (selection: Parameters<typeof importDialogView>[2]) =>
    importDialogView(loaded(), partial, selection).options.find(o => o.id === 'fuelComp')!

  it('uma linha marca só as curvas que o arquivo tem', () => {
    expect(option([])).toMatchObject({ available: true, selected: false, items: ['fuelClt', 'deadTime'] })
    expect(option(['fuelClt', 'deadTime']).selected).toBe(true)
  })
})
