import { describe, expect, it } from 'vitest'
import demoLog from '@/live/simulator/demoLog.csv?raw'
import { decodeFrame } from '@/live/master/decodeFrame'
import { logToCycles } from '@/live/simulator/frames'
import { parseDatalogText } from '@/parsers/datalogParser'
import { CSV_HEADER, createFramePairer, recordingFileName } from './csv'

const [d01, d02] = logToCycles(demoLog)[0].data.trim().split('\n')
const AT = 1788734402366

describe('cabeçalho', () => {
  it('tem as 36 colunas do app Android', () => {
    expect(CSV_HEADER.split(';')).toHaveLength(36)
    expect(CSV_HEADER.startsWith('Timestamp;Event;Mess 1;RPM;MAP;Boost;')).toBe(true)
    expect(CSV_HEADER.endsWith(';ACC %;ACP %;dACC %;0;0')).toBe(true)
  })
})

describe('pareamento', () => {
  it('forma a linha quando o #D02 chega', () => {
    const pairer = createFramePairer()
    expect(pairer.push(d01, AT - 5)).toBeNull()
    expect(pairer.push(d02, AT)).toBe(`${AT};;${d01};${d02}`)
  })

  it('descarta quadro sem par', () => {
    const pairer = createFramePairer()
    expect(pairer.push(d02, AT)).toBeNull()
    pairer.push(d01, AT)
    pairer.push(d02, AT)
    expect(pairer.push(d02, AT)).toBeNull()
    pairer.push(d01, AT)
    pairer.reset()
    expect(pairer.push(d02, AT)).toBeNull()
  })

  it('usa o último #D01', () => {
    const pairer = createFramePairer()
    const newer = d01.replace('#D01;1161;', '#D01;2222;')
    pairer.push(d01, AT)
    pairer.push(newer, AT)
    expect(pairer.push(d02, AT)).toBe(`${AT};;${newer};${d02}`)
  })
})

describe('nome do arquivo', () => {
  const at = new Date(2026, 11, 29, 18, 42, 5).getTime()
  const name = 'master_android_log_file_20261229_184205'

  it('segue o padrão do Android', () => {
    expect(recordingFileName(at, false, [])).toBe(`${name}.csv`)
    expect(recordingFileName(at, true, [])).toBe(`${name}_simulador.csv`)
  })

  it('ganha sufixo numérico se o nome já existe', () => {
    expect(recordingFileName(at, false, [`${name}.csv`])).toBe(`${name}_1.csv`)
    expect(recordingFileName(at, false, [`${name}.csv`, `${name}_1.csv`])).toBe(`${name}_2.csv`)
  })
})

describe('ida e volta', () => {
  it('o arquivo gravado é lido pelo parser do app sem perder linha', () => {
    const pairer = createFramePairer()
    const cycles = logToCycles(demoLog)
    // Como ao vivo: só quadros que o `decodeFrame` aceita chegam ao gravador (o log tem 2 cortados).
    const rows = cycles.flatMap((c, i) => c.data.trim().split('\n')
      .filter(line => decodeFrame(line) !== null)
      .map(line => pairer.push(line, AT + i * 100))
      .filter(row => row !== null))
    const model = parseDatalogText([CSV_HEADER, ...rows, ''].join('\n'), 'x.csv', 'h')
    expect(rows).toHaveLength(cycles.length - 2)
    expect(model.rows).toHaveLength(rows.length)
    expect(model.rows[0]['RPM']).toBe(1161)
  })
})
