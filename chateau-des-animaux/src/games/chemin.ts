import { sfx, speak } from '../audio'
import { THINGS } from '../data'
import { DIRS, MAX_REPEAT, pathRound, run, type Card, type Dir } from '../path'
import { ICON, button, capital, el, later, picture, shake } from '../ui'
import type { Game } from './game'

const SAY: Record<Dir, string> = { haut: 'en haut', bas: 'en bas', gauche: 'à gauche', droite: 'à droite' }
const arrow = (dir: Dir) => `<span class="arrow ${dir}">${ICON.arrow}</span>`

export const chemin: Game = ({ stage, hero: who, level, signal, ask, show, done }) => {
  const round = pathRound(level, who.name)
  const program: Card[] = round.program.map((c) => ({ ...c }))
  let selected = -1
  let running = false
  let fails = 0

  const garden = el('div', 'garden')
  garden.style.setProperty('--cols', String(round.cols))
  garden.style.setProperty('--rows', String(round.rows))
  for (let i = 0; i < round.cols * round.rows; i++) {
    const rock = round.rocks.find((r) => r.at === i)
    const thing = rock?.icon ?? (i === round.goal ? THINGS.chateau.icon : i === round.key ? THINGS.cle.icon : '')
    garden.append(el('div', 'cell', thing && picture(thing)))
  }
  const hero = el('div', 'hero', picture(who.icon))
  garden.append(hero)
  const spot = (at: number) => `translate(${(at % round.cols) * 100}%, ${Math.floor(at / round.cols) * 100}%)`
  const keyImage = () => (round.key === undefined ? null : garden.children[round.key]!.firstElementChild as HTMLElement)
  const goHome = () => {
    hero.style.transform = spot(round.start)
    keyImage()?.classList.remove('taken')
  }
  goHome()

  const strip = el('div', 'program')
  const pad = el('div', 'pad')
  const boardBox = el('div', 'garden-box')
  boardBox.append(garden)
  const root = el('div', 'path')
  root.append(boardBox, pad, strip)
  stage.append(root)

  const draw = (bad = -1) => {
    strip.replaceChildren(...Array.from({ length: round.slots }, (_, i) => {
      const card = program[i]
      if (!card) return el('span', 'slot')
      const node = button('card', `${SAY[card.dir]}${card.times > 1 ? `, ${card.times} fois` : ''}`,
        arrow(card.dir) + (card.times > 1 ? `<b class="times">×${card.times}</b>` : ''))
      node.classList.toggle('selected', i === selected)
      node.classList.toggle('bad', i === bad)
      node.addEventListener('click', () => {
        if (running) return
        selected = selected === i ? -1 : i
        speak(SAY[card.dir])
        draw()
      })
      return node
    }))
  }

  const put = (dir: Dir) => {
    if (running) return
    if (selected >= 0) {
      program[selected] = { dir, times: 1 }
      selected = -1
    } else if (program.length < round.slots) {
      program.push({ dir, times: 1 })
    } else {
      shake(strip)
      speak("Il n'y a plus de place. Touche une carte pour la changer.")
      return
    }
    speak(SAY[dir])
    draw()
  }
  // Glisser une flèche sur une carte la remplace.
  let drag: { dir: Dir; x: number; y: number; ghost?: HTMLElement } | undefined
  let dragged = false
  /** Case la plus proche du doigt, avec une marge généreuse autour du programme. */
  const slotAt = (x: number, y: number): number => {
    const boxes = [...strip.children].map((n) => n.getBoundingClientRect())
    const size = boxes[0]!.width
    const distance = (r: DOMRect) => Math.abs(x - (r.left + r.width / 2))
    const near = boxes.reduce((best, r, i) => (distance(r) < distance(boxes[best]!) ? i : best), 0)
    const { top, bottom } = boxes[near]!
    return distance(boxes[near]!) < size && y > top - size * 0.4 && y < bottom + size * 0.4 ? near : -1
  }
  for (const dir of DIRS) {
    const b = button(`key key-${dir}`, SAY[dir], arrow(dir))
    // Un glissement relâché sur la touche elle-même ne doit pas compter comme un appui.
    b.addEventListener('click', () => { if (!dragged) put(dir) })
    b.addEventListener('pointerdown', (e) => {
      dragged = false
      if (running || drag || !e.isPrimary) return
      drag = { dir, x: e.clientX, y: e.clientY }
    })
    b.addEventListener('keydown', () => { dragged = false })
    pad.append(b)
  }
  window.addEventListener('pointermove', (e) => {
    if (!drag || !e.isPrimary) return
    if (!drag.ghost) {
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 12) return
      dragged = true
      drag.ghost = el('div', 'card ghost', arrow(drag.dir))
      root.append(drag.ghost)
    }
    drag.ghost.style.left = `${e.clientX}px`
    drag.ghost.style.top = `${e.clientY}px`
    const target = slotAt(e.clientX, e.clientY)
    for (const [i, node] of [...strip.children].entries()) node.classList.toggle('target', i === target)
  }, { signal })
  const endDrag = (e: PointerEvent) => {
    if (!drag || !e.isPrimary) return
    const { dir, ghost } = drag
    drag = undefined
    if (!ghost) return
    ghost.remove()
    const target = e.type === 'pointerup' ? slotAt(e.clientX, e.clientY) : -1
    if (target >= 0 && !running) {
      // Sur une case vide, la carte se range à la suite des autres.
      program[Math.min(target, program.length)] = { dir, times: 1 }
      selected = -1
      speak(SAY[dir])
    }
    draw()
  }
  window.addEventListener('pointerup', endDrag, { signal })
  window.addEventListener('pointercancel', endDrag, { signal })
  const erase = button('key key-erase', 'Enlever une carte', ICON.erase)
  erase.addEventListener('click', () => {
    if (running || !program.length) return
    program.splice(selected >= 0 ? selected : program.length - 1, 1)
    selected = -1
    draw()
  })
  pad.append(erase)
  if (round.repeat) {
    const again = button('key key-repeat', 'Répéter la carte', '<b>×2</b>')
    again.addEventListener('click', () => {
      const card = program[selected >= 0 ? selected : program.length - 1]
      if (running) return
      if (!card) { speak("Pose d'abord une flèche."); return }
      card.times = (card.times % MAX_REPEAT) + 1
      speak(card.times > 1 ? `Répète ${card.times} fois` : 'Une seule fois')
      draw()
    })
    pad.append(again)
  }
  const go = button('key key-go', 'Lancer le programme', ICON.play)
  go.addEventListener('click', () => {
    if (running) return
    if (!program.length) { speak("Pose d'abord des flèches."); shake(strip); return }
    start()
  })
  pad.append(go)

  const miss = (text: string, bad: number) => {
    fails++
    sfx.oops()
    show(text)
    speak(text)
    later(1500, signal, () => {
      goHome()
      running = false
      root.classList.remove('running')
      draw(bad)
      if (fails >= 3) {
        const { steps } = run(round, round.solution)
        for (const s of steps) garden.children[s.at]!.classList.add('trail')
      }
    })
  }

  const start = () => {
    running = true
    selected = -1
    root.classList.add('running')
    draw()
    const { steps, end } = run(round, program)
    const play = (i: number) => {
      const step = steps[i]
      for (const [n, node] of [...strip.children].entries()) node.classList.toggle('active', n === step?.card)
      if (!step) {
        if (end === 'win') {
          sfx.good()
          speak(`Bravo ! Voilà ${who.name} au château !`)
          hero.classList.add('arrived')
          later(1900, signal, () => done(fails <= round.allowed))
        } else if (end === 'nokey') miss("Il faut d'abord prendre la clé !", -1)
        else miss(`${capital(who.name)} n'est pas encore au château.`, -1)
        return
      }
      if (step.bump) {
        shake(hero.firstElementChild!)
        miss('Aïe ! On ne peut pas passer par là.', step.card)
        return
      }
      hero.style.transform = spot(step.at)
      if (step.gotKey) later(320, signal, () => { sfx.good(); keyImage()!.classList.add('taken') })
      later(560, signal, () => play(i + 1))
    }
    later(200, signal, () => play(0))
  }

  draw()
  ask(round.prompt)
}
