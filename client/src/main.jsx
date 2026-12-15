import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { reloadOnce } from './app/lazyWithReload'

// Vite emits this when a lazily loaded module's preload fails (typically a stale tab after a new deployment).
window.addEventListener('vite:preloadError', (event) => { event.preventDefault(); reloadOnce(); })

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
