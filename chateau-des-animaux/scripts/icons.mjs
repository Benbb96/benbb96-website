// Extrait de Fluent Emoji (MIT) les seuls dessins utilisés, vers src/icons.json.
// Relancer `pnpm icons` après avoir ajouté un objet dans src/data.ts.
import { readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'

const set = createRequire(import.meta.url)('@iconify-json/fluent-emoji-flat/icons.json')
const source = readFileSync(new URL('../src/data.ts', import.meta.url), 'utf8')
const names = [...source.matchAll(/icon: '([^']+)'/g)].map((m) => m[1])
const out = {}
for (const name of [...new Set(names)].sort()) {
  const icon = set.icons[name] ?? set.icons[set.aliases?.[name]?.parent]
  if (!icon) throw new Error(`Icône inconnue : ${name}`)
  out[name] = icon.body
}
writeFileSync(new URL('../src/icons.json', import.meta.url), JSON.stringify(out) + '\n')
console.log(`${Object.keys(out).length} icônes`)
