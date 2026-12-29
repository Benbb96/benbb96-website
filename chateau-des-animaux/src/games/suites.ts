import { sfx, speak } from '../audio'
import { sequenceRound } from '../rounds'
import { button, el, faceHtml, later, shake } from '../ui'
import type { Game } from './game'

export const suites: Game = ({ stage, level, signal, ask, done }) => {
  const round = sequenceRound(level)
  const root = el('div', 'sequence')
  const train = el('div', 'train')
  train.style.setProperty('--n', String(round.items.length))
  let hole!: HTMLElement
  round.items.forEach((item, i) => {
    const node = el('div', 'tile', i === round.hole ? faceHtml({ kind: 'text', text: '?' }) : faceHtml(item.face))
    if (i === round.hole) { node.classList.add('hole'); hole = node }
    train.append(node)
  })
  const choices = el('div', 'choices')
  let mistakes = 0
  let over = false
  for (const choice of round.choices) {
    const node = button('tile', choice.say, faceHtml(choice.face))
    if (choice.good) node.dataset.good = ''
    node.addEventListener('click', () => {
      if (over) return
      if (!choice.good) {
        mistakes++
        sfx.oops()
        shake(node)
        speak(choice.say)
        if (mistakes >= 2) choices.querySelector('[data-good]')!.classList.add('hint')
        return
      }
      over = true
      const from = node.getBoundingClientRect()
      const to = hole.getBoundingClientRect()
      hole.innerHTML = faceHtml(choice.face)
      hole.classList.replace('hole', 'found')
      hole.animate([
        { transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width})`, transformOrigin: '0 0' },
        { transform: 'none', transformOrigin: '0 0' },
      ], { duration: 450, easing: 'ease-out' })
      choices.classList.add('over')
      sfx.good()
      speak(`Oui, ${choice.say} !`)
      later(1900, signal, () => done(mistakes === 0))
    })
    choices.append(node)
  }
  root.append(train, choices)
  stage.append(root)
  ask(round.prompt)
}
