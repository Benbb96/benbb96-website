import { FRIENDS, type Id } from './data'

export type GameId = 'intrus' | 'paires' | 'ballons' | 'suites' | 'chemin'
export const PETALS = 8

export const LEVELS: Record<GameId, string[]> = {
  intrus: ['Familles très différentes', 'Familles proches', 'Lettres qui se ressemblent', 'Compter de 2 à 7', 'Mots qui se ressemblent'],
  paires: ['Dessin et ombre', 'Ce qui va ensemble', 'Quantité et nombre', 'Majuscule et minuscule', 'Première lettre du mot', 'Lire un mot simple'],
  ballons: ['Couleurs', 'Lettres', "Nombres jusqu'à 12", "Compter dans l'ordre", "Nombres jusqu'à 30", 'Petites additions'],
  suites: ['Un sur deux', 'Motifs à trois', 'Trouver le dessin manquant', 'Nombres de 1 en 1', 'De 2 en 2, 5 en 5, 10 en 10'],
  chemin: ['Quelques pas', 'Avec des obstacles', "Chercher la clé d'abord", 'Réparer le programme', 'Répéter une carte'],
}

export type Progress = {
  levels: Record<GameId, number>
  /** > 0 : manches réussies d'affilée ; < 0 : manches difficiles d'affilée. */
  streaks: Record<GameId, number>
  petals: number
  friends: number
  /** Qui l'on guide dans le jeu du chemin. */
  hero: Id
  voice: boolean
  /** Son coupé depuis l'accueil : ni voix ni bruitages. */
  muted: boolean
}

export const fresh = (): Progress => ({
  levels: { intrus: 2, paires: 2, ballons: 2, suites: 1, chemin: 1 },
  streaks: { intrus: 0, paires: 0, ballons: 0, suites: 0, chemin: 0 },
  petals: 0, friends: 0, hero: 'princesse', voice: true, muted: false,
})

/** La princesse est toujours là ; les autres se gagnent. */
export const heroes = (p: Progress): Id[] => [...new Set<Id>(['princesse', ...FRIENDS.slice(0, p.friends)])]

/** Trois manches réussies d'affilée : niveau suivant. Deux difficiles d'affilée : on redescend. */
export function advance(p: Progress, game: GameId, success: boolean): { next: Progress; newFriend: boolean; levelChange: number } {
  const before = p.streaks[game]
  let streak = success ? Math.max(before, 0) + 1 : Math.min(before, 0) - 1
  let level = p.levels[game]
  if (streak >= 3) { level = Math.min(level + 1, LEVELS[game].length); streak = 0 }
  if (streak <= -2) { level = Math.max(level - 1, 1); streak = 0 }
  // Une manche terminée allume toujours un pétale, même avec des erreurs.
  const full = p.petals + 1 >= PETALS
  const newFriend = full && p.friends < FRIENDS.length
  return {
    newFriend,
    levelChange: level - p.levels[game],
    next: {
      ...p,
      levels: { ...p.levels, [game]: level },
      streaks: { ...p.streaks, [game]: streak },
      petals: full ? 0 : p.petals + 1,
      friends: p.friends + (newFriend ? 1 : 0),
    },
  }
}

const KEY = 'chateau-des-animaux'
export function load(): Progress {
  const base = fresh()
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '{}')
    return { ...base, ...saved, levels: { ...base.levels, ...saved.levels }, streaks: { ...base.streaks, ...saved.streaks } }
  } catch {
    return base
  }
}
export function save(p: Progress) {
  try { localStorage.setItem(KEY, JSON.stringify(p)) } catch { /* navigation privée : on joue sans mémoire */ }
}
