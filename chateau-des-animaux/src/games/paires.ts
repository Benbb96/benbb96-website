import { sfx, speak } from '../audio'
import { pairRound, shuffle } from '../rounds'
import { button, el, faceHtml, later, shake } from '../ui'
import type { Game } from './game'

const COLORS = ['#ffd02e', '#ff8cc6', '#5fd6a0', '#7fb2ff']

export const paires: Game = ({ stage, level, signal, ask, done }) => {
  const round = pairRound(level)
  const board = el('div', 'pairs')
  const ropes = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  ropes.classList.add('ropes')
  board.append(ropes)

  type Tile = { node: HTMLButtonElement; pair: number; side: 'a' | 'b'; say: string; linked: boolean }
  const tiles: Tile[] = []
  for (const side of ['a', 'b'] as const) {
    const row = el('div', 'pair-row')
    for (const pair of shuffle(round.pairs.map((_, i) => i))) {
      const p = round.pairs[pair]!
      const say = side === 'a' ? p.sayA : p.sayB
      const node = button('tile', say, faceHtml(p[side]))
      tiles.push({ node, pair, side, say, linked: false })
      row.append(node)
    }
    board.append(row)
  }
  stage.append(board)

  let selected: Tile | undefined
  let dragging = false
  let mistakes = 0
  const links: { line: SVGLineElement; a: Tile; b: Tile }[] = []
  let loose: SVGLineElement | undefined

  const newLine = (color: string) => {
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line')
    line.style.stroke = color
    ropes.append(line)
    return line
  }
  // Bord de la tuile tourné vers l'autre rangée (haut/bas en paysage, gauche/droite en portrait).
  const anchor = (t: Tile): [number, number] => {
    const box = board.getBoundingClientRect()
    const r = t.node.getBoundingClientRect()
    const wide = getComputedStyle(board).flexDirection === 'column'
    const x = wide ? r.left + r.width / 2 : t.side === 'a' ? r.right : r.left
    const y = wide ? (t.side === 'a' ? r.bottom : r.top) : r.top + r.height / 2
    return [x - box.left, y - box.top]
  }
  const place = (line: SVGLineElement, [x1, y1]: [number, number], [x2, y2]: [number, number]) => {
    for (const [k, v] of Object.entries({ x1, y1, x2, y2 })) line.setAttribute(k, String(v))
  }
  const deselect = () => {
    selected?.node.classList.remove('selected')
    selected = undefined
    loose?.remove()
    loose = undefined
    dragging = false
  }
  const select = (t: Tile) => {
    deselect()
    selected = t
    t.node.classList.add('selected')
    speak(t.say)
  }
  const tryLink = (from: Tile, to: Tile) => {
    deselect()
    if (from.pair !== to.pair) {
      mistakes++
      sfx.oops()
      shake(from.node)
      shake(to.node)
      if (mistakes >= 3) {
        const twin = tiles.find((t) => t.pair === from.pair && t.side !== from.side)!
        twin.node.classList.add('hint')
      }
      return
    }
    const [a, b] = from.side === 'a' ? [from, to] : [to, from]
    const color = COLORS[links.length % COLORS.length]!
    const line = newLine(color)
    place(line, anchor(a), anchor(b))
    links.push({ line, a, b })
    for (const t of [a, b]) {
      t.linked = true
      t.node.classList.remove('hint')
      t.node.classList.add('linked')
      t.node.style.setProperty('--link', color)
    }
    sfx.good()
    // On nomme la tuile d'arrivée : celle de départ vient d'être dite.
    speak((to === a && round.pairs[a.pair]!.foundA) || to.say)
    if (links.length === round.pairs.length) later(1300, signal, () => done(mistakes <= 1))
  }

  const tileAt = (x: number, y: number) => {
    const node = document.elementFromPoint(x, y)?.closest('.tile')
    return tiles.find((t) => t.node === node && !t.linked)
  }
  const press = (t: Tile) => {
    if (t.linked) return
    if (selected && selected.side !== t.side) tryLink(selected, t)
    else select(t)
  }

  // On peut glisser d'une tuile à l'autre, ou toucher l'une puis l'autre.
  board.addEventListener('pointerdown', (e) => {
    const t = tileAt(e.clientX, e.clientY)
    if (!t || !e.isPrimary) return
    press(t)
    dragging = selected === t
  }, { signal })
  board.addEventListener('pointermove', (e) => {
    if (!dragging || !selected || !e.isPrimary) return
    loose ??= newLine('#fff')
    const box = board.getBoundingClientRect()
    place(loose, anchor(selected), [e.clientX - box.left, e.clientY - box.top])
  }, { signal })
  window.addEventListener('pointerup', (e) => {
    if (!dragging || !selected || !e.isPrimary) return
    dragging = false
    loose?.remove()
    loose = undefined
    const t = tileAt(e.clientX, e.clientY)
    if (t && t.side !== selected.side) tryLink(selected, t)
  }, { signal })
  window.addEventListener('pointercancel', (e) => { if (e.isPrimary) deselect() }, { signal })
  // Le clavier déclenche un click sans pointeur (detail 0).
  board.addEventListener('click', (e) => {
    const t = tiles.find((x) => x.node === (e.target as Element).closest('.tile'))
    if (t && e.detail === 0) press(t)
  }, { signal })
  window.addEventListener('resize', () => {
    for (const { line, a, b } of links) place(line, anchor(a), anchor(b))
  }, { signal })

  ask(round.prompt)
}
