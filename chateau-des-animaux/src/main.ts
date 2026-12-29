import '@fontsource/andika/latin-400.css'
import '@fontsource/andika/latin-700.css'
import './style.css'
import { canSpeak, hasVoice, hush, setMuted, setVoice, sfx, speak } from './audio'
import { FRIENDS, THINGS, type Id } from './data'
import { ballons } from './games/ballons'
import { chemin } from './games/chemin'
import type { Game } from './games/game'
import { shuffle } from './rounds'
import { intrus } from './games/intrus'
import { paires } from './games/paires'
import { suites } from './games/suites'
import { LEVELS, PETALS, advance, fresh, heroes, load, save, type GameId } from './progress'
import { worldMap } from './map'
import { room } from './room'
import { ICON, button, capital, el, later, picture, rose, stainedWindow, stars } from './ui'
import { PLACES, placeStep } from './world'

const pathArt = (hero: Id) =>
  `<span class="art art-pair">${picture(THINGS[hero].icon)}<span class="arrow droite">${ICON.arrow}</span></span>`

const GAMES: Record<GameId, { title: string; run: Game; glass: string[]; art: string }> = {
  intrus: {
    title: "Trouve l'intrus", run: intrus,
    glass: ['#1d9a5b', '#5fd6a0', '#127a6b', '#ffd02e'],
    art: `<span class="art art-odd">${['lapin', 'lapin', 'fraise', 'lapin'].map((id) => picture(THINGS[id as 'lapin'].icon)).join('')}</span>`,
  },
  paires: {
    title: 'Relie les paires', run: paires,
    glass: ['#e0263c', '#ff8cc6', '#a3195b', '#ff8a1f'],
    art: `<span class="art art-pair">${picture(THINGS.singe.icon)}${picture(THINGS.banane.icon)}</span>`,
  },
  ballons: {
    title: 'Éclate les ballons', run: ballons,
    glass: ['#2f6fed', '#7fb2ff', '#7a3fd0', '#33c3e8'],
    art: `<span class="art art-pop">${picture(THINGS.ballon.icon)}</span>`,
  },
  suites: {
    title: 'Continue la suite', run: suites,
    glass: ['#7a3fd0', '#ff8cc6', '#b79bff', '#4a2a9e'],
    art: `<span class="art art-odd">${picture(THINGS.pomme.icon)}${picture(THINGS.poire.icon)}${picture(THINGS.pomme.icon)}<b>?</b></span>`,
  },
  chemin: {
    title: 'Le chemin du château', run: chemin,
    glass: ['#ffd02e', '#ff8a1f', '#ffe58a', '#1d9a5b'],
    art: pathArt('princesse'),
  },
}

const app = document.querySelector<HTMLElement>('#app')!
let progress = load()
let screen = new AbortController()
setVoice(progress.voice)
setMuted(progress.muted)

function newScreen(className: string): AbortSignal {
  screen.abort()
  screen = new AbortController()
  hush()
  app.className = className
  app.replaceChildren()
  return screen.signal
}
function update(next: typeof progress) { progress = next; save(next) }

