/*
  Die 8 weiteren Aufgabenarten des Editors: Wort, Mehrfachauswahl, Lückentext, Reihenfolge,
  In Gruppen sortieren, Verbinden, Zahlenstrahl, Stelle im Bild.

  Je Art gibt es
   - einen «Entwurf» (was die Lehrperson im Formular bearbeitet, meist Text),
   - das «Db»-Format (so liegt es in der Datenbank, und so bekommen es die Kinder),
   - Funktionen: leer, fehler (Prüfung im Formular), zuDb, ausDb, kurz (für die Aufgabenliste)
   - und «pruefe…» (stimmt die Antwort eines Kindes?).
  Die Datenbank prüft dieselben Regeln noch einmal (Funktion hub_aufgabe_inhalt_gueltig).
*/
import { liesZahl, zahlFeldFehler, zahlText } from './zahlEingabe'

/** Fehlertexte pro Feld. Schlüssel wie «loesung», «auch.0», «antwort.2». Leer = alles in Ordnung. */
export type Fehler = Record<string, string>

/** Ergebnis einer Antwort: stimmt sie, und was soll das Kind lesen (bei richtig leer) */
export interface Pruefung {
  richtig: boolean
  rueck: string
}

/* ---------- Hilfen ---------- */

export const sauber = (t: string) => t.trim().replace(/\s+/g, ' ')

/** Zum Vergleichen: ohne Leerzeichen am Rand, bei «gross = false» ohne Gross- und Kleinschreibung */
export const vergleich = (t: string, gross: boolean) => (gross ? sauber(t) : sauber(t).toLocaleLowerCase('de-CH'))

function textFehler(text: string, max: number, leer: string): string | undefined {
  const t = sauber(text)
  if (!t) return leer
  if (t.length > max) return `Höchstens ${max} Zeichen.`
  return undefined
}

/** «a», «a und b», «a, b und c» */
export function aufzaehlung(texte: string[]): string {
  if (texte.length <= 1) return texte.join('')
  return `${texte.slice(0, -1).join(', ')} und ${texte[texte.length - 1]}`
}

/** Zufällige Reihenfolge (Fisher-Yates) */
export function mischen<T>(liste: T[], zufall: () => number = Math.random): T[] {
  const a = [...liste]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(zufall() * (i + 1))
    ;[a[i], a[j]] = [a[j] as T, a[i] as T]
  }
  return a
}

/** Zufällige Reihenfolge der Zahlen 0 bis n-1, die nie schon die richtige ist */
export function mischeOrdnung(n: number, zufall: () => number = Math.random): number[] {
  const basis = Array.from({ length: n }, (_, i) => i)
  if (n < 2) return basis
  for (let versuch = 0; versuch < 50; versuch++) {
    const m = mischen(basis, zufall)
    if (m.some((x, i) => x !== i)) return m
  }
  return [...basis.slice(1), basis[0] as number]
}

function doppelte(texte: string[], gross: boolean): Set<number> {
  const gesehen = new Set<string>()
  const doppelt = new Set<number>()
  texte.forEach((t, i) => {
    const k = vergleich(t, gross)
    if (!k) return
    if (gesehen.has(k)) doppelt.add(i)
    gesehen.add(k)
  })
  return doppelt
}

/* ---------- 1. Wort eingeben ---------- */

export interface WortEntwurf {
  loesung: string
  auch: string[]
  gross: boolean
  fehler: { wert: string; text: string }[]
}
export interface WortDb {
  loesungen: string[]
  gross: boolean
  fehler: { wert: string; text: string }[]
}

