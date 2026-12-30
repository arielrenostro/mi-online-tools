import { describe, it, expect } from 'vitest'
import { parseMapText } from './mapParser'

const HEAD = ['#I20;1000;2000', '#I21;20;40']
const VE = ['#F01;100;101', '#F02;200;201']
const IGN = ['#I01;10;11', '#I02;20;21']
const LAM = ['#A01;900;901', '#A02;950;951']
const parse = (...lines: string[][]) => parseMapText(lines.flat().join('\r\n'), 'm.csv')

describe('parseMapText', () => {
  it('arquivo completo: três tabelas, maior MAP primeiro, linhas preservadas', () => {
    const file = parse(HEAD, VE, IGN, LAM, ['#I30;5;5'])
    expect(file.mapBreakpoints).toEqual([40, 20])
    expect(file.tables.ve).toEqual([[200, 201], [100, 101]])
    expect(Object.keys(file.tables)).toEqual(['ve', 'ignition', 'lambda'])
    expect(file.incomplete).toEqual([])
    expect(file.rawLines).toContain('#I30;5;5')
  })

  it('só a VE; #F30 e afins não contam como linha de VE', () => {
    expect(Object.keys(parse(HEAD, VE).tables)).toEqual(['ve'])
    expect(parse(HEAD, IGN, ['#F30;1;2']).incomplete).toEqual([])
  })

  it('linha faltando deixa a tabela incompleta', () => {
    const file = parse(HEAD, VE, [IGN[0]])
    expect(Object.keys(file.tables)).toEqual(['ve'])
    expect(file.incomplete).toEqual(['ignition'])
  })

  it('linha curta ou com valor ilegível deixa a tabela incompleta', () => {
    expect(parse(HEAD, IGN, ['#F01;100', VE[1]]).incomplete).toEqual(['ve'])
    expect(parse(HEAD, IGN, ['#F01;100;x', VE[1]]).incomplete).toEqual(['ve'])
  })

  it('sem breakpoints é erro', () => {
    expect(() => parse([HEAD[1]], VE)).toThrow('#I20')
    expect(() => parse([HEAD[0]], VE)).toThrow('#I21')
  })

  it('sem nenhuma tabela completa é erro', () => {
    expect(() => parse(HEAD, [VE[0]])).toThrow('Nenhuma tabela completa')
  })
})
