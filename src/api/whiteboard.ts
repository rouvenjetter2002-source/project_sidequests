/*
  Whiteboard: Inhalt eines Blattes (Striche und Texte) und die Rechenhilfen dazu.
  Alles liegt in festen Koordinaten (1600 × 900, wie ein Beamer im Format 16:9). So sieht ein Blatt
  auf jedem Bildschirm gleich aus.
*/
import { supabase } from './supabase'

export const TAFEL_BREITE = 1600
export const TAFEL_HOEHE = 900

export const TAFEL_FARBEN = ['schwarz', 'blau', 'rot', 'gruen'] as const
export type TafelFarbe = (typeof TAFEL_FARBEN)[number]
export const TAFEL_FARB_NAME: Record<TafelFarbe, string> = { schwarz: 'Schwarz', blau: 'Blau', rot: 'Rot', gruen: 'Grün' }

export const TAFEL_DICKEN = [1, 2, 3] as const
export type TafelDicke = (typeof TAFEL_DICKEN)[number]
/** Strichbreite in Tafel-Einheiten */
export const STRICH_BREITE: Record<TafelDicke, number> = { 1: 3, 2: 7, 3: 14 }
/** Schriftgrösse in Tafel-Einheiten */
export const TEXT_GROESSE: Record<TafelDicke, number> = { 1: 28, 2: 44, 3: 68 }

export const TAFEL_HINTERGRUENDE = ['leer', 'karo', 'koordinaten', 'zahlenstrahl'] as const
export type TafelHintergrund = (typeof TAFEL_HINTERGRUENDE)[number]
export const HINTERGRUND_NAME: Record<TafelHintergrund, string> = {
  leer: 'Leer',
  karo: 'Karopapier',
  koordinaten: 'Koordinatensystem',
  zahlenstrahl: 'Zahlenstrahl',
}

export interface TafelStrich {
  art: 'strich'
  id: string
  farbe: TafelFarbe
  dicke: TafelDicke
  /** Punkte hintereinander: x1, y1, x2, y2, … (ganze Zahlen) */
  punkte: number[]
}

export interface TafelText {
  art: 'text'
  id: string
  farbe: TafelFarbe
  dicke: TafelDicke
  x: number
  y: number
  text: string
}

export type TafelTeil = TafelStrich | TafelText

export const TEXT_MAX = 200
export const TEILE_MAX = 3000
export const PUNKTE_MAX = 4000

export const neueId = () => Math.random().toString(36).slice(2, 10)

/** Punkt in die Tafel zwingen und runden */
export function klemmen(x: number, y: number): [number, number] {
  return [Math.round(Math.min(TAFEL_BREITE, Math.max(0, x))), Math.round(Math.min(TAFEL_HOEHE, Math.max(0, y)))]
}

/** Neuer Punkt nur, wenn er sich genug vom letzten unterscheidet (spart Platz, glättet) */
export function punktDazu(punkte: number[], x: number, y: number, mindestens = 2): boolean {
  const n = punkte.length
  if (n >= PUNKTE_MAX * 2) return false
  if (n >= 2) {
    const dx = x - (punkte[n - 2] ?? 0)
    const dy = y - (punkte[n - 1] ?? 0)
    if (dx * dx + dy * dy < mindestens * mindestens) return false
  }
  punkte.push(x, y)
  return true
}

/** Glatter SVG-Pfad durch die Punkte (Mittelpunkte als Kurvenstützen) */
export function pfadAus(punkte: number[]): string {
  const n = punkte.length / 2
  if (n === 0) return ''
  const p = (i: number): [number, number] => [punkte[2 * i] ?? 0, punkte[2 * i + 1] ?? 0]
  const [x0, y0] = p(0)
  /* Ein einzelner Punkt: ein winziges Stück, damit die runde Strichkappe einen Punkt zeichnet */
  if (n === 1) return `M${x0} ${y0}L${x0 + 0.1} ${y0}`
  if (n === 2) {
    const [x1, y1] = p(1)
    return `M${x0} ${y0}L${x1} ${y1}`
  }
  let d = `M${x0} ${y0}`
  for (let i = 1; i < n - 1; i++) {
    const [x, y] = p(i)
    const [xn, yn] = p(i + 1)
    d += `Q${x} ${y} ${(x + xn) / 2} ${(y + yn) / 2}`
  }
  const [xl, yl] = p(n - 1)
  return `${d}L${xl} ${yl}`
}

