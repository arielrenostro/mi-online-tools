import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { parseDatalogText } from '@/parsers/datalogParser'
import demoLog from '@/live/simulator/demoLog.csv?raw'
import { logToCycles } from '@/live/simulator/frames'
import { getDisplayRows } from '@/signals/displayRows'
import { useConstantsStore } from '@/store/constantsStore'
import type { DatalogRow } from '@/types/datalog'
import type { EnginePhaseState } from './phase'
import { decodeFrame } from './decodeFrame'
import { ANSWER_TIMEOUT_MS, SETTLE_MS } from './exchange'
import { createLineSplitter } from './lines'
import { withDerived } from './liveValues'
import { createMasterSession, IDENTIFY_RETRY_MS, IDENTIFY_TIMEOUT_MS, STALL_TIMEOUT_MS, type MasterStatus } from './session'

const X02_NEG = '#X02;600;400;6;0;117;8000;6100;6300;5;2000;1750;0;1960;2;100;2'
const D01 = '#D01;1161;40;104;32;26;973;169;3;513;14;0;0010;1000;1101;00;175'
const D02 = '#D02;142;366;329;1030;344;19;1;1000;1019;1170;100;7;638;5001;0;3'
const bytes = (text: string) => new TextEncoder().encode(text)

const HEADER = 'Timestamp;Event;Mess 1;RPM;MAP;Boost;Load %;Idle;Lambda 1;Inj. Pulse;Inj. Utiliz.;VE Value;Ign. Adv.;Knock;A/C Input;Start Input;Outputs 1;Outputs 2;Lambda 2;Mess 2;Batt Volt.;CLT;IAT;Inj. DT;Ign. Dwell;KM/H;Lambda Loop;Lambda Target;Lambda Corr;Strobo Angle;Turbo Target;ACC %;ACP %;dACC %;0;0'

describe('createLineSplitter', () => {
  it('entrega cada linha uma vez, venha partida ou junta', () => {
    const lines: string[] = []
    const splitter = createLineSplitter(line => lines.push(line))
    splitter.push(bytes('#D0'))
    splitter.push(bytes('1;a\r\n#D02;b\n#D0'))
    splitter.push(bytes('3\n'))
    expect(lines).toEqual(['#D01;a', '#D02;b', '#D03'])
  })
})

describe('decodeFrame', () => {
  it('converte só os sinais do quadro', () => {
    expect(decodeFrame(D01)).toMatchObject({ RPM: 1161, MAP: 40, Load: 32, Knock: 0, 'Pressão Óleo': 1.75 })
    expect(decodeFrame(D01)).not.toHaveProperty('CLT')
    expect(decodeFrame(D02)).toMatchObject({ CLT: 93, IAT: 56, Marcha: 3 })
  })

  it('descarta o quadro inteiro por um campo inválido ou pela contagem de campos', () => {
    expect(decodeFrame(D01.replace(';40;', ';4x;'))).toBeNull()
    expect(decodeFrame(D01.replace(';40;', ';;'))).toBeNull()
    expect(decodeFrame(`${D01};9`)).toBeNull()
    expect(decodeFrame(D01 + D02)).toBeNull()
    expect(decodeFrame('#D03;1;2;3')).toBeNull()
  })
})

describe('valores ao vivo', () => {
  it('dão o mesmo que o datalog para o log inteiro', () => {
    const constants = useConstantsStore.getState().values
    const model = parseDatalogText(`${HEADER}\n${demoLog}`, 'demo.csv', 'h')
    const datalog = getDisplayRows(
      [{ hash: 'h', filename: 'demo.csv', model, enabled: true, duration_ms: model.duration_ms }], constants,
    )
    const frames = logToCycles(demoLog).map(cycle => cycle.data.trim().split('\n').map(decodeFrame))
    // O log de demonstração tem duas linhas truncadas: ao vivo o quadro inteiro que sobra ainda vale.
    const complete = frames.filter(pair => pair.every(frame => frame !== null))
    expect(frames.length - complete.length).toBe(2)
    const live = complete.map(([d01, d02]) => withDerived({ ...d01!, ...d02! }, constants))
    expect(live).toHaveLength(datalog.length)
    live.forEach((row, i) => {
      const expected = Object.fromEntries(Object.entries(datalog[i]).filter(([, v]) => Number.isFinite(v)))
      expect(row).toEqual({ ...expected, timestamp_ms: 0 })
    })
  })

  it('omite o derivado até chegarem todas as entradas', () => {
    const constants = useConstantsStore.getState().values
    const onlyPrimary = withDerived(decodeFrame(D01)!, constants)
    expect(onlyPrimary).not.toHaveProperty('Potência')
    expect(onlyPrimary).not.toHaveProperty('VE Lambda')
    const both = withDerived({ ...decodeFrame(D01)!, ...decodeFrame(D02)! }, constants)
    expect(both['Potência']).toBeGreaterThan(0)
  })
})

