import { describe, expect, it } from 'vitest'
import { fromDraft, toDraft, type AlarmDraft } from './draft'

const empty = toDraft()
const ok: AlarmDraft = { ...empty, conditions: [{ signal: 'Lambda 1', operator: '>', value: '0,8' }] }

describe('draft', () => {
  it('alarme novo: padrões e uma condição vazia', () => {
    expect(empty).toMatchObject({ enabled: true, severity: 'WARN', sound: true, duration: '0', conditions: [{ signal: '', operator: '>', value: '' }] })
  })

  it('aceita vírgula e duração em branco', () => {
    expect(fromDraft(ok, 'a')).toMatchObject({ id: 'a', durationSeconds: 0, conditions: [{ value: 0.8 }] })
    expect(fromDraft({ ...ok, duration: '' }, 'a')).toMatchObject({ durationSeconds: 0 })
  })

  it('o que está incompleto vira mensagem', () => {
    expect(fromDraft(empty, 'a')).toMatch(/condição/i)
    expect(fromDraft({ ...ok, conditions: [] }, 'a')).toMatch(/condição/i)
    expect(fromDraft({ ...ok, conditions: [{ signal: 'CLT', operator: '>', value: 'x' }] }, 'a')).toMatch(/condição/i)
    expect(fromDraft({ ...ok, duration: '-1' }, 'a')).toMatch(/duração/i)
  })

  it('volta igual ao alarme de onde saiu', () => {
    const alarm = fromDraft({ ...ok, name: ' Pobre ', duration: '1,5' }, 'a')
    if (typeof alarm === 'string') throw new Error(alarm)
    expect(alarm).toMatchObject({ name: 'Pobre', durationSeconds: 1.5 })
    expect(fromDraft(toDraft(alarm), 'a')).toEqual(alarm)
  })
})