export const WORT = {
  max: 40,
  auchMax: 5,
  fehlerMax: 3,
  leer: (): WortEntwurf => ({ loesung: '', auch: [], gross: false, fehler: [] }),
  fehler(e: WortEntwurf): Fehler {
    const f: Fehler = {}
    const alle = [e.loesung, ...e.auch]
    const doppelt = doppelte(alle, e.gross)
    const l = textFehler(e.loesung, WORT.max, 'Bitte schreibe das richtige Wort.')
    if (l) f.loesung = l
    e.auch.forEach((a, i) => {
      const x = textFehler(a, WORT.max, 'Bitte ausfüllen oder löschen.')
      if (x) f[`auch.${i}`] = x
      else if (doppelt.has(i + 1)) f[`auch.${i}`] = 'Diese Schreibweise gibt es schon.'
    })
    if (e.auch.length > WORT.auchMax) f.auch = `Höchstens ${WORT.auchMax} weitere Schreibweisen.`
    const falsche = e.fehler.map((x) => x.wert)
    const doppeltFalsch = doppelte(falsche, e.gross)
    e.fehler.forEach((x, i) => {
      const w = textFehler(x.wert, WORT.max, 'Bitte gib ein falsches Wort ein.')
      if (w) f[`fehler.${i}`] = w
      else if (alle.some((r) => vergleich(r, e.gross) === vergleich(x.wert, e.gross))) f[`fehler.${i}`] = 'Dieses Wort ist schon richtig.'
      else if (doppeltFalsch.has(i)) f[`fehler.${i}`] = 'Dieses Wort gibt es schon.'
      else {
        const s = textFehler(x.text, 200, 'Bitte schreibe einen Satz dazu.')
        if (s) f[`fehler.${i}`] = s
      }
    })
    if (e.fehler.length > WORT.fehlerMax) f.fehler = `Höchstens ${WORT.fehlerMax} typische Fehler.`
    return f
  },
  zuDb: (e: WortEntwurf): WortDb => ({
    loesungen: [e.loesung, ...e.auch].map(sauber),
    gross: e.gross,
    fehler: e.fehler.map((x) => ({ wert: sauber(x.wert), text: sauber(x.text) })),
  }),
  ausDb: (d: WortDb): WortEntwurf => ({ loesung: d.loesungen[0] ?? '', auch: d.loesungen.slice(1), gross: d.gross, fehler: d.fehler.map((x) => ({ ...x })) }),
  kurz: (e: WortEntwurf) => sauber(e.loesung),
}

export function pruefeWort(d: WortDb, eingabe: string): Pruefung {
  const k = vergleich(eingabe, d.gross)
  if (d.loesungen.some((l) => vergleich(l, d.gross) === k)) return { richtig: true, rueck: '' }
  const satz = d.fehler.find((f) => vergleich(f.wert, d.gross) === k)?.text
  return { richtig: false, rueck: `${satz ? `${satz} ` : ''}Richtig ist: ${d.loesungen[0]}.` }
}

/* ---------- 2. Mehrfachauswahl ---------- */

export interface MehrfachEntwurf {
  antworten: string[]
  richtig: boolean[]
  mischen: boolean
  verraten: boolean
}
export interface MehrfachDb {
  antworten: string[]
  richtig: number[]
  mischen: boolean
  verraten: boolean
}

export const MEHRFACH = {
  min: 2,
  max: 6,
  text: 150,
  leer: (): MehrfachEntwurf => ({ antworten: ['', ''], richtig: [false, false], mischen: true, verraten: true }),
  fehler(e: MehrfachEntwurf): Fehler {
    const f: Fehler = {}
    const doppelt = doppelte(e.antworten, false)
    e.antworten.forEach((a, i) => {
      const x = textFehler(a, MEHRFACH.text, 'Diese Antwort ist leer.')
      if (x) f[`antwort.${i}`] = x
      else if (doppelt.has(i)) f[`antwort.${i}`] = 'Diese Antwort gibt es schon.'
    })
    if (e.antworten.length < MEHRFACH.min) f.antworten = `Es braucht mindestens ${MEHRFACH.min} Antworten.`
    if (e.antworten.length > MEHRFACH.max) f.antworten = `Es gibt höchstens ${MEHRFACH.max} Antworten.`
    const richtige = e.richtig.filter(Boolean).length
    if (richtige === 0) f.richtig = 'Markiere mindestens eine richtige Antwort.'
    else if (richtige === e.antworten.length) f.richtig = 'Mindestens eine Antwort muss falsch sein.'
    return f
  },
  zuDb: (e: MehrfachEntwurf): MehrfachDb => ({
    antworten: e.antworten.map(sauber),
    richtig: e.richtig.flatMap((r, i) => (r ? [i] : [])),
    mischen: e.mischen,
    verraten: e.verraten,
  }),
  ausDb: (d: MehrfachDb): MehrfachEntwurf => ({
    antworten: [...d.antworten],
    richtig: d.antworten.map((_, i) => d.richtig.includes(i)),
    mischen: d.mischen,
    verraten: d.verraten,
  }),
  kurz: (e: MehrfachEntwurf) => aufzaehlung(e.antworten.filter((_, i) => e.richtig[i]).map(sauber)),
}

