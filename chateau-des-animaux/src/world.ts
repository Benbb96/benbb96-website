// La carte : lieux, chemins et calcul du trajet. Aucune dépendance au DOM.
import type { Id } from './data'
import type { GameId } from './progress'

export const SIZE = { w: 1600, h: 1000 }
export type Point = { x: number; y: number }
export type PlaceId = 'chateau' | 'ferme' | 'village' | 'foire' | 'gare' | 'foret'

/** x, y : là où le personnage s'arrête, devant le bâtiment. */
export const PLACES: Record<PlaceId, Point & { game?: GameId }> = {
  chateau: { x: 800, y: 430 },
  ferme: { x: 290, y: 430, game: 'intrus' },
  village: { x: 270, y: 850, game: 'paires' },
  foire: { x: 1330, y: 850, game: 'ballons' },
  gare: { x: 1320, y: 430, game: 'suites' },
  foret: { x: 820, y: 890, game: 'chemin' },
}

type Node = PlaceId | 'milieu' | 'ouest' | 'est'
const NODES: Record<Node, Point> = {
  ...PLACES,
  milieu: { x: 800, y: 590 },
  ouest: { x: 440, y: 610 },
  est: { x: 1130, y: 610 },
}
/** Deux bouts et un point de contrôle, qui courbe le chemin. */
const ROADS: [Node, Node, Point][] = [
  ['chateau', 'milieu', { x: 810, y: 510 }],
  ['milieu', 'ouest', { x: 620, y: 560 }],
  ['milieu', 'est', { x: 960, y: 650 }],
  ['milieu', 'foret', { x: 760, y: 740 }],
  ['ouest', 'ferme', { x: 330, y: 570 }],
  ['ouest', 'village', { x: 420, y: 800 }],
  ['est', 'gare', { x: 1290, y: 580 }],
  ['est', 'foire', { x: 1150, y: 800 }],
]
export const roadPath = () => ROADS.map(([a, b, c]) =>
  `M${NODES[a].x} ${NODES[a].y}Q${c.x} ${c.y} ${NODES[b].x} ${NODES[b].y}`).join('')

// Chaque chemin est découpé en petits pas ; on marche toujours d'un pas à un pas voisin.
export const STEPS: Point[] = []
const links: number[][] = []
const nodeStep = {} as Record<Node, number>
for (const [name, p] of Object.entries(NODES) as [Node, Point][]) {
  nodeStep[name] = STEPS.push({ x: p.x, y: p.y }) - 1
  links.push([])
}
const link = (a: number, b: number) => { links[a]!.push(b); links[b]!.push(a) }
for (const [a, b, c] of ROADS) {
  let previous = nodeStep[a]
  for (let i = 1; i < 14; i++) {
    const t = i / 14
    const mix = (k: 'x' | 'y') => (1 - t) ** 2 * NODES[a][k] + 2 * t * (1 - t) * c[k] + t ** 2 * NODES[b][k]
    const step = STEPS.push({ x: mix('x'), y: mix('y') }) - 1
    links.push([])
    link(previous, step)
    previous = step
  }
  link(previous, nodeStep[b])
}

export const placeStep = (id: PlaceId) => nodeStep[id]
export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)
export const nearestStep = (p: Point) =>
  STEPS.reduce((best, s, i) => (distance(s, p) < distance(STEPS[best]!, p) ? i : best), 0)

/** Les pas de `from` (exclu) à `to` (inclus). Les chemins forment un arbre : il n'y a qu'un trajet. */
export function route(from: number, to: number): number[] {
  const cameFrom = new Map([[from, from]])
  const queue = [from]
  for (let s = queue.shift(); s !== undefined && s !== to; s = queue.shift()) {
    for (const n of links[s]!) if (!cameFrom.has(n)) { cameFrom.set(n, s); queue.push(n) }
  }
  const path: number[] = []
  for (let s = to; s !== from; s = cameFrom.get(s)!) path.unshift(s)
  return path
}

/** Où flâne chaque ami une fois gagné, à l'écart des chemins et des bâtiments. */
export const MEADOW: Partial<Record<Id, Point>> = {
  licorne: { x: 1010, y: 480 }, renard: { x: 1150, y: 460 }, princesse: { x: 980, y: 330 },
  panda: { x: 1010, y: 800 }, hibou: { x: 1510, y: 520 }, dragon: { x: 1080, y: 190 },
  herisson: { x: 110, y: 560 }, pingouin: { x: 1500, y: 690 }, grenouille: { x: 455, y: 380 },
  cygne: { x: 605, y: 215 }, ours: { x: 1010, y: 930 }, lion: { x: 535, y: 735 },
}
