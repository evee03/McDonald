import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { initFileStudy } from './study/initFileStudy'

// Tryb pliku badawczego (A.html / B.html): konfiguracja sesji przed pierwszym renderem
initFileStudy()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
