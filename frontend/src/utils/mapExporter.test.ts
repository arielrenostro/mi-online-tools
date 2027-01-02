import { describe, it, expect } from 'vitest'
import { exportMapCsv, isPartialBase } from './mapExporter'
import { parseMapText } from '@/parsers/mapParser'

const BASE = [
  '#I20;1000;2000', '#I21;20;40', '#F01;100;101', '#F02;200;201',
  '#I01;10;11', '#I02;20;21', '#I30;5;5', '',
]

const AXES = (() => {
  const { rpmBreakpoints, mapBreakpoints } = parseMapText(BASE.join('\n'), 'm.csv')
  return { rpmBreakpoints, mapBreakpoints }
})()

describe('exportMapCsv', () => {
  it('escreve os eixos da edição quando são outros', () => {
    const axes = { rpmBreakpoints: [1, 2], mapBreakpoints: [9, 8] }
    const out = exportMapCsv(BASE, axes, null, null, null).split('\n')
    expect(out).toContain('#I20;1;2')
    expect(out).toContain('#I21;8;9')
  })

  it('sem arquivo base, sai só com eixos e tabelas', () => {
    expect(exportMapCsv([], AXES, [[2, 2], [1, 1]], null, null).split('\n').map(l => l.split(';')[0]))
      .toEqual(['#I20', '#I21', '#F01', '#F02'])
  })

  it('sem edições, o arquivo sai como entrou', () => {
    const { tables, rawLines } = parseMapText(BASE.join('\n'), 'm.csv')
    expect(exportMapCsv(rawLines, AXES, tables.ve!, tables.ignition!, null)).toBe(BASE.join('\n'))
  })

  it('tabela não carregada fica como no arquivo base', () => {
    const out = exportMapCsv(BASE, AXES, [[2, 2], [1, 1]], null, null).split('\n')
    expect(out).toContain('#F01;1;1')
    expect(out).toContain('#I01;10;11')
  })

  it('linhas que o base não tem vão para o fim, em MAP ascendente', () => {
    const out = exportMapCsv(BASE, AXES, null, null, [[950, 951], [900, 901]]).split('\n')
    expect(out.slice(-3)).toEqual(['#A01;900;901', '#A02;950;951', ''])
  })
})

describe('base parcial', () => {
  it('é a que só tem eixos e tabelas', () => {
    expect(isPartialBase(['#I20;1', '#I21;2', '#F01;3', ''])).toBe(true)
    expect(isPartialBase(['#I20;1', '#I30;500'])).toBe(false)
  })
})