export function pruefeMehrfach(d: MehrfachDb, gewaehlt: number[]): Pruefung {
  const richtig = gewaehlt.length === d.richtig.length && d.richtig.every((r) => gewaehlt.includes(r))
  return { richtig, rueck: richtig ? '' : `Richtig wäre: ${aufzaehlung(d.richtig.map((i) => d.antworten[i] as string))}.` }
}

/* ---------- 3. Lückentext ---------- */

export interface LueckenEntwurf {
  text: string
  modus: 'tippen' | 'waehlen'
  ablenker: string[]
  gross: boolean
}
export interface LueckenDb {
  teile: string[]
  woerter: string[]
  modus: 'tippen' | 'waehlen'
  ablenker: string[]
  gross: boolean
}

/** Zerlegt «Der [[Rhein]] fliesst.» in Teile («Der », « fliesst.») und Wörter («Rhein») */
export function zerlegeLuecken(text: string): { teile: string[]; woerter: string[] } {
  const teile: string[] = []
  const woerter: string[] = []
  let pos = 0
  for (const m of text.matchAll(/\[\[([^\]]*)\]\]/g)) {
    teile.push(text.slice(pos, m.index))
    woerter.push(m[1] as string)
    pos = (m.index as number) + m[0].length
  }
  teile.push(text.slice(pos))
  return { teile, woerter }
}

/** Der Text mit den eingesetzten Wörtern */
export function volltext(teile: string[], woerter: string[]): string {
  return teile.map((t, i) => t + (woerter[i] ?? '')).join('')
}

export const LUECKEN = {
  textMax: 300,
  luecken: 4,
  wort: 30,
  ablenkerMax: 3,
  leer: (): LueckenEntwurf => ({ text: '', modus: 'tippen', ablenker: [], gross: false }),
  fehler(e: LueckenEntwurf): Fehler {
    const f: Fehler = {}
    const { teile, woerter } = zerlegeLuecken(e.text)
    const rest = teile.join('')
    if (!e.text.trim()) f.text = 'Bitte schreibe den Text und setze die Lücken mit [[Wort]].'
    else if (rest.includes('[[') || rest.includes(']]')) f.text = 'Eine Klammer passt nicht. Eine Lücke schreibst du so: [[Wort]].'
    else if (woerter.length === 0) f.text = 'Setze mindestens eine Lücke, zum Beispiel: Der [[Rhein]] fliesst durch Basel.'
    else if (woerter.length > LUECKEN.luecken) f.text = `Höchstens ${LUECKEN.luecken} Lücken.`
    else if (woerter.some((w) => !sauber(w) || sauber(w).length > LUECKEN.wort)) f.text = `Eine Lücke ist leer oder zu lang (höchstens ${LUECKEN.wort} Zeichen).`
    else if (volltext(teile, woerter).length > LUECKEN.textMax) f.text = `Der Text darf höchstens ${LUECKEN.textMax} Zeichen haben.`
    if (e.modus === 'waehlen') {
      const doppelt = doppelte(e.ablenker, false)
      e.ablenker.forEach((a, i) => {
        const x = textFehler(a, LUECKEN.wort, 'Bitte ausfüllen oder löschen.')
        if (x) f[`ablenker.${i}`] = x
        else if (woerter.some((w) => vergleich(w, false) === vergleich(a, false))) f[`ablenker.${i}`] = 'Dieses Wort ist schon richtig.'
        else if (doppelt.has(i)) f[`ablenker.${i}`] = 'Dieses Wort gibt es schon.'
      })
      if (e.ablenker.length > LUECKEN.ablenkerMax) f.ablenker = `Höchstens ${LUECKEN.ablenkerMax} falsche Wörter.`
    }
    return f
  },
  zuDb(e: LueckenEntwurf): LueckenDb {
    const { teile, woerter } = zerlegeLuecken(e.text)
    return { teile, woerter: woerter.map(sauber), modus: e.modus, ablenker: e.modus === 'waehlen' ? e.ablenker.map(sauber) : [], gross: e.gross }
  },
  ausDb: (d: LueckenDb): LueckenEntwurf => ({
    text: d.teile.map((t, i) => t + (d.woerter[i] !== undefined ? `[[${d.woerter[i]}]]` : '')).join(''),
    modus: d.modus,
    ablenker: [...d.ablenker],
    gross: d.gross,
  }),
  kurz: (e: LueckenEntwurf) => aufzaehlung(zerlegeLuecken(e.text).woerter.map(sauber)),
}

