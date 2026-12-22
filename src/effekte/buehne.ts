/* Gemeinsame Bühne der Stern-Effekte: eine durchsichtige Fläche über der Seite, auf der Bild für Bild gezeichnet wird.
   Alles darunter bleibt anklickbar. Regel für alle Effekte: kein Flackern, höchstens zwei weiche Lichtblitze (Schutz bei Epilepsie). */
import { ref } from 'vue'
import { bewegungAus } from '../composables/bewegung'

export interface Bild {
  stift: CanvasRenderingContext2D
  /** Breite und Höhe der Seite */
  b: number
  h: number
  /** Grösse im Verhältnis zu einem normalen Bildschirm (Handy kleiner) */
  mass: number
  /** Sekunden seit dem Start und seit dem letzten Bild */
  zeit: number
  dt: number
  /** 1 = alles; auf langsamen Geräten weniger */
  menge: number
}

let abbrechen: (() => void) | null = null
/** Läuft gerade ein Effekt? */
export const buehneLaeuft = ref(false)
export function buehneStoppen() { abbrechen?.() }

/** Farbe oder Wert aus den Design-Tokens */
export const token = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim()

/** Weicher Lichtpunkt, einmal gezeichnet und dann nur noch kopiert */
export function lichtpunkt(farbe: string, kern: string, anteilKern = 0.18): HTMLCanvasElement {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const s = c.getContext('2d')!
  const v = s.createRadialGradient(32, 32, 0, 32, 32, 32)
  v.addColorStop(0, kern)
  v.addColorStop(anteilKern, farbe)
  v.addColorStop(1, 'transparent')
  s.fillStyle = v
  s.fillRect(0, 0, 64, 64)
  return c
}

/** Zeichnet einen Lichtpunkt mit der Mitte x, y und dem Radius r */
export const leuchte = (stift: CanvasRenderingContext2D, licht: HTMLCanvasElement, x: number, y: number, r: number) => stift.drawImage(licht, x - r, y - r, r * 2, r * 2)

/** Weicher Übergang von 0 bis 1 zwischen a und b */
export const sanft = (a: number, b: number, x: number) => {
  const u = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return u * u * (3 - 2 * u)
}

/** Der Inhalt der Seite, damit er beben oder angesogen werden kann */
export function seiteBewegen(bilder: Keyframe[], optionen: KeyframeAnimationOptions) {
  const inhalt = document.querySelector<HTMLElement>('main.inhalt') ?? document.querySelector<HTMLElement>('main')
  /* Ein offenes Fenster (zum Beispiel vor dem Kauf) würde mitspringen: dann bleibt die Seite ruhig */
  if (!inhalt || document.querySelector('[role="dialog"]')) return () => undefined
  const ort = inhalt.getBoundingClientRect()
  inhalt.style.transformOrigin = `${window.innerWidth / 2 - ort.left}px ${window.innerHeight / 2 - ort.top}px`
  const a = inhalt.animate(bilder, optionen)
  return () => {
    a.cancel()
    inhalt.style.transformOrigin = ''
  }
}

/** Startet einen Effekt. «malen» kommt für jedes Bild; am Ende verschwindet die Fläche von selbst. */
export function auffuehren(dauer: number, malen: (bild: Bild) => void, beimEnde?: () => void) {
  if (bewegungAus()) return
  buehneStoppen()
  const flaeche = document.createElement('canvas')
  const stift = flaeche.getContext('2d')
  if (!stift) return
  Object.assign(flaeche.style, { position: 'fixed', inset: '0', width: '100%', height: '100%', zIndex: '1000', pointerEvents: 'none' })
  flaeche.setAttribute('aria-hidden', 'true')
  flaeche.dataset.effekt = 'ja'
  document.body.appendChild(flaeche)

  const nacht = token('--effekt-nacht')
  const bild: Bild = { stift, b: 0, h: 0, mass: 1, zeit: 0, dt: 0, menge: 1 }
  const passen = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    bild.b = window.innerWidth
    bild.h = window.innerHeight
    bild.mass = Math.min(1.15, Math.max(0.6, Math.min(bild.b * 1.25, bild.h) / 800))
    flaeche.width = Math.round(bild.b * dpr)
    flaeche.height = Math.round(bild.h * dpr)
    stift.setTransform(dpr, 0, 0, dpr, 0, 0)
  }
  passen()
  window.addEventListener('resize', passen)

  let vorher = performance.now(), nr = 0, langsam = 0
  function weiter(jetzt: number) {
    const echt = Math.max(0, (jetzt - vorher) / 1000)
    vorher = jetzt
    bild.dt = Math.min(echt, 0.1)
    bild.zeit += bild.dt
    if (echt > 0.03 && ++langsam > 8) { bild.menge = Math.max(0.35, bild.menge * 0.7); langsam = 0 }
    if (bild.zeit >= dauer) return ende()
    stift!.globalCompositeOperation = 'source-over'
    stift!.clearRect(0, 0, bild.b, bild.h)
    /* Die Seite wird weich dunkler und am Schluss wieder hell */
    stift!.globalAlpha = Math.max(0, Math.min(1, bild.zeit / 0.3, dauer - bild.zeit))
    stift!.fillStyle = nacht
    stift!.fillRect(0, 0, bild.b, bild.h)
    stift!.globalAlpha = 1
    malen(bild)
    nr = requestAnimationFrame(weiter)
  }
  function ende() {
    cancelAnimationFrame(nr)
    window.removeEventListener('resize', passen)
    flaeche.remove()
    if (abbrechen === ende) abbrechen = null
    buehneLaeuft.value = false
    beimEnde?.()
  }
  abbrechen = ende
  buehneLaeuft.value = true
  nr = requestAnimationFrame(weiter)
}
