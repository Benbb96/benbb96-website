import { canSpeak, sfx, speak } from '../audio'
import { balloonRound, type Balloon } from '../rounds'
import { el, later, shake } from '../ui'
import type { Game } from './game'

const shape = (b: Balloon) => `<svg viewBox="0 0 100 150" aria-hidden="true">
  <path d="M50 118Q42 132 50 149" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2"/>
  <path d="M50 4C22 4 6 26 6 52C6 84 34 104 46 111L41 120H59L54 111C66 104 94 84 94 52C94 26 78 4 50 4Z" fill="${b.color}"/>
  <path d="M22 44C23 29 32 19 43 17" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="6" stroke-linecap="round"/>
  ${b.label && `<circle cx="50" cy="57" r="31" fill="#f7f4ff"/><text x="50" y="72" text-anchor="middle" class="balloon-text">${b.label}</text>`}
</svg>`

export const ballons: Game = ({ stage, level, signal, ask, show, done }) => {
  const round = balloonRound(level)
  const sky = el('div', 'sky')
  const tally = el('div', 'tally', '<i></i>'.repeat(round.goal))
  stage.append(sky, tally)

  let step = 0
  let mistakes = 0
  let over = false
  let lastLane = -1
  let sinceGood = 0

  const spawn = () => {
    const width = Math.min(170, Math.max(92, Math.min(sky.clientWidth / 4.5, sky.clientHeight / 3.2)))
    const lanes = Math.max(2, Math.floor(sky.clientWidth / (width * 1.15)))
    let lane = Math.floor(Math.random() * (lanes - 1))
    if (lane >= lastLane && lastLane >= 0) lane++
    lastLane = lane

    // Jamais plus de deux mauvais ballons de suite.
    const wantGood = sinceGood >= 2 || Math.random() < 0.42
    sinceGood = wantGood ? 0 : sinceGood + 1
    const data = wantGood ? round.good(step) : round.bad(step)

    const node = el('button', 'balloon', shape(data))
    node.type = 'button'
    node.setAttribute('aria-label', data.label || 'ballon')
    node.style.width = `${width}px`
    node.style.left = `${((lane + 0.5) / lanes) * sky.clientWidth - width / 2}px`
    sky.append(node)
    const rise = node.animate(
      [{ transform: 'translateY(0)' }, { transform: `translateY(-${sky.clientHeight + width * 1.5}px)` }],
      { duration: 8500 + Math.random() * 1500, fill: 'forwards' },
    )
    rise.onfinish = () => node.remove()

    const hit = () => {
      if (over || node.classList.contains('popped')) return
      if (!round.isGood(data, step)) {
        mistakes++
        sfx.oops()
        shake(node.firstElementChild!)
        if (mistakes === 2) show(round.hint(step))
        return
      }
      node.classList.add('popped')
      rise.pause()
      sfx.pop()
      later(260, signal, () => node.remove())
      tally.children[step]!.classList.add('on')
      step++
      if (step < round.goal) {
        if (round.prompt(step) !== round.prompt(step - 1)) {
          speak(data.label)
          if (!canSpeak() || mistakes >= 2) show(round.hint(step))
        }
        return
      }
      over = true
      sky.classList.add('over')
      later(900, signal, () => done(mistakes <= 1))
    }
    node.addEventListener('pointerdown', hit)
    node.addEventListener('click', (e) => { if (e.detail === 0) hit() })
  }

  const loop = () => {
    if (over) return
    if (!document.hidden) spawn()
    later(1050, signal, loop)
  }
  ask(round.prompt(0))
  if (round.always || !canSpeak()) show(round.always ? round.hint(0) : round.prompt(0))
  loop()
}
