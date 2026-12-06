/* Effekte am Ende einer Runde mit Stern. Alles Formen aus HTML, nichts von aussen. Nur wenn Bewegung erlaubt ist. */
import type { RundenEffekt } from '../api'
import { konfetti } from './konfetti'

const erlaubt = () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches

function teil(stil: Partial<CSSStyleDeclaration>): HTMLDivElement {
  const el = document.createElement('div')
  Object.assign(el.style, { position: 'fixed', zIndex: '1000', pointerEvents: 'none' }, stil)
  document.body.appendChild(el)
  return el
}
const STERN = 'polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)'

function sterne(menge: number) {
  for (let i = 0; i < menge * 0.5; i++) {
    const gr = 16 + Math.random() * 20
    const el = teil({ left: `${Math.random() * window.innerWidth}px`, top: '-40px', width: `${gr}px`, height: `${gr}px`, background: 'var(--aufg-gold-1)', clipPath: STERN, filter: 'drop-shadow(0 0 6px var(--aufg-gold-2))' })
    const fall = window.innerHeight + 60
    const seite = (Math.random() - 0.5) * 160
    el.animate(
      [{ transform: 'translate(0,0) rotate(0deg)', opacity: 1 }, { transform: `translate(${seite}px,${fall * 0.85}px) rotate(${(Math.random() - 0.5) * 540}deg)`, opacity: 1, offset: 0.85 }, { transform: `translate(${seite}px,${fall}px) rotate(360deg)`, opacity: 0 }],
      { duration: 2200 + Math.random() * 1600, delay: Math.random() * 500, easing: 'ease-in', fill: 'forwards' },
    ).onfinish = () => el.remove()
  }
}

function blasen(menge: number) {
  for (let i = 0; i < menge * 0.5; i++) {
    const gr = 18 + Math.random() * 46
    const el = teil({ left: `${Math.random() * window.innerWidth}px`, top: `${window.innerHeight + 20}px`, width: `${gr}px`, height: `${gr}px`, borderRadius: '50%', border: '2px solid var(--aufg-richtig-1)', background: 'radial-gradient(circle at 30% 30%, color-mix(in srgb, var(--farbe-text-hell) 55%, transparent), transparent 62%)' })
    const hoch = window.innerHeight * (0.6 + Math.random() * 0.5)
    const seite = (Math.random() - 0.5) * 120
    el.animate(
      [{ transform: 'translate(0,0) scale(0.6)', opacity: 0.9 }, { transform: `translate(${seite * 0.5}px,${-hoch * 0.7}px) scale(1)`, opacity: 0.9, offset: 0.7 }, { transform: `translate(${seite}px,${-hoch}px) scale(1.15)`, opacity: 0 }],
      { duration: 2600 + Math.random() * 1800, delay: Math.random() * 700, easing: 'ease-out', fill: 'forwards' },
    ).onfinish = () => el.remove()
  }
}

function feuerwerk(menge: number) {
  const farben = ['var(--aufg-gold-1)', 'var(--aufg-richtig-1)', 'var(--aufg-falsch-1)', 'var(--aufg-gold-text)']
  const salven = Math.max(3, Math.round(menge / 30))
  for (let s = 0; s < salven; s++) {
    const mx = window.innerWidth * (0.15 + Math.random() * 0.7)
    const my = window.innerHeight * (0.12 + Math.random() * 0.35)
    const farbe = farben[s % farben.length]
    const verz = s * 450
    for (let i = 0; i < 26; i++) {
      const el = teil({ left: `${mx}px`, top: `${my}px`, width: '7px', height: '7px', borderRadius: '50%', background: farbe, boxShadow: `0 0 8px ${farbe}` })
      const w = (i / 26) * Math.PI * 2
      const r = 90 + Math.random() * 90
      el.animate(
        [{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${Math.cos(w) * r}px,${Math.sin(w) * r + 30}px) scale(0.4)`, opacity: 0 }],
        { duration: 1100 + Math.random() * 500, delay: verz, easing: 'cubic-bezier(0.1, 0.7, 0.3, 1)', fill: 'both' },
      ).onfinish = () => el.remove()
    }
  }
}

function muenzen(menge: number) {
  for (let i = 0; i < menge * 0.6; i++) {
    const gr = 22 + Math.random() * 14
    const el = teil({ left: `${Math.random() * window.innerWidth}px`, top: '-50px', width: `${gr}px`, height: `${gr}px`, borderRadius: '50%', background: 'radial-gradient(circle at 35% 30%, var(--aufg-gold-text), var(--aufg-gold-1) 45%, var(--aufg-gold-2))', border: '2px solid var(--aufg-gold-2)', boxShadow: '0 0 8px var(--aufg-gold-2)' })
    const fall = window.innerHeight + 70
    el.animate(
      [{ transform: 'translateY(0) rotateY(0deg)', opacity: 1 }, { transform: `translateY(${fall * 0.9}px) rotateY(${720 + Math.random() * 720}deg)`, opacity: 1, offset: 0.9 }, { transform: `translateY(${fall}px) rotateY(1440deg)`, opacity: 0 }],
      { duration: 1700 + Math.random() * 1300, delay: Math.random() * 700, easing: 'cubic-bezier(0.4, 0, 0.8, 0.6)', fill: 'forwards' },
    ).onfinish = () => el.remove()
  }
}

/** Zeigt den gewählten Effekt. «menge» ist die Stärke (90 normal, 160 beim Aufstieg). */
export function effektZeigen(art: RundenEffekt, menge = 90) {
  if (art === 'keiner' || !erlaubt()) return
  if (art === 'konfetti') konfetti(menge)
  else if (art === 'sterne') sterne(menge)
  else if (art === 'blasen') blasen(menge)
  else if (art === 'feuerwerk') feuerwerk(menge)
  else if (art === 'muenzen') muenzen(menge)
}
