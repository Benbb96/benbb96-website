import { sfx, speak } from '../audio'
import { intrusRound } from '../rounds'
import { button, el, faceHtml, later, shake } from '../ui'
import type { Game } from './game'

export const intrus: Game = ({ stage, level, signal, ask, show, done }) => {
  const round = intrusRound(level)
  const board = el('div', `tiles tiles-${round.items.length}`)
  let mistakes = 0
  let over = false

  for (const item of round.items) {
    const tile = button('tile', item.say, faceHtml(item.face))
    if (item.odd) tile.dataset.odd = ''
    tile.addEventListener('click', () => {
      if (over) return
      if (item.odd) {
        over = true
        tile.classList.add('found')
        board.classList.add('over')
        sfx.good()
        show(round.why)
        speak(round.why)
        later(3600, signal, () => done(mistakes === 0))
        return
      }
      mistakes++
      sfx.oops()
      shake(tile)
      speak(item.say)
      if (mistakes >= 2) board.querySelector('[data-odd]')!.classList.add('hint')
    })
    board.append(tile)
  }
  stage.append(board)
  ask(round.prompt)
}
