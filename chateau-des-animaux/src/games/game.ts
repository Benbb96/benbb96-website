import type { Thing } from '../data'

export type GameContext = {
  stage: HTMLElement
  /** Le personnage choisi pour le jeu du chemin. */
  hero: Thing
  level: number
  signal: AbortSignal
  /** Dit et écrit la consigne (aux ballons, écrite seulement sans voix). Le bouton haut-parleur la répète. */
  ask: (text: string) => void
  /** Montre l'aide écrite, même avec la voix. */
  show: (text: string) => void
  /** Fin de manche ; `clean` = réussie sans vraie difficulté. */
  done: (clean: boolean) => void
}
export type Game = (ctx: GameContext) => void
