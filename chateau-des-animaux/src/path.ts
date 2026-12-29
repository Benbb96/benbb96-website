// Le chemin de la princesse : grille, exécution d'un programme de cartes et recherche du plus court.
import { THINGS } from './data'
import { int, pick, shuffle } from './rounds'

export const DIRS = ['haut', 'gauche', 'bas', 'droite'] as const
export type Dir = (typeof DIRS)[number]
export type Card = { dir: Dir; times: number }
export const MAX_REPEAT = 5

export type World = {
  cols: number
  rows: number
  start: number
  goal: number
  key?: number
  rocks: { at: number; icon: string }[]
}
export type PathRound = World & {
  prompt: string
  /** Nombre de cartes qui tiennent dans le programme. */
  slots: number
  repeat: boolean
  /** Programme déjà posé (à réparer), ou vide. */
  program: Card[]
  solution: Card[]
  /** Essais ratés tolérés pour une manche réussie. */
  allowed: number
}

/** Case voisine, ou undefined si l'on sort de la grille ou que l'on tombe sur un obstacle. */
export function move(w: World, from: number, dir: Dir): number | undefined {
  const col = (from % w.cols) + (dir === 'droite' ? 1 : dir === 'gauche' ? -1 : 0)
  const row = Math.floor(from / w.cols) + (dir === 'bas' ? 1 : dir === 'haut' ? -1 : 0)
  if (col < 0 || row < 0 || col >= w.cols || row >= w.rows) return undefined
  const to = row * w.cols + col
  return w.rocks.some((r) => r.at === to) ? undefined : to
}

export type Step = { card: number; dir: Dir; at: number; bump: boolean; gotKey: boolean }
export type Run = { steps: Step[]; end: 'win' | 'bump' | 'nokey' | 'short' }

export function run(w: World, program: Card[]): Run {
  const steps: Step[] = []
  let at = w.start
  let hasKey = w.key === undefined
  for (const [card, { dir, times }] of program.entries()) {
    for (let i = 0; i < times; i++) {
      const to = move(w, at, dir)
      if (to === undefined) {
        steps.push({ card, dir, at, bump: true, gotKey: false })
        return { steps, end: 'bump' }
      }
      at = to
      const gotKey = !hasKey && at === w.key
      hasKey ||= gotKey
      steps.push({ card, dir, at, bump: false, gotKey })
      if (hasKey && at === w.goal) return { steps, end: 'win' }
    }
  }
  return { steps, end: at === w.goal ? 'nokey' : 'short' }
}

/** Programme gagnant avec le moins de cartes, chaque carte pouvant se répéter `maxTimes` fois. */
export function solve(w: World, maxTimes = 1): Card[] | undefined {
  const first = { at: w.start, hasKey: w.key === undefined, cards: [] as Card[] }
  const id = (s: { at: number; hasKey: boolean }) => s.at * 2 + (s.hasKey ? 1 : 0)
  const seen = new Set([id(first)])
  const queue = [first]
  for (let s = queue.shift(); s; s = queue.shift()) {
    for (const dir of DIRS) {
      let { at, hasKey } = s
      for (let times = 1; times <= maxTimes; times++) {
        const to = move(w, at, dir)
        if (to === undefined) break
        at = to
        hasKey ||= at === w.key
        const cards = [...s.cards, { dir, times }]
        if (hasKey && at === w.goal) return cards
        const next = { at, hasKey, cards }
        if (seen.has(id(next))) continue
        seen.add(id(next))
        queue.push(next)
      }
    }
  }
  return undefined
}

type Shape = { cols: number; rows: number; rocks: number; key?: boolean; min: number; max: number; repeat?: boolean }

function world({ cols, rows, rocks, key, min, max, repeat }: Shape): World & { solution: Card[] } {
  const obstacles = [THINGS.sapin.icon, THINGS.arbre.icon, THINGS.rocher.icon]
  for (;;) {
    const cells = shuffle(Array.from({ length: cols * rows }, (_, i) => i))
    const w: World = {
      cols, rows, start: cells.pop()!, goal: cells.pop()!, key: key ? cells.pop()! : undefined,
      rocks: cells.slice(0, rocks).map((at) => ({ at, icon: pick(obstacles) })),
    }
    const solution = solve(w, repeat ? MAX_REPEAT : 1)
    if (!solution || solution.length < min || solution.length > max) continue
    // La répétition doit vraiment servir : au moins une ligne de trois pas.
    if (repeat && !solution.some((c) => c.times >= 3)) continue
    return { ...w, solution }
  }
}

export function pathRound(level: number): PathRound {
  const base = { repeat: false, program: [], allowed: 1 }
  if (level <= 1) {
    const w = world({ cols: 4, rows: 3, rocks: 0, min: 2, max: 3 })
    return { ...base, ...w, slots: w.solution.length + 2, prompt: 'Pose des flèches pour guider la princesse jusqu’au château, puis appuie sur le bouton jaune !' }
  }
  if (level === 2) {
    const w = world({ cols: 5, rows: 4, rocks: 6, min: 4, max: 6 })
    return { ...base, ...w, slots: w.solution.length + 2, prompt: 'Guide la princesse jusqu’au château. Attention aux arbres et aux rochers !' }
  }
  if (level === 3) {
    const w = world({ cols: 5, rows: 4, rocks: 4, key: true, min: 5, max: 8 })
    return { ...base, ...w, slots: w.solution.length + 2, prompt: 'Le château est fermé. Va d’abord chercher la clé !' }
  }
  if (level === 4) {
    for (;;) {
      const w = world({ cols: 5, rows: 4, rocks: 5, min: 4, max: 6 })
      const wrong = int(0, w.solution.length - 1)
      const program = w.solution.map((c, i) => i === wrong ? { ...c, dir: pick(DIRS.filter((d) => d !== c.dir)) } : c)
      if (run(w, program).end === 'win') continue
      // Le premier essai sert à observer l'erreur : il ne compte pas.
      return { ...w, program, repeat: false, allowed: 2, slots: program.length, prompt: 'Une carte est fausse ! Regarde où la princesse se trompe, puis glisse la bonne flèche dessus.' }
    }
  }
  const w = world({ cols: 6, rows: 4, rocks: 5, min: 2, max: 4, repeat: true })
  return { ...base, ...w, repeat: true, allowed: 2, slots: w.solution.length, prompt: `Seulement ${w.solution.length} cartes ! Le bouton violet répète une flèche.` }
}
