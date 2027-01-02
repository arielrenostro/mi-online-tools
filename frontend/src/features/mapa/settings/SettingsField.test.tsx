import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { SettingsField } from './SettingsField'
import type { Settings } from './useSettings'

const settings = (patch: Partial<Settings>): Settings => ({
  values: { dtpsConst: 150, tpsEnd: 1200 }, reference: { dtpsConst: 140, tpsEnd: 1200 },
  source: 'file', available: { file: true, ecu: false }, origin: undefined, editing: true, issues: {},
  set: () => {}, setMany: () => {}, ...patch,
})

const render = (name: string, s: Settings) => renderToStaticMarkup(<SettingsField settings={s} name={name} />)

describe('campo de ajuste', () => {
  it('mostra a unidade e a referência que difere', () => {
    const html = render('dtpsConst', settings({}))
    expect(html).toContain('us x dTPS')
    expect(html).toContain('ref 140')
  })

  it('marca o erro no próprio campo', () => {
    const html = render('tpsEnd', settings({ issues: { tpsEnd: { level: 'error', message: 'Máximo 100%' } } }))
    expect(html).toContain('aria-invalid="true"')
    expect(html).toContain('Máximo 100%')
    expect(html).toContain('value="120"')
  })

  it('sem edição fica desabilitado e sem "ref"', () => {
    const html = render('dtpsConst', settings({ editing: false }))
    expect(html).toContain('disabled=""')
    expect(html).not.toContain('ref 140')
  })
})
