// Lista, em Markdown, as categorias cujo gabarito só existe à mão (sem
// derive/numeric conferindo contra data/ufs.json). Usado pela revisão anual
// (.github/workflows/annual-review.yml), que abre uma issue com este texto.
import { CATEGORIES } from '../data/categories/index.ts'

const manual = CATEGORIES.filter((c) => !c.derive && !c.numeric)
const byFamily = new Map<string, typeof manual>()
for (const c of manual) byFamily.set(c.family, [...(byFamily.get(c.family) ?? []), c])

const lines = [
  `Revisão anual: ${manual.length} de ${CATEGORIES.length} categorias têm a lista de UFs escrita à mão, sem conferência automática.`,
  'Confira cada uma contra a fonte e marque aqui. Se algo mudou, corrija `members` em `data/categories/*.ts` (grades já publicadas não mudam).',
  '',
  'Antes, atualize os dados automáticos: `npm run data:fetch-ibge && npm run data:fetch-ibge-territory && npm run data:fetch-ibge-production && npm run data:fetch-wikidata && npm run data:build && npm run data:validate`.',
  '',
]
for (const [family, defs] of byFamily) {
  lines.push(`### ${family}`, '')
  for (const c of defs) lines.push(`- [ ] \`${c.id}\` — ${c.label} ([${c.source.name}](${c.source.url}))`)
  lines.push('')
}
console.log(lines.join('\n'))
