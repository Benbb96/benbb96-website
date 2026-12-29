import { sfx, speak } from './audio'
import { FRIENDS, PLACE_ART, ROOMS, THINGS, type Id } from './data'
import { LEVELS, type Progress } from './progress'
import { button, el, later, picture, stars } from './ui'
import {
  MEADOW, PLACES, SIZE, STEPS, distance, nearestStep, placeStep, roadPath, route, type PlaceId, type Point,
} from './world'

const RIVER = 'M610 -20C660 120 560 230 590 380S690 560 660 700S520 860 560 1020'
const SPEED = 340

/** Bruit fixe entre 0 et 1 : la carte est la même à chaque visite. */
const noise = (a: number, b: number) => {
  const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453
  return n - Math.floor(n)
}

/** Le paysage, en éclats de verre comme les vitraux du château. */
function landscape(): string {
  const [cols, rows] = [16, 10]
  const corner = (c: number, r: number) => {
    const inside = c > 0 && r > 0 && c < cols && r < rows
    return [
      c * 100 + (inside ? (noise(c, r) - 0.5) * 70 : 0),
      r * 100 + (inside ? (noise(r, c + 40) - 0.5) * 70 : 0),
    ].map((v) => v.toFixed(0)).join(' ')
  }
  const tint = (c: number, r: number) => {
    const p = { x: c * 100 + 50, y: r * 100 + 50 }
    const shades = distance(p, { x: 830, y: 900 }) < 270 ? ['#2f8f5b', '#277d50', '#38a068']
      : distance(p, { x: 1370, y: 800 }) < 260 ? ['#f3c978', '#eec06a', '#f7d48c']
        : distance(p, { x: 260, y: 330 }) < 250 ? ['#b9d65a', '#a9ca4c', '#c8e070']
          : ['#7fcf8f', '#72c584', '#8dd99b']
    return shades[Math.floor(noise(c + 9, r + 5) * 3)]!
  }
  let glass = ''
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      glass += `<path fill="${tint(c, r)}" d="M${corner(c, r)}L${corner(c + 1, r)}L${corner(c + 1, r + 1)}L${corner(c, r + 1)}Z"/>`
    }
  }
  return `<svg class="land" viewBox="0 0 ${SIZE.w} ${SIZE.h}" aria-hidden="true">
    <g class="glass">${glass}</g>
    <path class="bank" d="${RIVER}"/><path class="water" d="${RIVER}"/>
    <path class="road-edge" d="${roadPath()}"/><path class="road" d="${roadPath()}"/>
    <g class="bridge"><path d="M600 528L742 545M600 625L742 640"/></g></svg>`
}

export type MapOptions = {
  progress: Progress
  /** Pas où se trouve le personnage en arrivant sur la carte. */
  at: number
  signal: AbortSignal
  onMove: (step: number) => void
  onPlace: (id: PlaceId) => void
  onHero: () => void
}

