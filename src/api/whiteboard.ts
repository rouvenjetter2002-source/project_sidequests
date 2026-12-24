import { tafelAufgabeAus, type TafelAufgabe } from './tafelAufgaben'
/*
  Whiteboard: Inhalt eines Blattes (Striche, Texte und Figuren) und die Rechenhilfen dazu.
  Alles liegt in festen Koordinaten. Der Ausschnitt 1600 × 900 (wie ein Beamer im Format 16:9) ist
  die Mitte des Blattes; man kann aber in alle Richtungen weiterzeichnen, verschieben und zoomen.
*/
import { figurPunkteAus, istTafelForm, trifftFigur, type TafelFigur } from './tafelGeometrie'
import { supabase } from './supabase'

export const TAFEL_BREITE = 1600
export const TAFEL_HOEHE = 900

export const TAFEL_FARBEN = ['schwarz', 'grau', 'blau', 'hellblau', 'gruen', 'gelb', 'orange', 'rot', 'pink', 'violett'] as const
export type TafelFarbe = (typeof TAFEL_FARBEN)[number]
export const TAFEL_FARB_NAME: Record<TafelFarbe, string> = {
  schwarz: 'Schwarz',
  grau: 'Grau',
  blau: 'Blau',
  hellblau: 'Hellblau',
  gruen: 'Grün',
  gelb: 'Gelb',
  orange: 'Orange',
  rot: 'Rot',
  pink: 'Pink',
  violett: 'Violett',
}

export const TAFEL_DICKEN = [1, 2, 3] as const
export type TafelDicke = (typeof TAFEL_DICKEN)[number]
/** Strichbreite in Tafel-Einheiten */
export const STRICH_BREITE: Record<TafelDicke, number> = { 1: 3, 2: 7, 3: 14 }
/** Breite des Textmarkers in Tafel-Einheiten */
export const MARKER_BREITE: Record<TafelDicke, number> = {
  1: 14,
  2: 26,
  3: 42,
}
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
  /** Textmarker: breit und durchsichtig */
  marker?: true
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

export type TafelTeil = TafelAufgabe | TafelStrich | TafelText | TafelFigur

export const TEXT_MAX = 200
export const TEILE_MAX = 3000
export const PUNKTE_MAX = 4000

export const neueId = () => Math.random().toString(36).slice(2, 10)

/** So weit darf man von der Mitte weg zeichnen (in Tafel-Einheiten) */
export const TAFEL_GRENZE = 100000

/** Punkt in den erlaubten Bereich zwingen und runden (auf ganze Zahlen, mit «teiler» 10 auf Zehntel) */
export function klemmen(x: number, y: number, teiler = 1): [number, number] {
  const k = (z: number) => Math.round(Math.min(TAFEL_GRENZE, Math.max(-TAFEL_GRENZE, z)) * teiler) / teiler
  return [k(x), k(y)]
}

/** Breite eines Strichs in Tafel-Einheiten (Stift oder Textmarker) */
export const strichBreite = (s: TafelStrich) => (s.marker ? MARKER_BREITE : STRICH_BREITE)[s.dicke]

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