export function pruefeLuecken(d: LueckenDb, eingaben: string[]): Pruefung {
  const richtig = d.woerter.every((w, i) => vergleich(eingaben[i] ?? '', d.gross) === vergleich(w, d.gross))
  return { richtig, rueck: richtig ? '' : `So stimmt es: ${volltext(d.teile, d.woerter)}` }
}

/* ---------- 4. Reihenfolge ---------- */

export interface ReihenfolgeDb {
  eintraege: string[]
  anfang: string
  ende: string
}

export const REIHENFOLGE = {
  min: 3,
  max: 6,
  text: 40,
  beschriftung: 20,
  leer: (): ReihenfolgeDb => ({ eintraege: ['', '', ''], anfang: '', ende: '' }),
  fehler(e: ReihenfolgeDb): Fehler {
    const f: Fehler = {}
    const doppelt = doppelte(e.eintraege, false)
    e.eintraege.forEach((t, i) => {
      const x = textFehler(t, REIHENFOLGE.text, 'Dieser Eintrag ist leer.')
      if (x) f[`eintrag.${i}`] = x
      else if (doppelt.has(i)) f[`eintrag.${i}`] = 'Diesen Eintrag gibt es schon.'
    })
    if (e.eintraege.length < REIHENFOLGE.min) f.eintraege = `Es braucht mindestens ${REIHENFOLGE.min} Einträge.`
    if (e.eintraege.length > REIHENFOLGE.max) f.eintraege = `Es gibt höchstens ${REIHENFOLGE.max} Einträge.`
    if (sauber(e.anfang).length > REIHENFOLGE.beschriftung) f.anfang = `Höchstens ${REIHENFOLGE.beschriftung} Zeichen.`
    if (sauber(e.ende).length > REIHENFOLGE.beschriftung) f.ende = `Höchstens ${REIHENFOLGE.beschriftung} Zeichen.`
    return f
  },
  zuDb: (e: ReihenfolgeDb): ReihenfolgeDb => ({ eintraege: e.eintraege.map(sauber), anfang: sauber(e.anfang), ende: sauber(e.ende) }),
  ausDb: (d: ReihenfolgeDb): ReihenfolgeDb => ({ eintraege: [...d.eintraege], anfang: d.anfang, ende: d.ende }),
  kurz: (e: ReihenfolgeDb) => e.eintraege.map(sauber).join(', '),
}

function plaetzeText(k: number): string {
  if (k === 0) return 'Keine Karte liegt auf dem richtigen Platz.'
  return k === 1 ? '1 Karte liegt auf dem richtigen Platz.' : `${k} Karten liegen auf dem richtigen Platz.`
}

/** «wahl»: die Nummern der Einträge in der Reihenfolge, in der das Kind sie angetippt hat */
export function pruefeReihenfolge(d: ReihenfolgeDb, wahl: number[]): Pruefung {
  const plaetze = wahl.filter((w, i) => w === i).length
  const richtig = plaetze === d.eintraege.length && wahl.length === d.eintraege.length
  return { richtig, rueck: richtig ? '' : `${plaetzeText(plaetze)} Richtig ist: ${d.eintraege.join(', ')}.` }
}

/* ---------- 5. In Gruppen sortieren ---------- */

export interface GruppenDb {
  gruppen: string[]
  karten: { text: string; gruppe: number }[]
}

