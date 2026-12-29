export type Thing = { icon: string; name: string }

// name = ce que dit la voix, article compris.
export const THINGS = {
  chat: { icon: 'cat', name: 'le chat' },
  chien: { icon: 'dog', name: 'le chien' },
  vache: { icon: 'cow', name: 'la vache' },
  cochon: { icon: 'pig', name: 'le cochon' },
  cheval: { icon: 'horse', name: 'le cheval' },
  mouton: { icon: 'ewe', name: 'le mouton' },
  lapin: { icon: 'rabbit', name: 'le lapin' },
  souris: { icon: 'mouse-face', name: 'la souris' },
  poule: { icon: 'chicken', name: 'la poule' },
  lion: { icon: 'lion', name: 'le lion' },
  elephant: { icon: 'elephant', name: "l'éléphant" },
  girafe: { icon: 'giraffe', name: 'la girafe' },
  zebre: { icon: 'zebra', name: 'le zèbre' },
  singe: { icon: 'monkey', name: 'le singe' },
  baleine: { icon: 'spouting-whale', name: 'la baleine' },
  dauphin: { icon: 'dolphin', name: 'le dauphin' },
  poisson: { icon: 'tropical-fish', name: 'le poisson' },
  pieuvre: { icon: 'octopus', name: 'la pieuvre' },
  requin: { icon: 'shark', name: 'le requin' },
  tortue: { icon: 'turtle', name: 'la tortue' },
  aigle: { icon: 'eagle', name: "l'aigle" },
  hibou: { icon: 'owl', name: 'le hibou' },
  perroquet: { icon: 'parrot', name: 'le perroquet' },
  cygne: { icon: 'swan', name: 'le cygne' },
  flamant: { icon: 'flamingo', name: 'le flamant rose' },
  papillon: { icon: 'butterfly', name: 'le papillon' },
  abeille: { icon: 'honeybee', name: "l'abeille" },
  coccinelle: { icon: 'lady-beetle', name: 'la coccinelle' },
  araignee: { icon: 'spider', name: "l'araignée" },
  ours: { icon: 'bear', name: "l'ours" },
  panda: { icon: 'panda', name: 'le panda' },
  renard: { icon: 'fox', name: 'le renard' },
  grenouille: { icon: 'frog', name: 'la grenouille' },
  herisson: { icon: 'hedgehog', name: 'le hérisson' },
  pingouin: { icon: 'penguin', name: 'le manchot' },
  licorne: { icon: 'unicorn', name: 'la licorne' },
  dragon: { icon: 'dragon', name: 'le dragon' },
  loup: { icon: 'wolf', name: 'le loup' },
  pomme: { icon: 'red-apple', name: 'la pomme' },
  banane: { icon: 'banana', name: 'la banane' },
  fraise: { icon: 'strawberry', name: 'la fraise' },
  raisin: { icon: 'grapes', name: 'le raisin' },
  cerise: { icon: 'cherries', name: 'les cerises' },
  poire: { icon: 'pear', name: 'la poire' },
  ananas: { icon: 'pineapple', name: "l'ananas" },
  carotte: { icon: 'carrot', name: 'la carotte' },
  brocoli: { icon: 'broccoli', name: 'le brocoli' },
  aubergine: { icon: 'eggplant', name: "l'aubergine" },
  concombre: { icon: 'cucumber', name: 'le concombre' },
  patate: { icon: 'potato', name: 'la pomme de terre' },
  voiture: { icon: 'automobile', name: 'la voiture' },
  bus: { icon: 'bus', name: 'le bus' },
  velo: { icon: 'bicycle', name: 'le vélo' },
  tracteur: { icon: 'tractor', name: 'le tracteur' },
  pompiers: { icon: 'fire-engine', name: 'le camion de pompiers' },
  avion: { icon: 'airplane', name: "l'avion" },
  helico: { icon: 'helicopter', name: "l'hélicoptère" },
  fusee: { icon: 'rocket', name: 'la fusée' },
  tshirt: { icon: 't-shirt', name: 'le tee-shirt' },
  robe: { icon: 'dress', name: 'la robe' },
  pantalon: { icon: 'jeans', name: 'le pantalon' },
  chaussettes: { icon: 'socks', name: 'les chaussettes' },
  gants: { icon: 'gloves', name: 'les gants' },
  echarpe: { icon: 'scarf', name: "l'écharpe" },
  guitare: { icon: 'guitar', name: 'la guitare' },
  violon: { icon: 'violin', name: 'le violon' },
  tambour: { icon: 'drum', name: 'le tambour' },
  trompette: { icon: 'trumpet', name: 'la trompette' },
  princesse: { icon: 'princess', name: 'la princesse' },
  couronne: { icon: 'crown', name: 'la couronne' },
  chateau: { icon: 'castle', name: 'le château' },
  os: { icon: 'bone', name: "l'os" },
  fromage: { icon: 'cheese-wedge', name: 'le fromage' },
  miel: { icon: 'honey-pot', name: 'le pot de miel' },
  toile: { icon: 'spider-web', name: "la toile d'araignée" },
  oeuf: { icon: 'egg', name: "l'œuf" },
  cle: { icon: 'key', name: 'la clé' },
  cadenas: { icon: 'locked', name: 'le cadenas' },
  parapluie: { icon: 'umbrella', name: 'le parapluie' },
  pluie: { icon: 'cloud-with-rain', name: 'la pluie' },
  soleil: { icon: 'sun', name: 'le soleil' },
  lune: { icon: 'crescent-moon', name: 'la lune' },
  etoile: { icon: 'star', name: "l'étoile" },
  maison: { icon: 'house', name: 'la maison' },
  lit: { icon: 'bed', name: 'le lit' },
  rose: { icon: 'rose', name: 'la rose' },
  sapin: { icon: 'evergreen-tree', name: 'le sapin' },
  arbre: { icon: 'deciduous-tree', name: "l'arbre" },
  rocher: { icon: 'rock', name: 'le rocher' },
  ballon: { icon: 'balloon', name: 'le ballon' },
  carte: { icon: 'world-map', name: 'la carte' },
  ferme: { icon: 'house-with-garden', name: 'la ferme' },
  village: { icon: 'houses', name: 'le village' },
  foire: { icon: 'ferris-wheel', name: 'la fête foraine' },
  gare: { icon: 'station', name: 'la gare' },
  foret: { icon: 'evergreen-tree', name: 'la forêt' },
  boussole: { icon: 'compass', name: 'la boussole' },
  train: { icon: 'locomotive', name: 'le train' },
  tournesol: { icon: 'sunflower', name: 'le tournesol' },
  arcenciel: { icon: 'rainbow', name: "l'arc-en-ciel" },
  nuage: { icon: 'cloud', name: 'le nuage' },
  gateau: { icon: 'birthday-cake', name: 'le gâteau' },
  feuille: { icon: 'maple-leaf', name: 'la feuille' },
  champignon: { icon: 'mushroom', name: 'le champignon' },
  livres: { icon: 'books', name: 'les livres' },
  bougie: { icon: 'candle', name: 'la bougie' },
  miroir: { icon: 'mirror', name: 'le miroir' },
  plante: { icon: 'potted-plant', name: 'la plante' },
  the: { icon: 'hot-beverage', name: 'la tasse de thé' },
  peluche: { icon: 'teddy-bear', name: 'la peluche' },
  canape: { icon: 'couch-and-lamp', name: 'le canapé' },
  telescope: { icon: 'telescope', name: 'le télescope' },
  parchemin: { icon: 'scroll', name: 'le parchemin' },
  feu: { icon: 'fire', name: 'le feu' },
  diamant: { icon: 'gem-stone', name: 'le diamant' },
  piece: { icon: 'coin', name: "la pièce d'or" },
  boule: { icon: 'crystal-ball', name: 'la boule de cristal' },
  flocon: { icon: 'snowflake', name: 'le flocon' },
  bonhomme: { icon: 'snowman', name: 'le bonhomme de neige' },
  glacon: { icon: 'ice', name: 'le glaçon' },
  lotus: { icon: 'lotus', name: 'la fleur de lotus' },
  vague: { icon: 'water-wave', name: 'la vague' },
  baignoire: { icon: 'bathtub', name: 'la baignoire' },
  fontaine: { icon: 'fountain', name: 'la fontaine' },
  tulipe: { icon: 'tulip', name: 'la tulipe' },
  marmite: { icon: 'pot-of-food', name: 'la marmite' },
  tente: { icon: 'camping', name: 'la tente' },
  palmier: { icon: 'palm-tree', name: 'le palmier' },
  viande: { icon: 'meat-on-bone', name: 'la viande' },
} satisfies Record<string, Thing>