/**
  Nimmt dem Stift das Zittern: Langsame Bewegungen werden stark geglättet, schnelle fast nicht (sonst hinkt die Linie nach).
  «spitze» ist die echte Stelle des Stifts: Bis dorthin wird die Linie gezeigt, damit sie immer am Stift klebt.
*/
export interface Glaettung {
  spitze: number[]
  dazu(px: number, py: number, zeit: number): [number, number]
}
export function glaettung(startX: number, startY: number): Glaettung {
  let [x, y] = [startX, startY]
  let [rohX, rohY] = [startX, startY]
  let vorher = 0
  let tempo = 0
  return {
    spitze: [],
    dazu(px, py, zeit) {
      const ms = vorher ? Math.min(50, Math.max(1, zeit - vorher)) : 8
      vorher = zeit
      /* Tempo in Pixeln pro Millisekunde, selbst auch etwas beruhigt */
      tempo += (Math.hypot(px - rohX, py - rohY) / ms - tempo) * 0.4
      rohX = px
      rohY = py
      /* Gleich starke Glättung bei jeder Abtastrate (Maus 60 bis 125, Eingabestift bis 240 Punkte pro Sekunde) */
      const traege = 22 / (1 + tempo * 5)
      const anteil = 1 - Math.exp(-ms / traege)
      x += (px - x) * anteil
      y += (py - y) * anteil
      return [x, y]
    },
  }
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
  if (teil.art === 'aufgabe') return false // Markierungen darüber lassen sich unabhängig wegradieren.
  if (teil.art === 'figur') return trifftFigur(teil, { x, y }, radius + STRICH_BREITE[teil.dicke] / 2)
  if (teil.art === 'text') {
    const h = TEXT_GROESSE[teil.dicke]
    return x >= teil.x - radius && x <= teil.x + textBreite(teil) + radius && y >= teil.y - h - radius && y <= teil.y + h * 0.3 + radius
  }
  const r = radius + strichBreite(teil) / 2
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
  return {
    v: { zurueck: v.zurueck.slice(0, -1), vor: [...v.vor, jetzt] },
    teile: alt,
  }
}
export function wiederholen(v: Verlauf, jetzt: TafelTeil[]): { v: Verlauf; teile: TafelTeil[] } | null {
  const neu = v.vor[v.vor.length - 1]
  if (!neu) return null
  return {
    v: { zurueck: [...v.zurueck, jetzt], vor: v.vor.slice(0, -1) },
    teile: neu,
  }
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
    if (o.art === 'aufgabe') {
      const aufgabe = tafelAufgabeAus(o, id)
      if (aufgabe) teile.push(aufgabe)
      continue
    }
    if (!istFarbe(o.farbe) || !istDicke(o.dicke)) continue
    if (o.art === 'strich' && Array.isArray(o.punkte)) {
      const punkte = o.punkte
        .slice(0, PUNKTE_MAX * 2)
        .filter(istZahl)
        .map((z) => Math.round(z * 10) / 10)
      if (punkte.length >= 2 && punkte.length % 2 === 0) {
        const strich: TafelStrich = {
          art: 'strich',
          id,
          farbe: o.farbe,
          dicke: o.dicke,
          punkte,
        }
        if (o.marker === true) strich.marker = true
        teile.push(strich)
      }
    } else if (o.art === 'figur' && istTafelForm(o.form)) {
      const punkte = figurPunkteAus(o.punkte, o.form, TAFEL_GRENZE)
      if (punkte) teile.push({ art: 'figur', id, farbe: o.farbe, dicke: o.dicke, form: o.form, punkte })
    } else if (o.art === 'text' && typeof o.text === 'string' && istZahl(o.x) && istZahl(o.y)) {
      const text = o.text.trim().slice(0, TEXT_MAX)
      if (text)
        teile.push({
          art: 'text',
          id,
          farbe: o.farbe,
          dicke: o.dicke,
          x: Math.round(o.x),
          y: Math.round(o.y),
          text,
        })
    }
  }
  return teile
}

/* ---------- Ausschnitt: verschieben und zoomen ---------- */

/** Mitte des Ausschnitts (in Tafel-Einheiten) und Zoom (1 = das Blatt 1600 × 900 passt genau) */
export interface Kamera {
  x: number
  y: number
  zoom: number
}
export const ZOOM_MIN = 0.25
export const ZOOM_MAX = 4
export const startKamera = (): Kamera => ({
  x: TAFEL_BREITE / 2,
  y: TAFEL_HOEHE / 2,
  zoom: 1,
})
export const zoomKlemmen = (z: number) => Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, z))

/** Bildschirm-Pixel pro Tafel-Einheit */
export const massstabVon = (k: Kamera, breitePx: number, hoehePx: number) => Math.min(breitePx / TAFEL_BREITE, hoehePx / TAFEL_HOEHE) * k.zoom

/** Sichtbarer Ausschnitt in Tafel-Einheiten */
export function ausschnitt(k: Kamera, breitePx: number, hoehePx: number) {
  const s = massstabVon(k, breitePx, hoehePx) || 1
  const w = breitePx / s
  const h = hoehePx / s
  return { x: k.x - w / 2, y: k.y - h / 2, w, h, s }
}

