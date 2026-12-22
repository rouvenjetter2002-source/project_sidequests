/*
  Handlungs-Aufgaben zu «Terme im Alltag» (Level 3, Lernziele tv-3-6 bis tv-3-9).
  Neun Typen: Schilderwerkstatt, Zettel-Detektiv, Drei gehören zusammen, Einmal oder jedes Mal, Schilder am Term,
  Erfinde ein Angebot, Verkleckster Zettel, Einkaufen mit Budget, Färbe den Strahl. Bis 40 Aufgaben pro Schwierigkeit.
  Die Eingaben sind immer eine Liste von Texten («ein»). Gezeichnet wird in AlltagSpiel.vue.
*/
import { termTipp } from '../components/schueler/termTipp'
import { mische, sammle, von, type SpielMarke, type SpielPruefung } from './grundStufe1'
import { WAREN } from './lernenL3'
import { termGleich, termWert } from './termPruefen'
import type { AlltagSpiel, Aufgabe, Schwierigkeit, Stufe } from './types'

export const ALLTAG_VORLAGEN = ['alltag-schild', 'alltag-detektiv', 'alltag-gruppen', 'alltag-koerbe', 'alltag-anhaenger', 'alltag-erfinden', 'alltag-klecks', 'alltag-budget', 'alltag-strahl'] as const
export type AlltagVorlage = (typeof ALLTAG_VORLAGEN)[number]
type Art<A extends AlltagSpiel['art']> = Extract<AlltagSpiel, { art: A }>
type Zufall = Parameters<typeof von>[0]

const wahl = <T,>(z: Zufall, l: T[]): T => l[von(z, 0, l.length - 1)]
/** «3n+4» oder nur «3n» */
export const alltagTerm = (a: number, b = 0) => `${a === 1 ? '' : a}n${b ? `+${b}` : ''}`
const rechnung = (a: number, b: number, n: number) => `${a} ⋅ ${n}${b ? ` + ${b}` : ''} = ${a * n + b}`