export type Id = keyof typeof THINGS

export const GROUPS = {
  animaux: { are: 'des animaux', ids: ['chat', 'cheval', 'lapin', 'elephant', 'girafe', 'tortue', 'panda'] },
  fruits: { are: 'des fruits', ids: ['pomme', 'banane', 'fraise', 'raisin', 'cerise', 'poire', 'ananas'] },
  legumes: { are: 'des légumes', ids: ['carotte', 'brocoli', 'aubergine', 'concombre', 'patate'] },
  vehicules: { are: 'des véhicules', ids: ['voiture', 'bus', 'velo', 'tracteur', 'avion', 'pompiers'] },
  habits: { are: 'des habits', ids: ['tshirt', 'robe', 'pantalon', 'chaussettes', 'gants', 'echarpe'] },
  musique: { are: 'des instruments de musique', ids: ['guitare', 'violon', 'tambour', 'trompette'] },
  roulent: { are: 'des véhicules qui roulent', ids: ['voiture', 'bus', 'velo', 'tracteur', 'pompiers'] },
  volent: { are: 'des machines qui volent', ids: ['avion', 'helico', 'fusee'] },
  ferme: { are: 'des animaux de la ferme', ids: ['vache', 'cochon', 'cheval', 'mouton', 'poule'] },
  savane: { are: 'des animaux de la savane', ids: ['lion', 'elephant', 'girafe', 'zebre'] },
  mer: { are: 'des animaux de la mer', ids: ['baleine', 'dauphin', 'poisson', 'pieuvre', 'requin'] },
  oiseaux: { are: 'des oiseaux', ids: ['aigle', 'hibou', 'perroquet', 'cygne', 'flamant'] },
  petites: { are: 'des petites bêtes', ids: ['papillon', 'abeille', 'coccinelle', 'araignee'] },
} satisfies Record<string, { are: string; ids: Id[] }>

