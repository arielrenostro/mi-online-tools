/** A parte da Web Serial API que o app usa; o TypeScript ainda não a traz. */

/** Serial Port Profile: o perfil Bluetooth clássico pelo qual a Master fala. */
export const SPP_UUID = '00001101-0000-1000-8000-00805f9b34fb'
export const BAUD_RATE = 115200

export interface SerialPortLike {
  readonly readable: ReadableStream<Uint8Array> | null
  readonly writable: WritableStream<Uint8Array> | null
  open(options: { baudRate: number }): Promise<void>
  close(): Promise<void>
  forget?(): Promise<void>
  /** Só portas Bluetooth trazem `bluetoothServiceClassId`. */
  getInfo(): { bluetoothServiceClassId?: number | string }
}

export interface SerialLike {
  getPorts(): Promise<SerialPortLike[]>
  requestPort(options?: { filters?: { bluetoothServiceClassId: string }[] }): Promise<SerialPortLike>
}

export type ConnectionMode = 'bridge' | 'serial'

/** `undefined` em navegador sem Web Serial (iOS, Firefox). */
export function webSerial(): SerialLike | undefined {
  return typeof navigator === 'undefined' ? undefined : (navigator as { serial?: SerialLike }).serial
}
