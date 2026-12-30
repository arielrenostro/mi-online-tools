export type ShareOutcome = 'shared' | 'downloaded' | 'cancelled' | 'retry'

export function downloadFile(file: File) {
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  link.download = file.name
  link.click()
  // O Safari ainda lê o endereço depois do clique.
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}

/** Menu de compartilhar do aparelho; sem suporte a arquivos, baixa. */
export async function shareFile(
  file: File,
  env: { navigator: Pick<Navigator, 'share' | 'canShare'>; download(file: File): void } = { navigator, download: downloadFile },
  /** O arquivo já estava pronto neste toque: uma recusa não é demora. */
  prepared = false,
): Promise<ShareOutcome> {
  const data = { files: [file] }
  if (env.navigator.share && env.navigator.canShare?.(data)) {
    try {
      await env.navigator.share(data)
      return 'shared'
    } catch (err) {
      const name = (err as Error).name
      if (name === 'AbortError') return 'cancelled'
      // O toque "venceu" enquanto o arquivo era montado: com ele pronto, o próximo funciona.
      if (name === 'NotAllowedError' && !prepared) return 'retry'
    }
  }
  env.download(file)
  return 'downloaded'
}
