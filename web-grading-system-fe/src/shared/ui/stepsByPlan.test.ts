import { describe, expect, it } from 'vitest'
import { hasMultiplePlans, sortStepsByPlan } from './stepsByPlan'

const plans = [
  { id: 'p1', name: 'Câu 1', sequenceOrder: 1 },
  { id: 'p2', name: 'Câu 2', sequenceOrder: 2 },
  { id: 'p4', name: 'Câu 4', sequenceOrder: 4 },
  { id: 'p3', name: 'Câu 3', sequenceOrder: 3 },
]

const step = (id: string, planId: string | null, stepOrder: number) => ({ id, planId, stepOrder })

/**
 * A FULL-scope result concatenates every plan's steps with stepOrder restarting
 * at 1 per plan (23 rows for a 4-plan assignment) — Review: 2026-12-11, user
 * report "nó cứ nối hết test plan vào".
 */
describe('sortStepsByPlan', () => {
  it('sorts plan-major (sequenceOrder first, then stepOrder)', () => {
    const shuffled = [
      step('a', 'p2', 1), step('b', 'p1', 1), step('c', 'p4', 1), step('d', 'p3', 1),
      step('e', 'p2', 2), step('f', 'p1', 2), step('g', 'p3', 2),
    ]
    expect(sortStepsByPlan(shuffled, plans).map((s) => s.id)).toEqual(
      ['b', 'f', 'a', 'e', 'd', 'g', 'c'],
    )
  })

  it('falls back to the plans array order when sequenceOrder is missing', () => {
    const unnamed = [{ id: 'x' }, { id: 'y' }]
    expect(sortStepsByPlan([step('b', 'y', 1), step('a', 'x', 1)], unnamed).map((s) => s.id))
      .toEqual(['a', 'b'])
  })

  it('keeps unknown plans last, in their original order', () => {
    const rows = [step('unknown', 'zz', 1), step('b', 'p2', 1), step('a', 'p1', 1)]
    expect(sortStepsByPlan(rows, plans).map((s) => s.id)).toEqual(['a', 'b', 'unknown'])
  })

  it('without plans, only stepOrder orders the rows (caller decides whether to show a plan column)', () => {
    const rows = [step('b', 'p2', 2), step('a', 'p1', 1)]
    expect(sortStepsByPlan(rows, undefined).map((s) => s.id)).toEqual(['a', 'b'])
  })
})

describe('hasMultiplePlans', () => {
  it('is true only when a result mixes planIds', () => {
    expect(hasMultiplePlans([step('a', 'p1', 1), step('b', 'p1', 2)])).toBe(false)
    expect(hasMultiplePlans([step('a', 'p1', 1), step('b', 'p2', 1)])).toBe(true)
    expect(hasMultiplePlans([step('a', null, 1), step('b', null, 2)])).toBe(false)
  })
})
