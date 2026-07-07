import { describe, expect, it } from 'vitest'
import {
  developmentProgressEntry,
  developmentProgressItems,
  developmentProgressPhases,
  overallDevelopmentProgress,
} from './developmentProgress'

describe('development progress tracking', () => {
  it('keeps the D0-D4 gantt phases available for progress reports', () => {
    expect(developmentProgressPhases.map((phase) => phase.id)).toEqual(['D0', 'D1', 'D2', 'D3', 'D4'])
    expect(developmentProgressPhases.find((phase) => phase.id === 'D1')).toMatchObject({
      percent: 78,
      status: '加速中',
    })
  })

  it('lists D1 parallel threads so recruiting work can be accelerated', () => {
    expect(developmentProgressItems.map((item) => item.thread)).toEqual(
      expect.arrayContaining(['D1-A', 'D1-B', 'D1-C', 'D1-D', 'D1-E']),
    )
    expect(developmentProgressItems.find((item) => item.thread === 'D1-A')).toMatchObject({
      module: '招聘主流程状态机',
      percent: 72,
    })
  })

  it('exposes a stable local entry for the in-app progress page', () => {
    expect(developmentProgressEntry.sectionId).toBe('progress')
    expect(developmentProgressEntry.localUrl).toContain('section=progress')
  })

  it('computes the overall progress from phase percentages', () => {
    expect(overallDevelopmentProgress()).toBe(63)
  })
})