export const GRUPPEN = {
  gruppenMin: 2,
  gruppenMax: 3,
  gruppeText: 20,
  kartenMin: 3,
  kartenMax: 8,
  kartenText: 30,
  leer: (): GruppenDb => ({
    gruppen: ['', ''],
    karten: [
      { text: '', gruppe: 0 },
      { text: '', gruppe: 0 },
      { text: '', gruppe: 1 },
    ],
  }),
  fehler(e: GruppenDb): Fehler {
    const f: Fehler = {}
    const dg = doppelte(e.gruppen, false)
    e.gruppen.forEach((g, i) => {
      const x = textFehler(g, GRUPPEN.gruppeText, 'Dieser Gruppenname ist leer.')
      if (x) f[`gruppe.${i}`] = x
      else if (dg.has(i)) f[`gruppe.${i}`] = 'Diesen Namen gibt es schon.'
    })
    const dk = doppelte(e.karten.map((k) => k.text), false)
    e.karten.forEach((k, i) => {
      const x = textFehler(k.text, GRUPPEN.kartenText, 'Diese Karte ist leer.')
      if (x) f[`karte.${i}`] = x
      else if (dk.has(i)) f[`karte.${i}`] = 'Diese Karte gibt es schon.'
    })
    if (e.gruppen.length < GRUPPEN.gruppenMin || e.gruppen.length > GRUPPEN.gruppenMax) f.gruppen = `Es braucht ${GRUPPEN.gruppenMin} oder ${GRUPPEN.gruppenMax} Gruppen.`
    if (e.karten.length < GRUPPEN.kartenMin) f.karten = `Es braucht mindestens ${GRUPPEN.kartenMin} Karten.`
    else if (e.karten.length > GRUPPEN.kartenMax) f.karten = `Es gibt höchstens ${GRUPPEN.kartenMax} Karten.`
    else if (e.gruppen.some((_, g) => !e.karten.some((k) => k.gruppe === g))) f.karten = 'Jede Gruppe braucht mindestens eine Karte.'
    return f
  },
  zuDb: (e: GruppenDb): GruppenDb => ({ gruppen: e.gruppen.map(sauber), karten: e.karten.map((k) => ({ text: sauber(k.text), gruppe: k.gruppe })) }),
  ausDb: (d: GruppenDb): GruppenDb => ({ gruppen: [...d.gruppen], karten: d.karten.map((k) => ({ ...k })) }),
  kurz: (e: GruppenDb) => e.gruppen.map(sauber).join(' / '),
}

/** Gruppe entfernen: ihre Karten wandern in die erste Gruppe, die Nummern danach rutschen nach */
export function gruppeEntfernen(e: GruppenDb, i: number): GruppenDb {
  if (e.gruppen.length <= GRUPPEN.gruppenMin) return e
  return {
    gruppen: e.gruppen.filter((_, j) => j !== i),
    karten: e.karten.map((k) => ({ text: k.text, gruppe: k.gruppe === i ? 0 : k.gruppe > i ? k.gruppe - 1 : k.gruppe })),
  }
}

/** «zuteilung»: für jede Karte die Gruppe, die das Kind gewählt hat */
export function pruefeGruppen(d: GruppenDb, zuteilung: number[]): Pruefung {
  const richtigAnzahl = d.karten.filter((k, i) => zuteilung[i] === k.gruppe).length
  const richtig = richtigAnzahl === d.karten.length
  const loesung = d.gruppen.map((g, gi) => `${g}: ${d.karten.filter((k) => k.gruppe === gi).map((k) => k.text).join(', ')}`).join('. ')
  return { richtig, rueck: richtig ? '' : `${richtigAnzahl} von ${d.karten.length} Karten sind richtig. ${loesung}.` }
}

/* ---------- 6. Verbinden ---------- */

export interface VerbindenDb {
  paare: { links: string; rechts: string }[]
}