/* ---------- Situationen mit einem Betrag, den man einmal bezahlt, und einem Preis, der sich wiederholt ---------- */
interface Ort {
  id: string
  ort: string
  /** Name des einmaligen Betrags mit Artikel (Nominativ): «die Grundgebühr» */
  einmal: string
  einmalKurz: string
  eins: string
  einKopf: string
  /** «für jede Stunde», «für jeden Kilometer» */
  jede: string
  viele: string
  dativ: string
  von: number
  bis: number
  einmalSatz: (b: number) => string
  einmal2: (b: number) => string
  jedesSatz: (a: number) => string
  jedes2: (a: number) => string
  unnoetig: string[]
}
const ORTE: Ort[] = [
  { id: 'velo', ort: 'Velo mieten', einmal: 'die Grundgebühr', einmalKurz: 'Grundgebühr', eins: 'Stunde', einKopf: 'Eine Stunde', jede: 'jede Stunde', viele: 'Stunden', dativ: 'Stunden', von: 3, bis: 9,
    einmalSatz: (b) => `Die Grundgebühr beträgt ${b} Franken.`, einmal2: (b) => `Der Helm kostet für die ganze Miete ${b} Franken.`, jedesSatz: (a) => `Eine Stunde kostet ${a} Franken.`, jedes2: (a) => `Die Versicherung kostet ${a} Franken pro Stunde.`, unnoetig: ['Das Velo hat 21 Gänge.', 'Der Laden schliesst um 18 Uhr.'] },
  { id: 'bowling', ort: 'Bowling', einmal: 'die Schuhmiete', einmalKurz: 'Schuhmiete', eins: 'Runde', einKopf: 'Eine Runde', jede: 'jede Runde', viele: 'Runden', dativ: 'Runden', von: 4, bis: 9,
    einmalSatz: (b) => `Die Schuhmiete für den Abend beträgt ${b} Franken.`, einmal2: (b) => `Die Reservation kostet ${b} Franken.`, jedesSatz: (a) => `Eine Runde kostet ${a} Franken.`, jedes2: (a) => `Am Wochenende kommen ${a} Franken pro Runde dazu.`, unnoetig: ['Auf der Bahn stehen 10 Kegel.', 'Die Halle hat 12 Bahnen.'] },
  { id: 'taxi', ort: 'Taxifahrt', einmal: 'die Grundtaxe', einmalKurz: 'Grundtaxe', eins: 'Kilometer', einKopf: 'Ein Kilometer', jede: 'jeden Kilometer', viele: 'Kilometer', dativ: 'Kilometern', von: 2, bis: 6,
    einmalSatz: (b) => `Beim Einsteigen bezahlt man ${b} Franken Grundtaxe.`, einmal2: (b) => `Der Koffer kostet ${b} Franken.`, jedesSatz: (a) => `Ein Kilometer kostet ${a} Franken.`, jedes2: (a) => `In der Nacht kommen ${a} Franken pro Kilometer dazu.`, unnoetig: ['Im Taxi haben 4 Personen Platz.', 'Das Taxi ist 3 Jahre alt.'] },
  { id: 'markt', ort: 'Jahrmarkt', einmal: 'der Eintritt', einmalKurz: 'Eintritt', eins: 'Fahrt', einKopf: 'Eine Fahrt', jede: 'jede Fahrt', viele: 'Fahrten', dativ: 'Fahrten', von: 2, bis: 8,
    einmalSatz: (b) => `Der Eintritt kostet ${b} Franken.`, einmal2: (b) => `Das Schliessfach kostet für den ganzen Tag ${b} Franken.`, jedesSatz: (a) => `Eine Fahrt kostet ${a} Franken.`, jedes2: (a) => `Das Foto kostet ${a} Franken pro Fahrt.`, unnoetig: ['Eine Fahrt dauert 6 Minuten.', 'Der Jahrmarkt hat 15 Bahnen.'] },
  { id: 'kurs', ort: 'Töpferkurs', einmal: 'die Kursgebühr', einmalKurz: 'Kursgebühr', eins: 'Tasse', einKopf: 'Eine Tasse', jede: 'jede Tasse', viele: 'Tassen', dativ: 'Tassen', von: 4, bis: 12,
    einmalSatz: (b) => `Die Kursgebühr beträgt ${b} Franken.`, einmal2: (b) => `Die Schürze kostet ${b} Franken.`, jedesSatz: (a) => `Eine Tasse kostet ${a} Franken.`, jedes2: (a) => `Das Brennen kostet ${a} Franken pro Tasse.`, unnoetig: ['Der Kurs dauert 2 Stunden.', 'Am Kurs nehmen 14 Kinder teil.'] },
  { id: 'buch', ort: 'Bücher bestellen', einmal: 'die Lieferung', einmalKurz: 'Lieferung', eins: 'Buch', einKopf: 'Ein Buch', jede: 'jedes Buch', viele: 'Bücher', dativ: 'Büchern', von: 5, bis: 14,
    einmalSatz: (b) => `Die Lieferung kostet ${b} Franken.`, einmal2: (b) => `Die Geschenkkarte kostet ${b} Franken.`, jedesSatz: (a) => `Ein Buch kostet ${a} Franken.`, jedes2: (a) => `Die Schutzhülle kostet ${a} Franken pro Buch.`, unnoetig: ['Das Paket kommt in 3 Tagen an.', 'Ein Buch hat 160 Seiten.'] },
  { id: 'shirt', ort: 'T-Shirts bedrucken', einmal: 'die Druckvorlage', einmalKurz: 'Druckvorlage', eins: 'T-Shirt', einKopf: 'Ein T-Shirt', jede: 'jedes T-Shirt', viele: 'T-Shirts', dativ: 'T-Shirts', von: 5, bis: 14,
    einmalSatz: (b) => `Die Druckvorlage kostet ${b} Franken.`, einmal2: (b) => `Der Versand kostet ${b} Franken.`, jedesSatz: (a) => `Ein T-Shirt kostet ${a} Franken.`, jedes2: (a) => `Der Name auf dem Rücken kostet ${a} Franken pro T-Shirt.`, unnoetig: ['Es gibt 8 Farben zur Auswahl.', 'Der Laden hat seit 20 Jahren offen.'] },
]
const PREIS: Record<Schwierigkeit, [number, number]> = { 1: [2, 5], 2: [3, 9], 3: [6, 14] }
const GRUND: Record<Schwierigkeit, [number, number]> = { 1: [4, 10], 2: [6, 16], 3: [10, 28] }
/** Ein Ort mit einem Preis, der zum Ort und zur Schwierigkeit passt. Der Grundpreis ist nie gleich wie der Preis pro Stück. */
function angebot(z: Zufall, s: Schwierigkeit): { o: Ort; a: number; b: number } {
  const o = wahl(z, ORTE.filter((x) => Math.max(x.von, PREIS[s][0]) <= Math.min(x.bis, PREIS[s][1])))
  const a = von(z, Math.max(o.von, PREIS[s][0]), Math.min(o.bis, PREIS[s][1]))
  const b = von(z, ...GRUND[s])
  return { o, a, b: b === a ? b + 1 : b }
}
const anzahl = (o: { eins: string; viele: string }, n: number) => (n === 1 ? `1 ${o.eins}` : `${n} ${o.viele}`)
const wareFuer = (z: Zufall, s: Schwierigkeit) => {
  const w = wahl(z, WAREN.filter((x) => Math.max(x.von, PREIS[s][0]) <= Math.min(x.bis, PREIS[s][1])))
  return { w, p: von(z, Math.max(w.von, PREIS[s][0]), Math.min(w.bis, PREIS[s][1])) }
}

/* ---------- Bausteine der Prüfung ---------- */
const nein = (ein: string[], rueck: string, stellen: number[]): SpielPruefung => ({ richtig: false, rueck, marken: ein.map((_, i): SpielMarke => (stellen.includes(i) ? 'fast' : '')) })
const ja = (ein: string[]): SpielPruefung => ({ richtig: true, rueck: '', marken: ein.map((x): SpielMarke => (x ? 'richtig' : '')) })
/** Tipp zu einem falschen Term mit Grundpreis, ohne die Lösung zu nennen */
function grundTipp(t: string, a: number, b: number, sonst: string): string {
  if (!/n/i.test(t)) return 'Im Term muss auch die Anzahl n stehen.'
  if (termWert(t, 1) === null) return 'So kann man den Term nicht lesen. Schreibe ihn wie im Beispiel 2n+5.'
  if (termGleich(t, `${b}n+${a}`)) return 'Welche Zahl kommt jedes Mal dazu? Sie gehört vor das n.'
  if (termGleich(t, `${a}n`)) return 'Der Betrag, den man nur einmal bezahlt, fehlt noch.'
  if (termGleich(t, `${a + b}n`)) return 'Einen Betrag bezahlt man nur einmal. Er darf nicht mit n malgenommen werden.'
  return sonst
}

/* ---------- Die richtige Lösung jedes Typs ---------- */
export const klecksStellen = (s: Art<'aKlecks'>) => s.zeilen.flatMap((x, i) => (x.weg ? [{ zeile: i, was: x.weg }] : []))
/** Welches Angebot ist bei n günstiger? «G» = beide gleich */
export const strahlFarbe = (s: Art<'aStrahl'>, n: number) => {
  const d = s.a.preis * n + s.a.grund - s.b.preis * n - s.b.grund
  return d < 0 ? 'A' : d > 0 ? 'B' : 'G'
}
/** Der Term, der aus den Kärtchen in den Körben entsteht */
export function korbTerm(s: Art<'aKoerbe'>, ein: string[]): string {
  const summe = (k: string) => s.karten.reduce((x, c, i) => x + (ein[i] === k ? c.wert : 0), 0)
  const [m, e] = [summe('m'), summe('e')]
  return m ? alltagTerm(m, e) : e ? String(e) : ''
}

