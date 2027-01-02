import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import demoLog from './demoLog.csv?raw'
import { DEFAULT_CYCLE_MS, logToCycles } from './frames'
import { SIM_MASTER, SIM_PIN, SIM_STEP_MS, simulatorTransport } from './simulatorTransport'
import { createBridgeClient } from '../bridgeClient'

const row = (ts: string) => `${ts};;#D01;1;2;#D02;3;4`

describe('logToCycles', () => {
  it('segue o intervalo da coluna Timestamp', () => {
    const cycles = logToCycles([row('1000'), row('1123'), row('1218')].join('\n'))
    expect(cycles.map(c => c.delayMs)).toEqual([DEFAULT_CYCLE_MS, 123, 95])
    expect(cycles[0].data).toBe('#D01;1;2\n#D02;3;4\n')
  })

  it('usa 100 ms quando o log não tem Timestamp', () => {
    const csv = 'Mess 1;RPM;Mess 2;CLT\n#D01;1;#D02;3\n#D01;1;#D02;3'
    expect(logToCycles(csv).map(c => c.delayMs)).toEqual([100, 100])
  })

  it('lê o log de demonstração inteiro', () => {
    const cycles = logToCycles(demoLog)
    expect(cycles.length).toBeGreaterThan(1000)
    expect(cycles[0].data.split('\n')[0].split(';')).toHaveLength(17)
  })
})

describe('simulador', () => {
  beforeEach(() => { vi.useFakeTimers() })
  afterEach(() => { vi.useRealTimers() })

  function setup() {
    const client = createBridgeClient(simulatorTransport(logToCycles([row('1'), row('101')].join('\n'))))
    let received = ''
    client.onData(d => { received += new TextDecoder().decode(d) })
    const run = (ms: number) => vi.advanceTimersByTime(ms)
    const send = (text: string) => { client.send(new TextEncoder().encode(text)); run(10) }
    client.start()
    run(100)
    return { client, run, send, received: () => received }
  }

  it('pulando para conectado, dispensa busca e PIN e só volta a pedi-lo depois de "Esquecer"', () => {
    const client = createBridgeClient(simulatorTransport(logToCycles(row('1')), { connected: true }))
    const run = (ms: number) => vi.advanceTimersByTime(ms)
    const state = () => client.getSnapshot().bridge?.state
    client.start()
    run(100)
    expect(client.getSnapshot().bridge).toMatchObject({ state: 'connected', device: SIM_MASTER })

    client.disconnect()
    run(10)
    expect(state()).toBe('idle')
    client.connect(SIM_MASTER.address)
    run(SIM_STEP_MS * 2)
    expect(state()).toBe('connected')

    client.forget()
    run(10)
    client.connect(SIM_MASTER.address)
    run(SIM_STEP_MS * 2)
    expect(state()).toBe('pairing')
    client.cancel()
  })

  it('vai da busca até os bytes da Master chegarem', () => {
    const { client, run, send, received } = setup()
    client.scan()
    run(SIM_STEP_MS * 5)
    expect(client.getSnapshot().devices).toHaveLength(3)
    expect(client.getSnapshot().devices[0].address).toBe(SIM_MASTER.address)
    client.connect(SIM_MASTER.address)
    run(SIM_STEP_MS * 2)
    expect(client.getSnapshot().pairing?.kind).toBe('pin')
    client.replyPairing(true, SIM_PIN)
    run(SIM_STEP_MS * 2)
    expect(client.getSnapshot().bridge?.state).toBe('connected')
    send('#D50\n')
    expect(received()).toBe('#D50;ME7.4.4\n')
    send('#D01\n')
    run(500)
    expect(received()).toContain('#D01;1;2\n#D02;3;4\n')
    send('#D00\n')
    const length = received().length
    run(2000)
    expect(received()).toHaveLength(length)
  })

  it('guarda a fase escrita e ecoa o bloco', () => {
    const { client, run, send, received } = setup()
    client.connect(SIM_MASTER.address)
    run(SIM_STEP_MS * 2)
    client.replyPairing(true, SIM_PIN)
    run(SIM_STEP_MS * 2)
    send('#X02\n')
    const original = received()
    expect(original.trim().split(';')).toHaveLength(17)
    const fields = original.trim().split(';')
    fields[12] = '1'
    const written = `${fields.join(';')}\n`
    send(written)
    expect(received()).toBe(original + written)
    send('#X02\n')
    expect(received()).toBe(original + written + written)
  })

  it('recusa o PIN errado', () => {
    const { client, run } = setup()
    client.connect(SIM_MASTER.address)
    run(SIM_STEP_MS * 2)
    client.replyPairing(true, '0000')
    run(100)
    expect(client.getSnapshot()).toMatchObject({ errorCode: 'pairing_failed' })
    expect(client.getSnapshot().bridge?.state).toBe('idle')
  })

  it('disconnect para o envio e volta a idle', () => {
    const { client, run } = setup()
    client.connect(SIM_MASTER.address)
    run(SIM_STEP_MS * 2)
    client.disconnect()
    run(SIM_STEP_MS * 3)
    expect(client.getSnapshot().bridge?.state).toBe('idle')
    expect(client.getSnapshot().pairing).toBeNull()
  })
})

