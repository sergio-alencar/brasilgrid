import { Hono } from 'hono'
import { createMiddleware } from 'hono/factory'
import { sql } from 'drizzle-orm'
import { Client } from 'pg'
import { brasiliaDate } from '../shared/brasiliaDay.ts'
import { createAuth, type AuthSession } from './auth.ts'
import { dbMiddleware, type Db } from './db/client.ts'
import { devEmailsEnabled, lastDevEmail } from './email.ts'
import { gameRoutes } from './routes/game.ts'
import { meRoutes } from './routes/me.ts'
import { reportRoutes } from './routes/report.ts'
import { loadSharedResult, shareRoutes } from './routes/share.ts'
import { renderSharePage } from './sharePage.ts'
import { withSecurityHeaders } from './securityHeaders.ts'

type AppEnv = { Bindings: Env; Variables: { db: Db; session: AuthSession | null } }

const app = new Hono<AppEnv>()

app.use('*', async (c, next) => {
  await next()
  c.res = withSecurityHeaders(c.res, c.env.PUBLIC_URL ?? '')
})

// Redireciona o domínio workers.dev para o domínio canônico.
app.use('*', async (c, next) => {
  const host = new URL(c.req.url).hostname
  if (host.endsWith('.workers.dev') && c.env.PUBLIC_URL) {
    const canonical = new URL(c.req.url)
    canonical.host = new URL(c.env.PUBLIC_URL).host
    return c.redirect(canonical.toString(), 301)
  }
  await next()
})

const sessionMiddleware = createMiddleware<AppEnv>(async (c, next) => {
  const auth = createAuth(c.env, c.get('db'))
  c.set('session', await auth.api.getSession({ headers: c.req.raw.headers }))
  await next()
})

app.get('/api/dev/last-email', (c) => {
  if (!devEmailsEnabled(c.env)) return c.json({ error: 'not_found' }, 404)
  const email = lastDevEmail(c.req.query('to') ?? '')
  return email ? c.json(email) : c.json({ error: 'not_found' }, 404)
})

// Rotas que criam conta/sessão ou disparam e-mail: limite por IP, antes de
// qualquer ida ao banco.
const AUTH_LIMITED = ['/api/auth/sign-in/anonymous', '/api/auth/email-otp/send-verification-otp']
const clientIp = (c: { req: { header(name: string): string | undefined } }) => c.req.header('cf-connecting-ip') ?? 'local'

app.use('/api/auth/*', async (c, next) => {
  if (c.req.method === 'POST' && c.env.AUTH_LIMITER && AUTH_LIMITED.includes(c.req.path)) {
    const { success } = await c.env.AUTH_LIMITER.limit({ key: clientIp(c) })
    if (!success) return c.json({ error: 'rate_limited' }, 429)
  }
  await next()
})

app.use('/api/*', dbMiddleware)

app.get('/api/health', async (c) => {
  const { rows } = await c.get('db').execute<{ now: string }>(sql`select now() as now`)
  return c.json({ ok: true, db: 'connected', dbTime: rows[0].now })
})

app.all('/api/auth/*', (c) => createAuth(c.env, c.get('db'), c.executionCtx).handler(c.req.raw))

app.use('/api/*', sessionMiddleware)

// Demais escritas (palpite, desistir, aviso de erro...): por jogador; sem
// sessão, por IP.
app.use('/api/*', async (c, next) => {
  if (c.req.method === 'POST' && c.env.API_LIMITER) {
    const key = c.get('session')?.user.id ?? `ip:${clientIp(c)}`
    const { success } = await c.env.API_LIMITER.limit({ key })
    if (!success) return c.json({ error: 'rate_limited' }, 429)
  }
  await next()
})
app.route('/api/share', shareRoutes)
app.route('/api', gameRoutes)
app.route('/api/me', meRoutes)
app.route('/api/report', reportRoutes)

app.all('/api/*', (c) => c.json({ error: 'not_found' }, 404))

app.onError((error, c) => {
  console.error(error)
  return c.json({ error: 'internal_error' }, 500)
})

// Link compartilhado: SPA com meta tags de prévia (sem nenhuma resposta).
app.get('/r/:shareId', dbMiddleware, async (c) => {
  const result = await loadSharedResult(c.get('db'), c.req.param('shareId'))
  return renderSharePage(c.req.raw, c.env, result)
})

// Rotas da SPA (espelha as <Route> de src/App.tsx). Fora delas, a página
// ainda é a SPA (que mostra "não encontrado"), mas com status 404 de
// verdade, para buscadores não indexarem endereços inexistentes.
const SPA_ROUTES = [
  /^\/$/,
  /^\/arquivo(\/\d+)?\/?$/,
  /^\/(como-jogar|estatisticas|entrar|perfil|fontes|privacidade|termos)\/?$/,
  /^\/dev\//,
]

app.all('*', async (c) => {
  const path = c.req.path
  // Arquivos (com extensão), rotas conhecidas e os módulos internos do Vite
  // em desenvolvimento (/@vite/client, /@react-refresh): como vieram.
  if (/\.[a-z0-9]+$/i.test(path) || path.startsWith('/@') || SPA_ROUTES.some((r) => r.test(path))) {
    return c.env.ASSETS.fetch(c.req.raw)
  }
  // Sem os cabeçalhos condicionais do navegador: um 304 sem corpo viraria
  // uma página em branco com status 404.
  const page = await c.env.ASSETS.fetch(new Request(new URL('/', c.req.url)))
  const headers = new Headers(page.headers)
  headers.set('Cache-Control', 'no-store')
  return new Response(page.body, { status: 404, headers })
})

export default {
  fetch: app.fetch,
  async scheduled(controller, env, ctx) {
    // Fecha o dia que acabou de terminar (o cron roda às 00:05 de Brasília).
    const yesterday = new Date(controller.scheduledTime - 24 * 3_600_000)
    const client = new Client({ connectionString: env.HYPERDRIVE.connectionString })
    await client.connect()
    try {
      const { rows } = await client.query<{ n: number }>('select close_day($1::date) as n', [brasiliaDate(yesterday)])
      console.log(`close_day ${brasiliaDate(yesterday)}: ${rows[0].n} partidas`)
      // Visitantes sem conta e sem sessão ativa há 60 dias (os contadores agregados ficam).
      const cleanup = await client.query(`
        delete from "user" u
        where u.is_anonymous
          and not exists (select 1 from session s where s.user_id = u.id and s.updated_at > now() - interval '60 days')
          and u.updated_at < now() - interval '60 days'`)
      console.log(`visitantes inativos apagados: ${cleanup.rowCount}`)
    } finally {
      ctx.waitUntil(client.end())
    }
  },
} satisfies ExportedHandler<Env>
