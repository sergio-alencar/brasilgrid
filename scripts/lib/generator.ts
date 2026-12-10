import type { CategoryDef } from '../../data/categories/types.ts'

export interface GeneratorOptions {
  from: string
  days: number
  seed: number
  /** Dias mínimos entre dois usos da mesma categoria. */
  cooldownDays: number
  minAnswersPerCell: number
  minFamilies: number
  attemptsPerDay: number
}

export interface GeneratedPuzzle {
  playDate: string
  rows: string[]
  cols: string[]
  /** 9 células em ordem de leitura, cada uma com as UFs válidas. */
  cells: string[][]
  solution: string[]
  metrics: {
    minAnswers: number
    totalAnswers: number
    traps: number
    trivialCells: number
    /** Pares de células da mesma linha ou coluna com exatamente as mesmas respostas. */
    duplicateCells: number
    difficulty: number
  }
  /** Intervalo mínimo efetivamente respeitado (menor que o pedido quando faltam categorias). */
  cooldownUsed: number
}

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Uma UF diferente por célula (Kuhn). Devolve null se não houver. */
export function findMatching(cells: string[][], fixed: Map<number, string> = new Map()): string[] | null {
  const owner = new Map<string, number>()
  for (const [cell, uf] of fixed) owner.set(uf, cell)

  const tryCell = (cell: number, seen: Set<string>): boolean => {
    for (const uf of cells[cell]) {
      if (seen.has(uf)) continue
      seen.add(uf)
      const current = owner.get(uf)
      if (current !== undefined && fixed.has(current)) continue
      if (current === undefined || tryCell(current, seen)) {
        owner.set(uf, cell)
        return true
      }
    }
    return false
  }

  for (let cell = 0; cell < cells.length; cell++) {
    if (fixed.has(cell)) continue
    if (!tryCell(cell, new Set())) return null
  }
  const result: string[] = []
  for (const [uf, cell] of owner) result[cell] = uf
  return result
}

/** Respostas válidas que, se usadas, impedem completar a grade. */
export function countTraps(cells: string[][]): number {
  let traps = 0
  cells.forEach((answers, cell) => {
    for (const uf of answers) {
      if (!findMatching(cells, new Map([[cell, uf]]))) traps++
    }
  })
  return traps
}

function overlap(a: CategoryDef, b: CategoryDef): number {
  const bs = new Set<string>(b.members)
  return a.members.filter((m) => bs.has(m)).length
}

/**
 * Intervalo padrão entre usos da mesma categoria. Com ~80 categorias, 10 dias
 * deixava só ~20 livres por dia e as mesmas grades voltavam em ciclo; 8 dias
 * zerou as grades repetidas num teste de 90 dias.
 */
export function defaultCooldownDays(categoryCount: number): number {
  return Math.min(8, Math.floor(categoryCount / 6) - 2)
}

/** Acima disso, duas categorias são parecidas demais para dividir uma grade. */
export const MAX_CATEGORY_SIMILARITY = 0.7

/** Índice de Jaccard: UFs em comum ÷ UFs de qualquer uma das duas. */
export function similarity(a: CategoryDef, b: CategoryDef): number {
  const union = new Set<string>([...a.members, ...b.members]).size
  return union ? overlap(a, b) / union : 0
}

function tooSimilar(a: CategoryDef, b: CategoryDef): boolean {
  return similarity(a, b) >= MAX_CATEGORY_SIMILARITY
}

/** Pares de células na mesma linha ou coluna com o mesmo conjunto de respostas. */
export function countDuplicateCells(cells: string[][]): number {
  const key = cells.map((a) => [...a].sort().join(','))
  let dup = 0
  for (let i = 0; i < 9; i++) {
    for (let j = i + 1; j < 9; j++) {
      const sameLine = Math.floor(i / 3) === Math.floor(j / 3) || i % 3 === j % 3
      if (sameLine && key[i] === key[j]) dup++
    }
  }
  return dup
}

function isSubset(a: Set<string>, b: Set<string>): boolean {
  for (const x of a) if (!b.has(x)) return false
  return true
}

