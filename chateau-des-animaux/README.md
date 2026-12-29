# Le château des animaux

Jeux éducatifs (5 ans) : trouver l'intrus, relier les paires, éclater les ballons, continuer une suite, programmer un chemin. Chaque ami gagné a sa pièce dans le château et peut devenir le personnage du chemin et de la carte, où l'on marche jusqu'aux lieux qui lancent les jeux (`src/world.ts`). Appli web installable, jouable hors ligne.

- `pnpm dev` : développement, accessible depuis le Wi-Fi
- `pnpm test` : tests des manches et de la progression
- `pnpm build` : génère `public/chateau-des-animaux/`, **à commiter avec les sources** (le serveur n'a pas Node), servi sur `/chateau-des-animaux/`
- `pnpm icons` : à relancer après l'ajout d'un objet dans `src/data.ts`

Le contenu et les pièces (`ROOMS`) sont dans `src/data.ts`, les niveaux dans `src/rounds.ts` et `src/path.ts`. Réglages des parents : appui long sur l'icône en haut à droite de l'accueil.

Dessins : [Fluent Emoji](https://github.com/microsoft/fluentui-emoji) (MIT). Police : Andika (SIL OFL).