export function worldMap({ progress, at, signal, onMove, onPlace, onHero }: MapOptions): HTMLElement {
  const view = el('section', 'map')
  const world = el('div', 'world', landscape())
  view.append(world)

  const put = (node: HTMLElement, p: Point) => {
    node.style.left = `calc(${p.x} * var(--u))`
    node.style.top = `calc(${p.y} * var(--u))`
    node.style.zIndex = String(Math.round(p.y))
    world.append(node)
  }
  for (const [x, y, icon] of [
    [650, 900, 'sapin'], [700, 800, 'sapin'], [940, 800, 'sapin'], [960, 890, 'sapin'], [690, 975, 'arbre'],
    [90, 200, 'tournesol'], [130, 330, 'tournesol'], [80, 420, 'tournesol'], [1190, 170, 'arbre'], [1530, 330, 'arbre'],
    [90, 740, 'arbre'], [480, 960, 'tulipe'], [930, 560, 'tulipe'], [370, 90, 'arbre'], [1500, 930, 'rocher'],
  ] as [number, number, Id][]) put(el('div', 'plant', picture(THINGS[icon].icon)), { x, y })

  // --- Personnage et trajet ---
  const hero = button('walker', THINGS[progress.hero].name, picture(THINGS[progress.hero].icon))
  world.append(hero)
  let position: Point = { ...STEPS[at]! }
  let step = at
  let path: number[] = []
  let goal: PlaceId | undefined
  let unit = 1
  let camera: Point = { x: 0, y: 0 }

  const clamp = (v: number, max: number) => Math.min(Math.max(v, 0), Math.max(max, 0))
  const look = (p: Point) => {
    camera = {
      x: clamp(p.x, SIZE.w * unit - view.clientWidth),
      y: clamp(p.y, SIZE.h * unit - view.clientHeight),
    }
    world.style.transform = `translate(${-camera.x}px, ${-camera.y}px)`
  }
  const centered = (): Point => ({ x: position.x * unit - view.clientWidth / 2, y: position.y * unit - view.clientHeight / 2 })
  const drawHero = () => {
    hero.style.transform = `translate(${position.x * unit}px, ${position.y * unit}px) translate(-50%, -50%)`
    hero.style.zIndex = String(Math.round(position.y + 40))
  }
  const resize = () => {
    // La carte couvre toujours l'écran ; ce qui dépasse se découvre en marchant.
    unit = Math.max(view.clientWidth / SIZE.w, view.clientHeight / SIZE.h)
    world.style.setProperty('--u', `${unit}px`)
    look(centered())
    drawHero()
  }
  const observer = new ResizeObserver(resize)
  observer.observe(view)
  signal.addEventListener('abort', () => observer.disconnect())

  let frame = 0
  let last = 0
  const arrive = () => {
    hero.classList.remove('walking')
    const place = goal
    goal = undefined
    if (place) later(350, signal, () => { if (!path.length && !goal) onPlace(place) })
  }
  const tick = (now: number) => {
    let left = SPEED * Math.min((now - last) / 1000, 0.05)
    last = now
    while (left > 0 && path.length) {
      const next = STEPS[path[0]!]!
      const d = distance(position, next)
      if (d <= left) {
        position = { ...next }
        step = path.shift()!
        left -= d
      } else {
        position = { x: position.x + ((next.x - position.x) / d) * left, y: position.y + ((next.y - position.y) / d) * left }
        left = 0
      }
    }
    drawHero()
    const target = centered()
    look({ x: camera.x + (target.x - camera.x) * 0.12, y: camera.y + (target.y - camera.y) * 0.12 })
    if (path.length) { frame = requestAnimationFrame(tick); return }
    frame = 0
    onMove(step)
    arrive()
  }
  signal.addEventListener('abort', () => cancelAnimationFrame(frame))
  const walk = (to: number, place?: PlaceId) => {
    goal = place
    // En pleine marche, on finit d'abord le pas entamé.
    const from = path[0] ?? step
    path = path.length ? [from, ...route(from, to)] : route(from, to)
    if (!path.length) { if (!frame) arrive(); return }
    hero.classList.add('walking')
    if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick) }
  }

  // --- Lieux ---
  for (const [id, place] of Object.entries(PLACES) as [PlaceId, (typeof PLACES)[PlaceId]][]) {
    const { name, icon } = THINGS[id]
    const level = place.game ? stars(progress.levels[place.game], LEVELS[place.game].length) : ''
    const node = button(`place place-${id}`, name, `<span class="building">${picture(icon)}${picture(THINGS[PLACE_ART[id]].icon, 'emblem')}</span>
      <span class="sign"><b>${name}</b>${level}</span>`)
    node.addEventListener('click', () => {
      if (dragged) return
      sfx.good()
      speak(name)
      walk(placeStep(id), id)
    })
    put(node, { x: place.x, y: place.y - 62 })
  }

  // --- Amis ---
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  const strollers: { node: HTMLElement; home: Point }[] = []
  for (const id of FRIENDS.slice(0, progress.friends)) {
    if (id === progress.hero) continue
    const node = button('stroller', THINGS[id].name, picture(THINGS[id].icon))
    node.addEventListener('click', () => {
      if (dragged) return
      node.firstElementChild!.animate(
        [{ transform: 'none' }, { transform: 'translateY(-35%)' }, { transform: 'none' }], { duration: 420, easing: 'ease-out' },
      )
      speak(ROOMS[id]!.line)
    })
    put(node, MEADOW[id]!)
    strollers.push({ node, home: MEADOW[id]! })
  }
  const stroll = () => {
    const one = strollers[Math.floor(Math.random() * strollers.length)]
    if (one && !document.hidden) {
      one.node.style.translate = `calc(-50% + ${(Math.random() - 0.5) * 60} * var(--u)) calc(-50% + ${(Math.random() - 0.5) * 36} * var(--u))`
    }
    later(1800, signal, stroll)
  }
  if (!calm) stroll()

  hero.addEventListener('click', () => { if (!dragged && !path.length) onHero() })

  // --- Glisser pour regarder ailleurs, toucher le sol pour s'y promener ---
  let grab: { x: number; y: number; camera: Point } | undefined
  let dragged = false
  view.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary) return
    dragged = false
    grab = { x: e.clientX, y: e.clientY, camera }
  })
  view.addEventListener('pointermove', (e) => {
    if (!grab || !e.isPrimary) return
    const [dx, dy] = [e.clientX - grab.x, e.clientY - grab.y]
    if (!dragged && Math.hypot(dx, dy) < 14) return
    dragged = true
    if (!path.length) look({ x: grab.camera.x - dx, y: grab.camera.y - dy })
  })
  const release = (e: PointerEvent) => { if (e.isPrimary) grab = undefined }
  window.addEventListener('pointerup', release, { signal })
  window.addEventListener('pointercancel', release, { signal })
  view.addEventListener('keydown', () => { dragged = false })
  world.addEventListener('click', (e) => {
    if (dragged || (e.target as Element).closest('button')) return
    const box = world.getBoundingClientRect()
    walk(nearestStep({ x: (e.clientX - box.left) / unit, y: (e.clientY - box.top) / unit }))
  })
  return view
}