describe('ajustes no simulador', () => {
  beforeEach(() => { vi.useFakeTimers() })
  afterEach(() => { vi.useRealTimers() })

  it('responde as três linhas e a fase escrita sobrevive em #X02', () => {
    const client = createBridgeClient(simulatorTransport(logToCycles(row('1')), { connected: true }))
    let received = ''
    client.onData(d => { received += new TextDecoder().decode(d) })
    const send = (text: string) => {
      received = ''
      client.send(new TextEncoder().encode(`${text}\n`))
      vi.advanceTimersByTime(10)
      return received.trim()
    }
    client.start()
    vi.advanceTimersByTime(100)

    expect(send('#X01').split(';')).toHaveLength(17)
    expect(send('#X05').split(';')).toHaveLength(17)
    const fields = send('#X02').split(';')
    fields[12] = '1'
    expect(send(fields.join(';'))).toBe(fields.join(';'))
    expect(send('#X02').split(';')[12]).toBe('1')
  })
})

describe('compensações no simulador', () => {
  beforeEach(() => { vi.useFakeTimers() })
  afterEach(() => { vi.useRealTimers() })

  it('responde as sete linhas, guarda e ecoa o que é escrito', () => {
    const client = createBridgeClient(simulatorTransport(logToCycles(row('1')), { connected: true }))
    let received = ''
    client.onData(d => { received += new TextDecoder().decode(d) })
    client.start()
    vi.advanceTimersByTime(100)
    const send = (line: string) => {
      received = ''
      client.send(new TextEncoder().encode(`${line}\n`))
      vi.advanceTimersByTime(10)
      return received.trim()
    }
    for (const code of ['#F30', '#F31', '#F32', '#F40', '#I30', '#I31', '#I40']) {
      expect(send(code).split(';')).toHaveLength(17)
    }
    const changed = send('#F30').replace(';135;', ';138;')
    expect(send(changed)).toBe(changed)
    expect(send('#F30')).toBe(changed)
  })
})

describe('velocidades por marcha no simulador', () => {
  beforeEach(() => { vi.useFakeTimers() })
  afterEach(() => { vi.useRealTimers() })

  it('responde a #G02 do mapa de exemplo, guarda e ecoa o que é escrito', () => {
    const client = createBridgeClient(simulatorTransport(logToCycles(row('1')), { connected: true }))
    let received = ''
    client.onData(d => { received += new TextDecoder().decode(d) })
    client.start()
    vi.advanceTimersByTime(100)
    const send = (line: string) => {
      received = ''
      client.send(new TextEncoder().encode(`${line}\n`))
      vi.advanceTimersByTime(10)
      return received.trim()
    }
    expect(send('#G02')).toBe('#G02;20;39;57;75;95;0;0;0;100;100;100;100;100;100;0;0')
    const changed = send('#G02').replace('#G02;20;', '#G02;22;')
    expect(send(changed)).toBe(changed)
    expect(send('#G02')).toBe(changed)
  })
})

describe('malha lambda no simulador', () => {
  beforeEach(() => { vi.useFakeTimers() })
  afterEach(() => { vi.useRealTimers() })

  it.each(['#D05', '#D06'])('ecoa %s', (command) => {
    const client = createBridgeClient(simulatorTransport(logToCycles(row('1')), { connected: true }))
    let received = ''
    client.onData(d => { received += new TextDecoder().decode(d) })
    client.start()
    vi.advanceTimersByTime(100)
    client.send(new TextEncoder().encode(`${command}\n`))
    vi.advanceTimersByTime(10)
    expect(received).toBe(`${command}\n`)
  })
})
