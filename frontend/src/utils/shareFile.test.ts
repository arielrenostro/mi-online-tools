import { describe, expect, it, vi } from 'vitest'
import { shareFile } from './shareFile'

const file = new File(['a;b\n'], 'x.csv', { type: 'text/csv' })

function env({ can = true, reject }: { can?: boolean; reject?: string } = {}) {
  const share = vi.fn(async () => { if (reject) throw Object.assign(new Error(reject), { name: reject }) })
  const download = vi.fn()
  return { share, download, env: { navigator: { share, canShare: () => can }, download } }
}

describe('shareFile', () => {
  it('abre o menu de compartilhar', async () => {
    const t = env()
    expect(await shareFile(file, t.env)).toBe('shared')
    expect(t.share).toHaveBeenCalledWith({ files: [file] })
    expect(t.download).not.toHaveBeenCalled()
  })

  it('baixa quando o navegador não compartilha arquivos', async () => {
    const t = env({ can: false })
    expect(await shareFile(file, t.env)).toBe('downloaded')
    expect(t.download).toHaveBeenCalledWith(file)
    const none = vi.fn()
    expect(await shareFile(file, { navigator: {} as never, download: none })).toBe('downloaded')
  })

  it('não baixa se o usuário fecha o menu', async () => {
    const t = env({ reject: 'AbortError' })
    expect(await shareFile(file, t.env)).toBe('cancelled')
    expect(t.download).not.toHaveBeenCalled()
  })

  it('pede outro toque quando o navegador recusa por demora', async () => {
    const t = env({ reject: 'NotAllowedError' })
    expect(await shareFile(file, t.env)).toBe('retry')
    expect(t.download).not.toHaveBeenCalled()
  })

  it('baixa se o compartilhar é recusado de novo com o arquivo já pronto', async () => {
    const t = env({ reject: 'NotAllowedError' })
    expect(await shareFile(file, t.env, true)).toBe('downloaded')
    expect(t.download).toHaveBeenCalledWith(file)
  })

  it('baixa em outros erros', async () => {
    const t = env({ reject: 'DataError' })
    expect(await shareFile(file, t.env)).toBe('downloaded')
  })
})