describe('createMasterSession', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  function setup() {
    const sent: string[] = []
    const frames: DatalogRow[] = []
    const lines: string[] = []
    let status!: MasterStatus
    let engine!: EnginePhaseState
    const session = createMasterSession({
      send:     data => sent.push(new TextDecoder().decode(data).trim()),
      onFrame:  (frame, line) => { frames.push(frame); lines.push(line) },
      onStatus: next => { status = next },
      onPhase:  next => { engine = next },
    })
    const receive = (line: string) => session.feed(bytes(`${line}\n`))
    /** A leitura da fase entra na fila, que para a transmissão antes. */
    const settle = () => vi.advanceTimersByTimeAsync(SETTLE_MS)
    return { settle, session, sent, frames, lines, receive, status: () => status, engine: () => engine }
  }

  it('entrega junto a linha crua de cada quadro válido', () => {
    const t = setup()
    t.session.start()
    t.receive(D01)
    t.receive(`${D01};9`)
    expect(t.lines).toEqual([D01])
  })

  it('pede a transmissão assim que a ECU se identifica e lê a fase com ela parada', async () => {
    const t = setup()
    t.session.start()
    expect(t.sent).toEqual(['#D50'])
    t.receive('#D50;ME7.4.4')
    expect(t.status()).toEqual({ phase: 'streaming', noData: false, ecu: 'ME7.4.4', busy: true })
    await t.settle()
    t.receive(X02_NEG)
    await t.settle()
    expect(t.sent).toEqual(['#D50', '#D01', '#D00', '#X02', '#D01'])
    expect(t.status().busy).toBe(false)
    t.receive(D02)
    expect(t.frames).toHaveLength(1)
  })

  it('sem resposta, tenta de novo', () => {
    const t = setup()
    t.session.start()
    vi.advanceTimersByTime(IDENTIFY_TIMEOUT_MS)
    expect(t.status().noData).toBe(true)
    vi.advanceTimersByTime(IDENTIFY_RETRY_MS)
    expect(t.sent).toEqual(['#D50', '#D50'])
  })

  it('no silêncio, avisa e refaz o handshake; um quadro tira o aviso', async () => {
    const t = setup()
    t.session.start()
    t.receive('#D50;ME7.4.4')
    await t.settle()
    t.receive(X02_NEG)
    await vi.advanceTimersByTimeAsync(0)
    vi.advanceTimersByTime(STALL_TIMEOUT_MS - 1)
    t.receive(D01)
    vi.advanceTimersByTime(STALL_TIMEOUT_MS - 1)
    expect(t.status().noData).toBe(false)
    vi.advanceTimersByTime(1)
    expect(t.status()).toMatchObject({ noData: true, phase: 'identifying' })
    expect(t.sent[t.sent.length - 1]).toBe('#D50')
    t.receive(D01)
    expect(t.status().noData).toBe(false)
  })

  it('uma troca demorada não refaz o handshake', async () => {
    const t = setup()
    t.session.start()
    t.receive('#D50;ME7.4.4')
    await t.settle()
    t.receive(X02_NEG)
    await t.settle()
    const answer = t.session.exchange(async ask => [await ask('#F01'), await ask('#F02')])
    // Duas perguntas sem resposta: mais tempo que o vigia de silêncio.
    await vi.advanceTimersByTimeAsync(SETTLE_MS + ANSWER_TIMEOUT_MS * 2)
    expect(await answer).toEqual([null, null])
    expect(t.status()).toMatchObject({ phase: 'streaming', noData: false, busy: false })
    expect(t.sent.filter(c => c === '#D50')).toHaveLength(1)
  })

  it('ao parar, envia #D00 e não volta a enviar nada', async () => {
    const t = setup()
    t.session.start()
    t.receive('#D50;ME7.4.4')
    t.session.halt()
    t.receive(D01)
    await vi.advanceTimersByTimeAsync(60_000)
    expect(t.sent).toEqual(['#D50', '#D01', '#D00', '#D00'])
    expect(t.frames).toHaveLength(0)
  })

  const X02 = X02_NEG

  it('mostra a fase lida e a esquece quando os dados param ou a conexão acaba', async () => {
    const t = setup()
    t.session.start()
    t.receive('#D50;ME7.4.4')
    await t.settle()
    t.receive(X02)
    expect(t.engine().value).toBe(0)
    await vi.advanceTimersByTimeAsync(STALL_TIMEOUT_MS)
    expect(t.engine().value).toBeNull()
    t.receive('#D50;ME7.4.4')
    await t.settle()
    expect(t.sent[t.sent.length - 1]).toBe('#X02')
    t.receive(X02)
    t.session.end()
    expect(t.engine().value).toBeNull()
  })

  it('abandona a troca ao parar, sem gravar', async () => {
    const t = setup()
    t.session.start()
    t.receive('#D50;ME7.4.4')
    await t.settle()
    t.receive(X02)
    await t.settle()
    t.session.invertPhase(1)
    await t.settle()
    t.session.halt()
    t.receive(X02)
    t.receive(X02)
    await t.settle()
    expect(t.sent).toEqual(['#D50', '#D01', '#D00', '#X02', '#D01', '#D00', '#X02', '#D00'])
  })

  it('não lê nem inverte fora da transmissão', () => {
    const t = setup()
    t.session.start()
    t.session.readPhase()
    t.session.invertPhase(1)
    expect(t.sent).toEqual(['#D50'])
  })
})
