import { anonymousClient, emailOTPClient } from 'better-auth/client/plugins'
import { createAuthClient } from 'better-auth/react'
import { ApiError } from './api.ts'
import { captchaHeaders } from './turnstile.ts'

export const authClient = createAuthClient({ plugins: [anonymousClient(), emailOTPClient()] })

// Depois de confirmada uma vez, a sessão não é conferida de novo a cada
// palpite (era uma ida extra ao servidor por palpite). Se o servidor responder
// 401 (sessão expirou ou a pessoa saiu da conta), confere de novo.
let sessionReady = false

/** Garante uma sessão (anônima se preciso) antes do primeiro palpite. */
export async function ensureSession(): Promise<void> {
  if (sessionReady) return
  const { data } = await authClient.getSession()
  if (!data) {
    const { error } = await authClient.signIn.anonymous({ fetchOptions: { headers: await captchaHeaders() } })
    if (error) throw new Error(error.message ?? 'Não foi possível iniciar a sessão')
  }
  sessionReady = true
}

/** Roda uma chamada que exige sessão, criando-a se preciso (e uma vez de novo se ela tiver caído). */
export async function withSession<T>(call: () => Promise<T>): Promise<T> {
  await ensureSession()
  try {
    return await call()
  } catch (e) {
    if (!(e instanceof ApiError && e.status === 401)) throw e
    sessionReady = false
    await ensureSession()
    return call()
  }
}

/** Navegadores internos de apps, onde o Google bloqueia o login. */
export function isInAppBrowser(userAgent = navigator.userAgent): boolean {
  return /Instagram|FBAN|FBAV|FB_IAB|Line\/|TikTok|musical_ly|Snapchat|Twitter/i.test(userAgent)
}
