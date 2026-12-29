import icons from './icons.json'
import { COLORS } from './data'
import { PETALS } from './progress'
import type { Face } from './rounds'

export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K, className = '', html = '',
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag)
  node.className = className
  node.innerHTML = html
  return node
}

export function button(className: string, label: string, html: string): HTMLButtonElement {
  const b = el('button', className, html)
  b.type = 'button'
  b.setAttribute('aria-label', label)
  return b
}

export const capital = (text: string) => text[0]!.toUpperCase() + text.slice(1)

/** Minuterie annulée d'office quand on quitte l'écran. */
export function later(ms: number, signal: AbortSignal, fn: () => void) {
  const id = setTimeout(fn, ms)
  signal.addEventListener('abort', () => clearTimeout(id), { once: true })
}

export function shake(node: Element) {
  node.animate(
    [0, -8, 8, -5, 5, 0].map((x) => ({ transform: `translateX(${x}px)` })), { duration: 380 },
  )
}

export function picture(icon: string, className = 'picture'): string {
  const body = (icons as Record<string, string>)[icon]
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">${body}</svg>`
  return `<img class="${className}" alt="" draggable="false" src="data:image/svg+xml,${encodeURIComponent(svg)}">`
}

export function faceHtml(face: Face): string {
  switch (face.kind) {
    case 'icon': return picture(face.icon)
    case 'shadow': return picture(face.icon, 'picture shadow')
    case 'text': return `<span class="text" style="--len:${face.text.length}">${face.text}</span>`
    case 'count': return `<span class="count">${picture(face.icon, 'mini').repeat(face.n)}</span>`
  }
}

/** La rosace : un pétale de verre s'allume à chaque manche terminée. */
export function rose(lit: number): string {
  const petals = Array.from({ length: PETALS }, (_, i) => {
    const color = [...COLORS.map((c) => c.hex), '#33c3e8'][i]!
    return `<path class="petal${i < lit ? ' lit' : ''}" style="--glass:${color}" transform="rotate(${(i * 360) / PETALS})"
      d="M0-17 C-19-30-17-46 0-47 C17-46 19-30 0-17Z"/>`
  }).join('')
  return `<svg class="rose" viewBox="-50 -50 100 100" aria-hidden="true"><circle r="49" class="lead"/>${petals}<circle r="13" class="heart"/></svg>`
}

/** Une fenêtre en ogive, faite d'éclats de verre qui rayonnent autour du médaillon. */
export function stainedWindow(id: string, palette: string[], center: string): string {
  const [cx, cy] = [100, 175]
  const count = 14
  const at = (i: number, r: number) => {
    const a = (i / count) * Math.PI * 2 + 0.22
    return `${(cx + Math.cos(a) * r).toFixed(1)} ${(cy + Math.sin(a) * r).toFixed(1)}`
  }
  const shards = Array.from({ length: count }, (_, i) => {
    const mid = i % 2 ? 118 : 132
    const next = i % 2 ? 132 : 118
    return `<path fill="${palette[i % palette.length]}" d="M${at(i, 60)}L${at(i, mid)}L${at(i + 1, next)}L${at(i + 1, 60)}Z"/>
      <path fill="${palette[(i + 2) % palette.length]}" d="M${at(i, mid)}L${at(i, 280)}L${at(i + 1, 280)}L${at(i + 1, next)}Z"/>`
  }).join('')
  const arch = 'M6 294V120C6 62 48 24 100 6C152 24 194 62 194 120V294Z'
  return `<svg class="window" viewBox="0 0 200 300" aria-hidden="true">
    <clipPath id="${id}"><path d="${arch}"/></clipPath>
    <g clip-path="url(#${id})" class="shards">${shards}</g>
    <circle cx="${cx}" cy="${cy}" r="64" class="medallion"/>
    <path d="${arch}" class="frame"/></svg>${center}`
}

/** Une étoile par niveau du jeu, allumées jusqu'au niveau actuel. */
export function stars(level: number, max: number): string {
  const star = (on: boolean) => `<svg class="star${on ? ' on' : ''}" viewBox="0 0 24 24"><path d="M12 2l3 6.7 7.2.8-5.4 4.9 1.6 7.200L12 17.9 5.6 21.600l1.6-7.200L1.8 9.5 9 8.700z"/></svg>`
  return `<span class="stars" role="img" aria-label="Niveau ${level} sur ${max}">${Array.from({ length: max }, (_, i) => star(i < level)).join('')}</span>`
}

export const ICON = {
  muted: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l6 5V4L7 9z" fill="currentColor"/><path d="M16.5 9l5 6M21.5 9l-5 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
  close: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l8 9h-5v9H9v-9H4z" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>',
  erase: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5h11v14H9l-6-7zM12 9.5l5 5M17 9.5l-5 5"/></svg>',
  play: '<svg class="play-mark" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
  home: '<svg viewBox="0 0 24 24"><path d="M3 21V9l3 2V8l3 2 3-7 3 7 3-2v3l3-2v12h-6v-5a3 3 0 0 0-6 0v5z" fill="currentColor"/></svg>',
  listen: '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l6 5V4L7 9z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/></svg>',
}