/** Am Anfang ist alles leer, ausser beim Angebot mit einer festen Zahl */
export const spielStartA = (s: AlltagSpiel): string[] => (s.art === 'aErfinden' ? [s.fest === 'preis' ? String(s.preis) : '', s.fest === 'grund' ? String(s.grund) : ''] : spielLoesungA(s).map(() => ''))
export function spielLoesungA(s: AlltagSpiel): string[] {
  switch (s.art) {
    case 'aSchild': return [alltagTerm(s.preis)]
    case 'aDetektiv': return s.falsch < 0 ? ['t', alltagTerm(s.preis)] : [String(s.falsch), String(s.preis * s.zeilen[s.falsch].n)]
    case 'aGruppen': return s.gruppen.flatMap((g) => [alltagTerm(g.preis), g.zettel])
    case 'aKoerbe': return s.karten.map((k) => k.korb)
    case 'aAnhaenger': return [...s.teile.map((t) => t.schild), ...(s.neu ? [alltagTerm(s.neu.preis, s.neu.grund)] : [])]
    case 'aErfinden': return [String(s.preis), String(s.grund)]
    case 'aKlecks': return [...klecksStellen(s).map((k) => String(k.was === 'n' ? s.zeilen[k.zeile].n : s.preis * s.zeilen[k.zeile].n + s.grund)), ...(s.termWeg ? [alltagTerm(s.preis, s.grund)] : [])]
    case 'aBudget': { const frei = s.budget - s.fix.reduce((x, f) => x + f.wert, 0); const n = Math.floor(frei / s.preis); return s.rest ? [String(n), String(frei - n * s.preis)] : [String(n)] }
    case 'aStrahl': return Array.from({ length: s.max }, (_, i) => strahlFarbe(s, i + 1))
  }
}
export const spielBereitA = (s: AlltagSpiel, ein: string[]): boolean => (s.art === 'aErfinden' ? ein.every((x) => Number(x) > 0) : ein.length > 0 && ein.every((x) => x.trim() !== ''))

const KORB: Record<string, string> = { e: 'einmal', m: 'jedes Mal', w: 'gehört nicht dazu' }
export function spielTextA(s: AlltagSpiel, ein: string[]): string {
  switch (s.art) {
    case 'aSchild': return ein[0]
    case 'aDetektiv': return ein[0] === 't' ? `Der Term ist falsch. Richtig: ${ein[1]}` : `Die Zeile «${anzahl(s, s.zeilen[Number(ein[0])]?.n ?? 0)}» ist falsch. Richtig: ${ein[1]} Franken`
    case 'aGruppen': return s.gruppen.map((g, i) => `${g.text} ${ein[2 * i]}, ${ein[2 * i + 1]}`).join(' | ')
    case 'aKoerbe': return s.karten.map((k, i) => `${k.text} ${KORB[ein[i]] ?? '–'}`).join(' | ')
    case 'aAnhaenger': return [...s.teile.map((t, i) => `${t.text}: ${ein[i]}`), ...(s.neu ? [`Neuer Term: ${ein[s.teile.length]}`] : [])].join(', ')
    case 'aErfinden': return `${ein[0]}n+${ein[1]}`
    case 'aKlecks': return ein.join(', ')
    case 'aBudget': return s.rest ? `${ein[0]} Stück, ${ein[1]} Franken übrig` : `${ein[0]} Stück`
    case 'aStrahl': return ein.map((x, i) => `${i + 1}: ${x === 'A' ? s.a.name : x === 'B' ? s.b.name : 'gleich'}`).join(', ')
  }
}