/** Abstand eines Punktes zu einer Strecke */
function abstandStrecke(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const dx = bx - ax
  const dy = by - ay
  const l2 = dx * dx + dy * dy
  const t = l2 === 0 ? 0 : Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l2))
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy))
}

/** Ungefähre Breite eines Textes (für den Radierer) */
export const textBreite = (t: TafelText) => t.text.length * TEXT_GROESSE[t.dicke] * 0.55

/** Berührt der Radierer (Kreis um x, y) dieses Teil? */
export function trifft(teil: TafelTeil, x: number, y: number, radius: number): boolean {
  if (teil.art === 'text') {
    const h = TEXT_GROESSE[teil.dicke]
    return x >= teil.x - radius && x <= teil.x + textBreite(teil) + radius && y >= teil.y - h - radius && y <= teil.y + h * 0.3 + radius
  }
  const r = radius + STRICH_BREITE[teil.dicke] / 2
  const p = teil.punkte
  if (p.length === 2) return Math.hypot(x - (p[0] ?? 0), y - (p[1] ?? 0)) <= r
  for (let i = 0; i + 3 < p.length; i += 2) {
    if (abstandStrecke(x, y, p[i] ?? 0, p[i + 1] ?? 0, p[i + 2] ?? 0, p[i + 3] ?? 0) <= r) return true
  }
  return false
}

/* ---------- Rückgängig und Wiederholen ---------- */

export interface Verlauf {
  zurueck: TafelTeil[][]
  vor: TafelTeil[][]
}
export const VERLAUF_MAX = 100
export const leererVerlauf = (): Verlauf => ({ zurueck: [], vor: [] })

/** Vor einer Änderung den alten Stand merken */
export function merken(v: Verlauf, alt: TafelTeil[]): Verlauf {
  return { zurueck: [...v.zurueck, alt].slice(-VERLAUF_MAX), vor: [] }
}
export function rueckgaengig(v: Verlauf, jetzt: TafelTeil[]): { v: Verlauf; teile: TafelTeil[] } | null {
  const alt = v.zurueck[v.zurueck.length - 1]
  if (!alt) return null
  return { v: { zurueck: v.zurueck.slice(0, -1), vor: [...v.vor, jetzt] }, teile: alt }
}
export function wiederholen(v: Verlauf, jetzt: TafelTeil[]): { v: Verlauf; teile: TafelTeil[] } | null {
  const neu = v.vor[v.vor.length - 1]
  if (!neu) return null
  return { v: { zurueck: [...v.zurueck, jetzt], vor: v.vor.slice(0, -1) }, teile: neu }
}

/* ---------- Aus der Datenbank lesen (nur Gültiges übernehmen) ---------- */

const istFarbe = (x: unknown): x is TafelFarbe => (TAFEL_FARBEN as readonly unknown[]).includes(x)
const istDicke = (x: unknown): x is TafelDicke => (TAFEL_DICKEN as readonly unknown[]).includes(x)
const istZahl = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x)

export function teileAus(roh: unknown): TafelTeil[] {
  if (!Array.isArray(roh)) return []
  const teile: TafelTeil[] = []
  for (const t of roh.slice(0, TEILE_MAX)) {
    if (!t || typeof t !== 'object') continue
    const o = t as Record<string, unknown>
    const id = typeof o.id === 'string' && o.id ? o.id.slice(0, 20) : neueId()
    if (!istFarbe(o.farbe) || !istDicke(o.dicke)) continue
    if (o.art === 'strich' && Array.isArray(o.punkte)) {
      const punkte = o.punkte.slice(0, PUNKTE_MAX * 2).filter(istZahl).map((z) => Math.round(z))
      if (punkte.length >= 2 && punkte.length % 2 === 0) teile.push({ art: 'strich', id, farbe: o.farbe, dicke: o.dicke, punkte })
    } else if (o.art === 'text' && typeof o.text === 'string' && istZahl(o.x) && istZahl(o.y)) {
      const text = o.text.trim().slice(0, TEXT_MAX)
      if (text) teile.push({ art: 'text', id, farbe: o.farbe, dicke: o.dicke, x: Math.round(o.x), y: Math.round(o.y), text })
    }
  }
  return teile
}

