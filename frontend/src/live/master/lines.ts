/** Linha sem `\n` maior que isto é lixo: descartada para o buffer não crescer sem fim. */
const MAX_PENDING = 4096

/** Remonta as linhas de um fluxo de bytes cuja divisão em pedaços não tem significado. */
export function createLineSplitter(onLine: (line: string) => void) {
  const decoder = new TextDecoder()
  let pending = ''
  return {
    push(data: Uint8Array) {
      const lines = (pending + decoder.decode(data, { stream: true })).split('\n')
      pending = lines.pop()!
      if (pending.length > MAX_PENDING) pending = ''
      for (const line of lines) {
        const trimmed = line.trim()
        if (trimmed) onLine(trimmed)
      }
    },
    reset() { pending = '' },
  }
}
