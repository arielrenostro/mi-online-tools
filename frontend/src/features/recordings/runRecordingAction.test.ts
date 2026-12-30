import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useLiveStore } from '@/store/liveStore'
import { useRecordingStore } from '@/store/recordingStore'
import { runRecordingAction } from './runRecordingAction'

const actions = { start: vi.fn(), pause: vi.fn(), resume: vi.fn(), stop: vi.fn() }

beforeEach(() => {
  vi.clearAllMocks()
  useRecordingStore.setState(actions)
})

describe('runRecordingAction', () => {
  it.each([true, false])('inicia dizendo se é do simulador (%s)', simulating => {
    useLiveStore.setState({ simulating })
    runRecordingAction('start')
    expect(actions.start).toHaveBeenCalledWith(simulating)
  })

  it.each(['pause', 'resume', 'stop'] as const)('%s chama o store', action => {
    runRecordingAction(action)
    expect(actions[action]).toHaveBeenCalledOnce()
  })
})
