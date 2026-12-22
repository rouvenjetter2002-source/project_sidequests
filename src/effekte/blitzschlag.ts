/* Effekt «Blitzschlag»: Wolken ziehen auf, zwei Blitze treffen die Mitte, die Seite bebt, Funken sprühen.
   Es gibt genau zwei weiche Lichtblitze mit mehr als einer Sekunde Abstand. */
import { auffuehren, leuchte, lichtpunkt, sanft, seiteBewegen, token } from './buehne'

type Punkt = [number, number]
interface Ast { punkte: Punkt[]; dick: number }

/** Zackige Linie von a nach b: immer wieder in der Mitte teilen und verschieben */
function zacken(a: Punkt, b: Punkt, weite: number, tiefe: number): Punkt[] {
  if (tiefe === 0) return [a, b]
  const m: Punkt = [(a[0] + b[0]) / 2 + (Math.random() - 0.5) * weite, (a[1] + b[1]) / 2 + (Math.random() - 0.5) * weite * 0.5]
  return [...zacken(a, m, weite * 0.55, tiefe - 1).slice(0, -1), ...zacken(m, b, weite * 0.55, tiefe - 1)]
}
function blitz(von: Punkt, nach: Punkt, mass: number, aeste: number): Ast[] {
  const lang = Math.hypot(nach[0] - von[0], nach[1] - von[1])
  const stamm = zacken(von, nach, lang * 0.32, 6)
  const alle: Ast[] = [{ punkte: stamm, dick: 6 * mass }]
  for (let i = 0; i < aeste; i++) {
    const p = stamm[Math.floor((0.12 + 0.75 * Math.random()) * stamm.length)]
    const l = lang * (0.18 + 0.3 * Math.random()), w = Math.PI / 2 + (Math.random() < 0.5 ? -1 : 1) * (0.5 + Math.random() * 0.6)
    const ast = zacken(p, [p[0] + Math.cos(w) * l, p[1] + Math.sin(w) * l], l * 0.35, 5)
    alle.push({ punkte: ast, dick: 2.6 * mass })
    const q = ast[Math.floor(ast.length * 0.5)]
    alle.push({ punkte: zacken(q, [q[0] + Math.cos(w * 0.8) * l * 0.4, q[1] + Math.sin(w) * l * 0.4], l * 0.15, 4), dick: 1.5 * mass })
  }
  return alle
}

