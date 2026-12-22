/* Effekt «Schwarzes Loch»: Ein Strudel saugt Sterne und die Seite an, fällt in sich zusammen und wird zu einer Galaxie. */
import { auffuehren, leuchte, lichtpunkt, sanft, seiteBewegen, token } from './buehne'

const KOLLAPS = 2.3, KNALL = 2.65, DAUER = 5.6
/** Die Scheibe ist gekippt: so flach ist sie, und so weit ist sie gedreht */
const FLACH = 0.3, NEIGUNG = -0.22

export function schwarzesLoch() {
  const kern = token('--effekt-kern')
  const farben = ['gold', 'glut', 'violett', 'blau', 'rosa'].map((n) => token(`--effekt-${n}`))
  const licht = farben.map((f) => lichtpunkt(f, kern, 0.14))
  const schein = farben.map((f) => lichtpunkt(f, f, 0.02))
  const schwarz = token('--effekt-schwarz')
  const zufall = (a: number, b: number) => a + Math.random() * (b - a)
  /* Scheibe: innen hell und schnell, aussen violett und langsam */
  const scheibe = Array.from({ length: 620 }, () => { const u = Math.random() ** 1.3; return { r: 1.35 + 2.6 * u, w: zufall(0, 6.283), farbe: u < 0.28 ? 0 : u < 0.62 ? 1 : 2, g: zufall(0.6, 1.5) } })
  /* Sterne aus der ganzen Seite, die hineingezogen werden */
  const sterne = Array.from({ length: 320 }, () => ({ r: zufall(3, 13), w: zufall(0, 6.283), ab: zufall(0, 1.5), farbe: Math.floor(zufall(2, 5)), g: zufall(0.8, 1.8) }))
  /* Galaxie: zwei Hauptarme und zwei schwächere, mit Streuung */
  const galaxie = Array.from({ length: 1150 }, (_, i) => {
    const r = Math.random() ** 0.75, arm = i % 5 < 2 ? 0 : i % 5 < 4 ? Math.PI : i % 2 ? Math.PI / 2 : -Math.PI / 2
    const streu = (Math.random() + Math.random() + Math.random() - 1.5) * (0.55 + 0.35 * (1 - r))
    return { r: 0.05 + r, w: arm + 5.2 * r ** 0.8 + streu, farbe: r < 0.22 ? 0 : [2, 3, 4, 3, 2][i % 5], g: zufall(0.6, 1.7), tempo: zufall(0.92, 1.08) }
  })
  let ruhe: (() => void) | undefined

  auffuehren(DAUER, ({ stift, b, h, mass, zeit, menge }) => {
    const zx = b / 2, zy = h * 0.42
    ruhe ??= seiteBewegen([
      { transform: 'none', offset: 0 },
      { transform: 'scale(0.9) rotate(-1.2deg)', offset: 0.78, easing: 'ease-in' },
      { transform: 'scale(0.84) rotate(-2deg)', offset: 0.86, easing: 'ease-out' },
      { transform: 'scale(1.03)', offset: 0.93, easing: 'ease-in-out' },
      { transform: 'none', offset: 1 },
    ], { duration: 3080 })
    const c = Math.cos(NEIGUNG), s = Math.sin(NEIGUNG)
    const lage = (r: number, w: number, flach: number): [number, number, boolean] => {
      const x = Math.cos(w) * r, y = Math.sin(w) * r * flach
      return [zx + x * c - y * s, zy + x * s + y * c, y < 0]
    }

    if (zeit < KNALL) {
      /* Lochgrösse: wächst, zittert kurz und fällt dann zusammen */
      const R = 62 * mass * sanft(0, 1, zeit) * (1 + 0.12 * sanft(1, KOLLAPS, zeit)) * (1 - sanft(KOLLAPS, KNALL - 0.04, zeit))
      const da = sanft(0.05, 0.8, zeit)
      /* Tiefer Schatten rundherum */
      stift.globalAlpha = 0.75 * da
      const v = stift.createRadialGradient(zx, zy, 0, zx, zy, 430 * mass)
      v.addColorStop(0, schwarz); v.addColorStop(1, 'transparent')
      stift.fillStyle = v
      stift.fillRect(0, 0, b, h)
      stift.globalCompositeOperation = 'lighter'
      stift.lineCap = 'round'
      stift.globalAlpha = 0.5 * da
      leuchte(stift, schein[1], zx, zy, R * 4.6)
      leuchte(stift, schein[2], zx, zy, R * 6.5)

      const zeichneScheibe = (hinten: boolean) => {
        for (let i = 0; i < scheibe.length * menge; i++) {
          const p = scheibe[i], w = p.w + (zeit * 7.5) / p.r ** 1.5
          const [x, y, h1] = lage(p.r * R, w, FLACH)
          if (h1 !== hinten) continue
          const [x2, y2] = lage(p.r * R, w - 0.2 / Math.sqrt(p.r), FLACH)
          /* Die Seite, die auf uns zukommt, leuchtet heller */
          const hell = da * (0.5 + 0.35 * Math.sin(w + 1.2)) + 0.1 * da
          stift.globalAlpha = Math.max(0.05, hell)
          stift.strokeStyle = farben[p.farbe]
          stift.lineWidth = 1.7 * p.g * mass
          stift.beginPath(); stift.moveTo(x2, y2); stift.lineTo(x, y); stift.stroke()
          stift.globalAlpha = Math.max(0.05, hell) * 0.8
          leuchte(stift, licht[p.farbe], x, y, 4.4 * p.g * mass)
        }
      }
      zeichneScheibe(true)
      /* Licht der Scheibe, das um das Loch herumgebogen wird */
      for (const [breite, a, f] of [[0.85, 0.16, 1], [0.42, 0.3, 1], [0.16, 0.85, 0]] as const) {
        stift.globalAlpha = a * da
        stift.strokeStyle = farben[f]
        stift.lineWidth = R * breite
        stift.beginPath(); stift.arc(zx, zy, R * 1.22, 0, 7); stift.stroke()
      }
      stift.globalCompositeOperation = 'source-over'
      stift.globalAlpha = da
      stift.fillStyle = schwarz
      stift.beginPath(); stift.arc(zx, zy, R * 1.1, 0, 7); stift.fill()
      stift.globalCompositeOperation = 'lighter'
      stift.globalAlpha = da
      stift.strokeStyle = kern
      stift.lineWidth = Math.max(0.5, R * 0.05)
      stift.beginPath(); stift.arc(zx, zy, R * 1.12, 0, 7); stift.stroke()
      zeichneScheibe(false)

      for (let i = 0; i < sterne.length * menge; i++) {
        const p = sterne[i], u = (zeit - p.ab) / 1.15
        if (u <= 0 || u >= 1) continue
        const ort = (q: number) => lage((p.r * (1 - q * q) + 0.9) * 62 * mass, p.w + 3.6 * q ** 2.4, 0.3 + 0.35 * (1 - q))
        const [x, y] = ort(u), [x2, y2] = ort(Math.max(0, u - 0.05))
        const a = Math.min(1, u * 5) * Math.min(1, (1 - u) * 6)
        stift.globalAlpha = a * 0.6
        stift.strokeStyle = farben[p.farbe]
        stift.lineWidth = 1.6 * p.g * mass
        stift.beginPath(); stift.moveTo(x2, y2); stift.lineTo(x, y); stift.stroke()
        stift.globalAlpha = a
        leuchte(stift, licht[p.farbe], x, y, 4.5 * p.g * mass)
      }
      if (zeit > KOLLAPS) {
        stift.globalAlpha = sanft(KOLLAPS, KNALL, zeit)
        leuchte(stift, licht[0], zx, zy, 46 * mass)
      }
      return
    }

    /* Knall und Galaxie */
    const t = zeit - KNALL
    const weg = 1 - sanft(DAUER - KNALL - 1.1, DAUER - KNALL - 0.05, t)
    const gross = (1 - Math.exp(-t * 2.6)) * (1 + 0.1 * t) * Math.min(b * 0.52, 520 * mass)
    stift.globalCompositeOperation = 'lighter'
    stift.globalAlpha = 0.5 * Math.exp(-t * 4)
    stift.fillStyle = farben[2]
    stift.fillRect(0, 0, b, h)
    stift.globalAlpha = Math.exp(-t * 2.4)
    leuchte(stift, licht[0], zx, zy, 520 * mass * (0.4 + t))
    const u = t / 1.1
    if (u < 1) {
      const r = 900 * mass * (1 - (1 - u) ** 2.5)
      for (const [breite, a, f] of [[60, 0.1, 2], [20, 0.25, 3], [4, 0.8, 4]]) {
        stift.globalAlpha = a * (1 - u)
        stift.strokeStyle = farben[f]
        stift.lineWidth = breite * mass
        stift.beginPath(); stift.ellipse(zx, zy, r, r * 0.5, NEIGUNG, 0, 7); stift.stroke()
      }
    }
    /* Nebel der Arme und heller Kern */
    for (let i = 0; i < 26; i++) {
      const r = 0.12 + 0.8 * (i / 26), [x, y] = lage(r * gross, (i % 2) * Math.PI + 5.2 * r ** 0.8 + t * 0.55, 0.5)
      stift.globalAlpha = 0.17 * weg * (1 - r * 0.5)
      leuchte(stift, schein[[4, 2, 3][i % 3]], x, y, gross * 0.3)
    }
    for (let i = 0; i < galaxie.length * menge; i++) {
      const p = galaxie[i], [x, y] = lage(p.r * gross * p.tempo, p.w + t * 0.55, 0.5)
      stift.globalAlpha = weg * (1 - 0.45 * p.r)
      leuchte(stift, licht[p.farbe], x, y, (2.2 + 2.6 * p.g) * mass)
    }
    stift.globalAlpha = 0.85 * weg
    leuchte(stift, schein[0], zx, zy, gross * 0.42)
    leuchte(stift, licht[0], zx, zy, gross * 0.16)
  }, () => ruhe?.())
}
