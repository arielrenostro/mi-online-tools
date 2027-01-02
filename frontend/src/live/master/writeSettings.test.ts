import { describe, expect, it } from 'vitest'
import { groupsFromLines, linesFromCsv } from '@/utils/mapSettings'
import { readMap } from './readMap'
import { writeMap } from './writeMap'
import { writeSettings } from './writeSettings'

const RAM = [
  '#X01;1200;1100;1000;1000;900;850;850;820;253;273;293;313;333;353;373;393',
  '#X02;940;670;6;0;117;8000;6100;6300;5;2000;1750;1;1960;2;100;2',
  '#X05;281;3266;20;300;281;3265;20;250;140;4;1500;5000;50;400;100;0',
]
const code = (line: string) => line.split(';')[0]

/** ECU de mentira: guarda o que é escrito; `answer` pode trocar uma resposta. */
function ecu(answer: (command: string, line: string | null) => string | null = (_, line) => line) {
  const ram = new Map(RAM.map(line => [code(line), line]))
  const sent: string[] = []
  const ask = async (command: string) => {
    sent.push(command)
    if (command.includes(';')) ram.set(code(command), command)
    return answer(command, ram.get(code(command)) ?? null)
  }
  return { ask, sent, ram, writes: () => sent.filter(c => c.includes(';')) }
}

const values = groupsFromLines(linesFromCsv(RAM))
const edit = { acceleration: { ...values.acceleration!, dtpsConst: 150 } }

describe('gravação dos ajustes', () => {
  it('lê duas vezes, grava preservando o resto e relê', async () => {
    const fake = ecu()
    const result = await writeSettings(fake.ask, edit, () => {})
    // `#X02` já estava igual: não é escrita.
    expect(fake.writes()).toEqual([RAM[2].replace(';140;', ';150;')])
    expect(fake.sent).toEqual(['#X05', '#X05', '#X02', '#X02', fake.writes()[0], '#X05'])
    expect(result.failed).toEqual([])
    expect(fake.ram.get('#X02')).toBe(RAM[1])
    expect(fake.sent).not.toContain('#D04')
  })

  it('sem uma das linhas, nada é gravado', async () => {
    const fake = ecu((command, line) => (command === '#X02' ? null : line))
    await expect(writeSettings(fake.ask, edit, () => {})).rejects.toThrow('#X02')
    expect(fake.writes()).toEqual([])
  })

  it('leituras diferentes não gravam', async () => {
    let n = 0
    const fake = ecu((_, line) => (++n === 2 ? line!.replace(';281;', ';282;') : line))
    await expect(writeSettings(fake.ask, edit, () => {})).rejects.toThrow('diferentes')
    expect(fake.writes()).toEqual([])
  })

  it('releitura diferente do enviado é falha', async () => {
    const fake = ecu((command, line) => (command === '#X05' ? RAM[2] : line))
    const result = await writeSettings(fake.ask, edit, () => {})
    expect(result.failed).toEqual(['#X05'])
  })
})

describe('leitura dos ajustes', () => {
  it('só ajustes: não pede eixos e relata o grupo que faltou', async () => {
    const fake = ecu((command, line) => (command === '#X01' ? null : line))
    const file = await readMap(fake.ask, [], () => {}, ['acceleration', 'rpm'])
    expect(fake.sent).toEqual(['#X05', '#X02', '#X01'])
    expect(Object.keys(file.settings!)).toEqual(['acceleration'])
    expect(file.incompleteSettings).toEqual(['rpm'])
    expect(file.rpmBreakpoints).toEqual([])
  })
})

describe('leitura de uma seção', () => {
  it('Combustível pede só `#X02` e só ele entra', async () => {
    const fake = ecu()
    const file = await readMap(fake.ask, [], () => {}, ['fuel'])
    expect(fake.sent).toEqual(['#X02'])
    expect(Object.keys(file.settings!)).toEqual(['fuel'])
    expect(file.incompleteSettings).toEqual([])
  })
})

describe('gravar tudo', () => {
  const request = {
    axes: { rpmBreakpoints: [1000], mapBreakpoints: [100] },
    tables: { ve: [[500]] },
    settings: edit,
  }

  it('sem uma linha de ajuste, nem os eixos são gravados', async () => {
    const fake = ecu((command, line) => (command === '#X02' ? null : line))
    await expect(writeMap(fake.ask, request, () => {})).rejects.toThrow('#X02')
    expect(fake.writes()).toEqual([])
  })

  it('confere os ajustes antes e os grava depois das tabelas', async () => {
    const fake = ecu()
    const result = await writeMap(fake.ask, request, () => {})
    expect(fake.writes().map(code)).toEqual(['#I20', '#I21', '#F01', '#X05'])
    expect(result.settings?.failed).toEqual([])
  })
})

describe('curvas de compensação na ECU', () => {
  const F40 = '#F40;1422;1157;993;862;753;595;567;530;90;100;110;120;130;140;150;160'
  const groups = groupsFromLines(linesFromCsv([F40]))

  function curveEcu() {
    const fake = ecu((command, line) => line ?? (command === '#F40' ? F40 : null))
    fake.ram.set('#F40', F40)
    return fake
  }

  it('ler uma curva pede só a linha dela, sem eixos', async () => {
    const fake = curveEcu()
    const reading = await readMap(fake.ask, [], () => {}, ['deadTime'])
    expect(fake.sent).toEqual(['#F40'])
    expect(reading.settings).toEqual(groups)
    expect(reading.rpmBreakpoints).toEqual([])
  })

  it('gravar uma curva muda só a linha dela', async () => {
    const fake = curveEcu()
    const result = await writeSettings(fake.ask, { deadTime: { ...groups.deadTime!, deadTimeV0: 1427 } }, () => {})
    expect(fake.writes()).toEqual([F40.replace(';1422;', ';1427;')])
    expect(new Set(fake.sent.map(code))).toEqual(new Set(['#F40']))
    expect(result.failed).toEqual([])
    expect(fake.sent).not.toContain('#D04')
  })
})
