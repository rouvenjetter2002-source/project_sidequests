/*
  Zeichnungen zu «Winkel und Konstruktionen»: Punkte, Linien, Winkelbögen und Kreise als Daten.
  Auf der Kinderseite zeichnet WinkelBild.vue, für Live-Quiz und Wandtafel macht figurSvg() ein fertiges Bild daraus.
  x nach rechts, y nach unten. Winkel in Grad gegen den Uhrzeigersinn, 0° zeigt nach rechts.
*/
export type P = [number, number]
export type WFarbe = 'a' | 'b' | 'c' | 'g'
export interface WLinie { a: P; b: P; /** haupt = weiss, bunt = blau, hilf = gestrichelt, duenn = blass */ s?: 'haupt' | 'bunt' | 'hilf' | 'duenn'; /** Anzahl Striche: gleich lange Seiten */ m?: number; t?: string; neu?: boolean }
export interface WBogen {
  x: number; y: number; von: number; bis: number; r?: number
  t?: string
  /** Schrift, sobald die Karte gelöst ist */
  d?: string
  f?: WFarbe
  /** Zeichen für den rechten Winkel */
  recht?: boolean
  neu?: boolean
  /** Dreht sich nach der Antwort auf: Länge des Schenkels, der mitläuft */
  dreh?: number
}
export interface WPunkt { p: P; t?: string; /** Richtung der Schrift in Grad */ w?: number; f?: WFarbe; neu?: boolean }
export interface WKreis { p: P; r: number; s?: 'hilf' | 'bunt'; /** Nur ein Stück: von, bis */ teil?: [number, number]; neu?: boolean }
export interface WFigur {
  b: number; h: number
  linien?: WLinie[]; boegen?: WBogen[]; punkte?: WPunkt[]; kreise?: WKreis[]
  /** Geodreieck: Nullpunkt, Drehung, Radius */
  geo?: { x: number; y: number; rot: number; r: number }
  /** Uhr: Stunde und Minute; weg = Stück, das ein Zeiger zurücklegt (Minuten, von bis) */
  uhr?: { h: number; m: number; ohneStunde?: boolean; ohneMinute?: boolean }
  alt: string
}

