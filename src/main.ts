import { createApp } from 'vue'
import './styles/fonts.css'
import './styles/tokens.css'
import './styles/kursfarben.css'
import './styles/base.css'
import './styles/rahmen.css'
import './styles/namen.css'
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
