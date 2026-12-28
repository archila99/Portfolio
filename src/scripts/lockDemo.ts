import { lockSteps, type Buyer } from '../lib/lockSteps'

/** Turns the table of steps into a demonstration that the visitor moves through. */
export function mountLockDemo(root: HTMLElement) {
  const find = (name: string) => root.querySelector<HTMLElement>(`[data-demo="${name}"]`)!
  const back = find('back')
  const next = find('next')
  let index = 0

  const draw = () => {
    const step = lockSteps[index]!
    const last = index === lockSteps.length - 1
    find('count').textContent = `Step ${index + 1} of ${lockSteps.length}`
    find('title').textContent = step.title
    find('text').textContent = step.text
    find('left').textContent = String(step.left)
    find('lock').textContent = step.holder ? `Locked by buyer ${step.holder}` : 'Not locked'
    find('stage').dataset['holder'] = step.holder ?? ''
    for (const buyer of ['A', 'B'] as Buyer[]) {
      find(buyer).dataset['state'] = step[buyer].state
      find(`${buyer}-action`).textContent = step[buyer].action
      find(`${buyer}-sql`).textContent = step[buyer].sql
    }
    // aria-disabled, not disabled, so the button keeps the keyboard focus.
    back.setAttribute('aria-disabled', String(index === 0))
    next.textContent = last ? 'Start again' : 'Next step'
  }

  back.addEventListener('click', () => {
    if (index === 0) return
    index -= 1
    draw()
  })
  next.addEventListener('click', () => {
    index = (index + 1) % lockSteps.length
    draw()
  })

  draw()
  find('steps').hidden = true
  find('live').hidden = false
}