export function pruefeSpielA(s: AlltagSpiel, ein: string[]): SpielPruefung {
  const l = spielLoesungA(s)
  const daneben = ein.map((x, i) => (x === l[i] ? -1 : i)).filter((i) => i >= 0)
  switch (s.art) {
    case 'aSchild': {
      const t = ein[0]
      if (termGleich(t, l[0])) return ja(ein)
      if (s.gesamt && termGleich(t, `${s.gesamt}n`)) return nein(ein, `Das ist der Preis für alle ${s.anzahl} zusammen. Gesucht ist zuerst der Preis für ein Stück.`, [0])
      if (s.rabatt && termGleich(t, `${s.gesamt / s.anzahl}n`)) return nein(ein, 'Das wäre der Preis ohne Aktion. Heute bezahlt man weniger.', [0])
      return nein(ein, termTipp(t, s.gesamt ? 'Der Preis pro Stück stimmt noch nicht. Verteile den Preis auf alle Stücke.' : 'Schau auf den Preis für ein Stück.'), [0])
    }
    case 'aDetektiv': {
      if (ein[0] !== l[0]) {
        if (ein[0] === 't') return nein(ein, 'Zum Term passen mehrere Zeilen. Suche die eine Zeile, die nicht passt.', [0])
        return nein(ein, s.falsch < 0 ? 'Diese Zeile passt gut zu den anderen Zeilen. Vergleiche alle Zeilen mit dem Term.' : 'Diese Zeile stimmt. Prüfe die anderen mit dem Term.', [0])
      }
      if (ein[0] === 't' ? termGleich(ein[1], l[1]) : ein[1] === l[1]) return ja(ein)
      return nein(ein, ein[0] === 't' ? 'Hier steckt der Fehler. Wie viel kostet ein Stück, wenn die Zeilen stimmen?' : 'Hier steckt der Fehler. Setze die Anzahl in den Term ein und rechne neu.', [1])
    }
    case 'aGruppen': {
      if (!daneben.length) return ja(ein)
      return nein(ein, daneben.some((i) => i % 2 === 0) ? 'Schau zuerst, wie viel ein Stück kostet. Diese Zahl steht im Term vor dem n.' : 'Die Terme stimmen. Setze die Anzahl vom Zettel in den Term ein.', daneben)
    }
    case 'aKoerbe': {
      if (!daneben.length) return ja(ein)
      const i = daneben[0]
      const k = s.karten[i]
      return nein(ein, k.korb === 'w' ? 'Eine Karte sagt gar nichts über den Preis.' : ein[i] === 'w' ? 'Eine Karte gehört zum Preis, liegt aber draussen.' : k.korb === 'm' ? `Lies die Karte genau: Was bezahlt man bei ${s.zwei} doppelt?` : `Lies die Karte genau: Bezahlt man das bei ${s.zwei} wirklich zweimal?`, [i])
    }
    case 'aAnhaenger': {
      const falsch = daneben.filter((i) => i < s.teile.length)
      if (falsch.length) return nein(ein, s.teile[falsch[0]].text === 'n' ? 'Das n steht für eine Zahl, die sich ändert.' : 'Welche Zahl steht direkt vor dem n? Sie gilt jedes Mal.', falsch)
      const i = s.teile.length
      if (!s.neu || termGleich(ein[i], l[i])) return ja(ein)
      return nein(ein, termGleich(ein[i], alltagTerm(s.preis, s.grund)) ? 'Das ist noch der alte Term. Was hat sich geändert?' : 'Die Schilder stimmen. Ändere im Term nur die Zahl, die zum neuen Preis gehört.', [i])
    }
    case 'aErfinden': {
      const [a, b] = ein.map(Number)
      const falsch = s.ziele.find((x) => a * x.n + b !== x.preis)
      return falsch ? nein(ein, `${falsch.n} ${s.viele} kosten bei dir ${a * falsch.n + b} Franken. Es sollen ${falsch.preis} Franken sein.`, s.fest === 'preis' ? [1] : s.fest === 'grund' ? [0] : [0, 1]) : ja(ein)
    }
    case 'aKlecks': {
      const stellen = klecksStellen(s)
      const falsch = ein.map((x, i) => (i < stellen.length ? x === l[i] : termGleich(x, l[i])) ? -1 : i).filter((i) => i >= 0)
      if (!falsch.length) return ja(ein)
      /* Der Term zuerst: Ohne ihn stimmen die anderen Felder auch nicht */
      if (s.termWeg && falsch.includes(stellen.length)) return nein(ein, grundTipp(ein[stellen.length], s.preis, s.grund, 'Vergleiche die zwei lesbaren Zeilen: Wie viel kommt dazu, wenn die Anzahl um 1 wächst?'), [stellen.length])
      const i = falsch[0]
      const k = stellen[i]
      const x = Number(ein[i])
      const z = s.zeilen[k.zeile]
      const text = k.was === 'n'
        ? x * s.preis === z.n * s.preis + s.grund ? 'Zieh zuerst den Betrag ab, den man nur einmal bezahlt.' : 'Rückwärts: Zuerst den einmaligen Betrag weg, dann durch die Zahl vor dem n teilen.'
        : x === s.preis * z.n ? `${s.einmal} fehlt noch.`.replace(/^./, (c) => c.toUpperCase()) : x === (s.preis + s.grund) * z.n ? `Den einmaligen Betrag bezahlt man nicht für ${s.jede}.` : 'Setze die Anzahl in den Term ein. Rechne zuerst ⋅, dann +.'
      return nein(ein, text, falsch)
    }
    case 'aBudget': {
      const fix = s.fix.reduce((x, f) => x + f.wert, 0)
      const [n, r] = ein.map(Number)
      const kosten = n * s.preis + fix
      if (kosten > s.budget) return nein(ein, `Mit der Lieferung kostet das ${kosten} Franken. So viel Geld hat ${s.wer} nicht.`, [0])
      if (String(n) !== l[0]) return nein(ein, `Mit der Lieferung kostet das ${kosten} Franken. Das Geld reicht noch für mehr.`, [0])
      return !s.rest || String(r) === l[1] ? ja(ein) : nein(ein, 'Die Anzahl stimmt. Wie viel kostet der ganze Einkauf? Zieh das vom Budget ab.', [1])
    }
    case 'aStrahl': {
      if (!daneben.length) return ja(ein)
      const n = daneben[0] + 1
      return nein(ein, `Schau bei der Zahl ${n} genau hin: Setze sie in beide Terme ein und vergleiche.`, [daneben[0]])
    }
  }
}

