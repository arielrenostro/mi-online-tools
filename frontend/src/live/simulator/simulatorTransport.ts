import demoLog from './demoLog.csv?raw'
import demoMap from './demoMap.csv?raw'
import { logToCycles, type SimCycle } from './frames'
import { SIM_PIN } from '../simPin'
import type { BridgeDevice, BridgeStateName } from '../protocol'
import type { TransportFactory } from '../transport'

export { SIM_PIN }
export const SIM_STEP_MS = 400
export const SIM_MASTER: BridgeDevice = { address: '00:11:22:33:44:55', name: 'Master Injection (simulada)', rssi: -48 }
/** Linhas do mapa de exemplo, por prefixo (`#I20`, `#F01`…). */
const SIM_MAP = new Map(demoMap.trim().split('\n').map(line => [line.split(';')[0], line]))
const SIM_X02 = '#X02;940;670;6;0;117;8000;6100;6300;5;2000;1750;0;1960;2;100;2'
export const SIM_DEVICES: BridgeDevice[] = [
  { address: 'AA:BB:CC:00:00:01', name: 'Fone de ouvido', rssi: -71 },
  SIM_MASTER,
  { address: 'AA:BB:CC:00:00:02', rssi: -83 },
]

/**
 * Faz o papel do ESP32 (ADR 0001) e, pelos quadros binários, o da Master (`#D50`, `#D01`, `#D00`, `#X02`, os ajustes `#X01`/`#X05`/`#G02`, a leitura e a gravação do mapa, `#D04` e a malha lambda `#D05`/`#D06`).
 * O pareamento vale enquanto esta fábrica existir, como o vínculo salvo na placa.
 * `connected` pula busca e pareamento: já nasce ligado à Master simulada.
 */
export function simulatorTransport(
  cycles: SimCycle[] = logToCycles(demoLog),
  { connected = false }: { connected?: boolean } = {},
): TransportFactory {
  let state: BridgeStateName = connected ? 'connected' : 'idle'
  let device: BridgeDevice | undefined = connected ? SIM_MASTER : undefined
  let paired = connected
  let parameters = SIM_X02
  /** A RAM simulada: o mapa de exemplo, com o que for gravado. */
  const map = new Map(SIM_MAP)

  return (handlers) => {
    const timers = new Set<ReturnType<typeof setTimeout>>()
    let streamTimer: ReturnType<typeof setTimeout> | undefined
    let cycle = 0
    let input = ''
    let closed = false

    const later = (ms: number, fn: () => void) => {
      const timer = setTimeout(() => { timers.delete(timer); if (!closed) fn() }, ms)
      timers.add(timer)
    }
    const emit = (event: object) => handlers.onText(JSON.stringify(event))
    const emitState = () => emit({ type: 'state', version: 1, state, ...(device && { device }) })
    const setState = (next: BridgeStateName) => { state = next; emitState() }
    const error = (code: string) => emit({ type: 'error', code, message: 'simulador' })
    const pairRequest = () => emit({ type: 'pair_request', kind: 'pin', address: device!.address, timeout_ms: 60000 })
    const stopStream = () => { clearTimeout(streamTimer); streamTimer = undefined }
    const bytes = (text: string) => handlers.onBinary(new TextEncoder().encode(text))

    function stream() {
      if (closed || state !== 'connected' || cycles.length === 0) return
      const next = cycles[cycle++ % cycles.length]
      streamTimer = setTimeout(() => {
        if (closed || state !== 'connected') return
        bytes(next.data)
        stream()
      }, next.delayMs)
    }

    function toIdle(code?: string) {
      stopStream()
      device = undefined
      if (code) error(code)
      setState('idle')
    }

    function finishConnection() {
      setState('connecting')
      later(SIM_STEP_MS, () => setState('connected'))
    }

    function onCommand(message: { type: string; address?: string; accept?: boolean; pin?: string }) {
      switch (message.type) {
        case 'get_state':
          emitState()
          if (state === 'pairing') pairRequest()
          return
        case 'scan':
          if (state !== 'idle') return error('invalid_state')
          setState('scanning')
          SIM_DEVICES.forEach((found, i) => later(SIM_STEP_MS * (i + 1), () => emit({ type: 'scan_result', ...found })))
          later(SIM_STEP_MS * (SIM_DEVICES.length + 1), () => { emit({ type: 'scan_done' }); setState('idle') })
          return
        case 'connect': {
          if (state !== 'idle') return error('invalid_state')
          device = SIM_DEVICES.find(d => d.address === message.address) ?? { address: message.address! }
          setState('connecting')
          later(SIM_STEP_MS, () => {
            if (device?.address !== SIM_MASTER.address) return toIdle('spp_not_found')
            if (paired) return setState('connected')
            setState('pairing')
            pairRequest()
          })
          return
        }
        case 'pair_reply':
          if (state !== 'pairing') return error('invalid_state')
          if (!message.accept) return toIdle('pairing_rejected')
          if (message.pin !== SIM_PIN) return toIdle('pairing_failed')
          paired = true
          return finishConnection()
        case 'disconnect':
          if (state === 'idle' || state === 'scanning') return error('invalid_state')
          timers.forEach(clearTimeout)
          return toIdle()
        case 'forget':
          timers.forEach(clearTimeout)
          paired = false
          return toIdle()
      }
    }

    function onMasterLine(line: string) {
      if (line === '#D50') bytes('#D50;ME7.4.4\n')
      else if (line === '#D01' && streamTimer === undefined) stream()
      else if (line === '#D00') stopStream()
      else if (map.has(line)) bytes(`${map.get(line)}\n`)
      else if (map.has(line.split(';')[0])) { map.set(line.split(';')[0], line); bytes(`${line}\n`) } // a ECU ecoa a escrita
      else if (line === '#D04' || line === '#D05' || line === '#D06') bytes(`${line}\n`) // comandos sem valores: eco
      else if (line === '#X02') bytes(`${parameters}\n`)
      else if (line.startsWith('#X02;')) { parameters = line; bytes(`${parameters}\n`) } // a ECU ecoa a escrita
    }

    later(50, () => {
      handlers.onOpen()
      emitState()
      if (state === 'pairing') pairRequest()
    })

    return {
      sendText: (text) => later(0, () => onCommand(JSON.parse(text))),
      sendBinary: (data) => later(0, () => {
        if (state !== 'connected') return error('not_connected')
        const lines = (input + new TextDecoder().decode(data)).split('\n')
        input = lines.pop()!
        lines.forEach(onMasterLine)
      }),
      close: () => {
        closed = true
        stopStream()
        timers.forEach(clearTimeout)
      },
    }
  }
}
