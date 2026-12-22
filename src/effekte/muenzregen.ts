/* Effekt «Münzregen»: Münzen schiessen aus der Mitte hoch, dann prasselt es von oben. Sie drehen sich, hüpfen am Boden und fallen am Schluss weg. */
import { auffuehren, leuchte, lichtpunkt, token } from './buehne'

interface Muenze { x: number; y: number; vx: number; vy: number; r: number; dreh: number; tempo: number; kipp: number; ab: number; huepfer: number }

/** Vorderseite der Münze: Rand, Vertiefung und Raute wie beim Coin-Zeichen der Webseite */
function muenzBild(): HTMLCanvasElement {
  const g = 128
  const c = document.createElement('canvas')
  c.width = c.height = g
  const s = c.getContext('2d')!
  const [hell, gold, tief, kante] = ['hell', 'mitte', 'tief', 'kante'].map((n) => token(`--effekt-muenze-${n}`))
  const kreis = (r: number, fuell: string | CanvasGradient) => { s.fillStyle = fuell; s.beginPath(); s.arc(g / 2, g / 2, r, 0, 7); s.fill() }
  const verlauf = (a: string, b: string, d: string) => {
    const v = s.createLinearGradient(20, 10, 105, 120)
    v.addColorStop(0, a); v.addColorStop(0.5, b); v.addColorStop(1, d)
    return v
  }
  kreis(63, kante)
  kreis(61, verlauf(hell, gold, tief))
  kreis(49, tief)
  kreis(47, verlauf(gold, gold, hell))
  s.beginPath(); s.moveTo(64, 34); s.lineTo(86, 64); s.lineTo(64, 94); s.lineTo(42, 64); s.closePath()
  s.fillStyle = tief; s.fill()
  s.beginPath(); s.moveTo(64, 40); s.lineTo(81, 64); s.lineTo(64, 64); s.closePath()
  s.fillStyle = hell; s.fill()
  /* Glanz oben links */
  s.globalAlpha = 0.55; s.strokeStyle = hell; s.lineWidth = 5; s.lineCap = 'round'
  s.beginPath(); s.arc(64, 64, 55, Math.PI * 1.05, Math.PI * 1.45); s.stroke()
  return c
}

export function muenzregen() {
  const seite = muenzBild()
  const kante = token('--effekt-muenze-kante'), rand = token('--effekt-muenze-tief')
  const funkel = lichtpunkt(token('--effekt-gold'), token('--effekt-kern'), 0.12)
  const muenzen: Muenze[] = []
  const funken: { x: number; y: number; alter: number; r: number }[] = []
  let gefuellt = false
  const zufall = (a: number, b: number) => a + Math.random() * (b - a)
  const DAUER = 4.6, WEG = 3.7

  auffuehren(DAUER, ({ stift, b, h, mass, zeit, dt, menge }) => {
    const boden = h - 6
    if (!gefuellt) {
      gefuellt = true
      const gemeinsam = () => ({ dreh: zufall(0, 6), tempo: zufall(5, 13) * (Math.random() < 0.5 ? -1 : 1), kipp: zufall(-0.5, 0.5), huepfer: 0 })
      const dichte = Math.max(0.55, Math.min(1.2, b / 1200))
      for (let i = 0; i < 46 * dichte; i++) muenzen.push({ x: b / 2 + zufall(-20, 20), y: h * 0.42, vx: zufall(-520, 520) * mass * Math.min(1, b / 900), vy: zufall(-1150, -500) * mass, r: zufall(17, 32) * mass, ab: zufall(0, 0.35), ...gemeinsam() })
      for (let i = 0; i < 120 * dichte; i++) muenzen.push({ x: zufall(0, b), y: -50, vx: zufall(-70, 70), vy: zufall(100, 420), r: zufall(13, 38) * mass, ab: 0.7 + 2.1 * Math.random() ** 0.8, ...gemeinsam() })
      /* Kleine Münzen sind weiter weg und kommen hinter den grossen */
      muenzen.sort((x, y) => x.r - y.r)
    }
    /* Goldener Schein in der Mitte beim ersten Schwall */
    stift.globalCompositeOperation = 'lighter'
    stift.globalAlpha = 0.6 * Math.max(0, 1 - zeit / 0.9)
    leuchte(stift, funkel, b / 2, h * 0.42, 330 * mass)
    stift.globalCompositeOperation = 'source-over'

    muenzen.forEach((m, i) => {
      if (zeit < m.ab || (menge < 1 && i % 10 >= menge * 10)) return
      m.vy += 1500 * mass * dt
      m.x += m.vx * dt
      m.y += m.vy * dt
      m.dreh += m.tempo * dt
      if (zeit < WEG && m.vy > 0 && m.y > boden - m.r) {
        m.y = boden - m.r
        m.huepfer++
        m.vy *= -(m.huepfer < 4 ? zufall(0.38, 0.6) : 0)
        m.vx = m.vx * 0.8 + zufall(-90, 90) * (m.huepfer < 3 ? 1 : 0)
        m.tempo *= 0.75
        if (m.huepfer < 2 && Math.random() < 0.6) funken.push({ x: m.x, y: m.y + m.r * 0.6, alter: 0, r: m.r })
      }
      if (m.y > h + 60) return
      const breit = Math.cos(m.dreh), schmal = Math.max(0.05, Math.abs(breit)), dicke = m.r * 0.2 * Math.sin(m.dreh)
      stift.save()
      stift.translate(m.x, m.y)
      stift.rotate(m.kipp)
      stift.globalAlpha = 1
      /* Seitlicher Rand: die Münze ist ein flacher Zylinder */
      stift.fillStyle = kante
      stift.beginPath(); stift.ellipse(-dicke, 0, m.r * schmal, m.r, 0, 0, 7); stift.fill()
      stift.fillStyle = rand
      stift.fillRect(Math.min(0, -dicke), -m.r, Math.abs(dicke), m.r * 2)
      stift.scale(schmal, 1)
      stift.drawImage(seite, -m.r, -m.r, m.r * 2, m.r * 2)
      stift.restore()
      if (Math.abs(breit) > 0.985 && m.r > 20 * mass) {
        stift.globalCompositeOperation = 'lighter'
        stift.globalAlpha = 0.5
        leuchte(stift, funkel, m.x - m.r * 0.4, m.y - m.r * 0.45, m.r * 0.8)
        stift.globalCompositeOperation = 'source-over'
      }
    })
    stift.globalCompositeOperation = 'lighter'
    for (const f of funken) {
      f.alter += dt
      const a = 1 - f.alter / 0.3
      if (a <= 0) continue
      stift.globalAlpha = a * 0.7
      leuchte(stift, funkel, f.x, f.y, f.r * (0.8 + f.alter * 3))
    }
  })
}
