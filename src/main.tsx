import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'
import { configureTextBuilder } from 'troika-three-text'

// Semua tulisan 3D memakai Plus Jakarta Sans (sama dengan UI), bukan font bawaan.
configureTextBuilder({ defaultFontURL: '/fonts/plus-jakarta-sans-latin-700-normal.woff' })

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// Akses status untuk pengujian otomatis (hanya saat pengembangan, tidak ikut build produksi).
if (import.meta.env.DEV) {
  void import('./state').then((m) => Object.assign(window, { __kota: m }))
}
