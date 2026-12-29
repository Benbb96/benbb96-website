// Génération des manches : aucune dépendance au DOM, donc testable.
import {
  COLORS, COUNTABLE, FAR_GROUPS, GROUPS, INITIALS, LETTER_SOUND, LINKS, LOOKALIKES, NEAR_GROUPS,
  SHADOWS, THINGS, WORDS, WORD_TWINS, type GroupId, type Id,
} from './data'

export type Face =
  | { kind: 'icon'; icon: string }
  | { kind: 'shadow'; icon: string }
  | { kind: 'text'; text: string }
  | { kind: 'count'; n: number; icon: string }

export const int = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1))
export const pick = <T>(list: readonly T[]): T => list[int(0, list.length - 1)]!
export function shuffle<T>(list: readonly T[]): T[] {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = int(0, i)
    ;[a[i], a[j]] = [a[j]!, a[i]!]
  }
  return a
}
const sample = <T>(list: readonly T[], n: number) => shuffle(list).slice(0, n)
const iconOf = (id: Id): Face => ({ kind: 'icon', icon: THINGS[id].icon })
const letter = (l: string) => LETTER_SOUND[l.toUpperCase()]!

// --- Intrus ---------------------------------------------------------------

export type IntrusItem = { face: Face; say: string; odd: boolean }
export type IntrusRound = { prompt: string; items: IntrusItem[]; why: string }

function groupRound(main: GroupId, odd: GroupId, size: number): IntrusRound {
  const others = sample<Id>(GROUPS[main].ids, size - 1)
  const intruder = pick<Id>(GROUPS[odd].ids.filter((id) => !(GROUPS[main].ids as Id[]).includes(id)))
  return {
    prompt: "Trouve l'intrus !",
    items: shuffle([
      ...others.map((id) => ({ face: iconOf(id), say: THINGS[id].name, odd: false })),
      { face: iconOf(intruder), say: THINGS[intruder].name, odd: true },
    ]),
    why: `Oui, ${THINGS[intruder].name} ! Les autres sont ${GROUPS[main].are}.`,
  }
}

function textRound(same: string, odd: string, prompt: string, say: (t: string) => string): IntrusRound {
  const item = (text: string, isOdd: boolean) => ({ face: { kind: 'text', text } as Face, say: say(text), odd: isOdd })
  return {
    prompt,
    items: shuffle([...Array.from({ length: 5 }, () => item(same, false)), item(odd, true)]),
    why: `Oui, c'est ${say(odd)} !`,
  }
}

export function intrusRound(level: number): IntrusRound {
  if (level <= 1) {
    const [main, odd] = sample(FAR_GROUPS, 2) as [GroupId, GroupId]
    return groupRound(main, odd, 4)
  }
  if (level === 2) {
    const [main, odd] = pick(NEAR_GROUPS)
    return groupRound(main, odd, Math.min(5, GROUPS[main].ids.length + 1))
  }
  if (level === 3) {
    const [a, b] = shuffle([...pick(LOOKALIKES)]) as [string, string]
    return textRound(a, b, 'Une lettre est différente. Trouve-la !', letter)
  }
  if (level === 4) {
    const n = int(3, 6)
    const odd = n + pick([-1, 1])
    const icons = sample(COUNTABLE, 6)
    return {
      prompt: "Compte bien ! Une case n'a pas le même nombre que les autres.",
      items: shuffle(icons.map((id, i) => {
        const count = i === 0 ? odd : n
        return { face: { kind: 'count', n: count, icon: THINGS[id].icon } as Face, say: String(count), odd: i === 0 }
      })),
      why: `Oui, ${odd} ! Dans les autres, il y en a ${n}.`,
    }
  }
  const [a, b] = shuffle(pick(WORD_TWINS)) as [string, string]
  return textRound(a, b, 'Un mot est différent. Trouve-le !', (t) => t)
}

// --- Paires ---------------------------------------------------------------

/** `foundA` remplace `sayA` quand la paire est trouvée en partant de b (sayA est alors une question). */
export type Pair = { a: Face; b: Face; sayA: string; sayB: string; foundA?: string }
export type PairRound = { prompt: string; pairs: Pair[] }