const RAD = Math.PI / 180
export const rund = (x: number) => Math.round(x * 100) / 100
/** Punkt in Richtung w mit Abstand r */
export const dorthin = (p: P, w: number, r: number): P => [rund(p[0] + r * Math.cos(w * RAD)), rund(p[1] - r * Math.sin(w * RAD))]
export const abstand = (p: P, q: P) => Math.hypot(p[0] - q[0], p[1] - q[1])
export const richtung = (p: P, q: P) => { const w = Math.atan2(p[1] - q[1], q[0] - p[0]) / RAD; return w < 0 ? w + 360 : w }
export const mitte = (p: P, q: P): P => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]
/** Der Winkel bei S zwischen SA und SB (immer der kleinere) */
export function bogen(s: P, a: P, b: P, x: Partial<WBogen> = {}): WBogen {
  let von = richtung(s, a), bis = richtung(s, b)
  if (bis < von) [von, bis] = [bis, von]
  if (bis - von > 180) [von, bis] = [bis, von + 360]
  return { x: rund(s[0]), y: rund(s[1]), von: rund(von), bis: rund(bis), ...x }
}
/** Schiebt und vergrössert Punkte, bis sie in das Feld passen */
export function einpassen(l: P[], b: number, h: number, rand = 34): P[] {
  const xs = l.map((p) => p[0]), ys = l.map((p) => p[1])
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
  const k = Math.min((b - 2 * rand) / Math.max(x1 - x0, 1e-6), (h - 2 * rand) / Math.max(y1 - y0, 1e-6))
  return l.map(([x, y]) => [rund((x - (x0 + x1) / 2) * k + b / 2), rund((y - (y0 + y1) / 2) * k + h / 2)])
}
const gedreht = (l: P[], w: number): P[] => l.map(([x, y]) => [x * Math.cos(w * RAD) + y * Math.sin(w * RAD), -x * Math.sin(w * RAD) + y * Math.cos(w * RAD)])
/** Dreieck mit diesen Winkeln bei A und B, gedreht und eingepasst */
export function dreieckPunkte(alpha: number, beta: number, dreh = 0, b = 340, h = 220, rand = 34): P[] {
  const gamma = 180 - alpha - beta
  const ac = Math.sin(beta * RAD) / Math.sin(gamma * RAD)
  return einpassen(gedreht([[0, 0], [1, 0], [ac * Math.cos(alpha * RAD), -ac * Math.sin(alpha * RAD)]], dreh), b, h, rand)
}
/** Viereck mit diesen Winkeln bei A, B, C (D ergibt sich). q: Länge AD im Verhältnis zu AB. null: geht nicht schön */
export function viereckPunkte(al: number, be: number, ga: number, q: number, dreh = 0, b = 340, h = 230): P[] | null {
  const de = 360 - al - be - ga
  if (de < 30 || de > 165) return null
  const D: P = [q * Math.cos(al * RAD), -q * Math.sin(al * RAD)]
  /* Strahl von B (Richtung 180 − β) und von D (Richtung α + 180 + δ) */
  const u: P = [Math.cos((180 - be) * RAD), -Math.sin((180 - be) * RAD)], w = al + 180 + de
  const v: P = [Math.cos(w * RAD), -Math.sin(w * RAD)]
  const det = u[0] * -v[1] + u[1] * v[0]
  if (Math.abs(det) < 1e-6) return null
  const [dx, dy] = [D[0] - 1, D[1]]
  const s = (dx * -v[1] + dy * v[0]) / det
  const t = (u[0] * dy - u[1] * dx) / det
  if (s < 0.45 || t < 0.45 || s > 2.2 || t > 2.2) return null
  return einpassen(gedreht([[0, 0], [1, 0], [1 + s * u[0], s * u[1]], D], dreh), b, h)
}
export const seiten = (l: P[], x: Partial<WLinie> = {}): WLinie[] => l.map((p, i) => ({ a: p, b: l[(i + 1) % l.length], ...x }))
/** Bogen an der Ecke i eines Vielecks */
export const ecke = (l: P[], i: number, x: Partial<WBogen> = {}) => bogen(l[i], l[(i + 1) % l.length], l[(i + l.length - 1) % l.length], x)
/** Punkte mit Namen, die Schrift steht aussen */
export function namen(l: P[], t: string): WPunkt[] {
  const m: P = [l.reduce((s, p) => s + p[0], 0) / l.length, l.reduce((s, p) => s + p[1], 0) / l.length]
  return l.map((p, i) => ({ p, t: t[i], w: richtung(m, p) }))
}
/** Eine Gerade durch p in Richtung w */
export const gerade = (p: P, w: number, l: number, x: Partial<WLinie> = {}): WLinie => ({ a: dorthin(p, w + 180, l), b: dorthin(p, w, l), ...x })
/** Eine Gerade durch p, genau so lang, dass sie im Bild bleibt */
export function quer(p: P, w: number, b: number, h: number, x: Partial<WLinie> = {}, rand = 10): WLinie {
  const [dx, dy] = [Math.cos(w * RAD), -Math.sin(w * RAD)]
  const t = [dx ? [(rand - p[0]) / dx, (b - rand - p[0]) / dx] : [-1e4, 1e4], dy ? [(rand - p[1]) / dy, (h - rand - p[1]) / dy] : [-1e4, 1e4]]
  const von = Math.max(...t.map((y) => Math.min(...y))), bis = Math.min(...t.map((y) => Math.max(...y)))
  return { a: [rund(p[0] + von * dx), rund(p[1] + von * dy)], b: [rund(p[0] + bis * dx), rund(p[1] + bis * dy)], ...x }
}
/** Schnittpunkt zweier Geraden (Punkt und Richtung) */
export function schnitt(p: P, w: number, q: P, v: number): P {
  const u = dorthin([0, 0], w, 1000), x = dorthin([0, 0], v, 1000)
  const det = u[0] * -x[1] + u[1] * x[0]
  const s = ((q[0] - p[0]) * -x[1] + (q[1] - p[1]) * x[0]) / det
  return [rund(p[0] + s * u[0]), rund(p[1] + s * u[1])]
}
/** Fuss des Lots von p auf die Gerade durch q mit Richtung w */
export const lotfuss = (p: P, q: P, w: number): P => schnitt(p, w + 90, q, w)

/* ---------- Formen für beide Zeichner ---------- */
export const radius = (b: WBogen) => b.r ?? (b.bis - b.von < 40 ? 48 : b.bis - b.von > 180 ? 30 : 38)
export function bogenLinie(b: WBogen, r = radius(b), bis = b.bis): string {
  const m: P = [b.x, b.y]
  if (b.recht) { const k = r * 0.52, p = dorthin(m, b.von, k), q = dorthin(m, b.bis, k), e = dorthin(m, (b.von + b.bis) / 2, k * Math.SQRT2); return `M${p.join(' ')} L${e.join(' ')} L${q.join(' ')}` }
  const w = bis - b.von
  if (w >= 359.9) { const p = dorthin(m, b.von, r), q = dorthin(m, b.von + 180, r); return `M${p.join(' ')} A${r} ${r} 0 1 0 ${q.join(' ')} A${r} ${r} 0 1 0 ${p.join(' ')}` }
  return `M${dorthin(m, b.von, r).join(' ')} A${r} ${r} 0 ${w > 180 ? 1 : 0} 0 ${dorthin(m, bis, r).join(' ')}`
}
export const bogenFlaeche = (b: WBogen, r = radius(b), bis = b.bis): string => (bis - b.von >= 359.9 ? `${bogenLinie({ ...b, recht: false }, r, bis)} Z` : `${bogenLinie({ ...b, recht: false }, r, bis)} L${b.x} ${b.y} Z`)
export function schriftOrt(b: WBogen, t = b.t ?? ''): P {
  const w = b.bis - b.von, r = radius(b), halb = Math.min(89, w / 2)
  /* Kurze Namen passen in den Winkel, Zahlen stehen bei schmalen Winkeln weiter aussen */
  const breit = t.length * 5 + 4
  const innen = r * (b.recht ? 0.3 : 0.58)
  const noetig = w >= 170 ? innen : breit / Math.sin(halb * RAD)
  const d = noetig <= r * 0.72 ? Math.max(noetig, innen) : Math.max(r + 15, Math.min(noetig, r + 44))
  return dorthin([b.x, b.y], b.von + w / 2, d)
}
export const punktSchrift = (p: WPunkt): P => dorthin(p.p, p.w ?? 90, 17)
/** Striche für gleich lange Seiten */
export function striche(l: WLinie): string {
  const m = mitte(l.a, l.b), w = richtung(l.a, l.b), n = l.m ?? 0
  return Array.from({ length: n }, (_, i) => { const p = dorthin(m, w, (i - (n - 1) / 2) * 7); return `M${dorthin(p, w + 90, 8).join(' ')} L${dorthin(p, w - 90, 8).join(' ')}` }).join(' ')
}
export function linienSchrift(l: WLinie): P { const m = mitte(l.a, l.b); return dorthin(m, richtung(l.a, l.b) + 90, 15) }
/** Zeiger der Uhr (Richtung in Grad) */
export const uhrRichtung = (u: { h: number; m: number }) => ({ stunde: 90 - ((u.h % 12) * 30 + u.m / 2), minute: 90 - u.m * 6 })