/** Rechteck um alle Teile. Die Höhe der Aufgaben-Karte kennt nur die Seite; bis sie gemessen ist, gilt ein Schätzwert. */
export function rahmenUm(teile: TafelTeil[], kartenHoehe = 0): { x: number; y: number; w: number; h: number } | null {
  const xs: number[] = []
  const ys: number[] = []
  const dazu = (x: number, y: number, rand = 0) => {
    xs.push(x - rand, x + rand)
    ys.push(y - rand, y + rand)
  }
  for (const t of teile) {
    if (t.art === 'strich') for (let i = 0; i + 1 < t.punkte.length; i += 2) dazu(t.punkte[i] ?? 0, t.punkte[i + 1] ?? 0, strichBreite(t) / 2)
    else if (t.art === 'text') {
      dazu(t.x, t.y - TEXT_GROESSE[t.dicke])
      dazu(t.x + textBreite(t), t.y + TEXT_GROESSE[t.dicke] * 0.3)
    } else if (t.art === 'aufgabe') {
      dazu(t.x, t.y)
      dazu(t.x + t.breite, t.y + (kartenHoehe || t.breite * 0.6))
    } else {
      const [a, b] = t.punkte
      if (t.form === 'kreis' && a && b) dazu(a.x, a.y, Math.hypot(b.x - a.x, b.y - a.y))
      else for (const p of t.punkte) dazu(p.x, p.y)
    }
  }
  if (!xs.length) return null
  const klein = (z: number[]) => z.reduce((a, b) => Math.min(a, b))
  const gross = (z: number[]) => z.reduce((a, b) => Math.max(a, b))
  return { x: klein(xs), y: klein(ys), w: gross(xs) - klein(xs), h: gross(ys) - klein(ys) }
}

/** Startansicht beim Nachlesen: die Ansicht der Lehrperson. Ist dort (zum Beispiel auf dem Handy) etwas abgeschnitten, passt alles ins Bild.
  Hat die Lehrperson etwas herangezoomt, bleibt es so. */
export function kameraFuerAlles(k: Kamera, teile: TafelTeil[], breitePx: number, hoehePx: number, kartenHoehe = 0, naeher = false): Kamera {
  const r = rahmenUm(teile, kartenHoehe)
  if (!r || !breitePx || !hoehePx || k.zoom > 1) return { ...k }
  const a = ausschnitt(k, breitePx, hoehePx)
  if (!naeher && r.x >= a.x && r.y >= a.y && r.x + r.w <= a.x + a.w && r.y + r.h <= a.y + a.h) return { ...k }
  const RAND = 0.9
  const eins = massstabVon({ ...k, zoom: 1 }, breitePx, hoehePx)
  const passend = Math.min(breitePx / (r.w || 1), hoehePx / (r.h || 1)) * RAND / eins
  /* Nie grösser als die Lehrperson es gezeigt hat. Im Chat («naeher») darf Kleines näher kommen, sonst ist es am Handy winzig */
  return { x: r.x + r.w / 2, y: r.y + r.h / 2, zoom: zoomKlemmen(Math.min(naeher ? 2 * k.zoom : k.zoom, passend)) }
}

/**
  Kamera so setzen, dass der Tafel-Punkt «anker» unter dem Bildschirm-Punkt (px, py) liegt.
  Damit funktionieren Verschieben (Finger), Zoomen mit zwei Fingern und Zoomen mit dem Mausrad gleich.
*/
export function kameraMitAnker(anker: [number, number], px: number, py: number, zoom: number, breitePx: number, hoehePx: number): Kamera {
  const z = zoomKlemmen(zoom)
  const s = Math.min(breitePx / TAFEL_BREITE, hoehePx / TAFEL_HOEHE) * z || 1
  return {
    x: anker[0] - (px - breitePx / 2) / s,
    y: anker[1] - (py - hoehePx / 2) / s,
    zoom: z,
  }
}

/** Schrittweite für Beschriftungen: jede wievielte Zahl, damit sie mindestens «minPx» auseinander liegen */
export function teilung(abstandPx: number, minPx: number): number {
  for (const schritt of [1, 2, 5, 10, 20, 50, 100, 200, 500]) if (schritt * abstandPx >= minPx) return schritt
  return 1000
}

