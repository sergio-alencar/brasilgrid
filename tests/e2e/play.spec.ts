import { expect, test } from './fixtures.ts'

const ALL_UFS = [
  'Acre', 'Alagoas', 'Amapá', 'Amazonas', 'Bahia', 'Ceará', 'Distrito Federal', 'Espírito Santo', 'Goiás',
  'Maranhão', 'Mato Grosso', 'Mato Grosso do Sul', 'Minas Gerais', 'Pará', 'Paraíba', 'Paraná', 'Pernambuco',
  'Piauí', 'Rio de Janeiro', 'Rio Grande do Norte', 'Rio Grande do Sul', 'Rondônia', 'Roraima', 'Santa Catarina',
  'São Paulo', 'Sergipe', 'Tocantins',
]

test('joga, erra, desiste e vê as respostas sem spoiler no compartilhamento', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText(/^#\d+$/)).toBeVisible()
  await expect(page.getByLabel('10 de 10 palpites restantes')).toBeVisible()

  // Tenta UFs até errar uma na primeira célula.
  const tried: string[] = []
  for (const name of ['Sergipe', 'Alagoas', 'Rio Grande do Norte', 'Paraíba', 'Espírito Santo']) {
    const cell = page.getByRole('button', { name: /Célula 1:/ })
    if (!(await cell.isVisible())) break
    await cell.click()
    await page.getByLabel('Buscar UF').fill(name)
    await page.keyboard.press('Enter')
    await expect(page.getByRole('status')).toBeVisible()
    tried.push(name)
    if (await page.getByText(`${name} não serve aqui.`).isVisible()) break
  }
  expect(tried.length).toBeGreaterThan(0)
  await expect(page.getByLabel(`${10 - tried.length} de 10 palpites restantes`)).toBeVisible()

  await page.getByRole('button', { name: 'Desistir e revelar' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Desistir', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Você desistiu' })).toBeVisible()
  await expect(page.getByText(/jogadores? hoje/)).toBeVisible()

  // A grade não deve encolher/desaparecer depois que a partida termina.
  const box = await page.getByRole('button', { name: 'Célula 1: escolher UF' }).boundingBox()
  expect(box!.width).toBeGreaterThan(50)
  expect(box!.height).toBeGreaterThan(50)

  const share = await page.locator('pre').innerText()
  expect(share).toMatch(/^BrasilGrid #\d+ 🇧🇷\n✅ \d\/9 · Raridade \d+/)
  expect(share).not.toMatch(/Sergipe|Alagoas|Paraíba|Espírito|Norte/)

  // O mapa acompanha a célula escolhida nas respostas.
  const cards = page.locator('ol button[aria-pressed]')
  await expect(cards).toHaveCount(9)
  await cards.nth(4).click()
  await expect(cards.nth(4)).toHaveAttribute('aria-pressed', 'true')
  const caption = await page.locator('figcaption').innerText()
  expect(await cards.nth(4).locator('p').innerText()).toBe(caption)
  await expect(page.getByRole('img', { name: new RegExp(caption.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')) })).toBeVisible()

  // Aviso de erro no gabarito.
  await page.getByRole('button', { name: 'Avise a gente' }).click()
  await page.getByLabel('O que está errado?').fill('Teste automático: ignorar este aviso.')
  await page.getByRole('button', { name: 'Enviar' }).click()
  await expect(page.getByRole('heading', { name: 'Obrigado!' })).toBeVisible()
  await page.getByRole('button', { name: 'Fechar' }).click()

  await page.getByRole('tab', { name: 'Seus erros' }).click()
  await expect(page.getByText(/não atende/).or(page.getByText('Nenhum palpite errado'))).toBeVisible()
})

test('link compartilhado mostra o placar sem respostas e tem prévia', async ({ page, request }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Desistir e revelar' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Desistir', exact: true }).click()
  const share = await page.locator('pre').innerText()
  const url = new URL(share.trim().split('\n').at(-1)!)

  const html = await (await request.get(url.pathname)).text()
  expect(html).toMatch(/<meta property="og:title" content="BrasilGrid #\d+ — 0\/9 · raridade 900"/)

  await page.goto(url.pathname)
  await expect(page.getByText('Partida encerrada')).toBeVisible()
  await expect(page.getByText('vazia')).toHaveCount(9)
  await expect(page.getByRole('link', { name: 'Jogar a grade de hoje' })).toBeVisible()

  const missing = await request.get('/r/naoexiste1')
  expect(missing.status()).toBe(404)
})

test('ativar o modo infinito encerra a partida de hoje, e o treino não tem limite de palpites', async ({ page }) => {
  await page.goto('/')
  // Com a partida de hoje em andamento, ativar o infinito pede confirmação e a
  // encerra como desistência (senão dava para ver o gabarito e voltar).
  await page.getByRole('switch', { name: 'Modo infinito' }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByText('Ativar o modo infinito?')).toBeVisible()
  await dialog.getByRole('button', { name: 'Ativar infinito' }).click()
  await expect(page.getByLabel('palpites ilimitados')).toBeVisible()

  // Vale para qualquer grade: tenta UFs na primeira célula vazia até errar mais
  // vezes que o limite normal de palpites, sem a partida acabar.
  let wrong = 0
  for (const uf of ALL_UFS) {
    await page.getByRole('button', { name: /^Célula \d: escolher UF$/ }).first().click()
    await page.getByLabel('Buscar UF').fill(uf)
    await page.keyboard.press('Enter')
    const miss = page.getByText(`${uf} não serve aqui.`)
    await expect(miss.or(page.getByRole('button', { name: new RegExp(`^${uf}, `) }))).toBeVisible()
    if (await miss.isVisible()) wrong++
    if (wrong > 10) break
  }
  expect(wrong).toBeGreaterThan(10)
  await expect(page.getByLabel('palpites ilimitados')).toBeVisible()

  await page.getByRole('button', { name: 'Encerrar treino' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Encerrar treino', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Treino encerrado' })).toBeVisible()
  await expect(page.getByText('não conta nas suas estatísticas')).toBeVisible()
  // Treino não tem botão de compartilhar.
  await expect(page.getByRole('button', { name: 'Compartilhar' })).toHaveCount(0)

  // Volta pro modo normal: a partida de hoje continua como estava.
  await page.getByRole('switch', { name: 'Modo infinito' }).click()
  await expect(page.getByRole('heading', { name: 'Você desistiu' })).toBeVisible()
})

test('clicar numa categoria abre o atlas já na categoria certa', async ({ page }) => {
  await page.goto('/')
  const header = page.getByRole('button', { name: /Ver a regra completa no atlas/ }).first()
  const label = (await header.getAttribute('aria-label'))!.replace(/\. Ver a regra.*$/, '')
  await header.click()
  await expect(page.getByRole('heading', { name: 'Atlas de categorias' })).toBeVisible()
  await expect(page.getByRole('heading', { name: label, exact: true })).toBeVisible()

  // Outras categorias do mesmo atlas, mesmo fora da grade de hoje, também abrem.
  await page.getByRole('button', { name: 'Tem Cerrado', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Tem Cerrado' })).toBeVisible()

  // A família de bandeiras aparece, com a regra de cada categoria.
  await page.getByRole('button', { name: 'Brasão na bandeira', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Brasão na bandeira' })).toBeVisible()
  await expect(page.getByText('O brasão de armas oficial da UF aparece na bandeira.')).toBeVisible()

  await page.getByRole('button', { name: 'Fechar' }).click()
  await expect(page.getByRole('heading', { name: 'Atlas de categorias' })).toHaveCount(0)
})

test('menu do hambúrguer fecha ao tocar fora dele e no Esc', async ({ page }) => {
  await page.goto('/')
  const menuLink = page.getByRole('link', { name: 'Arquivo' })

  await page.getByRole('button', { name: 'Abrir menu' }).click()
  await expect(menuLink).toBeVisible()
  await page.getByText(/^#\d+$/).click() // fora do menu
  await expect(menuLink).toBeHidden()

  await page.getByRole('button', { name: 'Abrir menu' }).click()
  await expect(menuLink).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(menuLink).toBeHidden()

  // Clicar no próprio botão continua alternando (não reabre ao fechar).
  await page.getByRole('button', { name: 'Abrir menu' }).click()
  await page.getByRole('button', { name: 'Fechar menu' }).click()
  await expect(menuLink).toBeHidden()
})

test('rota inexistente responde 404 com a página do jogo', async ({ page }) => {
  const res = await page.goto('/pagina-que-nao-existe')
  expect(res?.status()).toBe(404)
  await expect(page.getByText('Esta página não existe.')).toBeVisible()
})
