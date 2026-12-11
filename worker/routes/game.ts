import { and, asc, eq, lt, sql } from 'drizzle-orm'
import { Hono } from 'hono'
import { z } from 'zod'
import type {
  ArchiveResponse,
  CategoryInfo,
  CellResults,
  GameMode,
  GameState,
  GuessResponse,
  GuessResult,
  ResultsResponse,
  TodayResponse,
} from '../../shared/api.ts'
import { brasiliaDate } from '../../shared/brasiliaDay.ts'
import { MAX_GUESSES, pickPercent } from '../../shared/rarity.ts'
import { isUfCode } from '../../shared/ufs.ts'
import type { AuthSession } from '../auth.ts'
import type { Db } from '../db/client.ts'
import { cellPickCount, puzzle, puzzleCategory, puzzleCell, puzzleStats } from '../db/schema.ts'

type AppEnv = { Bindings: Env; Variables: { db: Db; session: AuthSession | null } }

const modeSchema = z.enum(['normal', 'practice', 'archive']).default('normal')

async function playersOf(db: Db, puzzleId: number): Promise<number> {
  const [row] = await db.select({ players: puzzleStats.players }).from(puzzleStats).where(eq(puzzleStats.puzzleId, puzzleId))
  return row?.players ?? 0
}

interface GameRow extends Record<string, unknown> {
  mode: GameMode
  status: GameState['status']
  guesses_used: number
  correct_count: number
  share_id: string
  players: number
  guesses: { cell: number; uf: string; correct: boolean; picks: number }[]
}

// Uma consulta só (antes eram 4): é chamada a cada palpite, e cada consulta
// conta no limite diário do Hyperdrive.
async function loadGameState(db: Db, userId: string, puzzleId: number, mode: GameMode): Promise<GameState | null> {
  const { rows } = await db.execute<GameRow>(sql`
    select g.mode, g.status, g.guesses_used, g.correct_count, g.share_id,
      coalesce((select players from puzzle_stats where puzzle_id = g.puzzle_id), 0) as players,
      coalesce((
        select json_agg(json_build_object('cell', gu.cell, 'uf', gu.uf, 'correct', gu.is_correct, 'picks', coalesce(c.picks, 0)) order by gu.id)
        from guess gu
        left join cell_pick_count c on c.puzzle_id = g.puzzle_id and c.cell = gu.cell and c.uf = gu.uf
        where gu.game_id = g.id
      ), '[]'::json) as guesses
    from game g
    where g.user_id = ${userId} and g.puzzle_id = ${puzzleId} and g.mode = ${mode}
  `)
  const g = rows[0]
  if (!g) return null

  const filled = g.guesses
    .filter((x) => x.correct)
    .map((x) => ({ cell: x.cell, uf: x.uf, percent: pickPercent(x.picks, g.players) }))
  const rarity = filled.reduce((s, f) => s + f.percent, 0) + (9 - filled.length) * 100

  return {
    mode: g.mode,
    status: g.status,
    guessesUsed: g.guesses_used,
    guessesLeft: mode === 'practice' ? null : Math.max(MAX_GUESSES - g.guesses_used, 0),
    correctCount: g.correct_count,
    filled,
    usedUfs: filled.map((f) => f.uf),
    wrongGuesses: g.guesses.filter((x) => !x.correct).map((x) => ({ cell: x.cell, uf: x.uf })),
    rarity: Math.round(rarity),
    shareId: g.share_id,
  }
}

async function todayPuzzle(db: Db) {
  const [p] = await db
    .select()
    .from(puzzle)
    .where(and(eq(puzzle.playDate, brasiliaDate()), eq(puzzle.status, 'published')))
  return p
}

/** Uma grade de um dia já passado (o "arquivo" só abre grades encerradas). */
async function pastPuzzle(db: Db, puzzleId: number) {
  const [p] = await db
    .select()
    .from(puzzle)
    .where(and(eq(puzzle.id, puzzleId), eq(puzzle.status, 'published'), lt(puzzle.playDate, brasiliaDate())))
  return p
}

