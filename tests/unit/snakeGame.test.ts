import { afterEach, describe, expect, it, vi } from 'vitest'
import { placeFood, steer } from '../../src/game/snakeGame'
import { GRID_SIZE, tick, type Position } from '../../src/game/snakeLogic'

const everySquare: Position[] = Array.from({ length: GRID_SIZE ** 2 }, (_, i) => ({
  x: i % GRID_SIZE,
  y: Math.floor(i / GRID_SIZE),
}))

afterEach(() => vi.restoreAllMocks())

describe('steer', () => {
  it('ignores a reversal and accepts other turns', () => {
    expect(steer('right', 'left')).toBe('right')
    expect(steer('up', 'down')).toBe('up')
    expect(steer('right', 'up')).toBe('up')
    expect(steer('right', 'right')).toBe('right')
  })
})

describe('placeFood', () => {
  it('only uses free squares', () => {
    expect(placeFood(everySquare.slice(1))).toEqual({ x: 0, y: 0 })
    vi.spyOn(Math, 'random').mockReturnValue(0.999999)
    expect(placeFood([])).toEqual({ x: 19, y: 19 })
  })

  it('returns null on a full board, where the old version never finished', () => {
    expect(placeFood(everySquare)).toBeNull()
  })
})

describe('tick', () => {
  const food = { x: 0, y: 0 }

  it('ends the game when the snake hits itself', () => {
    const snake = [
      { x: 5, y: 5 },
      { x: 5, y: 6 },
      { x: 6, y: 6 },
      { x: 6, y: 5 },
      { x: 7, y: 5 },
    ]
    expect(tick(snake, food, 'right').gameOver).toBe(true)
  })

  it('allows moving into the square the tail is leaving', () => {
    const snake = [
      { x: 5, y: 5 },
      { x: 5, y: 6 },
      { x: 6, y: 6 },
      { x: 6, y: 5 },
    ]
    expect(tick(snake, food, 'right').gameOver).toBe(false)
  })

  it('ends the game at each wall', () => {
    expect(tick([{ x: 0, y: 5 }], food, 'left').gameOver).toBe(true)
    expect(tick([{ x: 19, y: 5 }], food, 'right').gameOver).toBe(true)
    expect(tick([{ x: 5, y: 0 }], food, 'up').gameOver).toBe(true)
    expect(tick([{ x: 5, y: 19 }], food, 'down').gameOver).toBe(true)
  })
})
