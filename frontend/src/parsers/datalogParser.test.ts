import { describe, it, expect } from 'vitest'
import { parseDatalogText, PARSER_VERSION } from './datalogParser'
import { RUNTIME_SIGNAL_NAMES } from '@/signals/runtimeSignals'

const HEADER = 'RPM;MAP;Boost;Lambda 1;Lambda Target;Lambda Corr;Lambda Loop;VE Value;CLT;IAT;Inj. Utiliz.;Ign. Adv.;KM/H;Turbo Target;ACC %'
const ROW    = '2567;35;103;998;1000;1032;1;575;365;323;4;34;64;100;45'

describe('parseDatalogText', () => {
  const model = parseDatalogText(`${HEADER}\n${ROW}\n`, 'a.csv', 'sha1:x')

  it('calcula VE Lambda no parse', () => {
    expect(model.rows[0]['VE Lambda']).toBeCloseTo(59.225, 3)
    expect(model.signals).toContain('VE Lambda')
  })

  it('não calcula nem lista os sinais de runtime (dependem das constantes)', () => {
    for (const name of RUNTIME_SIGNAL_NAMES) {
      expect(model.rows[0]).not.toHaveProperty(name)
      expect(model.signals).not.toContain(name)
    }
  })

  it('lê a coluna Turbo Target como o sinal Boost Target', () => {
    expect(model.rows[0]['Boost Target']).toBe(100)
    expect(model.signals).toContain('Boost Target')
    expect(model.signals).not.toContain('Turbo Target')
    expect(model.rows[0]).not.toHaveProperty('Turbo Target')
  })

  it('deriva os deltas do alvo (medido − alvo)', () => {
    // Lambda 1 0.998, Lambda Target 1.000; Boost 103, alvo 100
    expect(model.rows[0]['Delta Lambda 1 Target']).toBeCloseTo(-0.002, 6)
    expect(model.rows[0]['Delta Boost Target']).toBe(3)
    expect(model.signals).toContain('Delta Lambda 1 Target')
    expect(model.signals).toContain('Delta Boost Target')
  })

  it('grava a versão do leitor', () => {
    expect(model.parserVersion).toBe(PARSER_VERSION)
  })
})

describe('Marcha (última coluna "0")', () => {
  // Cabeçalho real: ...;dACC %;0;0 — a marcha é a última das duas colunas "0".
  const H = `${HEADER};dACC %;0;0`

  it('lê a marcha da última coluna "0" e a lista entre os sinais', () => {
    const model = parseDatalogText(`${H}\n${ROW};5001;0;3\n${ROW};5001;0;5\n`, 'a.csv', 'sha1:x')
    expect(model.rows.map(r => r['Marcha'])).toEqual([3, 5])
    expect(model.signals).toContain('Marcha')
  })

  it('log sem a coluna importa normalmente, sem a chave nem o sinal', () => {
    const model = parseDatalogText(`${HEADER}\n${ROW}\n`, 'a.csv', 'sha1:x')
    expect(model.rows).toHaveLength(1)
    expect(model.rows[0]).not.toHaveProperty('Marcha')
    expect(model.signals).not.toContain('Marcha')
  })

  it('marcha vazia ou não numérica mantém a linha, sem Marcha', () => {
    const model = parseDatalogText(`${H}\n${ROW};5001;0;\n${ROW};5001;0;x\n${ROW};5001;0;2\n`, 'a.csv', 'sha1:x')
    expect(model.rows).toHaveLength(3)
    expect(model.rows[0]).not.toHaveProperty('Marcha')
    expect(model.rows[1]).not.toHaveProperty('Marcha')
    expect(model.rows[2]['Marcha']).toBe(2)
  })

  it('linha sem o último campo mantém a linha, sem Marcha', () => {
    const model = parseDatalogText(`${H}\n${ROW};5001;0\n`, 'a.csv', 'sha1:x')
    expect(model.rows).toHaveLength(1)
    expect(model.rows[0]).not.toHaveProperty('Marcha')
  })
})