/* ---------- Die Aufgaben würfeln ---------- */
const kopf = (o: Ort) => ({ ort: o.ort, einmal: o.einmal, einmalKurz: o.einmalKurz, eins: o.eins, viele: o.viele, jede: o.jede })
const PERSONEN = ['Lena', 'Noah', 'Mia', 'Luca', 'Elif', 'Ben', 'Sara', 'Tim', 'Nora', 'Leo']
const ERZEUGER: Record<AlltagVorlage, (s: Schwierigkeit) => AlltagSpiel[]> = {
  'alltag-schild': (s) => sammle<AlltagSpiel>(3610 + s, (z) => {
    const { w, p } = wareFuer(z, s)
    const n = von(z, 3, 6)
    if (s === 1) return { art: 'aSchild', bild: w.bild, eins: w.eins, viele: w.viele, preis: p, anzahl: 1, gesamt: 0, rabatt: 0 }
    const rabatt = s === 3 ? n * von(z, 1, 2) : 0
    return { art: 'aSchild', bild: w.bild, eins: w.eins, viele: w.viele, preis: p, anzahl: n, gesamt: n * p + rabatt, rabatt }
  }),
  'alltag-detektiv': (s) => sammle<AlltagSpiel>(3620 + s, (z, i) => {
    const { w, p } = wareFuer(z, s)
    const alle = mische(z, s === 1 ? [2, 3, 4, 5, 6] : [2, 3, 4, 5, 6, 7, 8, 9, 10, 12]).slice(0, s === 2 ? 5 : s === 1 ? 3 : 4).sort((x, y) => x - y)
    const termFalsch = s === 3 && i % 2 === 0
    const falsch = termFalsch ? -1 : von(z, 0, alle.length - 1)
    /* Typische Fehler: einmal zu viel, einmal zu wenig, plus statt mal, um 2 verrechnet */
    const n = alle[Math.max(falsch, 0)]
    const fehler = [p * (n + 1), p * (n - 1), p * n + 2, p + n].filter((x) => x > 0 && x !== p * n)
    const wert = wahl(z, fehler)
    return { art: 'aDetektiv', bild: w.bild, eins: w.eins, viele: w.viele, preis: p, gezeigt: termFalsch ? p + wahl(z, [-1, 1, 2]) : p, falsch, termWaehlbar: s === 3, zeilen: alle.map((x, k) => ({ n: x, betrag: k === falsch ? wert : p * x })) }
  }),
  'alltag-gruppen': (s) => sammle<AlltagSpiel>(3630 + s, (z) => {
    const zahl = s + 1
    const waren = mische(z, WAREN.filter((w) => Math.max(w.von, PREIS[s][0]) <= Math.min(w.bis, PREIS[s][1]))).slice(0, zahl)
    const preise: number[] = []
    for (const w of waren) {
      const frei = Array.from({ length: w.bis - w.von + 1 }, (_, i) => w.von + i).filter((p) => p >= PREIS[s][0] && p <= PREIS[s][1] && !preise.includes(p))
      if (!frei.length) return null
      preise.push(wahl(z, frei))
    }
    if (preise.length < zahl) return null
    const anz = mische(z, [2, 3, 4, 5, 6, 7, 8, 9]).slice(0, zahl)
    const gruppen = waren.map((w, i) => {
      const k = von(z, 2, 6)
      return { preis: preise[i], text: s === 3 ? `${k} ${w.viele} kosten zusammen ${k * preise[i]} Franken.` : `${w.ein} ${w.eins} kostet ${preise[i]} Franken.`, zettel: `${anz[i]} Stück: ${anz[i] * preise[i]} Fr.` }
    })
    return { art: 'aGruppen', gruppen, terme: mische(z, gruppen.map((g) => alltagTerm(g.preis))), zettel: mische(z, gruppen.map((g) => g.zettel)) }
  }),
  'alltag-koerbe': (s) => sammle<AlltagSpiel>(3710 + s, (z, i) => {
    const { o, a, b } = angebot(z, s)
    const karten: Art<'aKoerbe'>['karten'] = [{ text: o.einmalSatz(b), wert: b, korb: 'e' }, { text: o.jedesSatz(a), wert: a, korb: 'm' }]
    if (s > 1) karten.push({ text: wahl(z, o.unnoetig), wert: 0, korb: 'w' })
    if (s === 3) { const x = von(z, 2, 6); karten.push(i % 2 ? { text: o.einmal2(x), wert: x, korb: 'e' } : { text: o.jedes2(x), wert: x, korb: 'm' }) }
    return { art: 'aKoerbe', ...kopf(o), zwei: `2 ${o.dativ}`, karten: mische(z, karten), dritter: s > 1 }
  }),
  'alltag-anhaenger': (s) => sammle<AlltagSpiel>(3720 + s, (z, i) => {
    const { o, a, b } = angebot(z, s)
    const teile = [{ text: String(a), schild: `Preis pro ${o.eins}` }, { text: 'n', schild: `Anzahl ${o.viele}` }, { text: String(b), schild: o.einmalKurz }]
    const gedreht = s > 1 && i % 3 !== 0
    const extra = s === 1 ? [] : ['Preis für alles zusammen']
    const plus = von(z, 1, 3)
    const amStueck = i % 2 === 0
    return {
      art: 'aAnhaenger', ...kopf(o), preis: a, grund: b, gedreht,
      teile: gedreht ? [teile[2], teile[0], teile[1]] : teile,
      schilder: mische(z, [...teile.map((t) => t.schild), ...extra]),
      ...(s === 3 ? { neu: { satz: amStueck ? `${o.einKopf} kostet jetzt ${plus} Franken mehr.` : `Für ${o.einmal.replace(/^der /, 'den ')} bezahlt man jetzt ${plus} Franken mehr.`, preis: a + (amStueck ? plus : 0), grund: b + (amStueck ? 0 : plus) } } : {}),
    }
  }),
  'alltag-erfinden': (s) => sammle<AlltagSpiel>(3730 + s, (z, i) => {
    const { o, a, b } = angebot(z, s === 3 ? 2 : s)
    const n = von(z, s === 1 ? 3 : 4, s === 1 ? 6 : 8)
    const m = von(z, 2, n - 1)
    return { art: 'aErfinden', ...kopf(o), preis: a, grund: b, fest: s === 1 ? (i % 2 ? 'preis' : 'grund') : null, ziele: [...(s === 3 ? [{ n: m, preis: a * m + b }] : []), { n, preis: a * n + b }] }
  }),
  'alltag-klecks': (s) => sammle<AlltagSpiel>(3810 + s, (z) => {
    const { o, a, b } = angebot(z, s === 3 ? 2 : s)
    if (s === 3) {
      /* Zwei volle Zeilen hintereinander: Daraus findet man den Preis pro Stück */
      const k = von(z, 2, 4)
      const [x, y] = mische(z, [k + 3, k + 4, k + 5, k + 6]).slice(0, 2).sort((p, q) => p - q)
      const zuerst = von(z, 0, 1) === 0
      return { art: 'aKlecks', ...kopf(o), preis: a, grund: b, termWeg: true, zeilen: [{ n: k, weg: null }, { n: k + 1, weg: null }, { n: x, weg: zuerst ? 'n' : 'p' }, { n: y, weg: zuerst ? 'p' : 'n' }] }
    }
    const ns = mische(z, s === 1 ? [2, 3, 4, 5, 6] : [3, 4, 5, 6, 7, 8, 9]).slice(0, s === 1 ? 3 : 4).sort((p, q) => p - q)
    const weg = mische(z, s === 1 ? (['p', 'p', null] as const).slice() : (['p', 'n', 'n', null] as const).slice())
    return { art: 'aKlecks', ...kopf(o), preis: a, grund: b, termWeg: false, zeilen: ns.map((n, i) => ({ n, weg: weg[i] })) }
  }),
  'alltag-budget': (s) => sammle<AlltagSpiel>(3820 + s, (z) => {
    const { w, p } = wareFuer(z, s)
    const n = s === 1 ? von(z, 3, 6) : von(z, 4, 9)
    const fix: Art<'aBudget'>['fix'] = [{ text: 'Lieferung', wert: von(z, s === 1 ? 4 : 5, s === 1 ? 9 : 14) }]
    if (s === 3) {
      const { w: w2, p: p2 } = wareFuer(z, 2)
      if (w2.bild === w.bild) return null
      const k = von(z, 2, 4)
      fix.push({ text: `${k} ${w2.viele}`, wert: k * p2, anzahl: k, preis: p2, bild: w2.bild })
    }
    const rest = s === 1 ? 0 : von(z, 1, p - 1)
    return { art: 'aBudget', wer: wahl(z, PERSONEN), bild: w.bild, eins: w.eins, viele: w.viele, preis: p, fix, budget: n * p + fix.reduce((x, f) => x + f.wert, 0) + rest, rest: s > 1 }
  }),
  'alltag-strahl': (s) => sammle<AlltagSpiel>(3910 + s, (z, i) => {
    const max = s === 1 ? 8 : 12
    const p = von(z, s === 3 ? 4 : 2, s === 3 ? 11 : 5)
    const d = von(z, 1, s === 1 ? 2 : 4)
    const g = s === 3 ? von(z, 3, 12) : 0
    /* Auf schwer kippt es bei jeder dritten Aufgabe zwischen zwei Zahlen: Dann ist es nirgends gleich */
    const dazwischen = s === 3 && i % 3 === 0
    if (dazwischen && d < 2) return null
    const k = von(z, 2, max - 3)
    const grund = g + d * k + (dazwischen ? von(z, 1, d - 1) : 0)
    const teuer = { name: s === 3 ? 'Laden A' : 'Einzeln', preis: p + d, grund: g }
    const abo = { name: s === 3 ? 'Laden B' : 'Abo', preis: p, grund }
    const tausch = s === 3 && von(z, 0, 1) === 1
    const o = wahl(z, s === 3 ? [['T-Shirts bedrucken', 'T-Shirts'], ['Velo mieten', 'Stunden'], ['Bücher bestellen', 'Bücher']] : [['Schwimmbad', 'Besuche'], ['Kletterhalle', 'Besuche'], ['Badminton', 'Stunden'], ['Eisbahn', 'Besuche']])
    return { art: 'aStrahl', ort: o[0], viele: o[1], max, a: tausch ? { ...abo, name: 'Laden A' } : teuer, b: tausch ? { ...teuer, name: 'Laden B' } : abo }
  }),
}

