import { GRID_SIZE, isSamePos, tick, type Direction, type Position } from './snakeLogic'

const TICK_MS = 150

const OPPOSITE: Record<Direction, Direction> = {
  up: 'down',
  down: 'up',
  left: 'right',
  right: 'left',
}

const KEYS: Record<string, Direction> = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
}

function randomFood(snake: Position[]): Position {
  let food: Position
  do {
    food = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    }
  } while (snake.some((segment) => isSamePos(segment, food)))
  return food
}

/** DOM adapter for the rules in snakeLogic.ts. */
export function mountSnake(root: HTMLElement): void {
  const find = <T extends HTMLElement>(selector: string): T => {
    const element = root.querySelector<T>(selector)
    if (!element) throw new Error(`Snake markup is missing ${selector}`)
    return element
  }

  const scoreEl = find('[data-score]')
  const lengthEl = find('[data-length]')
  const messageEl = find('[data-message]')
  const playBtn = find<HTMLButtonElement>('[data-action="play"]')
  const pauseBtn = find<HTMLButtonElement>('[data-action="pause"]')
  const restartBtn = find<HTMLButtonElement>('[data-action="restart"]')

  const cells = Array.from({ length: GRID_SIZE * GRID_SIZE }, () => document.createElement('div'))
  find('[data-board]').replaceChildren(...cells)

  let phase: 'idle' | 'playing' | 'paused' | 'over' = 'idle'
  let snake: Position[] = [{ x: 10, y: 10 }]
  let food = randomFood(snake)
  let direction: Direction = 'right'
  let nextDirection: Direction = 'right'
  let score = 0
  let timer: number | undefined

  function render() {
    const snakeCells = new Set(snake.map(({ x, y }) => y * GRID_SIZE + x))
    const foodCell = food.y * GRID_SIZE + food.x
    cells.forEach((cell, i) => {
      cell.className = snakeCells.has(i) ? 'game-snake' : i === foodCell ? 'game-food' : ''
    })
    scoreEl.textContent = String(score)
    lengthEl.textContent = String(snake.length)

    const active = phase === 'playing' || phase === 'paused'
    playBtn.hidden = phase !== 'idle'
    pauseBtn.hidden = !active
    pauseBtn.textContent = phase === 'paused' ? 'Resume' : 'Pause'
    restartBtn.hidden = phase === 'idle'
    restartBtn.classList.toggle('game-btn-danger', phase === 'over')

    messageEl.hidden = phase !== 'paused' && phase !== 'over'
    messageEl.classList.toggle('game-message-danger', phase === 'over')
    messageEl.textContent =
      phase === 'over'
        ? 'Game over. Tap Restart to play again.'
        : 'Paused. Tap Resume or press Space.'
  }

  function step() {
    direction = nextDirection
    const result = tick(snake, food, direction)
    if (result.gameOver) {
      setPhase('over')
      return
    }
    snake = result.newSnake
    if (result.ateFood) {
      score += 1
      food = randomFood(snake)
    }
    render()
  }

  function setPhase(next: typeof phase) {
    phase = next
    window.clearInterval(timer)
    if (phase === 'playing') timer = window.setInterval(step, TICK_MS)
    render()
  }

  function togglePause() {
    if (phase === 'playing') setPhase('paused')
    else if (phase === 'paused') setPhase('playing')
  }

  function turn(to: Direction) {
    if (phase !== 'over' && direction !== OPPOSITE[to]) nextDirection = to
  }

  playBtn.addEventListener('click', () => setPhase('playing'))
  pauseBtn.addEventListener('click', togglePause)
  restartBtn.addEventListener('click', () => {
    snake = [{ x: 10, y: 10 }]
    food = randomFood(snake)
    direction = nextDirection = 'right'
    score = 0
    setPhase('playing')
  })

  root.querySelectorAll<HTMLButtonElement>('[data-dir]').forEach((button) => {
    button.addEventListener('click', () => turn(button.dataset['dir'] as Direction))
  })

  // Known defects carried over from the React version are listed in docs/snake.md.
  window.addEventListener('keydown', (event) => {
    if (phase === 'over') return
    if (event.key === ' ') {
      event.preventDefault()
      togglePause()
      return
    }
    const to = KEYS[event.key]
    if (to && phase !== 'paused') turn(to)
  })

  render()
}