export const VERBINDEN = {
  min: 2,
  max: 6,
  text: 40,
  leer: (): VerbindenDb => ({ paare: [{ links: '', rechts: '' }, { links: '', rechts: '' }] }),
  fehler(e: VerbindenDb): Fehler {
    const f: Fehler = {}
    const dl = doppelte(e.paare.map((p) => p.links), false)
    const dr = doppelte(e.paare.map((p) => p.rechts), false)
    e.paare.forEach((p, i) => {
      const l = textFehler(p.links, VERBINDEN.text, 'Dieses Feld ist leer.')
      if (l) f[`links.${i}`] = l
      else if (dl.has(i)) f[`links.${i}`] = 'Das gibt es schon.'
      const r = textFehler(p.rechts, VERBINDEN.text, 'Dieses Feld ist leer.')
      if (r) f[`rechts.${i}`] = r
      else if (dr.has(i)) f[`rechts.${i}`] = 'Das gibt es schon.'
    })
    if (e.paare.length < VERBINDEN.min) f.paare = `Es braucht mindestens ${VERBINDEN.min} Paare.`
    if (e.paare.length > VERBINDEN.max) f.paare = `Es gibt höchstens ${VERBINDEN.max} Paare.`
    return f
  },
  zuDb: (e: VerbindenDb): VerbindenDb => ({ paare: e.paare.map((p) => ({ links: sauber(p.links), rechts: sauber(p.rechts) })) }),
  ausDb: (d: VerbindenDb): VerbindenDb => ({ paare: d.paare.map((p) => ({ ...p })) }),
  kurz: (e: VerbindenDb) => e.paare.map((p) => `${sauber(p.links)} – ${sauber(p.rechts)}`).join('; '),
}

/** «zuordnung»: für jedes Feld links die Nummer des Feldes rechts (in der Reihenfolge der Lehrperson), das das Kind gewählt hat */
export function pruefeVerbinden(d: VerbindenDb, zuordnung: number[]): Pruefung {
  const k = d.paare.filter((_, i) => zuordnung[i] === i).length
  const richtig = k === d.paare.length
  return { richtig, rueck: richtig ? '' : `${k} von ${d.paare.length} Paaren stimmen. Richtig ist: ${d.paare.map((p) => `${p.links} – ${p.rechts}`).join('; ')}.` }
}

/* ---------- 7. Zahlenstrahl ---------- */

export interface StrahlEntwurf {
  anfang: string
  ende: string
  abschnitte: string
  wert: string
}
export interface StrahlDb {
  anfang: number
  ende: number
  abschnitte: number
  wert: number
}

const runde3 = (n: number) => Math.round(n * 1000) / 1000

/** Die Zahlen an den Teilstrichen, vom Anfang bis zum Ende */
export function teilstriche(d: Pick<StrahlDb, 'anfang' | 'ende' | 'abschnitte'>): number[] {
  return Array.from({ length: d.abschnitte + 1 }, (_, i) => runde3(d.anfang + (i * (d.ende - d.anfang)) / d.abschnitte))
}

/** Nummer des Teilstrichs, auf dem die gesuchte Zahl liegt */
export function gesuchterStrich(d: StrahlDb): number {
  return Math.round(((d.wert - d.anfang) / (d.ende - d.anfang)) * d.abschnitte)
}

export const STRAHL = {
  min: 2,
  max: 20,
  leer: (): StrahlEntwurf => ({ anfang: '0', ende: '1', abschnitte: '10', wert: '' }),
  fehler(e: StrahlEntwurf): Fehler {
    const f: Fehler = {}
    const a = zahlFeldFehler(e.anfang)
    if (a) f.anfang = a
    const b = zahlFeldFehler(e.ende)
    if (b) f.ende = b
    const n = liesZahl(e.abschnitte)
    if (n === null || !Number.isInteger(n) || n < STRAHL.min || n > STRAHL.max) f.abschnitte = `Eine ganze Zahl von ${STRAHL.min} bis ${STRAHL.max}.`
    const w = zahlFeldFehler(e.wert)
    if (w) f.wert = w
    const von = liesZahl(e.anfang)
    const bis = liesZahl(e.ende)
    if (!a && !b && von !== null && bis !== null) {
      if (bis <= von) f.ende = 'Das Ende muss grösser sein als der Anfang.'
      else if (!w && !f.abschnitte && n !== null) {
        const wert = liesZahl(e.wert) as number
        const strich = ((wert - von) / (bis - von)) * n
        if (wert < von || wert > bis) f.wert = 'Die Zahl muss zwischen Anfang und Ende liegen.'
        else if (Math.abs(strich - Math.round(strich)) > 1e-6) f.wert = 'Die Zahl muss genau auf einem Teilstrich liegen.'
      }
    }
    return f
  },
  zuDb: (e: StrahlEntwurf): StrahlDb => ({
    anfang: liesZahl(e.anfang) as number,
    ende: liesZahl(e.ende) as number,
    abschnitte: liesZahl(e.abschnitte) as number,
    wert: liesZahl(e.wert) as number,
  }),
  ausDb: (d: StrahlDb): StrahlEntwurf => ({ anfang: zahlText(d.anfang), ende: zahlText(d.ende), abschnitte: String(d.abschnitte), wert: zahlText(d.wert) }),
  kurz: (e: StrahlEntwurf) => `${sauber(e.wert)} (von ${sauber(e.anfang)} bis ${sauber(e.ende)})`,
}

