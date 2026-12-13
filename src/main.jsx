import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { logoSrc } from './data/logo'
import { analyticsId } from './data/site'
import { initAnalytics } from './utils/analytics'

initAnalytics(analyticsId)

// Every reload / fresh open starts from the hero at the very top: no browser scroll-restore and no
// leftover #section in the address bar (the footer links add one) that would jump the page down.
if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual'
if (window.location.hash) window.history.replaceState(null, '', window.location.pathname + window.location.search)
window.scrollTo(0, 0)
// Phones / Safari can restore a page from memory (back button, app switcher); show the hero then too.
window.addEventListener('pageshow', (e) => { if (e.persisted) window.scrollTo(0, 0) })

// Browser-tab icon comes from the same logo as the navbar (see src/data/logo.js).
// It is drawn onto a square canvas ("contain"), so any logo shape fits without stretching.
if (logoSrc) {
  let icon = document.querySelector('link[rel="icon"]')
  if (!icon) { icon = document.createElement('link'); icon.rel = 'icon'; document.head.appendChild(icon) }
  const useSrc = () => { icon.type = ''; icon.href = logoSrc }
  const img = new Image()
  img.onload = () => {
    try {
      const size = 128
      const canvas = document.createElement('canvas')
      canvas.width = canvas.height = size
      const scale = Math.min(size / img.naturalWidth, size / img.naturalHeight)
      const w = img.naturalWidth * scale
      const h = img.naturalHeight * scale
      canvas.getContext('2d').drawImage(img, (size - w) / 2, (size - h) / 2, w, h)
      icon.type = 'image/png'
      icon.href = canvas.toDataURL('image/png')
    } catch { useSrc() }
  }
  img.onerror = useSrc
  img.src = logoSrc
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