/* ---------- Lineal (liegt auf dem Bildschirm, in Pixeln) ---------- */

export interface Lineal {
  /** Mitte in Bildschirm-Pixeln (innerhalb der Zeichenfläche) */
  x: number
  y: number
  /** Drehung in Grad */
  winkel: number
  laenge: number
  hoehe: number
}

/** Ein Zentimeter auf dem Lineal in Tafel-Einheiten (ein Karo) */
export const LINEAL_CM = 40
/** So nah (in Pixeln) muss man an der Kante zeichnen, damit der Strich gerade wird */
export const LINEAL_FANG = 36

/** Winkel auf 0 bis 360 bringen und bei 0°, 45°, 90° … einrasten (bis 3° daneben) */
export function winkelEinrasten(winkel: number, fang = 3): number {
  const w = ((winkel % 360) + 360) % 360
  const naechster = Math.round(w / 45) * 45
  return Math.abs(w - naechster) <= fang ? naechster % 360 : w
}

/** Winkel des Lineals zum Anzeigen wie im Mathematikunterricht (Gegenuhrzeigersinn): 0° bis 179° */
export const winkelText = (winkel: number) => `${((-Math.round(winkel) % 180) + 180) % 180}°`

/** Punkt in Lineal-Koordinaten: u entlang der Kante, v quer dazu (negativ = obere Kante) */
function linealLokal(l: Lineal, px: number, py: number): [number, number] {
  const a = (l.winkel * Math.PI) / 180
  const dx = px - l.x
  const dy = py - l.y
  return [dx * Math.cos(a) + dy * Math.sin(a), -dx * Math.sin(a) + dy * Math.cos(a)]
}

/** Liegt der Punkt auf dem Lineal? */
export function aufLinealFlaeche(l: Lineal, px: number, py: number): boolean {
  const [u, v] = linealLokal(l, px, py)
  return Math.abs(u) <= l.laenge / 2 && Math.abs(v) <= l.hoehe / 2
}

/** An welcher Kante zeichnet man gerade (knapp ausserhalb des Lineals)? */
export function linealKante(l: Lineal, px: number, py: number): 'oben' | 'unten' | null {
  const [u, v] = linealLokal(l, px, py)
  if (Math.abs(u) > l.laenge / 2 + LINEAL_FANG) return null
  const rand = l.hoehe / 2
  if (v <= -rand + 4 && v >= -rand - LINEAL_FANG) return 'oben'
  if (v >= rand - 4 && v <= rand + LINEAL_FANG) return 'unten'
  return null
}

/** Punkt auf die Kante legen (mit «abstand» Pixeln Luft für die halbe Strichbreite) */
export function aufLinealKante(l: Lineal, kante: 'oben' | 'unten', px: number, py: number, abstand: number): [number, number] {
  const [u] = linealLokal(l, px, py)
  const v = (l.hoehe / 2 + abstand) * (kante === 'oben' ? -1 : 1)
  const a = (l.winkel * Math.PI) / 180
  return [l.x + u * Math.cos(a) - v * Math.sin(a), l.y + u * Math.sin(a) + v * Math.cos(a)]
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
  const { data, error } = await supabase().from('klassen_whiteboards').select('id, name, hintergrund, geaendert_am, inhalt').eq('id', blattId).maybeSingle()
  if (error) throw new Error(tafelMeldung(error))
  if (!data) return null
  return { ...kurzAus(data), teile: teileAus(data.inhalt) }
}

export async function tafelBlattAnlegen(klasseId: string, name: string, hintergrund: TafelHintergrund = 'leer'): Promise<TafelBlattKurz> {
  const { data, error } = await supabase()
    .from('klassen_whiteboards')
    .insert({
      klasse_id: klasseId,
      name: blattNameBereinigen(name),
      hintergrund,
    })
    .select('id, name, hintergrund, geaendert_am')
    .single()
  if (error) throw new Error(tafelMeldung(error))
  return kurzAus(data)
}

export async function tafelBlattSpeichern(
  blattId: string,
  aenderung: {
    name?: string
    hintergrund?: TafelHintergrund
    teile?: TafelTeil[]
  },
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