export function pruefeStrahl(d: StrahlDb, strich: number): Pruefung {
  const richtig = strich === gesuchterStrich(d)
  return { richtig, rueck: richtig ? '' : `Die Zahl ${zahlText(d.wert)} liegt hier.` }
}

/* ---------- 8. Stelle im Bild ---------- */

export type Radius = 'klein' | 'mittel' | 'gross'
export interface BildStelleEntwurf {
  x: number | null
  y: number | null
  radius: Radius
}
export interface BildStelleDb {
  x: number
  y: number
  radius: Radius
}

/** Grösse des richtigen Bereichs als Anteil der Bildbreite */
export const RADIEN: Record<Radius, number> = { klein: 0.06, mittel: 0.1, gross: 0.15 }

export const BILDSTELLE = {
  leer: (): BildStelleEntwurf => ({ x: null, y: null, radius: 'mittel' }),
  fehler(e: BildStelleEntwurf): Fehler {
    return e.x === null || e.y === null ? { stelle: 'Klicke im Bild auf die richtige Stelle.' } : {}
  },
  zuDb: (e: BildStelleEntwurf): BildStelleDb => ({ x: Math.round((e.x as number) * 10000) / 10000, y: Math.round((e.y as number) * 10000) / 10000, radius: e.radius }),
  ausDb: (d: BildStelleDb): BildStelleEntwurf => ({ ...d }),
  kurz: () => 'Stelle im Bild',
}

/** «punkt»: wohin das Kind getippt hat (0 bis 1 von links und von oben), «seite»: so gross war das Bild auf dem Bildschirm */
export function pruefeBildStelle(d: BildStelleDb, punkt: { x: number; y: number }, seite: { breite: number; hoehe: number }): Pruefung {
  const abstand = Math.hypot((punkt.x - d.x) * seite.breite, (punkt.y - d.y) * seite.hoehe)
  const richtig = abstand <= RADIEN[d.radius] * seite.breite
  return { richtig, rueck: richtig ? '' : 'Die richtige Stelle ist im Bild markiert.' }
}

/* ---------- Alle Arten zusammen ---------- */

export type NeueArtId = 'wort' | 'mehrfach' | 'luecken' | 'reihenfolge' | 'gruppen' | 'verbinden' | 'zahlenstrahl' | 'bildstelle'

/** Was im Formular bearbeitet wird: die Art und ihre Felder */
export type NeuEntwurf =
  | { art: 'wort'; d: WortEntwurf }
  | { art: 'mehrfach'; d: MehrfachEntwurf }
  | { art: 'luecken'; d: LueckenEntwurf }
  | { art: 'reihenfolge'; d: ReihenfolgeDb }
  | { art: 'gruppen'; d: GruppenDb }
  | { art: 'verbinden'; d: VerbindenDb }
  | { art: 'zahlenstrahl'; d: StrahlEntwurf }
  | { art: 'bildstelle'; d: BildStelleEntwurf }

export const NEUE_ARTEN: NeueArtId[] = ['wort', 'mehrfach', 'luecken', 'reihenfolge', 'gruppen', 'verbinden', 'zahlenstrahl', 'bildstelle']

