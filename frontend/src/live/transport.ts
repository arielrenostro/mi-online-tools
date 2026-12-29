/** O canal até a ponte: WebSocket real ou simulador, com a mesma interface. */
export interface TransportHandlers {
  onOpen(): void
  onText(text: string): void
  onBinary(data: Uint8Array): void
  /** Chamado uma vez quando o canal fecha ou não abre. */
  onClose(code: number): void
}

export interface Transport {
  sendText(text: string): void
  sendBinary(data: Uint8Array): void
  close(): void
}

export type TransportFactory = (handlers: TransportHandlers) => Transport

export function webSocketTransport(url: string): TransportFactory {
  return (handlers) => {
    const socket = new WebSocket(url)
    socket.binaryType = 'arraybuffer'
    socket.onopen = () => handlers.onOpen()
    socket.onmessage = (event) => {
      if (typeof event.data === 'string') handlers.onText(event.data)
      else handlers.onBinary(new Uint8Array(event.data as ArrayBuffer))
    }
    socket.onclose = (event) => handlers.onClose(event.code)
    return {
      sendText:   (text) => { if (socket.readyState === WebSocket.OPEN) socket.send(text) },
      sendBinary: (data) => { if (socket.readyState === WebSocket.OPEN) socket.send(data) },
      close:      () => socket.close(),
    }
  }
}
