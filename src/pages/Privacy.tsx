import { Link } from 'react-router-dom'
import { CONTACT_EMAIL, LEGAL_UPDATED_AT } from '../lib/site.ts'
import { useLocale } from '../lib/locale.tsx'

// O texto em português é o que vale juridicamente; inglês e espanhol são
// traduções de cortesia (e dizem isso). Ao mudar uma versão, mude as três e
// atualize LEGAL_UPDATED_AT.

const DATE_LOCALE = { pt: 'pt-BR', en: 'en-US', es: 'es-419' } as const
const updated = (locale: keyof typeof DATE_LOCALE) =>
  new Date(`${LEGAL_UPDATED_AT}T12:00:00`).toLocaleDateString(DATE_LOCALE[locale])

const mail = CONTACT_EMAIL && <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>

export function Privacy() {
  const { locale } = useLocale()
  return (
    <article className="content-panel prose-sm space-y-4 [&_h2]:mt-6 [&_h2]:font-semibold [&_li]:ml-5 [&_li]:list-disc">
      {locale === 'en' ? <PrivacyEn /> : locale === 'es' ? <PrivacyEs /> : <PrivacyPt />}
    </article>
  )
}

function PrivacyPt() {
  return (
    <>
      <h1 className="text-2xl font-bold">Política de privacidade</h1>
      <p className="text-xs text-slate-500">Atualizada em {updated('pt')}</p>
      <p>
        Esta página explica quais dados o BrasilGrid guarda, por quê e o que você pode fazer com eles, conforme a Lei
        Geral de Proteção de Dados (Lei 13.709/2018).
      </p>

      <h2>O que guardamos</h2>
      <ul>
        <li>
          <strong>Partidas:</strong> os palpites de cada grade, acertos, raridade e datas. São necessários para o jogo
          funcionar e para calcular suas estatísticas.
        </li>
        <li>
          <strong>Sessão:</strong> um cookie que identifica seu navegador, além do endereço IP e do tipo de navegador da
          sessão, usados para segurança e para evitar abuso.
        </li>
        <li>
          <strong>Se você criar uma conta:</strong> seu e-mail e, no login com Google, o nome e a foto que o Google
          fornece. O apelido é opcional e só aparece no ranking se você escolher.
        </li>
      </ul>

      <h2>O que não fazemos</h2>
      <ul>
        <li>Não vendemos nem compartilhamos seus dados para publicidade.</li>
        <li>Não usamos cookies de rastreamento. O cookie de sessão é essencial para o jogo.</li>
        <li>Não mostramos nome nem e-mail para outros jogadores.</li>
      </ul>

      <h2>Com quem os dados são tratados</h2>
      <ul>
        <li>
          Cloudflare (hospedagem, proteção contra robôs e o Cloudflare Web Analytics, que conta visitas de forma
          agregada, sem cookies e sem identificar você)
        </li>
        <li>Neon (banco de dados)</li>
        <li>Resend (envio do código de login por e-mail)</li>
        <li>Google (só se você entrar com Google)</li>
      </ul>

      <h2>Por quanto tempo</h2>
      <ul>
        <li>Partidas de visitantes sem conta são apagadas após 60 dias sem uso.</li>
        <li>Dados de contas ficam até você apagar a conta.</li>
        <li>
          Os percentuais de raridade de cada grade são contagens agregadas e anônimas; eles continuam existindo depois
          que uma conta é apagada.
        </li>
      </ul>

      <h2>Seus direitos</h2>
      <p>
        No seu <Link to="/perfil">perfil</Link> você pode baixar todos os seus dados e apagar sua conta a qualquer
        momento.{' '}
        {mail ? <>Para outros pedidos, escreva para {mail}.</> : <>Para outros pedidos, use o contato informado nesta página (em breve).</>}
      </p>
    </>
  )
}

