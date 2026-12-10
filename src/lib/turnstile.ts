// Cloudflare Turnstile: prova de "não é robô" pedida pelo servidor (plugin
// captcha do Better Auth) ao criar sessão anônima e ao pedir código por
// e-mail. Sem VITE_TURNSTILE_SITE_KEY no build, fica desligado e nenhum
// cabeçalho é enviado — o servidor só exige quando TURNSTILE_SECRET_KEY existe.
//
// O widget é "interaction-only": para quase todo mundo nada aparece; só se a
// Cloudflare desconfiar é que surge uma caixinha para clicar.

const SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined
const SCRIPT_URL = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'

interface TurnstileApi {
  render(
    container: HTMLElement,
    options: {
      sitekey: string
      appearance?: 'always' | 'execute' | 'interaction-only'
      callback?: (token: string) => void
      'error-callback'?: () => void
      'timeout-callback'?: () => void
      'expired-callback'?: () => void
    },
  ): string
  remove(widgetId: string): void
}

declare global {
  interface Window {
    turnstile?: TurnstileApi
  }
}

let scriptLoad: Promise<TurnstileApi> | null = null

function loadTurnstile(): Promise<TurnstileApi> {
  scriptLoad ??= new Promise<TurnstileApi>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = SCRIPT_URL
    script.async = true
    script.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error('turnstile indisponível')))
    script.onerror = () => {
      scriptLoad = null // deixa tentar de novo na próxima vez
      reject(new Error('falha ao carregar o turnstile'))
    }
    document.head.appendChild(script)
  })
  return scriptLoad
}

function getToken(turnstile: TurnstileApi, sitekey: string): Promise<string> {
  return new Promise((resolve, reject) => {
    // Canto inferior da tela, por cima de tudo: só fica visível se a Cloudflare
    // pedir interação.
    const box = document.createElement('div')
    box.style.cssText = 'position:fixed;bottom:1rem;left:50%;transform:translateX(-50%);z-index:9999'
    document.body.appendChild(box)
    let id = ''
    const done = (fn: () => void) => {
      fn()
      // Remove depois do callback: o Turnstile ainda está dentro dele.
      setTimeout(() => {
        try {
          turnstile.remove(id)
        } catch {
          // já removido
        }
        box.remove()
      })
    }
    id = turnstile.render(box, {
      sitekey,
      appearance: 'interaction-only',
      callback: (token) => done(() => resolve(token)),
      'error-callback': () => done(() => reject(new Error('turnstile: erro'))),
      'timeout-callback': () => done(() => reject(new Error('turnstile: tempo esgotado'))),
    })
  })
}

/** Cabeçalhos a mandar numa rota protegida por captcha (vazio se desligado). */
export async function captchaHeaders(): Promise<Record<string, string>> {
  if (!SITE_KEY) return {}
  const token = await getToken(await loadTurnstile(), SITE_KEY)
  return { 'x-captcha-response': token }
}
