import { describe, expect, it } from 'vitest'
import { previewRatio } from './preview'

describe('proporção da prévia', () => {
  it('segue a orientação do painel, não a do aparelho', () => {
    expect(previewRatio('PORTRAIT', 800, 400)).toBe(0.5)
    expect(previewRatio('LANDSCAPE', 400, 800)).toBe(2)
    expect(previewRatio('LANDSCAPE', 800, 400)).toBe(2)
  })
})