export type GroupId = keyof typeof GROUPS

export const FAR_GROUPS: GroupId[] = ['animaux', 'fruits', 'vehicules', 'habits', 'musique']

// Familles proches mais sans élément commun : [majorité, intrus].
export const NEAR_GROUPS: [GroupId, GroupId][] = [
  ['fruits', 'legumes'], ['legumes', 'fruits'],
  ['ferme', 'savane'], ['savane', 'ferme'],
  ['mer', 'savane'], ['mer', 'oiseaux'], ['oiseaux', 'mer'],
  ['oiseaux', 'petites'], ['petites', 'oiseaux'],
  ['roulent', 'volent'], ['volent', 'roulent'],
]

// Sans les cerises : le dessin en montre deux, on ne saurait pas quoi compter.
export const COUNTABLE: Id[] = GROUPS.fruits.ids.filter((id) => id !== 'cerise')

export const LOOKALIKES = ['bd', 'pq', 'mn', 'uv', 'EF', 'OQ', 'MN', 'PR', 'ao', 'ce', 'IT', 'VY']
export const WORD_TWINS = [
  ['chat', 'chut'], ['lion', 'lien'], ['ours', 'jour'], ['rose', 'robe'], ['lune', 'luge'],
  ['loup', 'long'], ['papa', 'papi'], ['roi', 'moi'], ['vache', 'tache'], ['lapin', 'matin'],
]

export const SHADOWS: Id[] = [
  'elephant', 'girafe', 'lapin', 'tortue', 'baleine', 'papillon', 'couronne', 'guitare',
  'chateau', 'parapluie', 'velo', 'banane', 'cle', 'robe', 'flamant', 'trompette',
]
export const LINKS: [Id, Id][] = [
  ['singe', 'banane'], ['lapin', 'carotte'], ['chien', 'os'], ['souris', 'fromage'],
  ['abeille', 'miel'], ['araignee', 'toile'], ['princesse', 'chateau'], ['poule', 'oeuf'],
  ['cle', 'cadenas'], ['parapluie', 'pluie'],
]
export const INITIALS: Partial<Record<string, Id>> = {
  A: 'avion', B: 'banane', C: 'chat', D: 'dauphin', F: 'fraise', G: 'girafe', H: 'hibou',
  L: 'lion', M: 'maison', O: 'ours', P: 'papillon', R: 'renard', S: 'soleil', T: 'tortue',
  V: 'vache', Z: 'zebre',
}
export const WORDS: [string, Id][] = [
  ['chat', 'chat'], ['lion', 'lion'], ['ours', 'ours'], ['loup', 'loup'], ['vache', 'vache'],
  ['lapin', 'lapin'], ['lune', 'lune'], ['rose', 'rose'], ['robe', 'robe'], ['lit', 'lit'],
  ['vélo', 'velo'], ['panda', 'panda'],
]

