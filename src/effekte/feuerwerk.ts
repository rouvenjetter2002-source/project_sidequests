/* Effekt «Feuerwerk»: Raketen steigen auf und platzen, am Schluss zeichnen die Funken einen grossen goldenen Stern. */
import { auffuehren, leuchte, lichtpunkt, token, type Bild } from './buehne'

type Form = 'kugel' | 'ring' | 'weide' | 'stern'
interface Rakete { ab: number; x: number; y: number; form: Form; farbe: number; zweite?: number; gross: number }
/** ab: Start in Sekunden; x, y: wo sie platzt (Anteil der Seite). Flug: 0.6 Sekunden */
const FLUG = 0.6
const GOLD = 0
const PLAN: Rakete[] = [
  { ab: 0, x: 0.3, y: 0.32, form: 'kugel', farbe: 1, zweite: 4, gross: 0.9 },
  { ab: 0.35, x: 0.72, y: 0.26, form: 'ring', farbe: 3, zweite: GOLD, gross: 0.9 },
  { ab: 0.8, x: 0.16, y: 0.24, form: 'kugel', farbe: 2, gross: 0.7 },
  { ab: 1.0, x: 0.86, y: 0.38, form: 'kugel', farbe: 4, zweite: 1, gross: 0.8 },
  { ab: 1.35, x: 0.4, y: 0.2, form: 'weide', farbe: GOLD, gross: 0.9 },
  { ab: 1.6, x: 0.66, y: 0.42, form: 'ring', farbe: 2, zweite: 3, gross: 0.7 },
  { ab: 1.95, x: 0.2, y: 0.36, form: 'kugel', farbe: 3, zweite: 2, gross: 0.8 },
  { ab: 2.05, x: 0.8, y: 0.24, form: 'kugel', farbe: 1, gross: 0.8 },
  { ab: 2.1, x: 0.5, y: 0.34, form: 'stern', farbe: GOLD, gross: 1.35 },
]

interface Funke { x: number; y: number; vx: number; vy: number; alter: number; leben: number; farbe: number; dick: number; schwer: number; brems: number; schweif: number }

/** Punkt auf dem Umriss eines fünfzackigen Sterns, u von 0 bis 1 */
function sternPunkt(u: number): [number, number] {
  const ecke = (i: number): [number, number] => {
    const r = i % 2 === 0 ? 1 : 0.42
    const w = -Math.PI / 2 + (i * Math.PI) / 5
    return [Math.cos(w) * r, Math.sin(w) * r]
  }
  const i = Math.floor(u * 10)
  const [a, b] = [ecke(i), ecke(i + 1)]
  const f = u * 10 - i
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]
}

