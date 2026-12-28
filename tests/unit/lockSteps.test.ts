import { describe, expect, it } from 'vitest'
import { lockSteps } from '../../src/lib/lockSteps'

describe('lock demonstration', () => {
  it.each(lockSteps.map((step, i) => [i + 1, step] as const))(
    'step %i agrees with how a row lock behaves',
    (_, { A, B, holder }) => {
      // Only the holder works under the lock, and a buyer waits only while the other holds it.
      expect(A.state === 'locked').toBe(holder === 'A')
      expect(B.state === 'locked').toBe(holder === 'B')
      if (A.state === 'waiting') expect(holder).toBe('B')
      if (B.state === 'waiting') expect(holder).toBe('A')
    },
  )

  it('never promises the ticket twice, and never gives it back', () => {
    lockSteps.forEach(({ A, B, left }, i) => {
      const reserved = [A, B].filter(({ state }) => state === 'reserved').length
      expect(reserved + left).toBe(1)
      if (i > 0) expect(left).toBeLessThanOrEqual(lockSteps[i - 1]!.left)
    })
  })

  it('changes availability only when a buyer commits', () => {
    lockSteps.slice(1).forEach((step, i) => {
      if (step.left !== lockSteps[i]!.left) expect([step.A.sql, step.B.sql]).toContain('COMMIT')
    })
  })

  it('shows the second buyer waiting, getting the lock, checking again and being refused', () => {
    const states = lockSteps.map(({ B }) => B.state)
    expect(states.filter((state, i) => state !== states[i - 1])).toEqual([
      'working',
      'waiting',
      'locked',
      'refused',
    ])
    const checked = lockSteps.findIndex(({ B }) => B.sql.includes('count'))
    expect(checked).toBeGreaterThan(lockSteps.findIndex(({ A }) => A.sql === 'COMMIT'))
  })
})
