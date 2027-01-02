import { describe, expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { MotorPage, MotorSection } from './MotorPage'

// A barra tem os próprios stores; aqui interessam as seções.
// O render estático não vê o estado dos stores: a origem da seção é trocada aqui.
const ref = vi.hoisted(() => ({ source: null as 'file' | 'ecu' | null }))
vi.mock('./useSettings', async importOriginal => {
  const real = await importOriginal<typeof import('./useSettings')>()
  return { useSettings: (...args: Parameters<typeof real.useSettings>) => {
    const settings = real.useSettings(...args)
    return { ...settings, source: ref.source ?? settings.source }
  } }
})
vi.mock('../MapToolbar', () => ({ MapToolbar: () => <div role="toolbar" /> }))

describe('Ajustes do motor numa tela', () => {
  it('sem nada carregado: as seis seções, na ordem, com uma barra só', () => {
    const html = renderToStaticMarkup(<MotorPage />)
    expect([...html.matchAll(/<h2[^>]*>([^<]*)<\/h2>/g)].map(m => m[1]))
      .toEqual(['Injeção', 'Partida', 'Ac. Rápida', 'Rotação', 'Sensores', 'Câmbio'])
    expect(html.match(/role="toolbar"/g)).toHaveLength(1)
    expect(html).toContain('aria-label="Aumentar Pulso base"')
    expect(html).not.toContain('Referência: ')
  })

  it('a seção não avisa quando não há referência', () => {
    expect(renderToStaticMarkup(<MotorSection group="start" toolbarSource="ecu" />)).not.toContain('Referência: ')
  })
  it('referência parcial: só a seção que a origem da barra não tem avisa', () => {
    ref.source = 'file'
    expect(renderToStaticMarkup(<MotorSection group="start" toolbarSource="ecu" />)).toContain('Referência: Arquivo')
    expect(renderToStaticMarkup(<MotorSection group="start" toolbarSource="file" />)).not.toContain('Referência: ')
    ref.source = null
  })
})