export function feuerwerk() {
  const farben = ['gold', 'rot', 'gruen', 'blau', 'violett'].map((n) => token(`--effekt-${n}`))
  const licht = farben.map((f) => lichtpunkt(f, token('--effekt-kern')))
  let funken: Funke[] = []
  const blitze: { x: number; y: number; alter: number; farbe: number; r: number }[] = []
  const geplatzt = new Set<Rakete>()

  auffuehren(4.5, ({ stift, b, h, mass, zeit, dt, menge }: Bild) => {
    const neu = (x: number, y: number, vx: number, vy: number, farbe: number, leben: number, dick: number, schwer = 130, brems = 1.9, schweif = 0.12) =>
      funken.push({ x, y, vx, vy, alter: 0, leben, farbe, dick, schwer: schwer * mass, brems, schweif })

    const platzen = (r: Rakete) => {
      const x = r.x * b, y = r.y * h, kraft = 520 * r.gross * mass
      blitze.push({ x, y, alter: 0, farbe: r.farbe, r: 260 * r.gross * mass })
      const n = Math.round((r.form === 'stern' ? 230 : r.form === 'ring' ? 110 : 210) * menge)
      for (let i = 0; i < n; i++) {
        const s = 0.94 + Math.random() * 0.12
        if (r.form === 'stern') {
          const [px, py] = sternPunkt(i / n)
          neu(x, y, px * kraft * s, py * kraft * s, r.farbe, 1.5 + Math.random() * 0.4, 2.6, 60, 2.1, 0.06)
        } else if (r.form === 'ring') {
          const w = (i / n) * Math.PI * 2
          const vx = Math.cos(w) * kraft * s, vy = Math.sin(w) * kraft * 0.42 * s
          neu(x, y, vx * 0.94 - vy * 0.34, vx * 0.34 + vy * 0.94, r.farbe, 1 + Math.random() * 0.4, 2.4)
        } else {
          /* Gleichmässig auf einer Kugel verteilt: sieht rund und räumlich aus */
          const z = Math.random() * 2 - 1, w = Math.random() * Math.PI * 2, q = Math.sqrt(1 - z * z)
          if (r.form === 'weide') neu(x, y, Math.cos(w) * q * kraft * 0.85 * s, z * kraft * 0.85 * s - 60 * mass, r.farbe, 1.7 + Math.random() * 0.5, 2, 170, 1.5, 0.2)
          else neu(x, y, Math.cos(w) * q * kraft * s, z * kraft * s, r.farbe, 1 + Math.random() * 0.5, 2.3)
        }
      }
      if (r.zweite !== undefined || r.form === 'stern') {
        const m = Math.round((r.form === 'stern' ? 150 : 80) * menge)
        for (let i = 0; i < m; i++) {
          const z = Math.random() * 2 - 1, w = Math.random() * Math.PI * 2, q = Math.sqrt(1 - z * z), k = kraft * (r.form === 'stern' ? 1.15 : 0.45)
          neu(x, y, Math.cos(w) * q * k, z * k, r.zweite ?? 1 + (i % 4), 0.9 + Math.random() * 0.6, 2)
        }
      }
    }

    stift.globalCompositeOperation = 'lighter'
    stift.lineCap = 'round'
    for (const r of PLAN) {
      const u = (zeit - r.ab) / FLUG
      if (u < 0 || geplatzt.has(r)) continue
      if (u >= 1) { geplatzt.add(r); platzen(r); continue }
      const hoch = 1 - (1 - u) ** 2
      const x = (r.x + (0.5 - r.x) * 0.25 * (1 - hoch)) * b, y = h + (r.y * h - h) * hoch
      stift.globalAlpha = 1
      leuchte(stift, licht[GOLD], x, y, 13 * mass)
      for (let i = 0; i < 3 * menge; i++) neu(x + (Math.random() - 0.5) * 4, y + Math.random() * 14, (Math.random() - 0.5) * 50, 60 + Math.random() * 90, GOLD, 0.25 + Math.random() * 0.3, 1.6, 60, 1, 0.03)
    }
    for (const l of blitze) {
      l.alter += dt
      const a = 0.55 * (1 - l.alter / 0.5)
      if (a <= 0) continue
      stift.globalAlpha = a
      leuchte(stift, licht[l.farbe], l.x, l.y, l.r)
    }
    for (const f of funken) {
      f.alter += dt
      const bremse = Math.exp(-f.brems * dt)
      f.vx *= bremse
      f.vy = f.vy * bremse + f.schwer * dt
      f.x += f.vx * dt
      f.y += f.vy * dt
      const rest = 1 - f.alter / f.leben
      if (rest <= 0) continue
      const hell = Math.min(1, rest * 1.8)
      stift.strokeStyle = farben[f.farbe]
      stift.lineWidth = f.dick * mass * (0.5 + 0.5 * rest)
      stift.globalAlpha = hell * 0.55
      stift.beginPath()
      stift.moveTo(f.x, f.y)
      stift.lineTo(f.x - f.vx * f.schweif, f.y - f.vy * f.schweif)
      stift.stroke()
      stift.globalAlpha = hell
      leuchte(stift, licht[f.farbe], f.x, f.y, f.dick * mass * (2.2 + 2.2 * rest))
    }
    funken = funken.filter((f) => f.alter < f.leben)
  })
}