export function blitzschlag() {
  const kern = token('--effekt-kern'), blau = token('--effekt-blitz'), wolke = token('--effekt-wolke')
  const licht = lichtpunkt(blau, kern), schein = lichtpunkt(blau, blau, 0.02), dunst = lichtpunkt(wolke, wolke, 0.25), glut = lichtpunkt(token('--effekt-gold'), kern)
  const SCHLAEGE = [{ ab: 1.15, vonX: 0.36, stark: 0.75 }, { ab: 2.6, vonX: 0.6, stark: 1 }]
  const getroffen: { ab: number; stark: number; aeste: Ast[] }[] = []
  const wolken = Array.from({ length: 34 }, (_, i) => ({ x: i / 33, y: Math.random() * 0.16 - 0.03, r: 0.13 + Math.random() * 0.12, d: (Math.random() - 0.5) * 0.05 }))
  let funken: { x: number; y: number; vx: number; vy: number; alter: number; leben: number; warm: boolean }[] = []
  let boegen: { ast: Ast; alter: number }[] = []
  let naechsterBogen = 0
  let ruhe: (() => void) | undefined

  const zeichne = (stift: CanvasRenderingContext2D, ast: Ast, hell: number) => {
    stift.beginPath()
    ast.punkte.forEach(([x, y], i) => (i ? stift.lineTo(x, y) : stift.moveTo(x, y)))
    for (const [farbe, breite, a] of [[blau, 7, 0.1], [blau, 3.4, 0.28], [blau, 1.6, 0.7], [kern, 0.75, 1]] as const) {
      stift.strokeStyle = farbe
      stift.lineWidth = ast.dick * breite
      stift.globalAlpha = a * hell
      stift.stroke()
    }
  }

  auffuehren(4.8, ({ stift, b, h, mass, zeit, dt, menge }) => {
    const zx = b / 2, zy = h * 0.4
    const schlag = SCHLAEGE[getroffen.length]
    if (schlag && zeit >= schlag.ab) {
      getroffen.push({ ab: schlag.ab, stark: schlag.stark, aeste: blitz([b * schlag.vonX, -20], [zx, zy], mass * (0.8 + schlag.stark * 0.5), Math.round(4 + schlag.stark * 5)) })
      const w = 11 * schlag.stark
      ruhe?.()
      ruhe = seiteBewegen([0, 1, -0.85, 0.7, -0.5, 0.35, -0.2, 0.1, 0].map((s, i) => ({ transform: `translate(${s * w * (i % 2 ? 1 : 0.6)}px, ${s * w * (i % 3 ? 0.7 : -0.7)}px)` })), { duration: 520, easing: 'linear' })
      for (let i = 0; i < 190 * schlag.stark * menge; i++) {
        const a = Math.random() * Math.PI * 2, v = (120 + 620 * Math.random() ** 1.5) * mass * schlag.stark
        funken.push({ x: zx, y: zy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 160 * mass, alter: 0, leben: 0.6 + Math.random() * 1.2, warm: Math.random() < 0.3 })
      }
    }
    const seit = (g: { ab: number }) => zeit - g.ab
    const letzter = getroffen[getroffen.length - 1]
    const nachglanz = letzter ? Math.exp(-seit(letzter) * 5) * letzter.stark : 0
    const da = sanft(0, 0.9, zeit) * (1 - sanft(3.7, 4.8, zeit))

    /* Wolken am oberen Rand, beim Blitz von innen beleuchtet */
    for (const w of wolken) {
      stift.globalAlpha = 0.8 * da
      const r = w.r * Math.max(b, 700) * 0.9
      leuchte(stift, dunst, (w.x + w.d * zeit) * b, w.y * h - (1 - da) * h * 0.25, r)
    }
    stift.globalCompositeOperation = 'lighter'
    for (const w of wolken) {
      const nah = letzter ? Math.exp(-(((w.x - SCHLAEGE[getroffen.length - 1].vonX) * 3) ** 2)) : 0
      stift.globalAlpha = Math.min(0.5, nachglanz * nah * 0.45)
      leuchte(stift, schein, w.x * b, w.y * h, w.r * b * 0.6)
    }
    /* Weiches Licht über der ganzen Seite */
    stift.globalAlpha = 0.26 * nachglanz
    stift.fillStyle = blau
    stift.fillRect(0, 0, b, h)

    stift.lineJoin = 'round'
    stift.lineCap = 'round'
    for (const g of getroffen) {
      const t = seit(g)
      const hell = Math.min(1, t / 0.03) * (1 - sanft(0.12, 0.62, t))
      if (hell > 0) for (const a of g.aeste) zeichne(stift, a, hell)
      /* Druckwelle und Glühen am Einschlag */
      stift.globalAlpha = Math.max(0, 1 - t / 1.3) * 0.9
      leuchte(stift, licht, zx, zy, (210 - 90 * Math.min(1, t)) * mass * g.stark)
      const u = t / 0.85
      if (u < 1) {
        const r = (30 + 560 * (1 - (1 - u) ** 3)) * mass * g.stark
        for (const [breite, a] of [[26, 0.12], [9, 0.3], [2.5, 0.8]]) {
          stift.globalAlpha = a * (1 - u)
          stift.strokeStyle = blau
          stift.lineWidth = breite * mass
          stift.beginPath(); stift.ellipse(zx, zy, r, r * 0.55, 0, 0, 7); stift.stroke()
        }
      }
    }
    /* Kleine Entladungen kriechen nach dem Einschlag nach aussen und verglimmen langsam */
    if (letzter && seit(letzter) < 1.1 && zeit > naechsterBogen) {
      naechsterBogen = zeit + 0.13
      const a = Math.random() * Math.PI * 2, l = (90 + 150 * Math.random()) * mass
      boegen.push({ ast: { punkte: zacken([zx + Math.cos(a) * 34 * mass, zy + Math.sin(a) * 34 * mass], [zx + Math.cos(a) * l, zy + Math.sin(a) * l], l * 0.5, 5), dick: 1.5 * mass }, alter: 0 })
    }
    for (const o of boegen) { o.alter += dt; zeichne(stift, o.ast, Math.max(0, 1 - o.alter / 0.5) * 0.8) }
    boegen = boegen.filter((o) => o.alter < 0.5)

    for (const f of funken) {
      f.alter += dt
      const br = Math.exp(-1.6 * dt)
      f.vx *= br
      f.vy = f.vy * br + 420 * mass * dt
      f.x += f.vx * dt
      f.y += f.vy * dt
      const rest = 1 - f.alter / f.leben
      if (rest <= 0) continue
      stift.globalAlpha = Math.min(1, rest * 1.6) * 0.6
      stift.strokeStyle = blau
      stift.lineWidth = 1.6 * mass
      stift.beginPath(); stift.moveTo(f.x, f.y); stift.lineTo(f.x - f.vx * 0.05, f.y - f.vy * 0.05); stift.stroke()
      stift.globalAlpha = Math.min(1, rest * 1.6)
      leuchte(stift, f.warm ? glut : licht, f.x, f.y, (3 + 4 * rest) * mass)
    }
    funken = funken.filter((f) => f.alter < f.leben)
  }, () => ruhe?.())
}