function home() {
  const signal = newScreen('home')
  app.append(el('h1', 'sr-only', 'Le château des animaux'))
  // Le bouton principal : tous les jeux, à tour de rôle.
  const top = button('home-rose', 'Jouer à tous les jeux', rose(progress.petals) + ICON.play)
  top.addEventListener('click', () => play(shuffle(Object.keys(GAMES) as GameId[])))

  // Le vitrail du chemin montre le personnage choisi.
  GAMES.chemin.art = pathArt(progress.hero)
  const windows = el('nav', 'windows')
  for (const [id, game] of Object.entries(GAMES) as [GameId, (typeof GAMES)[GameId]][]) {
    const b = button('game', game.title, stainedWindow(`arch-${id}`, game.glass, game.art) + stars(progress.levels[id], LEVELS[id].length))
    b.addEventListener('click', () => (id === 'chemin' && heroes(progress).length > 1 ? chooseHero("Qui va jusqu'au château ?", () => play(['chemin']), home) : play([id])))
    windows.append(b)
  }

  const friends = el('div', 'friends')
  FRIENDS.forEach((id, i) => {
    const here = i < progress.friends
    const b = button(`friend${here ? ' here' : ''}`, here ? THINGS[id].name : 'Ami mystère', picture(THINGS[id].icon))
    b.addEventListener('click', () => {
      if (here) visit(id)
      else speak('Joue pour découvrir qui arrive !')
    })
    friends.append(b)
  })
  const outside = button('outside', 'Se promener sur la carte', picture(THINGS.carte.icon))
  outside.addEventListener('click', stroll)
  app.append(outside, top, windows, friends, soundButton(), parentButton(signal))
}

/** Où le personnage s'est arrêté sur la carte. */
let mapStep = placeStep('chateau')

/** La carte : on y marche jusqu'à un lieu, qui lance son jeu et ramène ici. */
function stroll() {
  const signal = newScreen('outdoors')
  const back = button('round', 'Rentrer au château', ICON.home)
  back.addEventListener('click', home)
  app.append(worldMap({
    progress, at: mapStep, signal,
    onMove: (step) => { mapStep = step },
    onPlace: (id) => {
      const { game } = PLACES[id]
      if (game) play([game], stroll)
      else home()
    },
    onHero: () => {
      if (heroes(progress).length > 1) chooseHero('Qui se promène ?', stroll, stroll)
      else speak(THINGS[progress.hero].name)
    },
  }), back)
  speak('Où veux-tu aller ?')
}

/** La pièce d'un ami gagné, avec des portes vers celles des autres. */
function visit(id: Id) {
  newScreen('play')
  const here = FRIENDS.slice(0, progress.friends)
  const back = button('round', 'Retour au château', ICON.home)
  back.addEventListener('click', home)
  const bar = el('header', 'bar')
  bar.append(back)
  const door = (step: number, label: string, dir: string) => {
    const b = button('round', label, `<span class="arrow ${dir}">${ICON.arrow}</span>`)
    b.addEventListener('click', () => visit(here[(here.indexOf(id) + step + here.length) % here.length]!))
    return b
  }
  const title = el('p', 'banner on room-title', capital(THINGS[id].name))
  const walk = button('round walk', `Guider ${THINGS[id].name} jusqu'au château`, ICON.play)
  walk.addEventListener('click', () => { update({ ...progress, hero: id }); play(['chemin']) })
  if (here.length > 1) bar.append(door(-1, 'Pièce précédente', 'gauche'), title, door(1, 'Pièce suivante', 'droite'), walk)
  else bar.append(title, walk)
  app.append(bar, room(id))
  speak(`La pièce de ${THINGS[id].name}`.replace('de le ', 'du '))
}

function chooseHero(question: string, then: () => void, cancel: () => void) {
  newScreen('play')
  const back = button('round', 'Retour', ICON.home)
  back.addEventListener('click', cancel)
  const bar = el('header', 'bar')
  bar.append(back, el('p', 'banner on room-title', question))
  const board = el('section', 'tiles tiles-many')
  for (const id of heroes(progress)) {
    const tile = button('tile', THINGS[id].name, picture(THINGS[id].icon))
    tile.classList.toggle('selected', id === progress.hero)
    tile.addEventListener('click', () => { update({ ...progress, hero: id }); then() })
    board.append(tile)
  }
  app.append(bar, board)
  speak(question)
}