async function puzzleResponse(
  db: Db,
  p: typeof puzzle.$inferSelect,
  mode: GameMode,
  session: AuthSession | null,
): Promise<TodayResponse> {
  const cats = await db
    .select()
    .from(puzzleCategory)
    .where(eq(puzzleCategory.puzzleId, p.id))
    .orderBy(asc(puzzleCategory.position))
  const info = (axis: 'row' | 'col'): CategoryInfo[] =>
    cats
      .filter((x) => x.axis === axis)
      .map(({ categoryId, label, description, labelEn, descriptionEn, labelEs, descriptionEs, sourceName, sourceUrl }) => ({
        categoryId,
        label,
        description,
        labelEn,
        descriptionEn,
        labelEs,
        descriptionEs,
        sourceName,
        sourceUrl,
      }))

  return {
    puzzle: { id: p.id, playDate: p.playDate, rows: info('row'), cols: info('col') },
    maxGuesses: MAX_GUESSES,
    players: await playersOf(db, p.id),
    game: session ? await loadGameState(db, session.user.id, p.id, mode) : null,
  }
}

const guessBody = z.object({
  puzzleId: z.number().int().positive(),
  cell: z.number().int().min(0).max(8),
  uf: z.string().refine(isUfCode, 'UF inválida'),
  mode: modeSchema,
})
const giveUpBody = z.object({ puzzleId: z.number().int().positive(), mode: modeSchema })

export const gameRoutes = new Hono<AppEnv>()

gameRoutes.get('/puzzle/today', async (c) => {
  const mode = modeSchema.safeParse(c.req.query('mode')).data ?? 'normal'
  const db = c.get('db')
  const p = await todayPuzzle(db)
  if (!p) return c.json({ error: 'no_puzzle_today' }, 404)

  c.header('Cache-Control', 'private, no-store')
  return c.json(await puzzleResponse(db, p, mode, c.get('session')))
})

// Arquivo: lista de grades passadas (com o status da minha partida, se houver sessão).
gameRoutes.get('/archive', async (c) => {
  const page = Math.max(0, Number(c.req.query('page')) || 0)
  const pageSize = 20
  const db = c.get('db')
  const session = c.get('session')
  const loc = c.req.query('locale')
  const labelCol = loc === 'en' ? sql`label_en` : loc === 'es' ? sql`label_es` : sql`label`
  const onlyUnplayed = c.req.query('unplayed') === '1'

  const { rows } = await db.execute<{
    puzzle_id: number
    play_date: string
    rows: string[]
    cols: string[]
    my_status: string | null
    my_correct_count: number | null
    my_mode: 'normal' | 'archive' | null
    my_cells: number[] | null
  }>(sql`
    select p.id as puzzle_id, p.play_date::text as play_date,
      (select array_agg(${labelCol} order by position) from puzzle_category where puzzle_id = p.id and axis = 'row') as rows,
      (select array_agg(${labelCol} order by position) from puzzle_category where puzzle_id = p.id and axis = 'col') as cols,
      g.status as my_status, g.correct_count as my_correct_count, g.mode as my_mode, g.cells as my_cells
    from puzzle p
    -- A partida que o jogador vê: a do arquivo (é a que o link abre), senão a
    -- que ele jogou no próprio dia.
    left join lateral (
      select g.status, g.correct_count, g.mode,
        array(select gu.cell from guess gu where gu.game_id = g.id and gu.is_correct order by gu.cell) as cells
      from game g
      where g.puzzle_id = p.id and g.user_id = ${session?.user.id ?? null} and g.mode in ('archive', 'normal')
      order by (g.mode = 'archive') desc
      limit 1
    ) g on true
    where p.status = 'published' and p.play_date < brasilia_today()
      and (${onlyUnplayed} = false or g.status is null)
    order by p.play_date desc
    limit ${pageSize + 1} offset ${page * pageSize}
  `)

  const body: ArchiveResponse = {
    items: rows.slice(0, pageSize).map((r) => ({
      puzzleId: r.puzzle_id,
      playDate: r.play_date,
      rows: r.rows ?? [],
      cols: r.cols ?? [],
      myStatus: (r.my_status as ArchiveResponse['items'][number]['myStatus']) ?? null,
      myCorrectCount: r.my_correct_count,
      myMode: r.my_mode,
      myCells: r.my_cells,
    })),
    hasMore: rows.length > pageSize,
  }
  c.header('Cache-Control', 'private, no-store')
  return c.json(body)
})

// Uma grade específica do arquivo (dia já passado); joga-se sempre no modo "archive".
gameRoutes.get('/puzzle/:id', async (c) => {
  const puzzleId = Number(c.req.param('id'))
  if (!Number.isInteger(puzzleId)) return c.json({ error: 'invalid_puzzle' }, 400)
  const db = c.get('db')
  const p = await pastPuzzle(db, puzzleId)
  if (!p) return c.json({ error: 'not_found' }, 404)

  c.header('Cache-Control', 'private, no-store')
  return c.json(await puzzleResponse(db, p, 'archive', c.get('session')))
})