/* ---------- Fertiges Bild (Live-Quiz, Wandtafel) ---------- */
const FARBEN: Record<WFarbe, string> = { a: '#4fb3ff', b: '#f5a524', c: '#ff7fb0', g: '#8793b3' }
const TINTE = '#26324a'
export function figurSvg(f: WFigur): string {
  const schrift = (p: P, t: string) => `<text x="${p[0]}" y="${rund(p[1] + 6)}" font-family="sans-serif" font-size="18" font-weight="700" text-anchor="middle" fill="${TINTE}">${t}</text>`
  const teile: string[] = []
  if (f.uhr) {
    const m: P = [f.b / 2, f.h / 2], r = Math.min(f.b, f.h) / 2 - 6, z = uhrRichtung(f.uhr)
    teile.push(`<path d="M${m[0] - r} ${m[1]} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0" fill="none" stroke="${TINTE}" stroke-width="3"/>`)
    for (let i = 1; i <= 12; i++) teile.push(schrift(dorthin(m, 90 - 30 * i, r - 15), String(i)))
    if (!f.uhr.ohneStunde) { const p = dorthin(m, z.stunde, r * 0.45); teile.push(`<line x1="${m[0]}" y1="${m[1]}" x2="${p[0]}" y2="${p[1]}" stroke="#f5a524" stroke-width="7" stroke-linecap="round"/>`) }
    if (!f.uhr.ohneMinute) { const p = dorthin(m, z.minute, r * 0.68); teile.push(`<line x1="${m[0]}" y1="${m[1]}" x2="${p[0]}" y2="${p[1]}" stroke="#4fb3ff" stroke-width="5" stroke-linecap="round"/>`) }
  }
  for (const b of f.boegen ?? []) if (!b.neu) teile.push(`<path d="${bogenFlaeche(b)}" fill="${FARBEN[b.f ?? 'a']}" fill-opacity="0.35"/><path d="${bogenLinie(b)}" fill="none" stroke="${FARBEN[b.f ?? 'a']}" stroke-width="3"/>`)
  for (const k of f.kreise ?? []) if (!k.neu) teile.push(`<path d="${bogenLinie({ x: k.p[0], y: k.p[1], von: k.teil?.[0] ?? 0, bis: k.teil?.[1] ?? 360 }, k.r)}" fill="none" stroke="${k.s === 'bunt' ? '#4fb3ff' : '#8793b3'}" stroke-width="2.5"/>`)
  for (const l of f.linien ?? []) if (!l.neu) {
    teile.push(`<line x1="${l.a[0]}" y1="${l.a[1]}" x2="${l.b[0]}" y2="${l.b[1]}" stroke="${l.s === 'bunt' ? '#4fb3ff' : l.s === 'duenn' ? '#8793b3' : TINTE}" stroke-width="3" stroke-linecap="round"${l.s === 'hilf' ? ' stroke-dasharray="7 6"' : ''}/>`)
    if (l.m) teile.push(`<path d="${striche(l)}" fill="none" stroke="${TINTE}" stroke-width="2.5"/>`)
    if (l.t) teile.push(schrift(linienSchrift(l), l.t))
  }
  for (const p of f.punkte ?? []) if (!p.neu) teile.push(`<circle cx="${p.p[0]}" cy="${p.p[1]}" r="4" fill="#f5a524"/>${p.t ? schrift(punktSchrift(p), p.t) : ''}`)
  for (const b of f.boegen ?? []) if (!b.neu && b.t) teile.push(schrift(schriftOrt(b), b.t))
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${f.b} ${f.h}" width="${f.b * 2}" height="${f.h * 2}">${teile.join('')}</svg>`
}