function PrivacyEn() {
  return (
    <>
      <h1 className="text-2xl font-bold">Privacy policy</h1>
      <p className="text-xs text-slate-500">Updated {updated('en')}</p>
      <p>
        This page explains what data BrasilGrid keeps, why, and what you can do about it, under Brazil's General Data
        Protection Law (LGPD, Law 13.709/2018). This is a courtesy translation; the Portuguese version prevails.
      </p>

      <h2>What we keep</h2>
      <ul>
        <li>
          <strong>Games:</strong> your guesses for each board, correct answers, rarity and dates. They're needed for
          the game to work and to compute your stats.
        </li>
        <li>
          <strong>Session:</strong> a cookie that identifies your browser, plus the session's IP address and browser
          type, used for security and to prevent abuse.
        </li>
        <li>
          <strong>If you create an account:</strong> your email and, when signing in with Google, the name and photo
          Google provides. The nickname is optional and only appears on the leaderboard if you choose so.
        </li>
      </ul>

      <h2>What we don't do</h2>
      <ul>
        <li>We don't sell or share your data for advertising.</li>
        <li>We don't use tracking cookies. The session cookie is essential for the game.</li>
        <li>We don't show your name or email to other players.</li>
      </ul>

      <h2>Who processes the data</h2>
      <ul>
        <li>
          Cloudflare (hosting, bot protection and Cloudflare Web Analytics, which counts visits in aggregate, without
          cookies and without identifying you)
        </li>
        <li>Neon (database)</li>
        <li>Resend (sending the sign-in code by email)</li>
        <li>Google (only if you sign in with Google)</li>
      </ul>

      <h2>For how long</h2>
      <ul>
        <li>Games of visitors without an account are deleted after 60 days of inactivity.</li>
        <li>Account data is kept until you delete your account.</li>
        <li>
          The rarity percentages of each board are aggregate, anonymous counts; they remain after an account is
          deleted.
        </li>
      </ul>

      <h2>Your rights</h2>
      <p>
        In your <Link to="/perfil">profile</Link> you can download all your data and delete your account at any time.{' '}
        {mail ? <>For other requests, write to {mail}.</> : <>For other requests, use the contact listed on this page (coming soon).</>}
      </p>
    </>
  )
}

function PrivacyEs() {
  return (
    <>
      <h1 className="text-2xl font-bold">Política de privacidad</h1>
      <p className="text-xs text-slate-500">Actualizada el {updated('es')}</p>
      <p>
        Esta página explica qué datos guarda BrasilGrid, por qué y qué puedes hacer con ellos, conforme a la Ley General
        de Protección de Datos de Brasil (LGPD, Ley 13.709/2018). Es una traducción de cortesía; prevalece la versión en
        portugués.
      </p>

      <h2>Qué guardamos</h2>
      <ul>
        <li>
          <strong>Partidas:</strong> los intentos de cada grilla, aciertos, rareza y fechas. Son necesarios para que el
          juego funcione y para calcular tus estadísticas.
        </li>
        <li>
          <strong>Sesión:</strong> una cookie que identifica tu navegador, además de la dirección IP y el tipo de
          navegador de la sesión, usados por seguridad y para evitar abusos.
        </li>
        <li>
          <strong>Si creas una cuenta:</strong> tu correo electrónico y, al entrar con Google, el nombre y la foto que
          Google proporciona. El apodo es opcional y solo aparece en el ranking si así lo eliges.
        </li>
      </ul>

      <h2>Qué no hacemos</h2>
      <ul>
        <li>No vendemos ni compartimos tus datos con fines publicitarios.</li>
        <li>No usamos cookies de seguimiento. La cookie de sesión es esencial para el juego.</li>
        <li>No mostramos tu nombre ni tu correo a otros jugadores.</li>
      </ul>

      <h2>Quién trata los datos</h2>
      <ul>
        <li>
          Cloudflare (alojamiento, protección contra bots y Cloudflare Web Analytics, que cuenta visitas de forma
          agregada, sin cookies y sin identificarte)
        </li>
        <li>Neon (base de datos)</li>
        <li>Resend (envío del código de inicio de sesión por correo)</li>
        <li>Google (solo si entras con Google)</li>
      </ul>

      <h2>Por cuánto tiempo</h2>
      <ul>
        <li>Las partidas de visitantes sin cuenta se borran tras 60 días sin uso.</li>
        <li>Los datos de las cuentas se guardan hasta que borres tu cuenta.</li>
        <li>
          Los porcentajes de rareza de cada grilla son conteos agregados y anónimos; siguen existiendo después de
          borrar una cuenta.
        </li>
      </ul>

      <h2>Tus derechos</h2>
      <p>
        En tu <Link to="/perfil">perfil</Link> puedes descargar todos tus datos y borrar tu cuenta en cualquier momento.{' '}
        {mail ? <>Para otras solicitudes, escribe a {mail}.</> : <>Para otras solicitudes, usa el contacto indicado en esta página (próximamente).</>}
      </p>
    </>
  )
}