export function istNeueArt(art: string): art is NeueArtId {
  return (NEUE_ARTEN as string[]).includes(art)
}

export function leererNeuEntwurf(art: NeueArtId): NeuEntwurf {
  switch (art) {
    case 'wort': return { art, d: WORT.leer() }
    case 'mehrfach': return { art, d: MEHRFACH.leer() }
    case 'luecken': return { art, d: LUECKEN.leer() }
    case 'reihenfolge': return { art, d: REIHENFOLGE.leer() }
    case 'gruppen': return { art, d: GRUPPEN.leer() }
    case 'verbinden': return { art, d: VERBINDEN.leer() }
    case 'zahlenstrahl': return { art, d: STRAHL.leer() }
    case 'bildstelle': return { art, d: BILDSTELLE.leer() }
  }
}

export function neuKopie(n: NeuEntwurf): NeuEntwurf {
  return JSON.parse(JSON.stringify(n)) as NeuEntwurf
}

export function neuFehler(n: NeuEntwurf): Fehler {
  switch (n.art) {
    case 'wort': return WORT.fehler(n.d)
    case 'mehrfach': return MEHRFACH.fehler(n.d)
    case 'luecken': return LUECKEN.fehler(n.d)
    case 'reihenfolge': return REIHENFOLGE.fehler(n.d)
    case 'gruppen': return GRUPPEN.fehler(n.d)
    case 'verbinden': return VERBINDEN.fehler(n.d)
    case 'zahlenstrahl': return STRAHL.fehler(n.d)
    case 'bildstelle': return BILDSTELLE.fehler(n.d)
  }
}

/** Der Inhalt, wie er in der Datenbank liegt (nur aufrufen, wenn neuFehler leer ist) */
export function neuZuDb(n: NeuEntwurf): unknown {
  switch (n.art) {
    case 'wort': return WORT.zuDb(n.d)
    case 'mehrfach': return MEHRFACH.zuDb(n.d)
    case 'luecken': return LUECKEN.zuDb(n.d)
    case 'reihenfolge': return REIHENFOLGE.zuDb(n.d)
    case 'gruppen': return GRUPPEN.zuDb(n.d)
    case 'verbinden': return VERBINDEN.zuDb(n.d)
    case 'zahlenstrahl': return STRAHL.zuDb(n.d)
    case 'bildstelle': return BILDSTELLE.zuDb(n.d)
  }
}

export function neuAusDb(art: NeueArtId, inhalt: unknown): NeuEntwurf {
  switch (art) {
    case 'wort': return { art, d: WORT.ausDb(inhalt as WortDb) }
    case 'mehrfach': return { art, d: MEHRFACH.ausDb(inhalt as MehrfachDb) }
    case 'luecken': return { art, d: LUECKEN.ausDb(inhalt as LueckenDb) }
    case 'reihenfolge': return { art, d: REIHENFOLGE.ausDb(inhalt as ReihenfolgeDb) }
    case 'gruppen': return { art, d: GRUPPEN.ausDb(inhalt as GruppenDb) }
    case 'verbinden': return { art, d: VERBINDEN.ausDb(inhalt as VerbindenDb) }
    case 'zahlenstrahl': return { art, d: STRAHL.ausDb(inhalt as StrahlDb) }
    case 'bildstelle': return { art, d: BILDSTELLE.ausDb(inhalt as BildStelleDb) }
  }
}

/** Die richtige Lösung in Worten (für die Aufgabenliste) */
export function neuKurz(n: NeuEntwurf): string {
  switch (n.art) {
    case 'wort': return WORT.kurz(n.d)
    case 'mehrfach': return MEHRFACH.kurz(n.d)
    case 'luecken': return LUECKEN.kurz(n.d)
    case 'reihenfolge': return REIHENFOLGE.kurz(n.d)
    case 'gruppen': return GRUPPEN.kurz(n.d)
    case 'verbinden': return VERBINDEN.kurz(n.d)
    case 'zahlenstrahl': return STRAHL.kurz(n.d)
    case 'bildstelle': return BILDSTELLE.kurz()
  }
}
