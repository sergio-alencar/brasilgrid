// Cabeçalhos de segurança das respostas que passam pelo Worker (páginas da
// SPA, API e /r/:id). Os estáticos recebem os seus via public/_headers.

// O que a página pode carregar: tudo do próprio domínio, mais o Turnstile
// (challenges.cloudflare.com) e o Cloudflare Web Analytics, que a própria
// Cloudflare injeta no HTML.
const CSP = [
  "default-src 'self'",
  "script-src 'self' https://challenges.cloudflare.com https://static.cloudflareinsights.com",
  // Estilos inline: o widget do Turnstile e atributos style do React.
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https://lh3.googleusercontent.com",
  "font-src 'self'",
  "connect-src 'self' https://cloudflareinsights.com",
  'frame-src https://challenges.cloudflare.com',
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join('; ')

const ALWAYS: Record<string, string> = {
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
}

/** Cópia da resposta com os cabeçalhos aplicados (sem sobrescrever os que já vieram). */
export function withSecurityHeaders(res: Response, publicUrl: string): Response {
  const out = new Response(res.body, res)
  for (const [k, v] of Object.entries(ALWAYS)) if (!out.headers.has(k)) out.headers.set(k, v)
  // No desenvolvimento o Vite injeta scripts inline (recarga rápida): sem CSP lá.
  const isHtml = out.headers.get('content-type')?.includes('text/html')
  if (isHtml && publicUrl.startsWith('https://')) out.headers.set('Content-Security-Policy', CSP)
  return out
}
