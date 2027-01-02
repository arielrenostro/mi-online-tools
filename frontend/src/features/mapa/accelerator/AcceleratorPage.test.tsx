import { describe, expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { useMapStore } from '@/store/mapStore'
import { pedalKey } from '@/utils/mapSettings'
import { AcceleratorPage } from './AcceleratorPage'

vi.mock('@/persistence/mapPersistence', () => ({ updateEditSettings: vi.fn(), saveMap: vi.fn() }))
vi.mock('../MapToolbar', () => ({ MapToolbar: () => <div role="toolbar" /> }))
vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => {} })

describe('aba Acelerador', () => {
  it('sem nada carregado: uma barra, os dois modos e o pedal fixo', () => {
    const html = renderToStaticMarkup(<AcceleratorPage />)
    expect(html.match(/role="toolbar"/g)).toHaveLength(1)
    expect([...html.matchAll(/<h3[^>]*>([^<]*)<\/h3>/g)].map(m => m[1]))
      .toEqual(['Resposta do pedal - Modo 1', 'Resposta do pedal - Modo 2'])
    expect(html.match(/<tr>/g)).toHaveLength(18) // dois cabeçalhos e 8 pontos cada
    expect(html).toContain('>57<')
    expect(useMapStore.getState().editSettings.pedal).toBeUndefined()
  })

  it('um histórico só para os dois modos', () => {
    const { updateSettings, undoSettings } = useMapStore.getState()
    updateSettings('pedal', {})
    expect(useMapStore.getState().editSettings.pedal).toBeUndefined()
    updateSettings('pedal', { [pedalKey(0, 3)]: 20 })
    useMapStore.getState().updateSettings('pedal', { [pedalKey(1, 3)]: 60 })
    undoSettings('pedal')
    expect(useMapStore.getState().editSettings.pedal).toMatchObject({ [pedalKey(0, 3)]: 20, [pedalKey(1, 3)]: 42 })
  })
})
