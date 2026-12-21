import type { TafelDicke, TafelFarbe, TafelTeil } from './whiteboard'

export const TAFEL_FORMEN = {
  punkt: 'Punkt',
  strecke: 'Strecke',
  gerade: 'Gerade',
  dreieck: 'Dreieck',
  kreis: 'Kreis',
} as const
export type TafelForm = keyof typeof TAFEL_FORMEN
export interface TafelPunkt { x: number; y: number; name: string }
export interface TafelFigur {
  art: 'figur'
  id: string
  form: TafelForm
  farbe: TafelFarbe
  dicke: TafelDicke
  punkte: TafelPunkt[]
}

export const TAFEL_KOORD = 50
export const TAFEL_KARO = 40
export const punktzahl = (form: TafelForm) => form === 'punkt' ? 1 : form === 'dreieck' ? 3 : 2
export const istTafelForm = (form: unknown): form is TafelForm =>
  typeof form === 'string' && Object.hasOwn(TAFEL_FORMEN, form)

type Ort = Pick<TafelPunkt, 'x' | 'y'>
const abstand = (a: Ort, b: Ort) => Math.hypot(a.x - b.x, a.y - b.y)
const kreuz = (a: Ort, b: Ort, p: Ort) => (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x)

export function gueltigeFigur(form: TafelForm, punkte: TafelPunkt[]) {
  if (punkte.length !== punktzahl(form)) return false
  const [a, b, c] = punkte
  if (!a || !b) return form === 'punkt'
  return abstand(a, b) > 0 && (!c || kreuz(a, b, c) !== 0)
}

export function figurPunkteAus(roh: unknown, form: TafelForm, grenze: number): TafelPunkt[] | null {
  if (!Array.isArray(roh) || roh.length !== punktzahl(form)) return null
  const punkte: TafelPunkt[] = []
  for (const p of roh) {
    if (!p || typeof p.name !== 'string' || !/^[A-Z][0-9]{0,3}$/.test(p.name) || punkte.some(a => a.name === p.name)) return null
    if (![p.x, p.y].every(z => Number.isInteger(z) && Math.abs(z) <= grenze)) return null
    punkte.push({ name: p.name, x: p.x, y: p.y })
  }
  return gueltigeFigur(form, punkte) ? punkte : null
}

export function freierPunktname(punkte: TafelPunkt[]) {
  const belegt = new Set(punkte.map(p => p.name))
  for (let i = 0; ; i++) {
    const name = String.fromCharCode(65 + i % 26) + (i < 26 ? '' : Math.floor(i / 26))
    if (!belegt.has(name)) return name
  }
}

export function naechsterPunkt(punkte: TafelPunkt[], ort: Ort, radius: number) {
  let treffer: TafelPunkt | undefined
  for (const p of punkte) {
    const d = abstand(ort, p)
    if (d <= radius) {
      radius = d
      treffer = p
    }
  }
  return treffer
}

export function amRaster(wert: number, schritt: number) {
  return schritt ? Math.round(wert / schritt) * schritt : Math.round(wert)
}

/** Punkte mit gleichem Namen gehören zusammen. Erst beim Loslassen wird der neue Stand gespeichert. */
export function figurVerschieben(teile: TafelTeil[], namen: Set<string>, dx: number, dy: number, grenze: number) {
  if (!dx && !dy) return teile
  const neu: TafelTeil[] = []
  for (const t of teile) {
    if (t.art !== 'figur' || !t.punkte.some(p => namen.has(p.name))) {
      neu.push(t)
      continue
    }
    const punkte = t.punkte.map(p => namen.has(p.name) ? { ...p, x: p.x + dx, y: p.y + dy } : p)
    if (!gueltigeFigur(t.form, punkte) || punkte.some(p => Math.abs(p.x) > grenze || Math.abs(p.y) > grenze)) return null
    neu.push({ ...t, punkte })
  }
  return neu
}

/** Beim Verschieben zählt auch das Innere, beim Radieren nur der Rand und die Punkte. */
export function trifftFigur(f: TafelFigur, ort: Ort, radius: number, innen = false): boolean {
  if (naechsterPunkt(f.punkte, ort, radius)) return true
  const [a, b, c] = f.punkte
  if (!a || !b) return false
  if (f.form === 'kreis') {
    const differenz = abstand(a, ort) - abstand(a, b)
    return innen ? differenz <= radius : Math.abs(differenz) <= radius
  }
  const anLinie = (p: Ort, q: Ort) => {
    const l = abstand(p, q)
    const entlang = (ort.x - p.x) * (q.x - p.x) + (ort.y - p.y) * (q.y - p.y)
    return (f.form === 'gerade' || (entlang >= 0 && entlang <= l * l)) && Math.abs(kreuz(p, q, ort)) <= radius * l
  }
  if (anLinie(a, b)) return true
  if (!c) return false
  if (anLinie(b, c) || anLinie(c, a)) return true
  const vorzeichen = [kreuz(a, b, ort), kreuz(b, c, ort), kreuz(c, a, ort)]
  return innen && (vorzeichen.every(n => n >= 0) || vorzeichen.every(n => n <= 0))
}

/** Auch die Vorschau mit erst zwei Dreieckspunkten kann gezeichnet werden. */
export function figurPfad(form: TafelForm, punkte: TafelPunkt[], sicht: {x: number; y: number; w: number; h: number}) {
  const [a, b, c] = punkte
  if (!a || !b) return ''
  const r = abstand(a, b)
  if (!r) return ''
  if (form === 'kreis') {
    return `M${a.x - r} ${a.y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`
  }
  if (form === 'gerade') {
    const faktor = (Math.hypot(a.x - sicht.x, a.y - sicht.y) + Math.hypot(sicht.w, sicht.h)) / r
    const dx = (b.x - a.x) * faktor
    const dy = (b.y - a.y) * faktor
    return `M${a.x - dx} ${a.y - dy}L${a.x + dx} ${a.y + dy}`
  }
  return `M${a.x} ${a.y}L${b.x} ${b.y}` + (c ? `L${c.x} ${c.y}Z` : '')
}
