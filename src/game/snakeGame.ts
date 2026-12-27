import { GRID_SIZE, isSamePos, tick, type Direction, type Position } from './snakeLogic'

const TICK_MS = 150
const SWIPE_PX = 24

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

type Phase = 'idle' | 'playing' | 'paused' | 'over'

const MAIN_LABEL: Record<Phase, string> = {
  idle: 'Play',
  playing: 'Pause',
  paused: 'Resume',
  over: 'Play again',
}

/** A free square chosen at random, or null when the snake fills the board. */
export function placeFood(snake: Position[]): Position | null {
  const free: Position[] = []
  for (let y = 0; y < GRID_SIZE; y++) {
    for (let x = 0; x < GRID_SIZE; x++) {
      if (!snake.some((segment) => isSamePos(segment, { x, y }))) free.push({ x, y })
    }
  }
  return free[Math.floor(Math.random() * free.length)] ?? null
}

/** The next direction, ignoring a turn straight back into the snake. */
export function steer(current: Direction, wanted: Direction): Direction {
  return wanted === OPPOSITE[current] ? current : wanted
}

/** DOM adapter for the rules in snakeLogic.ts. */
export function mountSnake(root: HTMLElement): void {
  const find = <T extends HTMLElement>(selector: string): T => {
    const element = root.querySelector<T>(selector)
    if (!element) throw new Error(`Snake markup is missing ${selector}`)
    return element
  }

  const scoreEl = find('[data-score]')
  const statusEl = find('[data-status]')
  const board = find('[data-board]')
  // One button for play, pause and resume, so keyboard focus is never lost.
  const mainBtn = find<HTMLButtonElement>('[data-action="main"]')
  const restartBtn = find<HTMLButtonElement>('[data-action="restart"]')

  const cells = Array.from({ length: GRID_SIZE * GRID_SIZE }, () => document.createElement('div'))
  board.replaceChildren(...cells)

  const start: Position[] = [{ x: 10, y: 10 }]
  let phase: Phase = 'idle'
  let snake = start
  let food = placeFood(snake)
  let direction: Direction = 'right'
  let nextDirection: Direction = 'right'
  let score = 0
  let timer: number | undefined

  function render() {
    const snakeCells = new Set(snake.map(({ x, y }) => y * GRID_SIZE + x))
    const foodCell = food ? food.y * GRID_SIZE + food.x : -1
    cells.forEach((cell, i) => {
      cell.className = snakeCells.has(i) ? 'is-snake' : i === foodCell ? 'is-food' : ''
    })
    scoreEl.textContent = String(score)
    mainBtn.textContent = MAIN_LABEL[phase]
    if (document.activeElement === restartBtn && phase !== 'paused') mainBtn.focus()
    restartBtn.hidden = phase !== 'paused'
  }

  function setPhase(next: Phase, message: string) {
    phase = next
    statusEl.textContent = message
    window.clearInterval(timer)
    if (phase === 'playing') timer = window.setInterval(step, TICK_MS)
    render()
  }

  function step() {
    if (!food) return
    direction = nextDirection
    const result = tick(snake, food, direction)
    if (result.gameOver) {
      setPhase('over', `Game over. Score: ${score}.`)
      return
    }
    snake = result.newSnake
    if (result.ateFood) {
      score += 1
      food = placeFood(snake)
      statusEl.textContent = `Score: ${score}.`
      if (!food) {
        setPhase('over', `You filled the board. Score: ${score}.`)
        return
      }
    }
    render()
  }

  function newGame() {
    snake = start
    food = placeFood(snake)
    direction = nextDirection = 'right'
    score = 0
    setPhase('playing', 'Playing.')
  }

  function pause() {
    if (phase === 'playing') setPhase('paused', 'Paused.')
  }

  function toggle() {
    if (phase === 'playing') pause()
    else if (phase === 'paused') setPhase('playing', 'Playing.')
    else newGame()
  }

  function turn(to: Direction) {
    if (phase === 'playing') nextDirection = steer(direction, to)
  }

  mainBtn.addEventListener('click', toggle)
  restartBtn.addEventListener('click', newGame)

  root.querySelectorAll<HTMLButtonElement>('[data-dir]').forEach((button) => {
    button.addEventListener('click', () => turn(button.dataset['dir'] as Direction))
  })

  let swipeFrom: { x: number; y: number } | null = null
  board.addEventListener('pointerdown', (event) => {
    swipeFrom = { x: event.clientX, y: event.clientY }
    board.setPointerCapture(event.pointerId)
  })
  board.addEventListener('pointermove', (event) => {
    if (!swipeFrom) return
    const dx = event.clientX - swipeFrom.x
    const dy = event.clientY - swipeFrom.y
    if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE_PX) return
    if (Math.abs(dx) > Math.abs(dy)) turn(dx > 0 ? 'right' : 'left')
    else turn(dy > 0 ? 'down' : 'up')
    swipeFrom = { x: event.clientX, y: event.clientY }
  })
  const endSwipe = () => (swipeFrom = null)
  board.addEventListener('pointerup', endSwipe)
  board.addEventListener('pointercancel', endSwipe)

  window.addEventListener('keydown', (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return
    const to = KEYS[event.key]
    if (to && phase === 'playing') {
      event.preventDefault() // Stops the page scrolling during play only.
      turn(to)
    }
    // A focused button or link already responds to Space itself.
    const onControl = event.target instanceof Element && event.target.closest('button, a')
    if (event.key === ' ' && !onControl && (phase === 'playing' || phase === 'paused')) {
      event.preventDefault()
      toggle()
    }
  })

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause()
  })

  render()
}
