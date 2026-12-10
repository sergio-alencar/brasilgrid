import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App.tsx'
// Fonte servida do próprio domínio (sem Google Fonts: mais rápido e sem
// mandar o IP do jogador a terceiros). Só o subconjunto latino: cobre pt/en/es.
import '@fontsource/oxygen/latin-300.css'
import '@fontsource/oxygen/latin-400.css'
import '@fontsource/oxygen/latin-700.css'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