gameRoutes.post('/game/guess', async (c) => {
  const session = c.get('session')
  if (!session) return c.json({ error: 'unauthenticated' }, 401)
  const parsed = guessBody.safeParse(await c.req.json().catch(() => null))
  if (!parsed.success) return c.json({ error: 'invalid_body' }, 400)
  const { puzzleId, cell, uf, mode } = parsed.data

  const db = c.get('db')
  const { rows } = await db.execute<{ result: GuessResult; is_correct: boolean }>(
    sql`select result, is_correct from submit_guess(${session.user.id}, ${puzzleId}, ${cell}::smallint, ${uf}, ${MAX_GUESSES}::smallint, ${mode})`,
  )
  const row = rows[0]
  const body: GuessResponse = {
    result: row.result,
    correct: row.is_correct,
    game: await loadGameState(db, session.user.id, puzzleId, mode),
  }
  if (row.result === 'puzzle_unavailable' || row.result === 'practice_locked') return c.json({ ...body, error: row.result }, 409)
  return c.json(body)
})

gameRoutes.post('/game/give-up', async (c) => {
  const session = c.get('session')
  if (!session) return c.json({ error: 'unauthenticated' }, 401)
  const parsed = giveUpBody.safeParse(await c.req.json().catch(() => null))
  if (!parsed.success) return c.json({ error: 'invalid_body' }, 400)
  const { puzzleId, mode } = parsed.data

  const db = c.get('db')
  const { rows } = await db.execute<{ status: string }>(
    sql`select give_up(${session.user.id}, ${puzzleId}, ${mode}) as status`,
  )
  if (rows[0].status === 'puzzle_unavailable' || rows[0].status === 'practice_locked')
    return c.json({ error: rows[0].status }, 409)
  return c.json({ game: await loadGameState(db, session.user.id, puzzleId, mode) })
})

gameRoutes.get('/game/:puzzleId/results', async (c) => {
  const puzzleId = Number(c.req.param('puzzleId'))
  if (!Number.isInteger(puzzleId)) return c.json({ error: 'invalid_puzzle' }, 400)
  const mode = modeSchema.safeParse(c.req.query('mode')).data ?? 'normal'
  const session = c.get('session')
  const db = c.get('db')

  const [p] = await db.select().from(puzzle).where(eq(puzzle.id, puzzleId))
  if (!p || p.status !== 'published' || p.playDate > brasiliaDate()) return c.json({ error: 'not_found' }, 404)

  // Gabarito só depois do fim da partida (ou de um dia que já passou). Para a
  // grade de hoje vale a partida *normal*: terminar um treino não libera nada.
  const state = session ? await loadGameState(db, session.user.id, puzzleId, mode) : null
  const isPast = p.playDate < brasiliaDate()
  if (!isPast) {
    const normal = mode === 'normal' ? state : session ? await loadGameState(db, session.user.id, puzzleId, 'normal') : null
    if (!normal || normal.status === 'in_progress') return c.json({ error: 'game_not_finished' }, 403)
  }

  const [cells, counts, cats, players] = await Promise.all([
    db.select().from(puzzleCell).where(eq(puzzleCell.puzzleId, puzzleId)).orderBy(asc(puzzleCell.cell)),
    db.select().from(cellPickCount).where(eq(cellPickCount.puzzleId, puzzleId)),
    db.select().from(puzzleCategory).where(eq(puzzleCategory.puzzleId, puzzleId)),
    playersOf(db, puzzleId),
  ])

  const cellResults: CellResults[] = cells.map(({ cell, validUfs }) => ({
    cell,
    answers: validUfs
      .map((uf) => {
        const picks = counts.find((x) => x.cell === cell && x.uf === uf)?.picks ?? 0
        return { uf, picks, percent: pickPercent(picks, players) }
      })
      .sort((a, b) => b.picks - a.picks || a.uf.localeCompare(b.uf)),
  }))

  const membersOf = (axis: 'row' | 'col', position: number) =>
    cats.find((x) => x.axis === axis && x.position === position)?.members ?? []

  const body: ResultsResponse = {
    players,
    cells: cellResults,
    wrongGuesses: (state?.wrongGuesses ?? []).map(({ cell, uf }) => ({
      cell,
      uf,
      failed: [
        ...(membersOf('row', Math.floor(cell / 3)).includes(uf) ? [] : (['row'] as const)),
        ...(membersOf('col', cell % 3).includes(uf) ? [] : (['col'] as const)),
      ],
    })),
  }
  return c.json(body)
})