export function pairRound(level: number): PairRound {
  if (level <= 1) return {
    prompt: 'Relie chaque dessin à son ombre.',
    pairs: sample(SHADOWS, 4).map((id) => ({
      a: iconOf(id), b: { kind: 'shadow', icon: THINGS[id].icon }, sayA: THINGS[id].name, sayB: "l'ombre",
    })),
  }
  if (level === 2) return {
    prompt: 'Relie ce qui va ensemble.',
    pairs: sample(LINKS, 4).map(([a, b]) => ({ a: iconOf(a), b: iconOf(b), sayA: THINGS[a].name, sayB: THINGS[b].name })),
  }
  if (level === 3) return {
    prompt: 'Compte, puis relie au bon nombre.',
    pairs: sample([2, 3, 4, 5, 6, 7, 8, 9], 4).map((n) => ({
      a: { kind: 'count', n, icon: THINGS[pick(COUNTABLE)].icon },
      b: { kind: 'text', text: String(n) }, sayA: 'Combien y en a-t-il ?', foundA: "Oui, c'est ça !", sayB: String(n),
    })),
  }
  if (level === 4) return {
    prompt: 'Relie la grande lettre à la petite lettre.',
    pairs: sample([...'ABDEFGHLMNPQRT'], 4).map((l) => ({
      a: { kind: 'text', text: l }, b: { kind: 'text', text: l.toLowerCase() }, sayA: `grand ${letter(l)}`, sayB: `petit ${letter(l)}`,
    })),
  }
  if (level === 5) return {
    prompt: 'Par quelle lettre commence chaque mot ?',
    pairs: sample(Object.entries(INITIALS) as [string, Id][], 4).map(([l, id]) => ({
      a: iconOf(id), b: { kind: 'text', text: l }, sayA: THINGS[id].name, sayB: letter(l),
    })),
  }
  return {
    prompt: 'Lis le mot et relie-le à son dessin.',
    // Le mot n'est pas lu à voix haute, sinon il n'y a plus rien à déchiffrer.
    pairs: sample(WORDS, 4).map(([word, id]) => ({
      a: { kind: 'text', text: word }, b: iconOf(id), sayA: 'Essaie de lire !', foundA: "Oui, c'est ça !", sayB: THINGS[id].name,
    })),
  }
}

// --- Ballons --------------------------------------------------------------

export type Balloon = { label: string; color: string }
export type BalloonRound = {
  goal: number
  /** Consigne au pas donné (le pas compte les bons ballons éclatés). */
  prompt: (step: number) => string
  /** Aide écrite ; `always` la montre dès le début. */
  hint: (step: number) => string
  always: boolean
  good: (step: number) => Balloon
  bad: (step: number) => Balloon
  isGood: (b: Balloon, step: number) => boolean
}

const anyColor = () => pick(COLORS).hex

function labelRound(target: string, decoys: string[], prompt: string, hint = target, always = false): BalloonRound {
  return {
    goal: 5, always, prompt: () => prompt, hint: () => hint,
    good: () => ({ label: target, color: anyColor() }),
    bad: () => ({ label: pick(decoys), color: anyColor() }),
    isGood: (b) => b.label === target,
  }
}

/** Nombres faciles à confondre avec n : voisins, dizaine voisine, chiffres inversés. */
export function confusables(n: number, min: number, max: number): number[] {
  const swapped = Number([...String(n)].reverse().join(''))
  return [...new Set([n - 1, n + 1, n - 2, n + 2, n - 10, n + 10, swapped])]
    .filter((x) => x !== n && x >= min && x <= max)
}

