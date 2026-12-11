import { Link } from 'react-router-dom'
import { LEGAL_UPDATED_AT } from '../lib/site.ts'
import { useLocale } from '../lib/locale.tsx'

// O texto em português é o que vale; inglês e espanhol são traduções de
// cortesia (e dizem isso). Ao mudar uma versão, mude as três.

const DATE_LOCALE = { pt: 'pt-BR', en: 'en-US', es: 'es-419' } as const
const updated = (locale: keyof typeof DATE_LOCALE) =>
  new Date(`${LEGAL_UPDATED_AT}T12:00:00`).toLocaleDateString(DATE_LOCALE[locale])

export function Terms() {
  const { locale } = useLocale()
  return (
    <article className="content-panel space-y-4 text-sm [&_h2]:mt-6 [&_h2]:text-base [&_h2]:font-semibold [&_li]:ml-5 [&_li]:list-disc">
      {locale === 'en' ? <TermsEn /> : locale === 'es' ? <TermsEs /> : <TermsPt />}
    </article>
  )
}

function TermsPt() {
  return (
    <>
      <h1 className="text-2xl font-bold">Termos de uso</h1>
      <p className="text-xs text-slate-500">Atualizados em {updated('pt')}</p>
      <p>O BrasilGrid é um jogo gratuito de conhecimentos sobre as unidades da federação do Brasil.</p>

      <h2>Uso do jogo</h2>
      <ul>
        <li>Jogue de forma justa: não use programas para automatizar palpites nem para sobrecarregar o serviço.</li>
        <li>Apelidos ofensivos, que se passem por outra pessoa ou que exponham dados pessoais podem ser removidos.</li>
        <li>Podemos suspender contas que descumpram estes termos.</li>
      </ul>

      <h2>Respostas e dados</h2>
      <p>
        As categorias usam fontes públicas, como IBGE e Wikidata, listadas em <Link to="/fontes">Fontes e créditos</Link>.
        Fazemos o possível para que o gabarito esteja certo, mas erros podem acontecer. Se encontrar um, avise: quando
        confirmado, o gabarito é corrigido para as próximas grades.
      </p>

      <h2>Disponibilidade</h2>
      <p>O jogo é oferecido como está, sem garantia de funcionamento contínuo. Regras e pontuação podem mudar.</p>

      <h2>Privacidade</h2>
      <p>
        O tratamento de dados pessoais está descrito na <Link to="/privacidade">Política de privacidade</Link>.
      </p>
    </>
  )
}

function TermsEn() {
  return (
    <>
      <h1 className="text-2xl font-bold">Terms of use</h1>
      <p className="text-xs text-slate-500">Updated {updated('en')}</p>
      <p>
        BrasilGrid is a free trivia game about Brazil's federative units. This is a courtesy translation; the Portuguese
        version prevails.
      </p>

      <h2>Using the game</h2>
      <ul>
        <li>Play fair: don't use software to automate guesses or to overload the service.</li>
        <li>Nicknames that are offensive, impersonate someone else or expose personal data may be removed.</li>
        <li>We may suspend accounts that break these terms.</li>
      </ul>

      <h2>Answers and data</h2>
      <p>
        Categories use public sources such as IBGE and Wikidata, listed under{' '}
        <Link to="/fontes">Sources and credits</Link>. We do our best to keep the answers right, but mistakes can happen.
        If you find one, let us know: once confirmed, the answers are fixed for future boards.
      </p>

      <h2>Availability</h2>
      <p>The game is provided as is, with no guarantee of continuous operation. Rules and scoring may change.</p>

      <h2>Privacy</h2>
      <p>
        How personal data is handled is described in the <Link to="/privacidade">Privacy policy</Link>.
      </p>
    </>
  )
}

function TermsEs() {
  return (
    <>
      <h1 className="text-2xl font-bold">Términos de uso</h1>
      <p className="text-xs text-slate-500">Actualizados el {updated('es')}</p>
      <p>
        BrasilGrid es un juego gratuito de conocimientos sobre las unidades federativas de Brasil. Es una traducción de
        cortesía; prevalece la versión en portugués.
      </p>

      <h2>Uso del juego</h2>
      <ul>
        <li>Juega limpio: no uses programas para automatizar intentos ni para sobrecargar el servicio.</li>
        <li>Los apodos ofensivos, que suplanten a otra persona o que expongan datos personales pueden ser eliminados.</li>
        <li>Podemos suspender cuentas que incumplan estos términos.</li>
      </ul>

      <h2>Respuestas y datos</h2>
      <p>
        Las categorías usan fuentes públicas, como el IBGE y Wikidata, listadas en{' '}
        <Link to="/fontes">Fuentes y créditos</Link>. Hacemos lo posible para que las respuestas sean correctas, pero
        pueden ocurrir errores. Si encuentras uno, avísanos: una vez confirmado, se corrige para las próximas grillas.
      </p>

      <h2>Disponibilidad</h2>
      <p>El juego se ofrece tal cual, sin garantía de funcionamiento continuo. Las reglas y la puntuación pueden cambiar.</p>

      <h2>Privacidad</h2>
      <p>
        El tratamiento de los datos personales se describe en la <Link to="/privacidade">Política de privacidad</Link>.
      </p>
    </>
  )
}
