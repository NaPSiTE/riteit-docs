import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import './index.css'
import App from './App.tsx'

// Register PWA service worker automatically
registerSW({
  immediate: true,
  onNeedRefresh() {
    console.log('Nueva versión disponible de RiteIt Docs.');
  },
  onOfflineReady() {
    console.log('RiteIt Docs listo para usarse completamente offline.');
  },
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