/** Frage, Rechenweg und drei Hinweise (der erste ohne Zahl, der dritte höchstens mit dem ersten Rechenschritt) */
function texte(s: AlltagSpiel): { frage: string; weg: string; hinweise: string[] } {
  const l = spielLoesungA(s)
  switch (s.art) {
    case 'aSchild': return {
      frage: s.gesamt === 0 ? `Ein Stück kostet ${s.preis} Franken. Schreibe das Preisschild mit einem Term: Wie viel kosten n ${s.viele}?` : s.rabatt ? `${s.anzahl} ${s.viele} kosten sonst zusammen ${s.gesamt} Franken. Heute bezahlt man dafür ${s.rabatt} Franken weniger. Schreibe das neue Preisschild mit einem Term.` : `${s.anzahl} ${s.viele} kosten zusammen ${s.gesamt} Franken. Schreibe das Preisschild mit einem Term: Wie viel kosten n ${s.viele}?`,
      weg: `${s.rabatt ? `${s.gesamt} − ${s.rabatt} = ${s.gesamt - s.rabatt}. ` : ''}${s.gesamt ? `${s.gesamt - s.rabatt} ÷ ${s.anzahl} = ${s.preis}. ` : ''}Ein Stück kostet ${s.preis} Franken, n Stück kosten ${l[0]} Franken.`,
      hinweise: ['Wie viel kostet ein einziges Stück?', 'Der Preis für ein Stück steht vor dem n. Das n zählt die Stücke.', s.rabatt ? `Rechne zuerst ${s.gesamt} − ${s.rabatt}.` : s.gesamt ? `Rechne zuerst ${s.gesamt} ÷ ${s.anzahl}.` : `2 Stück kosten 2 ⋅ ${s.preis} Franken. Was steht bei n Stück?`],
    }
    case 'aDetektiv': return {
      frage: s.termWaehlbar ? `Auf diesem Zettel für ${s.viele} ist genau eine Sache falsch: der Term oder eine Zeile. Tippe den Fehler an und verbessere ihn.` : `Der Term auf dem Zettel für ${s.viele} stimmt, aber eine Zeile ist falsch. Tippe sie an und verbessere den Preis.`,
      weg: s.falsch < 0 ? `Alle Zeilen passen zu ${s.preis} Franken pro Stück: ${s.zeilen[0].betrag} ÷ ${s.zeilen[0].n} = ${s.preis}. Der Term heisst ${l[1]}.` : `${s.zeilen[s.falsch].n} Stück: ${rechnung(s.preis, 0, s.zeilen[s.falsch].n)} Franken.`,
      hinweise: ['Wie viel müsste jede Zeile kosten, wenn der Term stimmt?', s.termWaehlbar ? 'Passt nur eine Zeile nicht zum Term, ist die Zeile falsch. Passt keine Zeile, ist der Term falsch.' : 'Setze in jeder Zeile die Anzahl für n ein und vergleiche.', `Beginne mit der ersten Zeile: ${s.gezeigt} ⋅ ${s.zeilen[0].n}.`],
    }
    case 'aGruppen': return {
      frage: `Zu jeder Situation gehören ein Term und ein Zettel. Ordne sie zu.`,
      weg: s.gruppen.map((g) => `${g.preis} Franken pro Stück: ${alltagTerm(g.preis)} und «${g.zettel}»`).join('. '),
      hinweise: ['Wie viel kostet jeweils ein Stück?', 'Der Preis pro Stück steht im Term vor dem n. Für den Zettel setzt du die Anzahl ein.', `Beginne mit der ersten Situation und suche ihren Term. Rechne dann den Term für die Zahlen auf den Zetteln aus.`],
    }
    case 'aKoerbe': {
      const t = (k: string) => s.karten.filter((c) => c.korb === k).map((c) => c.wert)
      const [m, e] = [t('m'), t('e')]
      return {
        frage: `${s.ort}: Was bezahlt man einmal, was für ${s.jede}? Lege die Karten in die Körbe. Daraus entsteht der Term für n ${s.viele}.`,
        weg: `Jedes Mal: ${m.join(' + ')}${m.length > 1 ? ` = ${m[0] + m[1]}` : ''} Franken. Einmal: ${e.join(' + ')}${e.length > 1 ? ` = ${e[0] + e[1]}` : ''} Franken. Der Term heisst ${korbTerm(s, l)}.`,
        hinweise: ['Stell dir vor, jemand nimmt doppelt so viel. Welche Beträge bezahlt man dann doppelt?', `Was man auch bei ${s.zwei} nur einmal bezahlt, gehört in den Korb «einmal».${s.dritter ? ' Eine Karte sagt nichts über den Preis.' : ''}`, `Lies jede Karte und frage: Wird das bei ${s.zwei} mehr?`],
      }
    }
    case 'aAnhaenger': return {
      frage: `${s.ort}: Der Preis für n ${s.viele} ist ${s.gedreht ? `${s.grund}+${alltagTerm(s.preis)}` : alltagTerm(s.preis, s.grund)} Franken. Hänge an jeden Teil das richtige Schild.${s.neu ? ` Danach: ${s.neu.satz} Schreibe den neuen Term.` : ''}`,
      weg: `${s.preis} ist der Preis pro ${s.eins}, n die Anzahl ${s.viele}, ${s.grund} Franken ${`bezahlt man einmal (${s.einmalKurz})`}.${s.neu ? ` Der neue Term heisst ${alltagTerm(s.neu.preis, s.neu.grund)}.` : ''}`,
      hinweise: ['Welcher Teil ändert sich, wenn man mehr nimmt?', 'Die Zahl vor dem n gilt jedes Mal. Die Zahl ohne n bezahlt man einmal.', s.neu ? 'Ändere im Term nur eine Zahl. Zu welchem Schild gehört der neue Preis?' : `Setze für n die Zahl 1 ein, dann die Zahl 2. Welche Zahl kommt noch einmal dazu?`],
    }
    case 'aErfinden': {
      const z = `${s.ziele.map((x) => `${x.n} ${s.viele} genau ${x.preis} Franken`).join(' und ')} kosten`
      const x = s.ziele[s.ziele.length - 1]
      return {
        frage: `${s.ort}: Erfinde ein Angebot. Es muss so sein, dass ${z}.${s.fest ? ' Eine Zahl steht schon auf dem Schild.' : s.ziele.length > 1 ? '' : ' Es gibt viele richtige Lösungen.'}`,
        weg: `${s.fest || s.ziele.length > 1 ? '' : 'Zum Beispiel: '}${s.ziele.map((y) => `${rechnung(s.preis, s.grund, y.n)}`).join(' und ')}. Der Term heisst ${alltagTerm(s.preis, s.grund)}.`,
        hinweise: s.ziele.length > 1
          ? ['Was ist bei den zwei Angaben verschieden?', `Der Unterschied kommt nur daher, dass es mehr ${s.viele} sind. Daraus findest du den Preis pro ${s.eins}.`, `Rechne zuerst ${x.preis} − ${s.ziele[0].preis}.`]
          : s.fest === 'preis' ? [`Wie viel kosten nur die ${s.viele}, ohne den einmaligen Betrag?`, 'Was dann noch bis zum ganzen Preis fehlt, ist der einmalige Betrag.', `Rechne zuerst ${s.preis} ⋅ ${x.n}.`]
          : s.fest === 'grund' ? ['Was bezahlt man hier nur einmal?', `Nimm den einmaligen Betrag weg. Verteile den Rest auf die ${s.viele}.`, `Rechne zuerst ${x.preis} − ${s.grund}.`]
          : ['Wähle zuerst nur eine Zahl. Was fehlt dann noch?', `Wähle einen kleinen Preis pro ${s.eins} und rechne aus, was alle ${s.viele} kosten. Der Rest ist der einmalige Betrag.`, `Wähle zum Beispiel zuerst 2 Franken pro ${s.eins}. Rechne 2 ⋅ ${x.n}.`],
      }
    }
    case 'aKlecks': {
      const erste = klecksStellen(s)[0]
      const z = s.zeilen[erste.zeile]
      return {
        frage: `${s.ort}: Auf den Zettel ist Tinte gekommen. ${s.termWeg ? 'Auch der Term ist verdeckt. Finde ihn mit den zwei lesbaren Zeilen und fülle dann alle Kleckse aus.' : 'Fülle die Kleckse mit dem Term aus.'}`,
        weg: `${s.termWeg ? `${s.preis * s.zeilen[1].n + s.grund} − ${s.preis * s.zeilen[0].n + s.grund} = ${s.preis} Franken pro ${s.eins}, der Term heisst ${alltagTerm(s.preis, s.grund)}. ` : ''}${klecksStellen(s).map((k) => rechnung(s.preis, s.grund, s.zeilen[k.zeile].n)).join('. ')}.`,
        hinweise: s.termWeg
          ? ['Wie viel kommt von der ersten zur zweiten Zeile dazu?', `Von der ersten zur zweiten Zeile wächst die Anzahl um 1. Der Unterschied ist der Preis pro ${s.eins}. Der Rest ist der einmalige Betrag.`, `Rechne zuerst ${s.preis * s.zeilen[1].n + s.grund} − ${s.preis * s.zeilen[0].n + s.grund}.`]
          : [s.zeilen.some((x) => x.weg === 'n') ? 'Fehlt die Anzahl oder der Preis?' : 'Wofür steht das n im Term?', s.zeilen.some((x) => x.weg === 'n') ? 'Fehlt der Preis, setzt du die Anzahl für n ein. Fehlt die Anzahl, rechnest du rückwärts: zuerst den einmaligen Betrag weg, dann teilen.' : 'Setze die Anzahl für n ein. Rechne zuerst ⋅, dann +.', erste.was === 'p' ? `Rechne zuerst ${s.preis} ⋅ ${z.n}.` : `Rechne zuerst ${s.preis * z.n + s.grund} − ${s.grund}.`],
      }
    }
    case 'aBudget': {
      const fix = s.fix.reduce((x, f) => x + f.wert, 0)
      const n = Number(l[0])
      const w = s.fix[1]
      return {
        frage: `${s.wer} hat ${s.budget} Franken. ${w ? `${w.text} sind schon im Korb, die` : 'Die'} Lieferung kostet ${s.fix[0].wert} Franken. Wie viele ${s.viele} kann ${s.wer} ${w ? 'noch' : 'höchstens'} kaufen? Packe sie in den Korb.${s.rest ? ' Schreibe auf, wie viel Geld übrig bleibt.' : ''}`,
        weg: `${s.budget} − ${fix} = ${s.budget - fix}. ${n} ⋅ ${s.preis} = ${n * s.preis}${s.rest ? `, übrig: ${l[1]} Franken` : ''}. Also ${n} ${s.viele}.`,
        hinweise: ['Was muss man bezahlen, bevor das erste Stück dazukommt?', 'Nimm zuerst alles weg, was schon feststeht. Verteile dann den Rest auf die Stücke.', w ? `Rechne zuerst ${w.anzahl} ⋅ ${w.preis}.` : `Rechne zuerst ${s.budget} − ${fix}.`],
      }
    }
    case 'aStrahl': {
      const gleich = l.indexOf('G') + 1
      const z = (f: string) => l.map((x, i) => (x === f ? i + 1 : 0)).filter(Boolean)
      const von_ = (f: string) => { const r = z(f); return r.length === 1 ? `Bei ${r[0]}` : `Bei ${r[0]} bis ${r[r.length - 1]}` }
      return {
        frage: `${s.ort}: Zwei Angebote für n ${s.viele}. Färbe jede Zahl: Wo ist welches Angebot günstiger, wo kosten beide gleich viel?`,
        weg: `${(l[0] === 'A' ? ['A', 'B'] : ['B', 'A']).map((f) => `${von_(f)} ist «${f === 'A' ? s.a.name : s.b.name}» günstiger.`).join(' ')}${gleich ? ` Bei ${gleich} kosten beide ${s.a.preis * gleich + s.a.grund} Franken.` : ''}`,
        hinweise: ['Welches Angebot ist am Anfang günstiger? Welches wächst langsamer?', 'Setze eine Zahl aus der Mitte in beide Terme ein. Dann weisst du, ob du weiter links oder rechts suchen musst.', `Beginne mit n = 1: ${s.a.preis} ⋅ 1${s.a.grund ? ` + ${s.a.grund}` : ''} und ${s.b.preis} ⋅ 1${s.b.grund ? ` + ${s.b.grund}` : ''}.`],
      }
    }
  }
}

export function alltagSpiele(vorlage: AlltagVorlage, themaId: string, stufe: Stufe): Aufgabe[] {
  return ([1, 2, 3] as Schwierigkeit[]).flatMap((schwierigkeit) => ERZEUGER[vorlage](schwierigkeit).map((spiel, i): Aufgabe => {
    const { frage, weg, hinweise } = texte(spiel)
    return {
      id: `${vorlage}-${schwierigkeit}-${i}`, vorlage, themaId, stufe, schwierigkeit,
      frage, bild: null, antworten: [{ text: spielTextA(spiel, spielLoesungA(spiel)), feedback: weg }], richtig: 0, mischen: false, hinweise, spiel,
      erklaerung: { schritte: [{ titel: 'So geht es', text: weg, bild: null }], merke: hinweise[1], merkeBild: null, kontrolle: weg },
    }
  }))
}
