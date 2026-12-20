import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// Akses status untuk pengujian otomatis (hanya saat pengembangan, tidak ikut build produksi).
if (import.meta.env.DEV) {
  void import('./state').then((m) => Object.assign(window, { __kota: m }))
}
