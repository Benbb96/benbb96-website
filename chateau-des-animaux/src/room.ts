import { speak } from './audio'
import { ROOMS, THINGS, type Id } from './data'
import { button, el, picture } from './ui'

/** Où se placent les cinq objets (en % de la largeur) : deux au mur, trois au sol. */
const SPOTS = [22, 78, 15, 50, 85]

/** La pièce d'un ami : toucher un objet le nomme et fait venir l'ami à côté. */
export function room(id: Id): HTMLElement {
  const { wall, floor, line, things } = ROOMS[id]!
  const scene = el('section', 'scene', '<div class="floor"></div><div class="scene-window"></div>')
  scene.style.setProperty('--wall', wall)
  scene.style.setProperty('--floor', floor)

  const friend = button('host', THINGS[id].name, picture(THINGS[id].icon))
  const hop = (node: HTMLElement) => node.firstElementChild!.animate(
    [{ transform: 'none' }, { transform: 'translateY(-22%)' }, { transform: 'none' }], { duration: 420, easing: 'ease-out' },
  )
  friend.style.left = '50%'
  friend.addEventListener('click', () => { hop(friend); speak(line) })
  scene.append(friend)

  things.forEach((thing, i) => {
    const x = SPOTS[i]!
    const node = button(i < 2 ? 'thing on-wall' : 'thing', THINGS[thing].name, picture(THINGS[thing].icon))
    node.style.left = `${x}%`
    node.addEventListener('click', () => {
      // L'ami reste entièrement visible, même près des bords.
      friend.style.left = `${Math.min(80, Math.max(20, x))}%`
      hop(node)
      speak(THINGS[thing].name)
    })
    scene.append(node)
  })
  return scene
}