export function balloonRound(level: number): BalloonRound {
  if (level <= 1) {
    const target = pick(COLORS)
    const others = COLORS.filter((c) => c !== target)
    return {
      goal: 5, always: false,
      prompt: () => `Éclate les ballons ${target.plural} !`,
      hint: () => target.name,
      good: () => ({ label: '', color: target.hex }),
      bad: () => ({ label: '', color: pick(others).hex }),
      isGood: (b) => b.color === target.hex,
    }
  }
  if (level === 2) {
    const letters = [...'ABCDEFGHIJLMNOPQRSTUVXZ']
    const target = pick(letters)
    return labelRound(target, sample(letters.filter((l) => l !== target), 6), `Éclate la lettre ${letter(target)} !`)
  }
  if (level === 3) {
    const n = int(3, 12)
    return labelRound(String(n), confusables(n, 1, 15).map(String), `Éclate le nombre ${n} !`)
  }
  if (level === 4) {
    const start = int(1, 22)
    const at = (step: number) => String(start + step)
    return {
      goal: 6, always: false,
      prompt: (s) => s === 0 ? `Éclate les ballons dans l'ordre. Commence par ${start} !` : `Après ${start + s - 1} ?`,
      hint: at,
      good: (s) => ({ label: at(s), color: anyColor() }),
      bad: (s) => ({ label: String(start + s + int(1, 4)), color: anyColor() }),
      isGood: (b, s) => b.label === at(s),
    }
  }
  if (level === 5) {
    const n = int(13, 30)
    return labelRound(String(n), confusables(n, 3, 39).map(String), `Éclate le nombre ${n} !`)
  }
  const a = int(1, 5)
  const b = int(1, 4)
  return labelRound(
    String(a + b), confusables(a + b, 1, 12).map(String),
    `Combien font ${a} plus ${b} ?`, `${a} + ${b}`, true,
  )
}

// --- Suites logiques ------------------------------------------------------

export type SequenceItem = { face: Face; say: string }
export type SequenceRound = {
  prompt: string
  items: SequenceItem[]
  hole: number
  choices: (SequenceItem & { good: boolean })[]
}

function motifRound(motif: string, length: number, hole: number, prompt: string): SequenceRound {
  const things = sample<Id>(GROUPS[pick(FAR_GROUPS)].ids, 4)
    .map((id) => ({ face: iconOf(id), say: THINGS[id].name }))
  const at = (i: number) => 'ABC'.indexOf(motif[i % motif.length]!)
  const answer = at(hole)
  return {
    prompt, hole,
    items: Array.from({ length }, (_, i) => things[at(i)]!),
    choices: shuffle(things.slice(0, 3).map((t, i) => ({ ...t, good: i === answer }))),
  }
}

function numberRound(start: number, step: number, length: number, hole: number, prompt: string): SequenceRound {
  const item = (n: number): SequenceItem => ({ face: { kind: 'text', text: String(n) }, say: String(n) })
  const answer = start + step * hole
  const values = Array.from({ length }, (_, i) => start + step * i)
  const decoys = [...new Set([answer - 1, answer + 1, answer + 2, answer + step, answer - step])]
    .filter((n) => n > 0 && n !== answer)
  return {
    prompt, hole, items: values.map(item),
    choices: shuffle([{ ...item(answer), good: true }, ...sample(decoys, 2).map((n) => ({ ...item(n), good: false }))]),
  }
}

export function sequenceRound(level: number): SequenceRound {
  if (level <= 1) return motifRound('AB', 6, 5, "Qu'est-ce qui vient après ?")
  if (level === 2) {
    const length = int(7, 9)
    return motifRound(pick(['ABC', 'AAB', 'ABB']), length, length - 1, "Qu'est-ce qui vient après ?")
  }
  if (level === 3) {
    const motif = pick(['ABC', 'AAB', 'ABB', 'AABB', 'ABAC'])
    const length = motif.length === 4 ? 8 : 9
    return motifRound(motif, length, int(motif.length, length - 2), 'Il manque un dessin. Lequel ?')
  }
  if (level === 4) {
    const down = Math.random() < 0.5
    return numberRound(down ? int(6, 20) : int(1, 20), down ? -1 : 1, 5, int(2, 4), 'Quel nombre manque ?')
  }
  const step = pick([2, 5, 10])
  return numberRound(step === 2 ? int(1, 10) : step, step, 5, int(3, 4), `On avance de ${step} en ${step}. Quel nombre manque ?`)
}
