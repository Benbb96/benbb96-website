import { describe, expect, it } from 'vitest'
import { FRIENDS, GROUPS, NEAR_GROUPS, ROOMS } from './data'
import { LEVELS, PETALS, advance, fresh, heroes } from './progress'
import { MAX_REPEAT, pathRound, run } from './path'
import { MEADOW, PLACES, STEPS, distance, nearestStep, placeStep, route, type PlaceId } from './world'
import { balloonRound, intrusRound, pairRound, sequenceRound } from './rounds'

const many = (fn: () => void) => { for (let i = 0; i < 300; i++) fn() }
const key = (x: unknown) => JSON.stringify(x)

describe('manches', () => {
  it.each(LEVELS.intrus.map((_, i) => i + 1))('intrus niveau %i : un seul intrus', (level) => many(() => {
    const { items } = intrusRound(level)
    expect(items.length).toBeGreaterThanOrEqual(4)
    const odd = items.filter((i) => i.odd)
    expect(odd).toHaveLength(1)
    expect(items.filter((i) => key(i.face) === key(odd[0]!.face))).toHaveLength(1)
  }))
  it('on ne compte jamais des cerises', () => many(() => {
    expect(key([intrusRound(4), pairRound(3)])).not.toContain('cherries')
    expect(intrusRound(4).items).toHaveLength(6)
  }))
  it('les familles proches ne se recoupent pas', () => {
    for (const [a, b] of NEAR_GROUPS) {
      expect((GROUPS[a].ids as string[]).filter((id) => (GROUPS[b].ids as string[]).includes(id))).toEqual([])
    }
  })
  it.each(LEVELS.paires.map((_, i) => i + 1))('paires niveau %i : quatre réponses distinctes', (level) => many(() => {
    const { pairs } = pairRound(level)
    expect(new Set(pairs.map((p) => key(p.a))).size).toBe(4)
    expect(new Set(pairs.map((p) => key(p.b))).size).toBe(4)
  }))
  it.each(LEVELS.ballons.map((_, i) => i + 1))('ballons niveau %i : bons et mauvais ne se confondent pas', (level) => many(() => {
    const r = balloonRound(level)
    for (let s = 0; s < r.goal; s++) {
      expect(r.isGood(r.good(s), s)).toBe(true)
      expect(r.isGood(r.bad(s), s)).toBe(false)
    }
  }))
})

describe('suites', () => {
  it.each(LEVELS.suites.map((_, i) => i + 1))('niveau %i : une seule réponse continue la suite', (level) => many(() => {
    const r = sequenceRound(level)
    expect(new Set(r.choices.map((c) => key(c.face))).size).toBe(3)
    const fits = r.choices.filter((c) => {
      const says = r.items.map((item, i) => (i === r.hole ? c.say : item.say))
      const numbers = says.map(Number)
      if (!numbers.some(Number.isNaN)) return numbers.every((n, i) => i < 2 || n - numbers[i - 1]! === numbers[1]! - numbers[0]!)
      return [2, 3, 4].some((p) => p * 2 <= says.length && says.every((s, i) => i < p || s === says[i - p]))
    })
    expect(fits).toHaveLength(1)
    expect(fits[0]!.good).toBe(true)
  }))
})

describe('chemin', () => {
  it.each(LEVELS.chemin.map((_, i) => i + 1))('niveau %i : toujours faisable avec les cartes données', (level) => many(() => {
    const r = pathRound(level)
    expect(run(r, r.solution).end).toBe('win')
    expect(r.solution.length).toBeLessThanOrEqual(r.slots)
    expect(r.solution.every((c) => c.times <= (r.repeat ? MAX_REPEAT : 1))).toBe(true)
    expect(run(r, r.program).end).not.toBe('win')
  }))
  it('réparer : une seule carte à changer', () => many(() => {
    const r = pathRound(4)
    expect(r.program.filter((c, i) => c.dir !== r.solution[i]!.dir)).toHaveLength(1)
  }))
})

describe('carte', () => {
  const places = Object.keys(PLACES) as PlaceId[]
  it('chaque jeu a son lieu', () => {
    expect(places.map((id) => PLACES[id].game).filter(Boolean).sort()).toEqual(Object.keys(LEVELS).sort())
  })
  it('on peut marcher de tout lieu à tout autre, par petits pas', () => {
    for (const a of places) for (const b of places) {
      const path = route(placeStep(a), placeStep(b))
      if (a === b) { expect(path).toEqual([]); continue }
      expect(path.at(-1)).toBe(placeStep(b))
      ;[placeStep(a), ...path].reduce((from, to) => {
        expect(distance(STEPS[from]!, STEPS[to]!)).toBeLessThan(70)
        return to
      })
    }
  })
  it('chaque ami a un coin de pré, loin des chemins, des lieux et des autres', () => {
    const spots = FRIENDS.map((id) => [id, MEADOW[id]!] as const)
    for (const [id, spot] of spots) {
      expect(distance(spot, STEPS[nearestStep(spot)]!), id).toBeGreaterThan(85)
      for (const p of Object.values(PLACES)) {
        const overBuilding = Math.abs(spot.x - p.x) < 140 && spot.y > p.y - 300 && spot.y < p.y + 40
        expect(overBuilding, id).toBe(false)
      }
      for (const [other, q] of spots) if (other !== id) expect(distance(spot, q), `${id}/${other}`).toBeGreaterThan(110)
    }
  })
})

describe('amis', () => {
  it('chaque ami a une pièce avec cinq objets différents', () => {
    expect(new Set(FRIENDS).size).toBe(12)
    for (const id of FRIENDS) expect(new Set(ROOMS[id]?.things).size, id).toBe(5)
  })
  it('on guide la princesse ou un ami déjà gagné', () => {
    expect(heroes(fresh())).toEqual(['princesse'])
    expect(heroes({ ...fresh(), friends: 2 })).toEqual(['princesse', 'licorne', 'renard'])
    expect(heroes({ ...fresh(), friends: 12 })).toHaveLength(12)
  })
  it('la consigne nomme le personnage choisi', () => {
    for (const level of [1, 2, 4]) expect(pathRound(level, "l'ours").prompt).toContain("l'ours")
  })
})

describe('progression', () => {
  const play = (results: boolean[]) => results.reduce((p, ok) => advance(p, 'intrus', ok).next, fresh())
  it('monte après trois réussites, redescend après deux échecs', () => {
    expect(play([true, true]).levels.intrus).toBe(2)
    expect(play([true, true, true]).levels.intrus).toBe(3)
    expect(play([false, true, false]).levels.intrus).toBe(2)
    expect(play([false, false]).levels.intrus).toBe(1)
  })
  it('signale le changement de niveau, sauf aux bornes', () => {
    expect(advance(play([true, true]), 'intrus', true).levelChange).toBe(1)
    expect(advance(play([false]), 'intrus', false).levelChange).toBe(-1)
    expect(advance(play([true]), 'intrus', true).levelChange).toBe(0)
    expect(advance(play([false, false, false]), 'intrus', false).levelChange).toBe(0)
  })
  it('reste dans les bornes', () => {
    expect(play(Array(50).fill(true)).levels.intrus).toBe(LEVELS.intrus.length)
    expect(play(Array(50).fill(false)).levels.intrus).toBe(1)
  })
  it('un ami arrive quand la rosace est pleine', () => {
    expect(play(Array(PETALS - 1).fill(true)).friends).toBe(0)
    expect(play(Array(PETALS).fill(true))).toMatchObject({ friends: 1, petals: 0 })
  })
})
