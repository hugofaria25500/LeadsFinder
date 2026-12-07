import { describe, expect, it } from 'vitest'
import { deadlineInfo, progress } from './progress'

const task = (id: number, done: boolean) => ({ id, title: 't', done })

describe('progress', () => {
  it('counts the done tasks and names the state', () => {
    expect(progress([])).toEqual({ done: 0, total: 0, percent: 0, state: 'TODO' })
    expect(progress([task(1, true), task(2, false), task(3, false)])).toEqual({ done: 1, total: 3, percent: 33, state: 'DOING' })
    expect(progress([task(1, true)]).state).toBe('DONE')
  })

  it('only calls an unfinished project late', () => {
    expect(deadlineInfo({ daysLeft: null, tasks: [] })).toBeNull()
    expect(deadlineInfo({ daysLeft: -3, tasks: [task(1, false)] })?.label).toBe('Atrasado 3 dias')
    expect(deadlineInfo({ daysLeft: -3, tasks: [task(1, true)] })?.label).toBe('Entregue')
    expect(deadlineInfo({ daysLeft: 1, tasks: [] })?.label).toBe('Falta 1 dia')
  })
})