describe('sinais de injeção, bateria e pressões', () => {
  const EXTRA_H = 'Inj. Pulse;Inj. DT;ACP %;dACC %;Batt Volt.;Lambda 2'
  const H = `${HEADER};${EXTRA_H}`
  const parse = (header: string, ...rows: string[]) =>
    parseDatalogText([header, ...rows].join('\n') + '\n', 'a.csv', 'sha1:x')

  it('converte os seis sinais para a unidade real e os lista', () => {
    const model = parse(H, `${ROW};1337;1100;734;5000;140;173`)
    const r = model.rows[0]
    expect(r['Inj. Pulse']).toBeCloseTo(13.37, 5)
    expect(r['Inj. DT']).toBeCloseTo(1.1, 5)
    expect(r['ACP']).toBe(734)
    expect(r['dACC']).toBe(0)
    expect(r['Batt Volt.']).toBeCloseTo(14.0, 5)
    expect(r['Pressão Óleo']).toBeCloseTo(1.73, 5)
    for (const s of ['Inj. Pulse', 'Inj. DT', 'ACP', 'dACC', 'Batt Volt.', 'Pressão Óleo']) {
      expect(model.signals).toContain(s)
    }
  })

  it('dACC: 5000 é zero e o sinal indica o sentido do pedal', () => {
    const model = parse(H, `${ROW};1337;1100;734;4900;140;173`, `${ROW};1337;1100;734;5100;140;173`)
    expect(model.rows.map(r => r['dACC'])).toEqual([-1, 1])
  })

  it('log sem uma das colunas importa normalmente, sem o sinal e sem afetar os demais', () => {
    const header = H.replace(';ACP %', '')
    const model = parse(header, `${ROW};1337;1100;5000;140;173`)
    expect(model.rows).toHaveLength(1)
    expect(model.rows[0]).not.toHaveProperty('ACP')
    expect(model.signals).not.toContain('ACP')
    expect(model.rows[0]['Inj. Pulse']).toBeCloseTo(13.37, 5)
    expect(model.rows[0]['dACC']).toBe(0)
  })

  it('campo não numérico mantém a linha, sem o valor daquele sinal', () => {
    const model = parse(H, `${ROW};1337;;734;5000;140;173`, `${ROW};1337;1100;734;5000;140;173`)
    expect(model.rows).toHaveLength(2)
    expect(model.rows[0]).not.toHaveProperty('Inj. DT')
    expect(model.rows[1]['Inj. DT']).toBeCloseTo(1.1, 5)
  })

  describe('Inj. Efetivo (Inj. Pulse − Inj. DT)', () => {
    it('é calculado e listado quando as duas colunas existem', () => {
      const model = parse(H, `${ROW};269;1100;734;5000;140;173`)
      expect(model.rows[0]['Inj. Efetivo']).toBeCloseTo(1.59, 5)
      expect(model.signals).toContain('Inj. Efetivo')
    })

    it('não existe quando falta a coluna Inj. DT', () => {
      const model = parse(H.replace('Inj. DT;', ''), `${ROW};269;734;5000;140;173`)
      expect(model.rows).toHaveLength(1)
      expect(model.rows[0]).not.toHaveProperty('Inj. Efetivo')
      expect(model.signals).not.toContain('Inj. Efetivo')
    })

    it('linha com Inj. Pulse inválido fica sem Inj. Efetivo mas é mantida', () => {
      const model = parse(H, `${ROW};x;1100;734;5000;140;173`, `${ROW};269;1100;734;5000;140;173`)
      expect(model.rows).toHaveLength(2)
      expect(model.rows[0]).not.toHaveProperty('Inj. Efetivo')
      expect(model.rows[1]['Inj. Efetivo']).toBeCloseTo(1.59, 5)
    })

    it('não faz clamp: Pulse menor que DT sai negativo', () => {
      const model = parse(H, `${ROW};50;1100;734;5000;140;173`)
      expect(model.rows[0]['Inj. Efetivo']).toBeCloseTo(-0.6, 5)
    })
  })
})

describe('tempo das linhas', () => {
  const TS_H = `Timestamp;${HEADER}`
  const at = (ts: number | string) => `${ts};${ROW}`
  const times = (...lines: string[]) =>
    parseDatalogText(lines.join('\n') + '\n', 'a.csv', 'sha1:x').rows.map(r => r.timestamp_ms)

  it('usa a coluna Timestamp, relativa à primeira linha válida', () => {
    const model = parseDatalogText(`${TS_H}\n${at(1778957562179)}\n${at(1778957562298)}\n${at(1778957564783)}\n`, 'a.csv', 'h')
    expect(model.rows.map(r => r.timestamp_ms)).toEqual([0, 119, 2604])
    expect(model.duration_ms).toBe(2604)
  })

  it('sem a coluna, gera de 100 em 100 ms', () => {
    expect(times(HEADER, ROW, ROW, ROW)).toEqual([0, 100, 200])
  })

  it('descarta linha com Timestamp não numérico', () => {
    expect(times(TS_H, at(5000), at('x'), at(5250))).toEqual([0, 250])
  })

  it('cabeçalho reescrito mantém o intervalo real entre os trechos', () => {
    expect(times(TS_H, at(5000), at(5100), TS_H, at(65100), at(65200))).toEqual([0, 100, 60100, 60200])
  })

  it('relógio que volta ou repete segue 100 ms após a linha anterior, preservando os intervalos seguintes', () => {
    expect(times(TS_H, at(5000), at(5120), TS_H, at(40), at(170), at(170), at(200))).toEqual([0, 120, 220, 350, 450, 480])
  })

  it('cabeçalho reescrito sem Timestamp continua de 100 em 100 ms', () => {
    expect(times(TS_H, at(5000), at(5250), HEADER, ROW, ROW)).toEqual([0, 250, 350, 450])
  })

  it('cabeçalho reescrito com Timestamp após trecho sem ele continua do tempo gerado', () => {
    expect(times(HEADER, ROW, ROW, TS_H, at(1778957562000), at(1778957562130))).toEqual([0, 100, 200, 330])
  })
})

describe('Load e Knock', () => {
  const header = 'RPM;MAP;Boost;Lambda 1;Lambda Target;Lambda Corr;Lambda Loop;VE Value;CLT;IAT;Inj. Utiliz.;Ign. Adv.;KM/H;Turbo Target;ACC %'
  const row    = '2567;35;103;998;1000;1032;1;575;365;323;4;34;64;100;45'

  it('lê as colunas quando existem', () => {
    const model = parseDatalogText(`${header};Load %;Knock\n${row};32;0`, 'a.csv', 'h')
    expect(model.rows[0]).toMatchObject({ Load: 32, Knock: 0 })
    expect(model.signals).toEqual(expect.arrayContaining(['Load', 'Knock']))
  })

  it('mantém o log e a linha sem coluna ou com valor inválido', () => {
    expect(parseDatalogText(`${header}\n${row}`, 'a.csv', 'h').signals).not.toContain('Load')
    const model = parseDatalogText(`${header};Load %;Knock\n${row};x;0`, 'a.csv', 'h')
    expect(model.rows).toHaveLength(1)
    expect(model.rows[0]).not.toHaveProperty('Load')
  })
})