/** Joue les jeux donnés à tour de rôle, une manche chacun ; `leave` ramène d'où l'on vient. */
function play(ids: GameId[], leave: () => void = home) {
  const signal = newScreen('play')
  let turn = 0
  let question = ''
  const banner = el('p', 'banner')
  banner.setAttribute('aria-live', 'polite')
  const show = (text: string) => {
    banner.textContent = text
    banner.classList.add('on')
    banner.classList.toggle('long', text.length > 48)
  }
  let current: GameId | undefined
  const ask = (text: string) => {
    question = text
    speak(text)
    // Aux ballons, lire « Éclate le nombre 17 » donnerait la réponse : on écoute d'abord.
    if (current !== 'ballons' || !canSpeak()) show(text)
  }

  const back = leave === home
    ? button('round', 'Retour au château', ICON.home)
    : button('round', 'Retour à la carte', picture(THINGS.carte.icon))
  back.addEventListener('click', leave)
  const listen = button('round', 'Réécouter la consigne', ICON.listen)
  listen.addEventListener('click', () => ask(question))
  const petals = el('div', 'play-rose', rose(progress.petals))
  const bar = el('header', 'bar')
  const level = el('div', 'level')
  const middle = el('div', 'middle')
  middle.append(banner, level)
  bar.append(back, listen, middle, petals)
  const stage = el('section', 'stage')
  app.append(bar, stage)

  const next = () => {
    const id = ids[turn++ % ids.length]!
    const max = LEVELS[id].length
    current = id
    level.innerHTML = stars(progress.levels[id], max)
    stage.replaceChildren()
    banner.classList.remove('on')
    banner.textContent = ''
    // Chaque manche a ses propres écouteurs, coupés dès qu'elle finit.
    const round = new AbortController()
    signal.addEventListener('abort', () => round.abort(), { once: true })
    GAMES[id].run({
      stage, hero: THINGS[progress.hero], level: progress.levels[id], signal: round.signal, show, ask,
      done: (clean) => {
        round.abort()
        const { next: after, newFriend, levelChange } = advance(progress, id, clean)
        const full = after.petals === 0
        update(after)
        petals.innerHTML = rose(full ? PETALS : after.petals)
        petals.firstElementChild!.animate(
          [{ transform: 'none' }, { transform: 'scale(1.5) rotate(20deg)' }, { transform: 'none' }], { duration: 600 },
        )
        if (levelChange) showLevelChange(level, after.levels[id], max, levelChange > 0, show)
        const pause = levelChange ? 3200 : 0
        if (full) {
          later(pause + 500, signal, () => celebrate(newFriend, () => { petals.innerHTML = rose(0); next() }))
        } else {
          later(pause + 700, signal, next)
        }
      },
    })
  }
  next()
}

function showLevelChange(box: HTMLElement, now: number, max: number, up: boolean, show: (text: string) => void) {
  const text = up ? `Bravo ! Tu montes au niveau ${now} !` : `On s'entraîne encore un peu au niveau ${now}.`
  show(text)
  speak(text)
  box.innerHTML = stars(now, max)
  // L'étoile gagnée jaillit ; l'étoile perdue s'éteint doucement.
  const star = box.querySelectorAll('.star')[up ? now - 1 : now]!
  if (up) {
    sfx.win()
    star.animate([{ transform: 'scale(0)' }, { transform: 'scale(3.2) rotate(72deg)', offset: 0.4 }, { transform: 'none' }], { duration: 1300, easing: 'ease-out' })
  } else {
    star.animate([{ fill: '#ffd02e' }, { fill: '#100e2c' }], { duration: 1500 })
  }
}

/** Le grand moment : la rosace pleine s'illumine et un ami en sort. */
function celebrate(newFriend: boolean, then: () => void) {
  const friend = FRIENDS[newFriend ? progress.friends - 1 : Math.floor(Math.random() * FRIENDS.length)]!
  const name = THINGS[friend].name
  const text = newFriend ? `Bravo ! ${capital(name)} arrive au château !` : 'Bravo ! La rosace est toute allumée !'
  const party = button('party', 'Continuer', `${rose(PETALS)}${picture(THINGS[friend].icon, 'guest')}<span class="party-text">${text}</span>`)
  app.append(party)
  sfx.win()
  speak(text)
  // Court délai : un doigt encore en train de jouer ne doit pas fermer l'écran.
  later(1200, screen.signal, () => {
    party.focus()
    party.addEventListener('click', () => { party.remove(); then() }, { once: true })
  })
}

