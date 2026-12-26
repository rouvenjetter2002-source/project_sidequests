import { createApp } from 'vue'
import './styles/fonts.css'
import './styles/tokens.css'
import './styles/kursfarben.css'
import './styles/base.css'
import './styles/stein.css'
import './styles/rahmen.css'
import './styles/station.css'
import './styles/auswahl.css'
import './styles/schlussprojekt.css'
import App from './App.vue'
import { router } from './router'

createApp(App).use(router).mount('#app')

/* Alte Service Worker und Zwischenspeicher von früheren Fassungen dieser Adresse entfernen (sonst zeigt Neuladen eine alte Seite) */
if ('serviceWorker' in navigator) {
  navigator.serviceWorker
    .getRegistrations()
    .then((liste) => liste.forEach((r) => r.unregister()))
    .catch(() => {})
  if ('caches' in window) caches.keys().then((k) => k.forEach((n) => caches.delete(n))).catch(() => {})
}

/*
  Nach einer neuen Fassung der Seite gibt es die alten Programmteile nicht mehr. Wer die Seite noch offen hatte,
  bekommt dann «Failed to fetch dynamically imported module». Dann einmal neu laden, damit die neue Fassung kommt.
*/
function einmalNeuLaden() {
  const schluessel = 'neuGeladenWegenUpdate'
  const zuletzt = Number(sessionStorage.getItem(schluessel) ?? 0)
  if (Date.now() - zuletzt < 10_000) return
  sessionStorage.setItem(schluessel, String(Date.now()))
  window.location.reload()
}
window.addEventListener('vite:preloadError', (e) => {
  e.preventDefault()
  einmalNeuLaden()
})
router.onError((fehler, nach) => {
  if (/dynamically imported module|Importing a module script failed|Unable to preload/i.test(String(fehler?.message ?? fehler))) {
    const zuletzt = Number(sessionStorage.getItem('neuGeladenWegenUpdate') ?? 0)
    if (Date.now() - zuletzt < 10_000) return
    sessionStorage.setItem('neuGeladenWegenUpdate', String(Date.now()))
    window.location.assign(nach.fullPath)
  }
})