export const istHintergrund = (x: unknown): x is TafelHintergrund => (TAFEL_HINTERGRUENDE as readonly unknown[]).includes(x)

/* ---------- Blätter einer Klasse speichern (Supabase) ---------- */

export const BLATT_NAME_MAX = 60

export interface TafelBlattKurz {
  id: string
  name: string
  hintergrund: TafelHintergrund
  geaendertAm: string
}
export interface TafelBlatt extends TafelBlattKurz {
  teile: TafelTeil[]
}

function tafelMeldung(fehler: { code?: string; message?: string }): string {
  if (fehler.code === '23514') return 'Das Blatt ist zu gross oder der Name passt nicht.'
  if (/fetch/i.test(fehler.message ?? '')) return 'Keine Verbindung. Bitte prüfe das Internet und versuche es nochmals.'
  return 'Etwas hat nicht geklappt. Bitte versuche es nochmals.'
}

/** Name ohne doppelte Leerzeichen, höchstens 60 Zeichen; leer wird «Blatt» */
export const blattNameBereinigen = (name: string) => name.replace(/\s+/g, ' ').trim().slice(0, BLATT_NAME_MAX).trim() || 'Blatt'

/** Vorschlag für ein neues Blatt: «Blatt 3» (die nächste freie Nummer) */
export function neuerBlattName(vorhanden: string[]): string {
  let n = vorhanden.length + 1
  while (vorhanden.includes(`Blatt ${n}`)) n++
  return `Blatt ${n}`
}

const kurzAus = (z: { id: string; name: string; hintergrund: string; geaendert_am: string }): TafelBlattKurz => ({
  id: z.id,
  name: z.name,
  hintergrund: istHintergrund(z.hintergrund) ? z.hintergrund : 'leer',
  geaendertAm: z.geaendert_am,
})

export async function tafelBlaetterLaden(klasseId: string): Promise<TafelBlattKurz[]> {
  const { data, error } = await supabase()
    .from('klassen_whiteboards')
    .select('id, name, hintergrund, geaendert_am')
    .eq('klasse_id', klasseId)
    .order('geaendert_am', { ascending: false })
  if (error) throw new Error(tafelMeldung(error))
  return (data ?? []).map(kurzAus)
}

export async function tafelBlattLaden(blattId: string): Promise<TafelBlatt | null> {
  const { data, error } = await supabase()
    .from('klassen_whiteboards')
    .select('id, name, hintergrund, geaendert_am, inhalt')
    .eq('id', blattId)
    .maybeSingle()
  if (error) throw new Error(tafelMeldung(error))
  if (!data) return null
  return { ...kurzAus(data), teile: teileAus(data.inhalt) }
}

export async function tafelBlattAnlegen(klasseId: string, name: string, hintergrund: TafelHintergrund = 'leer'): Promise<TafelBlattKurz> {
  const { data, error } = await supabase()
    .from('klassen_whiteboards')
    .insert({ klasse_id: klasseId, name: blattNameBereinigen(name), hintergrund })
    .select('id, name, hintergrund, geaendert_am')
    .single()
  if (error) throw new Error(tafelMeldung(error))
  return kurzAus(data)
}

export async function tafelBlattSpeichern(
  blattId: string,
  aenderung: { name?: string; hintergrund?: TafelHintergrund; teile?: TafelTeil[] },
): Promise<void> {
  const zeile: Record<string, unknown> = {}
  if (aenderung.name !== undefined) zeile.name = blattNameBereinigen(aenderung.name)
  if (aenderung.hintergrund !== undefined) zeile.hintergrund = aenderung.hintergrund
  if (aenderung.teile !== undefined) zeile.inhalt = aenderung.teile
  const { error } = await supabase().from('klassen_whiteboards').update(zeile).eq('id', blattId)
  if (error) throw new Error(tafelMeldung(error))
}

export async function tafelBlattLoeschen(blattId: string): Promise<void> {
  const { error } = await supabase().from('klassen_whiteboards').delete().eq('id', blattId)
  if (error) throw new Error(tafelMeldung(error))
}