function addDays(date: string, n: number): string {
  const d = new Date(`${date}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

function pick<T>(items: readonly T[], count: number, rand: () => number): T[] {
  const pool = [...items]
  const out: T[] = []
  while (out.length < count && pool.length) out.push(pool.splice(Math.floor(rand() * pool.length), 1)[0])
  return out
}

export function evaluateGrid(rows: CategoryDef[], cols: CategoryDef[], minAnswers: number) {
  const cells: string[][] = []
  let trivialCells = 0
  for (const r of rows) {
    for (const c of cols) {
      const rs = new Set<string>(r.members)
      const cs = new Set<string>(c.members)
      cells.push([...rs].filter((uf) => cs.has(uf)).sort())
      if (isSubset(rs, cs) || isSubset(cs, rs)) trivialCells++
    }
  }
  if (cells.some((a) => a.length < minAnswers)) return null
  const solution = findMatching(cells)
  if (!solution) return null
  const traps = countTraps(cells)
  const sizes = cells.map((a) => a.length)
  const difficulty =
    [...rows, ...cols].reduce((s, c) => s + c.difficulty, 0) / 6 + sizes.filter((n) => n <= 2).length * 0.2
  return {
    cells,
    solution,
    metrics: {
      minAnswers: Math.min(...sizes),
      totalAnswers: sizes.reduce((a, b) => a + b, 0),
      traps,
      trivialCells,
      duplicateCells: countDuplicateCells(cells),
      difficulty: Math.round(difficulty * 100) / 100,
    },
  }
}

function penalty(m: GeneratedPuzzle['metrics'], cells: string[][]): number {
  const tightCells = cells.filter((a) => a.length === 2).length
  const hugeCells = cells.filter((a) => a.length > 8).length
  return m.traps * 10 + m.duplicateCells * 10 + m.trivialCells * 3 + tightCells * 1 + hugeCells * 2
}

export type Availability = (categoryId: string, cooldown: number) => boolean
/** Se as duas categorias já apareceram juntas numa grade recente. */
export type PairSeen = (a: string, b: string) => boolean

/** Dias em que dividir grade com a mesma categoria ainda conta como repetição. */
export const PAIR_REPEAT_WINDOW = 60
const PAIR_REPEAT_PENALTY = 3

const pairKey = (a: string, b: string) => (a < b ? `${a}|${b}` : `${b}|${a}`)

function repeatedPairs(ids: string[], pairSeen: PairSeen): number {
  let n = 0
  for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) if (pairSeen(ids[i], ids[j])) n++
  return n
}

/** Uma tentativa de grade para uma data, respeitando isAvailable(categoria, cooldown). */
function pickPuzzle(
  categories: CategoryDef[],
  rand: () => number,
  opts: Pick<GeneratorOptions, 'minAnswersPerCell' | 'minFamilies' | 'attemptsPerDay'>,
  playDate: string,
  isAvailable: Availability,
  cooldown: number,
  pairSeen: PairSeen,
): { puzzle: GeneratedPuzzle; score: number } | null {
  const available = categories.filter((c) => isAvailable(c.id, cooldown))
  let best: { puzzle: GeneratedPuzzle; score: number } | null = null

  for (let attempt = 0; attempt < opts.attemptsPerDay; attempt++) {
    const rows = pick(available, 3, rand)
    if (rows.length < 3 || new Set(rows.map((c) => c.family)).size < 3) continue
    if (tooSimilar(rows[0], rows[1]) || tooSimilar(rows[0], rows[2]) || tooSimilar(rows[1], rows[2])) continue
    // Só colunas que cruzam bem com as três linhas e não repetem nenhuma delas.
    const compatible = available.filter(
      (c) => !rows.includes(c) && rows.every((r) => overlap(r, c) >= opts.minAnswersPerCell && !tooSimilar(r, c)),
    )
    const cols = pick(compatible, 3, rand)
    if (cols.length < 3 || new Set(cols.map((c) => c.family)).size < 3) continue
    if (tooSimilar(cols[0], cols[1]) || tooSimilar(cols[0], cols[2]) || tooSimilar(cols[1], cols[2])) continue
    if (new Set([...rows, ...cols].map((c) => c.family)).size < opts.minFamilies) continue

    const result = evaluateGrid(rows, cols, opts.minAnswersPerCell)
    if (!result) continue
    const ids = [...rows, ...cols].map((c) => c.id)
    const score = penalty(result.metrics, result.cells) + repeatedPairs(ids, pairSeen) * PAIR_REPEAT_PENALTY
    if (!best || score < best.score) {
      best = {
        score,
        puzzle: { playDate, rows: rows.map((c) => c.id), cols: cols.map((c) => c.id), ...result, cooldownUsed: cooldown },
      }
      if (score === 0) break
    }
  }
  return best
}

/** Tenta o intervalo pedido e vai afrouxando; prioriza 0 armadilhas e 0 células repetidas sobre o intervalo maior. */
function pickWithFallback(
  categories: CategoryDef[],
  rand: () => number,
  opts: Pick<GeneratorOptions, 'minAnswersPerCell' | 'minFamilies' | 'attemptsPerDay'>,
  playDate: string,
  isAvailable: Availability,
  maxCooldown: number,
  pairSeen: PairSeen,
): { puzzle: GeneratedPuzzle; score: number } | null {
  let best: { puzzle: GeneratedPuzzle; score: number } | null = null
  for (let cooldown = maxCooldown; cooldown >= 0; cooldown--) {
    const found = pickPuzzle(categories, rand, opts, playDate, isAvailable, cooldown, pairSeen)
    if (!found) continue
    if (!best) best = found
    if (found.puzzle.metrics.traps === 0 && found.puzzle.metrics.duplicateCells === 0) return found
  }
  return best
}

/** Grades já publicadas antes de opts.from, para o intervalo valer entre lotes. */
export interface UsageHistory {
  playDate: string
  categoryIds: string[]
}

export function generatePuzzles(
  categories: CategoryDef[],
  opts: GeneratorOptions,
  history: UsageHistory[] = [],
): GeneratedPuzzle[] {
  const rand = mulberry32(opts.seed)
  const lastUsed = new Map<string, number>()
  const lastTogether = new Map<string, number>()
  const markUsed = (ids: string[], day: number) => {
    for (const id of ids) lastUsed.set(id, day)
    for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) lastTogether.set(pairKey(ids[i], ids[j]), day)
  }
  for (const h of [...history].sort((a, b) => a.playDate.localeCompare(b.playDate))) {
    markUsed(h.categoryIds, diffDays(h.playDate, opts.from))
  }
  const puzzles: GeneratedPuzzle[] = []

  for (let day = 0; day < opts.days; day++) {
    const isAvailable: Availability = (id, cooldown) => {
      const used = lastUsed.get(id)
      return used === undefined || day - used > cooldown
    }
    const pairSeen: PairSeen = (a, b) => {
      const seen = lastTogether.get(pairKey(a, b))
      return seen !== undefined && day - seen <= PAIR_REPEAT_WINDOW
    }
    const best = pickWithFallback(categories, rand, opts, addDays(opts.from, day), isAvailable, opts.cooldownDays, pairSeen)
    if (!best) throw new Error(`Não achei grade válida para ${addDays(opts.from, day)}; adicione categorias`)
    markUsed([...best.puzzle.rows, ...best.puzzle.cols], day)
    puzzles.push(best.puzzle)
  }
  return puzzles
}

function diffDays(a: string, b: string): number {
  return Math.round((Date.parse(`${a}T00:00:00Z`) - Date.parse(`${b}T00:00:00Z`)) / 86_400_000)
}

/**
 * Gera uma grade nova para uma data já existente num lote, sem repetir categoria
 * usada por nenhuma OUTRA grade do lote a menos de cooldownDays de distância
 * (nos dois sentidos). Usada para substituir grades rejeitadas na revisão.
 */
export function regeneratePuzzle(
  categories: CategoryDef[],
  batch: GeneratedPuzzle[],
  targetDate: string,
  opts: Pick<GeneratorOptions, 'cooldownDays' | 'minAnswersPerCell' | 'minFamilies' | 'attemptsPerDay'>,
  seed: number,
): GeneratedPuzzle {
  const rand = mulberry32(seed)
  // Importante: NÃO exclui a própria data. Isso faz suas 6 categorias originais
  // contarem como "usadas a distância 0", garantindo uma grade genuinamente
  // diferente — senão a busca tende a escolher de volta a mesma combinação,
  // que ficaria livre por não estar mais "em uso" em nenhum outro dia.
  const isAvailable: Availability = (id, cooldown) => {
    const distances = batch
      .filter((p) => p.rows.includes(id) || p.cols.includes(id))
      .map((p) => Math.abs(diffDays(p.playDate, targetDate)))
    return distances.length === 0 || Math.min(...distances) > cooldown
  }
  const pairSeen: PairSeen = (a, b) =>
    batch.some(
      (p) =>
        Math.abs(diffDays(p.playDate, targetDate)) <= PAIR_REPEAT_WINDOW &&
        [...p.rows, ...p.cols].includes(a) &&
        [...p.rows, ...p.cols].includes(b),
    )

  const best = pickWithFallback(categories, rand, opts, targetDate, isAvailable, opts.cooldownDays, pairSeen)
  if (!best) throw new Error(`Não achei grade nova para ${targetDate}; adicione categorias`)
  return best.puzzle
}