// Dans l'ordre d'arrivée au château.
export const FRIENDS: Id[] = [
  'licorne', 'renard', 'princesse', 'panda', 'hibou', 'dragon',
  'herisson', 'pingouin', 'grenouille', 'cygne', 'ours', 'lion',
]

/** La pièce de chaque ami : ce qu'il raconte, puis deux objets au mur et trois au sol. */
export const ROOMS: Partial<Record<Id, { wall: string; floor: string; line: string; things: Id[] }>> = {
  licorne: { wall: '#8f7be0', floor: '#f3b6d8', line: 'Ma corne est magique !', things: ['arcenciel', 'nuage', 'gateau', 'etoile', 'lit'] },
  renard: { wall: '#c9743a', floor: '#7a4a2b', line: "J'ai une belle queue rousse.", things: ['feuille', 'bougie', 'champignon', 'livres', 'raisin'] },
  princesse: { wall: '#d9679a', floor: '#8d3f74', line: 'Bienvenue dans mon château !', things: ['miroir', 'couronne', 'robe', 'rose', 'lit'] },
  panda: { wall: '#5aa47c', floor: '#d8c08a', line: "J'adore manger du bambou.", things: ['plante', 'tambour', 'the', 'peluche', 'canape'] },
  hibou: { wall: '#33427f', floor: '#6b4d8a', line: 'Je dors le jour et je me réveille la nuit.', things: ['lune', 'parchemin', 'telescope', 'livres', 'bougie'] },
  dragon: { wall: '#8c2f45', floor: '#4d2a3f', line: 'Je crache du feu, mais seulement pour allumer les bougies.', things: ['boule', 'couronne', 'feu', 'diamant', 'piece'] },
  herisson: { wall: '#a88a4a', floor: '#5f7a3a', line: "Quand j'ai peur, je me roule en boule.", things: ['feuille', 'soleil', 'pomme', 'champignon', 'lit'] },
  pingouin: { wall: '#4a9fc9', floor: '#e4f3fb', line: 'Je ne vole pas, mais je nage très bien !', things: ['flocon', 'echarpe', 'bonhomme', 'glacon', 'poisson'] },
  grenouille: { wall: '#3f9a68', floor: '#3a7fb5', line: "Avant d'être une grenouille, j'étais un têtard.", things: ['pluie', 'parapluie', 'lotus', 'vague', 'baignoire'] },
  cygne: { wall: '#7fa6d9', floor: '#b9d3ee', line: "Quand j'étais petit, mes plumes étaient grises.", things: ['miroir', 'violon', 'fontaine', 'tulipe', 'rose'] },
  ours: { wall: '#7d5a3c', floor: '#4e6b3a', line: "L'hiver, je dors longtemps dans ma tanière.", things: ['sapin', 'feuille', 'miel', 'marmite', 'tente'] },
  lion: { wall: '#e0a13a', floor: '#c97f3a', line: "Mon rugissement s'entend de très loin.", things: ['soleil', 'couronne', 'palmier', 'tambour', 'viande'] },
}

/** Petit dessin posé devant chaque lieu de la carte, qui rappelle son jeu. */
export const PLACE_ART = {
  chateau: 'couronne', ferme: 'fraise', village: 'banane', foire: 'ballon', gare: 'train', foret: 'boussole',
} satisfies Record<string, Id>

export const COLORS = [
  { name: 'rouge', plural: 'rouges', hex: '#e0263c' },
  { name: 'bleu', plural: 'bleus', hex: '#2f6fed' },
  { name: 'vert', plural: 'verts', hex: '#1d9a5b' },
  { name: 'jaune', plural: 'jaunes', hex: '#ffd02e' },
  { name: 'violet', plural: 'violets', hex: '#7a3fd0' },
  { name: 'orange', plural: 'oranges', hex: '#ff8a1f' },
  { name: 'rose', plural: 'roses', hex: '#ff8cc6' },
]

// Épeler évite que la voix lise « B » ou « M » de travers.
export const LETTER_SOUND: Record<string, string> = {
  A: 'a', B: 'bé', C: 'cé', D: 'dé', E: 'e', F: 'èf', G: 'gé', H: 'ache', I: 'i', J: 'ji',
  K: 'ka', L: 'èl', M: 'èm', N: 'èn', O: 'o', P: 'pé', Q: 'ku', R: 'èr', S: 'èss', T: 'té',
  U: 'u', V: 'vé', W: 'double vé', X: 'iks', Y: 'i grec', Z: 'zède',
}