function soundButton() {
  const b = button('sound', '', '')
  const draw = () => {
    b.innerHTML = progress.muted ? ICON.muted : ICON.listen
    b.classList.toggle('off', progress.muted)
    b.setAttribute('aria-label', progress.muted ? 'Remettre le son' : 'Couper le son')
  }
  b.addEventListener('click', () => {
    update({ ...progress, muted: !progress.muted })
    setMuted(progress.muted)
    draw()
    sfx.good()
  })
  draw()
  return b
}

function parentButton(signal: AbortSignal) {
  const b = button('parent', 'Réglages des parents : appui long', ICON.gear)
  let timer = 0
  const stop = () => { clearTimeout(timer); b.classList.remove('holding') }
  const start = () => { stop(); b.classList.add('holding'); timer = window.setTimeout(() => { stop(); settings() }, 1500) }
  b.addEventListener('pointerdown', start)
  for (const type of ['pointerup', 'pointerleave', 'pointercancel', 'keyup', 'blur']) b.addEventListener(type, stop)
  b.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.repeat) start() })
  signal.addEventListener('abort', stop)
  return b
}

function settings() {
  const dialog = el('dialog', 'settings')
  const rows = (Object.keys(GAMES) as GameId[]).map((id) => `
    <label>${GAMES[id].title}
      <select name="${id}">${LEVELS[id].map((label, i) =>
        `<option value="${i + 1}"${progress.levels[id] === i + 1 ? ' selected' : ''}>${i + 1}. ${label}</option>`).join('')}
      </select></label>`).join('')
  dialog.innerHTML = `<form method="dialog">
    <div class="settings-top"><h2>Réglages des parents</h2><button type="button" class="close" aria-label="Fermer sans enregistrer">${ICON.close}</button></div>
    <p>Le niveau monte après trois manches réussies d'affilée et redescend après deux manches difficiles.</p>
    ${rows}
    <label class="check"><input type="checkbox" name="voice"${progress.voice ? ' checked' : ''}> Lire les consignes à voix haute</label>
    ${progress.voice && !hasVoice() ? "<p class=\"warn\">Aucune voix française sur cet appareil : les consignes sont écrites. Sur Android, installe le français dans Paramètres, Synthèse vocale.</p>" : ''}
    <div class="actions"><button type="button" class="reset">Tout recommencer à zéro</button><button value="save" class="save">Enregistrer</button></div>
  </form>`
  const form = dialog.querySelector('form')!
  form.addEventListener('submit', () => {
    const data = new FormData(form)
    const levels = { ...progress.levels }
    for (const id of Object.keys(GAMES) as GameId[]) levels[id] = Number(data.get(id))
    update({ ...progress, levels, streaks: fresh().streaks, voice: data.has('voice') })
    setVoice(progress.voice)
  })
  // La croix, ou un appui à côté de la fenêtre : on sort sans rien changer.
  dialog.querySelector('.close')!.addEventListener('click', () => dialog.close())
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close() })
  dialog.querySelector('.reset')!.addEventListener('click', () => {
    if (!confirm('Effacer les amis et les niveaux ?')) return
    update(fresh())
    setVoice(true)
    setMuted(false)
    dialog.close()
  })
  dialog.addEventListener('close', () => { dialog.remove(); home() })
  document.body.append(dialog)
  dialog.showModal()
}

document.addEventListener('contextmenu', (e) => e.preventDefault())
// Sans cela, Chrome prend un glissement pour un défilement et avale l'appui qui le suit.
app.addEventListener('touchmove', (e) => { if (e.cancelable) e.preventDefault() }, { passive: false })
home()
