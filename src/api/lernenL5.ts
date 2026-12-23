/* Lektion 5 «Rechtecke und Zahlentricks» (1. Sek). Schritt 1: Gartenbeete. Die Fläche ist Breite mal Länge, auch wenn die Länge n unbekannt ist.
   n steht immer für eine Zahl (Meter). Türkis gehört zu n, Grau zu den Zahlen, wie in Lektion 3 und 4. Alle Zahlen hängen vom Kind ab. */
import { KONTROLL_BEETE, kontrolleBauenL5 } from './lernenL5Kontrolle'
import { klammerFaktor } from './termPruefen'
export { klammerFaktor }
import { STATIONEN_4 } from './lernenL5Beweis'
import { hash, zufall } from './plaettchen'
import { termGleich } from './termPruefen'
import { klassenKind, PLATZ_MAX, type KontrollAufgabe, type Schritt, type Seeds, type StandSchritt, type Station } from './lernenL1'

type Niveau = 'leicht' | 'mittel' | 'schwer'
type Zufall = ReturnType<typeof zufall>
const NAMEN = ['Ben', 'Mia', 'Lena', 'Noah', 'Jana', 'Luca', 'Sara', 'Timo']

/** Ein Beet: «breit» Meter breit (so viele Reihen) und lang·n + kurz Meter lang */
export interface BeetMass { breit: number; lang: number; kurz: number }
/** So gross ist die Wiese: mehr Reihen und Meter lassen sich nicht abstecken */
export const REIHEN_MAX = 6
export const KURZ_MAX = 6

const vielN = (k: number) => (k === 0 ? '' : k === 1 ? 'n' : `${k}n`)
/** «n+2», «2n+3», «n» */
export const laengeTerm = (b: BeetMass) => [vielN(b.lang), b.kurz ? String(b.kurz) : ''].filter(Boolean).join('+')
/** Fläche: «3(n+2)», ohne Zahl hinter dem n «3n» */
export const flaecheTerm = (b: BeetMass) => (b.kurz === 0 ? vielN(b.breit * b.lang) : `${b.breit}(${laengeTerm(b)})`)
/** Umfang zusammengefasst: «2n+10» */
export const randTerm = (b: BeetMass) => `${vielN(2 * b.lang)}+${2 * (b.breit + b.kurz)}`
export const flaecheWert = (b: BeetMass, n: number) => b.breit * (b.lang * n + b.kurz)
export const randWert = (b: BeetMass, n: number) => 2 * (b.breit + b.lang * n + b.kurz)
/** Gleich gross für jede Zahl n */
export const gleicheFlaeche = (a: BeetMass, b: BeetMass) => a.breit * a.lang === b.breit * b.lang && a.breit * a.kurz === b.breit * b.kurz

/** Rückmeldung zu einem falschen Flächen-Term: Was wurde wohl gerechnet? */
export function flaecheTipp(text: string, b: BeetMass, sonst: string): string {
  if (b.kurz && termGleich(text, `${b.breit * b.lang}n+${b.kurz}`)) return `Die ${b.kurz} m gibt es in jeder Reihe, nicht nur einmal. Rechne die ganze Länge mal die Breite.`
  if (termGleich(text, randTerm(b))) return 'Das ist der Rand rundherum. Für die Fläche rechnest du Breite mal Länge.'
  if (termGleich(text, `${vielN(b.lang)}+${b.breit + b.kurz}`)) return 'Du hast zusammengezählt. Für die Fläche rechnest du Breite mal Länge.'
  if (b.kurz && termGleich(text, vielN(b.breit * b.lang))) return 'Das ist nur der türkise Teil. Der graue Teil gehört auch zum Beet.'
  return sonst
}

/* ═══════ Stationen «Ein Beet abstecken» und «Vom Term zum Beet»: am Griff ziehen ═══════ */
export interface BeetAufgabe extends StandSchritt {
  /** ziehen: Beet abstecken · term: Fläche als Term · wert: Fläche für eine Zahl n · eigenes: selbst abstecken und den Term schreiben */
  art: 'ziehen' | 'term' | 'wert' | 'eigenes'
  /** Was am Anfang abgesteckt ist */
  start: BeetMass
  soll: BeetMass
  /** masse: Breite und Länge müssen stimmen, sonst zählt die Fläche */
  masse?: boolean
  n?: number
}
export interface Beet { rede: string; bildText: string; aufgaben: BeetAufgabe[]; lob: string }
const KLEIN = (lang: number): BeetMass => ({ breit: 1, lang, kurz: 0 })
/** Zahlen von Theorie und erster Station: nie zweimal dieselbe Zahl, damit klar ist, was woher kommt */
function grundbeet(r: Zufall, niveau: Niveau): BeetMass {
  const breit = r.int(niveau === 'leicht' ? 2 : 3, 5)
  return { breit, lang: 1, kurz: r.wahl([2, 3, 4, 5, 6].filter((x) => x !== breit && x !== breit + 1)) }
}
function abstecken(r: Zufall, niveau: Niveau): Beet {
  const b = grundbeet(r, niveau), g = { ...b, breit: b.breit + 1 }
  const n = r.wahl([4, 5, 6, 7, 8, 9, 10].filter((x) => x !== b.kurz && x !== g.breit))
  const aufgaben: BeetAufgabe[] = [
    { art: 'ziehen', masse: true, start: KLEIN(1), soll: b, text: `Das Beet soll ${b.breit} m breit und ${laengeTerm(b)} m lang sein. Stecke es ab.`, tipp: '', hinweise: ['Die Breite siehst du links, die Länge oben.', 'Jede Reihe ist 1 m breit. Rechts vom türkisen Teil ist jedes Feld 1 m lang.'], danach: `Das Beet ist ${b.breit} m breit und ${laengeTerm(b)} m lang.` },
    { art: 'term', start: b, soll: b, text: 'Wie gross ist die Fläche dieses Beets? Schreibe als Term.', tipp: 'Rechne Breite mal Länge. Die ganze Länge gehört in eine Klammer.', hinweise: ['Welche zwei Angaben brauchst du für die Fläche?', 'Zuerst steht die Breite. Dahinter steht die ganze Länge in einer Klammer.'], danach: `Breite mal Länge: Die Fläche ist ${flaecheTerm(b)} Quadratmeter.` },
    { art: 'ziehen', masse: true, start: b, soll: g, text: 'Das Beet wird 1 m breiter. Die Länge bleibt gleich. Ziehe es grösser.', tipp: '', hinweise: ['Welche Seite des Beets verändert sich?', 'Es kommt eine ganze Reihe dazu.'], danach: `Jetzt sind es ${g.breit} Reihen. Die Fläche ist ${flaecheTerm(g)} Quadratmeter.` },
    { art: 'wert', n, start: g, soll: g, text: `Jemand misst nach: n\u00a0=\u00a0${n}. Wie viele Quadratmeter hat das Beet jetzt?`, tipp: `Setze ${n} für n ein. Rechne zuerst aus, wie lang das ganze Beet ist.`, hinweise: ['Wie lang ist das Beet, wenn du n kennst?', 'Rechne zuerst die Klammer, danach mal die Breite.'], danach: `${g.breit} ⋅ (${n} + ${g.kurz}) = ${g.breit} ⋅ ${n + g.kurz} = ${flaecheWert(g, n)}` },
  ]
  return { aufgaben, bildText: 'Eine Wiese, auf der ein Beet abgesteckt ist. Links steht die Breite, oben die Länge in Metern.',
    rede: 'Jetzt steckst du selbst ein Beet ab. Der türkise Teil ist n Meter lang. Jedes graue Feld ist 1 Quadratmeter gross. Ziehe am gelben Griff und schau, was sich verändert.',
    lob: 'Merke dir: Die Fläche ist Breite mal Länge. Besteht die Länge aus zwei Teilen, kommt sie in eine Klammer.' }
}
function termZumBeet(r: Zufall, niveau: Niveau): Beet {
  const [k1, k2, k3, k4] = r.mischen([2, 3, 4, 5])
  const kurz = (k: number) => r.wahl([2, 3, 4, 5].filter((x) => x !== k))
  const a: BeetMass = { breit: k1, lang: 1, kurz: 0 }
  const b: BeetMass = { breit: k2, lang: 1, kurz: kurz(k2) }
  const c: BeetMass = { breit: k3, lang: 1, kurz: kurz(k3) }
  const d: BeetMass = { breit: k4, lang: 2, kurz: kurz(k4) }
  const name = r.wahl(NAMEN)
  const steck = (x: BeetMass): BeetAufgabe => ({ art: 'ziehen', start: KLEIN(x.lang), soll: x, text: `Stecke ein Beet mit der Fläche ${flaecheTerm(x)} ab.`, tipp: '',
    hinweise: x.kurz ? ['Der Term hat zwei Teile: eine Zahl vor der Klammer und eine Länge in der Klammer.', 'Die Zahl vor der Klammer sagt, wie viele Reihen es sind.'] : ['Wie viele Reihen braucht es? Wie lang ist jede Reihe?', 'Die Zahl vor dem n sagt, wie viele Reihen es sind.'],
    danach: `${flaecheTerm(x)} heisst: ${x.breit} Reihen, jede ist ${laengeTerm(x)} m lang.` })
  const aufgaben: BeetAufgabe[] = [
    steck(a), steck(b),
    /* Typischer Fehler: Breite und Zusatz vertauscht */
    { ...steck(c), start: { breit: c.kurz, lang: 1, kurz: c.breit }, text: `${name} wollte ein Beet mit der Fläche ${flaecheTerm(c)} abstecken. Dieses Beet ist falsch. Verbessere es.`, hinweise: ['Vergleiche das Beet mit dem Term. Wie viele Reihen müssten es sein?', 'Die Zahl vor der Klammer gehört zur Breite, die Zahl in der Klammer zur Länge.'] },
    ...(niveau === 'schwer' ? [steck(d)] : []),
    ...(niveau === 'leicht' ? [] : [{ art: 'eigenes' as const, start: KLEIN(1), soll: b, text: 'Stecke ein eigenes Beet ab. Es ist mindestens 2 m breit und länger als n. Schreibe seine Fläche als Term.', tipp: 'Dein Term passt noch nicht zu deinem Beet. Rechne Breite mal ganze Länge.', hinweise: ['Lies zuerst links die Breite und oben die Länge ab.', 'Die Breite steht vor der Klammer, die ganze Länge in der Klammer.'], danach: '' }]),
  ]
  return { aufgaben, bildText: 'Eine Wiese, auf der du Beete absteckst. Links steht die Breite, oben die Länge in Metern.',
    rede: 'Jetzt ist es umgekehrt. Du bekommst einen Term und steckst das passende Beet ab.',
    lob: 'Merke dir: Die Zahl vor der Klammer ist die Breite. In der Klammer steht die ganze Länge.' }
}

/* ═══════ Station «Schilder stecken»: Terme auf Schildern zum richtigen Beet ziehen ═══════ */
export interface GartenAufgabe extends StandSchritt { /** stecken: Schilder zu den Beeten · groesstes: für eine Zahl n das grösste Beet antippen · wert: seine Fläche ausrechnen */ art: 'stecken' | 'groesstes' | 'wert'; n?: number; beet?: number }
export interface Garten { beete: BeetMass[]; schilder: { term: string; /** Nummer des Beets, −1 passt zu keinem */ beet: number }[]; rede: string; bildText: string; aufgaben: GartenAufgabe[]; lob: string }
function garten(r: Zufall, niveau: Niveau): Garten {
  for (;;) {
    const [k, c, m] = r.mischen([2, 3, 4, 5])
    const beete = r.mischen<BeetMass>([
      { breit: k, lang: 1, kurz: c }, { breit: c, lang: 1, kurz: k }, { breit: m, lang: 1, kurz: 0 },
      ...(niveau === 'leicht' ? [] : [niveau === 'mittel' ? { breit: k, lang: 1, kurz: m } : { breit: 2, lang: 2, kurz: r.wahl([1, 3]) }]),
    ])
    const n = r.int(2, niveau === 'leicht' ? 6 : 9)
    const werte = beete.map((b) => flaecheWert(b, n)), sortiert = [...werte].sort((x, y) => y - x)
    if (new Set(beete.map(flaecheTerm)).size < beete.length || sortiert[0] - sortiert[1] < 2) continue
    if (beete.some((a, i) => beete.some((b, j) => j > i && gleicheFlaeche(a, b)))) continue
    const gross = werte.indexOf(sortiert[0]), g = beete[gross]
    /* Übrig bleiben typische Fehler: Klammer vergessen, Breite und Länge zusammengezählt */
    const falsch = [`${k}n+${c}`, ...(niveau === 'leicht' ? [] : [`n+${k + c}`])]
    if (falsch.some((t) => beete.some((b) => termGleich(t, flaecheTerm(b))))) continue
    const schilder = r.mischen([...beete.map((b, i) => ({ term: flaecheTerm(b), beet: i })), ...falsch.map((term) => ({ term, beet: -1 }))])
    const aufgaben: GartenAufgabe[] = [
      { art: 'stecken', text: `Stecke zu jedem Beet das Schild mit seiner Fläche. ${falsch.length === 1 ? 'Ein Schild bleibt' : 'Zwei Schilder bleiben'} übrig.`, tipp: '', hinweise: ['Lies bei einem Beet zuerst links die Breite ab. Welche Schilder beginnen mit dieser Zahl?', 'In der Klammer steht die ganze Länge, oben am Beet abgelesen.'], danach: 'Jedes Beet hat sein Schild.' },
      { art: 'groesstes', n, beet: gross, text: `Jetzt gilt n\u00a0=\u00a0${n}. Welches Beet ist am grössten? Tippe es an.`, tipp: `Setze ${n} in den Term jedes Beets ein und vergleiche.`, hinweise: ['Am Bild siehst du es nicht sicher, denn n ist nur gezeichnet.', `Rechne für jedes Beet zuerst die Länge mit n\u00a0=\u00a0${n}, danach mal die Breite.`], danach: `Für n\u00a0=\u00a0${n} ist das Beet ${flaecheTerm(g)} am grössten.` },
      ...(niveau === 'leicht' ? [] : [{ art: 'wert' as const, n, beet: gross, text: `Wie viele Quadratmeter hat das Beet ${flaecheTerm(g)} für n\u00a0=\u00a0${n}?`, tipp: 'Rechne zuerst aus, wie lang das Beet ist. Danach rechnest du mal die Breite.', hinweise: ['Welche Zahl kommt an die Stelle von n?', 'Zuerst die Länge ausrechnen, danach ⋅.'], danach: g.kurz ? `${g.breit} ⋅ ${g.lang * n + g.kurz} = ${flaecheWert(g, n)}` : `${g.breit} ⋅ ${n} = ${flaecheWert(g, n)}` }]),
    ]
    return { beete, schilder, aufgaben, bildText: 'Ein Garten mit mehreren Beeten, darunter Schilder mit Termen', rede: `In diesem Garten gibt es ${beete.length} Beete. Auf den Schildern stehen Terme.`,
      lob: 'Merke dir: Fehlt die Klammer, wird nur ein Teil der Länge mal die Breite gerechnet.' }
  }
}

/* ═══════ Station «Rand oder Fläche?»: im Bild antippen, was gefragt ist, dann den Term schreiben ═══════ */
export interface RandAufgabe extends StandSchritt { /** zeigen: Rand oder Fläche antippen · term · zahl · satz: eigener Satz (schwer) */ art: 'zeigen' | 'term' | 'zahl' | 'satz'; wo: 'rand' | 'flaeche'; richtig: string }
export interface RandFlaeche { beet: BeetMass; rede: string; bildText: string; aufgaben: RandAufgabe[]; lob: string }
const RAND = [['baut einen Zaun um das ganze Beet', 'Wie viele Meter Zaun braucht es?'], ['legt Holzbalken um das ganze Beet', 'Wie viele Meter Holz braucht es?'], ['spannt eine Schnur um das ganze Beet', 'Wie viele Meter Schnur braucht es?']]
const INNEN = [['das ganze Beet mit einer Folie zu', 'Folie'], ['das ganze Beet mit einem Netz zu', 'Netz'], ['das ganze Beet mit Stroh zu', 'Stroh']]
function randFlaeche(r: Zufall, niveau: Niveau): RandFlaeche {
  const breit = r.int(2, 5)
  const beet: BeetMass = { breit, lang: 1, kurz: r.wahl([1, 2, 3, 4, 5].filter((x) => x !== breit)) }
  const [p, q] = r.mischen(NAMEN), rand = r.wahl(RAND), innen = r.wahl(INNEN)
  const [F, U] = [flaecheTerm(beet), randTerm(beet)]
  const zeigRand: RandAufgabe = { art: 'zeigen', wo: 'rand', richtig: '', text: `${p} ${rand[0]}. Worauf kommt es an? Tippe es im Bild an.`, tipp: 'Das liegt innen im Beet. Hier geht es um das, was rundherum liegt.', hinweise: ['Stell dir vor, du gehst dort entlang, wo es hinkommt.', 'Liegt es im Beet oder rundherum?'], danach: 'Das geht rundherum. Darum zählt der Rand.' }
  const termRand: RandAufgabe = { art: 'term', wo: 'rand', richtig: U, text: `${rand[1]} Schreibe als Term.`, tipp: 'Zähle alle vier Seiten zusammen: zweimal die Länge und zweimal die Breite.', hinweise: ['Wie viele Seiten hat das Beet? Welche sind gleich lang?', `Oben und unten liegt je einmal ${laengeTerm(beet)}. Dazu kommen links und rechts.`], danach: `Zweimal ${laengeTerm(beet)} und zweimal ${breit}: zusammen ${U} Meter.` }
  const zeigInnen: RandAufgabe = { art: 'zeigen', wo: 'flaeche', richtig: '', text: `${q} deckt ${innen[0]}. Worauf kommt es an? Tippe es im Bild an.`, tipp: 'Das ist nur der Rand. Hier wird alles bedeckt, was innen liegt.', hinweise: ['Stell dir vor, wo es am Schluss überall liegt.', 'Liegt es nur aussen herum oder überall?'], danach: 'Das bedeckt alles. Darum zählt die Fläche.' }
  const termInnen: RandAufgabe = { art: 'term', wo: 'flaeche', richtig: F, text: `Wie viele Quadratmeter ${innen[1]} braucht es? Schreibe als Term.`, tipp: 'Für die Fläche rechnest du Breite mal ganze Länge.', hinweise: ['Wie viele Reihen hat das Beet, und wie lang ist eine Reihe?', 'Die ganze Länge gehört in eine Klammer.'], danach: `Breite mal Länge: ${F} Quadratmeter.` }
  const mehr: RandAufgabe = { art: 'zahl', wo: 'flaeche', richtig: String(breit), text: 'Das Beet wird 1 m länger. Um wie viele Quadratmeter wird die Fläche grösser?', tipp: 'Rechts kommt eine ganze Spalte dazu. Zähle ihre Felder.', hinweise: ['Wo kommt etwas dazu? Zeichne es in Gedanken.', 'In jeder Reihe kommt 1 Feld dazu.'], danach: `In jeder der ${breit} Reihen kommt 1 Feld dazu, also ${breit} Quadratmeter.` }
  const satz: RandAufgabe = { art: 'satz', wo: 'flaeche', richtig: '', text: `Jemand schreibt für die Fläche ${breit}n+${beet.kurz}. Erkläre kurz, was daran falsch ist.`, tipp: '', hinweise: [], danach: `Zum Vergleichen: Die ${beet.kurz} m gibt es in jeder der ${breit} Reihen, nicht nur einmal. Richtig ist ${F}.` }
  return { beet, bildText: 'Ein Beet mit seinem Rand. Links steht die Breite, oben die Länge in Metern.',
    aufgaben: [...(r.int(0, 1) ? [zeigRand, termRand, zeigInnen, termInnen] : [zeigInnen, termInnen, zeigRand, termRand]), ...(niveau === 'leicht' ? [] : [mehr]), ...(niveau === 'schwer' ? [satz] : [])],
    rede: 'An einem Beet kannst du zwei Dinge messen. Der Rand geht rundherum. Seine Länge heisst Umfang. Du misst ihn in Metern. Die Fläche liegt innen. Du misst sie in Quadratmetern.',
    lob: 'Merke dir: Beim Rand zählst du die vier Seiten zusammen. Bei der Fläche rechnest du Breite mal Länge.' }
}

/* ═══════ Schritt 2: Rechtecke zerlegen. Ein Beet teilen heisst: dieselbe Fläche als Summe schreiben, 4(n+3) = 4n+12 ═══════ */
/** Summe der beiden Teile: «4n+12» */
export const summeTerm = (b: BeetMass) => `${vielN(b.breit * b.lang)}+${b.breit * b.kurz}`
export type ZerlegBild =
  | { art: 'beet'; beet: BeetMass; /** Die Schnur ist noch frei */ schnur?: boolean; /** Hier ist geteilt */ luecke?: number; texte?: string[]; platz: number; reihen: number }
  /** Plan ohne Felder: Man kann nichts abzählen */
  | { art: 'plan'; links: string; oben: [string, string]; innen: [string, string] }
  /** Aufgabe ohne Zeichnung: Die Rechnung steht gross da, damit das Feld nicht leer wird */
  | { art: 'tafel'; text: string }
export interface ZerlegAufgabe extends StandSchritt {
  /** schnur: Beet teilen · zahlen: eine oder zwei Zahlen/Terme eintippen · klammer: Breite mal Länge · satz: eigener Satz */
  art: 'schnur' | 'zahlen' | 'klammer' | 'satz'
  bild: ZerlegBild
  /** Richtige Stellen der Schnur */
  stellen?: number[]
  schnurTipp?: string
  felder?: { vor: string; nach: string; richtig: string; /** Term ohne Klammer */ term?: boolean; /** typischer Fehler → Tipp */ falsch?: [string, string][] }[]
  mass?: BeetMass
  /** Nur diese Zahl vor der Klammer zählt */
  faktor?: number
}
export interface Zerlegen { rede: string; bildText: string; aufgaben: ZerlegAufgabe[]; lob: string }
const OHNE_KLAMMER: [string, string] = ['Rechne für jeden Teil Breite mal Länge.', 'Zähle danach die beiden Teile zusammen.']
/** Summe ohne Klammer schreiben, mit Tipps zu den typischen Fehlern */
const summeFeld = (b: BeetMass) => ({ vor: `${flaecheTerm(b)} =`, nach: '', richtig: summeTerm(b), term: true, falsch: [[`${vielN(b.breit * b.lang)}+${b.kurz}`, `Auch der graue Teil hat ${b.breit} Reihen. Rechne ihn mal die Breite.`], [`${vielN(b.lang)}+${b.breit * b.kurz}`, `Auch der türkise Teil hat ${b.breit} Reihen.`], [`${b.breit * b.lang + b.breit * b.kurz}n`, 'Teile mit n und Zahlen kannst du nicht zu einem Teil zusammenzählen.']] as [string, string][] })
function teilen(r: Zufall, niveau: Niveau): Zerlegen {
  const a: BeetMass = { breit: r.int(2, 5), lang: 1, kurz: 0 }
  a.kurz = r.wahl([2, 3, 4, 5, 6].filter((x) => x !== a.breit))
  const b: BeetMass = { breit: r.wahl([2, 3, 4, 5, 6].filter((x) => x !== a.breit)), lang: niveau === 'schwer' ? 2 : 1, kurz: 0 }
  b.kurz = r.wahl([2, 3, 4, 5].filter((x) => x !== b.breit && x !== a.kurz))
  const c: BeetMass = { breit: r.int(6, 9), lang: niveau === 'leicht' ? 1 : r.int(2, 3), kurz: r.int(3, 9) }
  const platz = Math.max(...[a, b].map((x) => x.lang * 3.6 + x.kurz)), reihen = Math.max(a.breit, b.breit)
  const bild = (x: BeetMass, rest: Partial<Extract<ZerlegBild, { art: 'beet' }>>): ZerlegBild => ({ art: 'beet', beet: x, platz, reihen, ...rest })
  const teile = (x: BeetMass) => [vielN(x.breit * x.lang), String(x.breit * x.kurz)]
  const aufgaben: ZerlegAufgabe[] = [
    { art: 'schnur', bild: bild(a, { schnur: true }), stellen: [0], schnurTipp: 'Im grauen Teil bleiben beide Stücke gemischt. Links soll nur Türkis liegen.', text: 'Teile das Beet mit der Schnur: links nur Türkis, rechts nur Grau.', tipp: '', hinweise: ['Wo hört der türkise Teil auf?', 'Die Schnur gehört genau zwischen die beiden Farben.'], danach: 'Jetzt sind es zwei Beete. Beide sind gleich breit.' },
    { art: 'zahlen', bild: bild(a, { luecke: 0 }), text: 'Wie gross ist jeder Teil?', tipp: '', hinweise: [`Beide Teile haben ${a.breit} Reihen.`, 'Rechne bei jedem Teil Breite mal Länge.'], danach: `Türkis: ${teile(a)[0]} Quadratmeter. Grau: ${a.breit} ⋅ ${a.kurz} = ${teile(a)[1]} Quadratmeter.`,
      felder: [{ vor: 'Türkis:', nach: 'm²', richtig: teile(a)[0], term: true, falsch: [['n', `Das ist nur eine Reihe. Es sind ${a.breit} Reihen.`]] }, { vor: 'Grau:', nach: 'm²', richtig: teile(a)[1], falsch: [[String(a.kurz), `Das ist nur eine Reihe. Es sind ${a.breit} Reihen.`], [String(a.breit + a.kurz), 'Du hast zusammengezählt. Rechne Breite mal Länge.']] }] },
    { art: 'zahlen', bild: bild(a, { luecke: 0, texte: teile(a) }), text: 'Schreibe die Fläche des ganzen Beets ohne Klammer.', tipp: 'Zähle die beiden Teile zusammen.', hinweise: ['Welche zwei Flächen gehören zum ganzen Beet?', 'Schreibe ein + zwischen die beiden Flächen.'], danach: `${flaecheTerm(a)} = ${summeTerm(a)}. Es ist dasselbe Beet.`, felder: [summeFeld(a)] },
    { art: 'zahlen', bild: bild(b, {}), text: 'Teile dieses Beet nur in Gedanken. Schreibe seine Fläche ohne Klammer.', tipp: 'Rechne zuerst den türkisen Teil, dann den grauen.', hinweise: OHNE_KLAMMER, danach: `${flaecheTerm(b)} = ${summeTerm(b)}`, felder: [summeFeld(b)] },
    ...(niveau === 'leicht' ? [] : [{ art: 'zahlen' as const, bild: { art: 'tafel' as const, text: flaecheTerm(c) }, text: `Jetzt ohne Bild: Schreibe ${flaecheTerm(c)} ohne Klammer.`, tipp: 'Die Zahl vor der Klammer gilt für beide Teile in der Klammer.', hinweise: ['Stell dir das Beet vor: Wie breit ist es, und welche zwei Teile hat es?', OHNE_KLAMMER[0]] , danach: `${flaecheTerm(c)} = ${summeTerm(c)}`, felder: [summeFeld(c)] }]),
  ]
  return { aufgaben, bildText: 'Ein Beet aus einem türkisen und einem grauen Teil, das du mit einer Schnur teilst',
    rede: 'Mit einer Schnur machst du aus einem Beet zwei. Die Fläche bleibt dabei gleich gross.', lob: 'Merke dir: Die Breite gilt für beide Teile. Darum rechnest du beide Teile mal die Breite.' }
}

/* ═══════ Station «Geschickt rechnen»: ein Beet aus Zahlen so teilen, dass man im Kopf rechnen kann ═══════ */
function geschickt(r: Zufall, niveau: Niveau): Zerlegen {
  const k = r.int(3, niveau === 'leicht' ? 6 : 9), l = r.int(12, 18), rest = l - 10
  const k2 = r.wahl([3, 4, 5, 6, 7, 8, 9].filter((x) => x !== k)), l2 = r.wahl([12, 13, 14, 15, 16, 17, 18].filter((x) => x !== l))
  const k3 = r.wahl([4, 5, 6, 7, 8, 9].filter((x) => x !== k && x !== k2)), l3 = r.wahl([19, 29, 39])
  const b: BeetMass = { breit: k, lang: 0, kurz: l }
  const bild = (x: Partial<Extract<ZerlegBild, { art: 'beet' }>>): ZerlegBild => ({ art: 'beet', beet: b, platz: l, reihen: k, ...x })
  const teile = [String(k * 10), String(k * rest)]
  const aufgaben: ZerlegAufgabe[] = [
    { art: 'schnur', bild: bild({ schnur: true }), stellen: [10, rest], schnurTipp: 'So kannst du auch teilen. Es geht aber einfacher: Mit welcher Länge rechnest du am leichtesten mal?', text: `Dieses Beet ist ${k} m breit und ${l} m lang. Teile es so, dass du leicht im Kopf rechnen kannst.`, tipp: '', hinweise: ['Mit welcher runden Zahl rechnest du am leichtesten mal?', 'Schau beim Ziehen auf die beiden Längen oben.'], danach: `Aus ${l} m werden 10 m und ${rest} m.` },
    { art: 'zahlen', bild: bild({ luecke: 10 }), text: 'Wie viele Quadratmeter hat jeder Teil?', tipp: '', hinweise: ['Jeder Teil ist gleich breit wie das ganze Beet.', 'Rechne bei jedem Teil Breite mal Länge.'], danach: `${k} ⋅ 10 = ${teile[0]} und ${k} ⋅ ${rest} = ${teile[1]}`, felder: [{ vor: 'Links:', nach: 'm²', richtig: teile[0] }, { vor: 'Rechts:', nach: 'm²', richtig: teile[1] }] },
    { art: 'zahlen', bild: bild({ luecke: 10, texte: teile }), text: 'Wie gross ist das ganze Beet?', tipp: 'Zähle die beiden Teile zusammen.', hinweise: ['Was musst du mit den beiden Teilen machen?', 'Zusammen ergeben sie wieder das ganze Beet.'], danach: `${k} ⋅ ${l} = ${teile[0]} + ${teile[1]} = ${k * l}`, felder: [{ vor: `${k} ⋅ ${l} =`, nach: 'm²', richtig: String(k * l) }] },
    { art: 'zahlen', bild: { art: 'tafel', text: `${k2} ⋅ ${l2}` }, text: 'Rechne gleich im Kopf, jetzt ohne Bild.', tipp: `Teile die ${l2} in 10 und den Rest. Rechne beide Teile mal ${k2}.`, hinweise: [`Wie kannst du die ${l2} teilen?`, 'Rechne zuerst mal 10, danach mal den Rest.'], danach: `${k2} ⋅ ${l2} = ${k2 * 10} + ${k2 * (l2 - 10)} = ${k2 * l2}`, felder: [{ vor: `${k2} ⋅ ${l2} =`, nach: '', richtig: String(k2 * l2), falsch: [[String(k2 * 10 + l2 - 10), `Auch der Rest wird mal ${k2} gerechnet.`]] }] },
    ...(niveau === 'leicht' ? [] : [{ art: 'zahlen' as const, bild: { art: 'tafel' as const, text: `${k3} ⋅ ${l3}` }, text: `Ein Beet ist ${k3} m breit und ${l3} m lang. Rechne zuerst mit ${l3 + 1} m. Um wie viel ist das zu gross? Wie gross ist das Beet wirklich?`, tipp: '', hinweise: [`Wie viele Felder sind in der Spalte, die du zu viel hast?`, `Eine Spalte hat so viele Felder, wie das Beet breit ist.`], danach: `${k3} ⋅ ${l3} = ${k3 * (l3 + 1)} − ${k3} = ${k3 * l3}`,
      felder: [{ vor: 'Zu gross um:', nach: 'm²', richtig: String(k3), falsch: [['1', 'Die Länge ist um 1 m zu gross. Das ist aber eine ganze Spalte.']] as [string, string][] }, { vor: `${k3} ⋅ ${l3} =`, nach: 'm²', richtig: String(k3 * l3), falsch: [[String(k3 * (l3 + 1) - 1), 'Du hast nur 1 Feld weggenommen. Es ist eine ganze Spalte.'], [String(k3 * (l3 + 1)), `Das ist die Fläche für ${l3 + 1} m. Nimm noch weg, was zu viel ist.`]] as [string, string][] }] }]),
  ]
  return { aufgaben, bildText: 'Ein grosses Beet aus einzelnen Quadratmetern, das du mit einer Schnur teilst',
    rede: 'Das Teilen hilft dir auch beim Kopfrechnen. Du machst aus einer schwierigen Rechnung zwei leichte.', lob: 'Merke dir: Du darfst eine Zahl teilen. Danach rechnest du jeden Teil mal und zählst zusammen.' }
}

/* ═══════ Station «Der unfertige Plan»: aus den Flächen auf Breite und Länge schliessen ═══════ */
function plan(r: Zufall, niveau: Niveau): Zerlegen {
  const [k, k2, k3] = r.mischen([2, 3, 4, 5, 6, 7])
  const mass = (breit: number, lang: number): BeetMass => ({ breit, lang, kurz: r.wahl([2, 3, 4, 5, 6, 7].filter((x) => x !== breit)) })
  const a = mass(k, 1), b = mass(k2, niveau === 'schwer' ? r.int(2, 3) : 1)
  const p = (x: BeetMass, links: string, rechts: string): ZerlegBild => ({ art: 'plan', links, oben: [vielN(x.lang), rechts], innen: [vielN(x.breit * x.lang), String(x.breit * x.kurz)] })
  /* Dieselbe Fläche, zwei verschiedene Rechtecke: 6n+12 ist 6(n+2) und 3(2n+4) */
  const gross: BeetMass = { breit: r.wahl([4, 6, 8]), lang: 1, kurz: r.int(2, 5) }, halb: BeetMass = { breit: gross.breit / 2, lang: 2, kurz: gross.kurz * 2 }
  const s = { breit: k3, lang: 1, kurz: r.wahl([2, 3, 4, 5].filter((x) => x !== k3)) }
  const aufgaben: ZerlegAufgabe[] = [
    { art: 'zahlen', bild: p(a, '?', '?'), text: 'Wie breit ist das Beet?', tipp: `Der türkise Teil ist n m lang und ${vielN(a.breit)} m² gross. Wie viele Reihen sind das?`, hinweise: ['Welcher Teil hilft dir? Bei einem kennst du Länge und Fläche.', 'Breite mal n ergibt die Fläche des türkisen Teils.'], danach: `Türkis: ${a.breit} mal n ergibt ${vielN(a.breit)}. Das Beet ist ${a.breit} m breit.`, felder: [{ vor: 'Breite:', nach: 'm', richtig: String(a.breit) }] },
    { art: 'zahlen', bild: p(a, String(a.breit), '?'), text: 'Wie lang ist der graue Teil?', tipp: `Der graue Teil hat auch ${a.breit} Reihen. Zusammen sind es ${a.breit * a.kurz} m².`, hinweise: ['Wie breit ist der graue Teil?', 'Überlege: Breite mal welche Zahl ergibt die graue Fläche?'], danach: `${a.breit * a.kurz} ÷ ${a.breit} = ${a.kurz}. Der graue Teil ist ${a.kurz} m lang.`, felder: [{ vor: 'Länge:', nach: 'm', richtig: String(a.kurz), falsch: [[String(a.breit * a.kurz - a.breit), 'Du hast weggezählt. Zur Fläche gehört aber mal, also musst du teilen.']] }] },
    { art: 'klammer', mass: a, bild: p(a, String(a.breit), String(a.kurz)), text: 'Schreibe die Fläche des ganzen Beets als Breite mal Länge.', tipp: 'Zuerst kommt die Breite, dann die ganze Länge in einer Klammer.', hinweise: ['Wie lang ist das ganze Beet?', 'Die ganze Länge gehört in eine Klammer.'], danach: `${summeTerm(a)} = ${flaecheTerm(a)}` },
    { art: 'klammer', mass: b, bild: p(b, '?', '?'), text: `Dieses Beet ist ${summeTerm(b)} m² gross. Schreibe die Fläche als Breite mal Länge.`, tipp: 'Finde zuerst die Breite mit dem türkisen Teil, dann die fehlende Länge.', hinweise: ['Welche Zahl steckt in beiden Flächen als Breite?', 'Zuerst die Breite suchen, dann die graue Fläche durch die Breite teilen.'], danach: `${summeTerm(b)} = ${flaecheTerm(b)}` },
    ...(niveau === 'leicht' ? [] : [
      { art: 'klammer' as const, bild: { art: 'tafel' as const, text: summeTerm(gross) }, mass: gross, faktor: gross.breit, text: `Jetzt ohne Bild: Ein Beet ist ${summeTerm(gross)} m² gross und ${gross.breit} m breit. Schreibe seine Fläche als Breite mal Länge.`, tipp: `Beide Teile sind ${gross.breit} m breit. Teile beide Flächen durch ${gross.breit}.`, hinweise: ['Wie lang ist der Teil mit n, wie lang der andere?', 'Teile beide Flächen durch die Breite.'], danach: `${summeTerm(gross)} = ${flaecheTerm(gross)}` },
      { art: 'zahlen' as const, bild: { art: 'tafel' as const, text: summeTerm(gross) }, text: `Ein anderes Beet ist auch ${summeTerm(gross)} m² gross, aber nur ${halb.breit} m breit. Wie lang ist es?`, tipp: `Teile beide Flächen durch ${halb.breit}.`, hinweise: ['Das Beet ist halb so breit. Was passiert mit der Länge?', 'Jeder Teil muss länger werden, damit die Fläche gleich bleibt.'], danach: `${flaecheTerm(halb)} = ${flaecheTerm(gross)}. Beide Beete sind gleich gross.`, felder: [{ vor: 'Länge:', nach: 'm', richtig: laengeTerm(halb), term: true, falsch: [[laengeTerm(gross), 'So lang war das erste Beet. Dieses ist weniger breit.'], [`2n+${gross.kurz}`, 'Nicht nur der Teil mit n wird doppelt so lang.'], [`n+${halb.kurz}`, 'Auch der Teil mit n wird länger.']] as [string, string][] }] },
    ]),
    ...(niveau === 'schwer' ? [{ art: 'satz' as const, bild: { art: 'tafel' as const, text: `${flaecheTerm(s)} = ${vielN(s.breit)}+${s.kurz}` }, text: `Jemand schreibt: ${flaecheTerm(s)} = ${vielN(s.breit)}+${s.kurz}. Erkläre kurz mit einem Beet, was falsch ist.`, tipp: '', hinweise: [], danach: `Zum Vergleichen: Auch der Teil mit der Länge ${s.kurz} m hat ${s.breit} Reihen. Er ist ${s.breit * s.kurz} m² gross. Richtig ist ${summeTerm(s)}.` }] : []),
  ]
  return { aufgaben, bildText: 'Ein Plan von einem Beet mit zwei Teilen. In den Teilen stehen die Flächen.',
    rede: 'Auf diesem Plan stehen die Flächen der beiden Teile. Einige Masse fehlen noch. Du findest sie heraus.', lob: 'Merke dir: Kennst du die Summe, suchst du die gemeinsame Breite. Sie kommt vor die Klammer.' }
}

/* ═══════ Station «Beete zusammenschieben»: das passende graue Beet anlegen, dann als Breite mal Länge schreiben ═══════ */
export interface Stueck { breit: number; kurz: number }
export interface VerbindeAufgabe extends StandSchritt { art: 'fuegen' | 'klammer'; mass: BeetMass; /** false: ohne Bild */ bild: boolean; stuecke: Stueck[] }
export interface Verbinden { rede: string; bildText: string; aufgaben: VerbindeAufgabe[]; lob: string }
function verbinden(r: Zufall, niveau: Niveau): Verbinden {
  const runde = (k: number, c: number, lang: number): VerbindeAufgabe[] => {
    const mass: BeetMass = { breit: k, lang, kurz: c }
    /* Gleich viele Felder, aber gedreht · richtige Breite, aber zu lang · falsche Breite */
    const stuecke = r.mischen<Stueck>([{ breit: k, kurz: c }, { breit: c, kurz: k }, { breit: k, kurz: c + 1 }, { breit: k + 1 === c ? k + 2 : k + 1, kurz: c }])
    return [
      { art: 'fuegen', mass, bild: true, stuecke, text: `Schiebe ein graues Beet an das türkise. Zusammen soll es ein Rechteck mit ${summeTerm(mass)} m² geben.`, tipp: '', hinweise: ['Wie breit muss das graue Beet sein, damit ein Rechteck entsteht?', `Welche Fläche fehlt noch zum türkisen Teil? Schau auf den Term.`], danach: `Beide Beete sind ${k} m breit. Zusammen sind es ${summeTerm(mass)} m².` },
      { art: 'klammer', mass, bild: true, stuecke, text: 'Schreibe die Fläche des neuen Beets als Breite mal Länge.', tipp: 'Lies die Breite und die ganze Länge ab. Die Länge kommt in eine Klammer.', hinweise: ['Wie lang ist das neue Beet insgesamt?', 'Die Breite steht vor der Klammer, die ganze Länge darin.'], danach: `${summeTerm(mass)} = ${flaecheTerm(mass)}` },
    ]
  }
  const [k, k2] = r.mischen([2, 3, 4, 5])
  const c = r.wahl([2, 3, 4, 5].filter((x) => x !== k)), c2 = r.wahl([2, 3, 4, 5].filter((x) => x !== k2 && x !== c))
  const o: BeetMass = { breit: r.wahl([3, 5, 7]), lang: 1, kurz: r.int(3, 9) }
  const aufgaben: VerbindeAufgabe[] = [...runde(k, c, 1), ...runde(k2, c2, niveau === 'schwer' ? 2 : 1),
    ...(niveau === 'leicht' ? [] : [{ art: 'klammer' as const, mass: o, bild: false, stuecke: [], text: `Jetzt ohne Bild: Schreibe ${summeTerm(o)} als Breite mal Länge.`, tipp: 'Suche eine Breite, die zu beiden Flächen passt.', hinweise: ['Stell dir zwei Beete vor. Welche Breite passt zu beiden?', 'Durch welche Zahl kannst du beide Teile teilen?'], danach: `${summeTerm(o)} = ${flaecheTerm(o)}` }])]
  return { aufgaben, bildText: 'Ein türkises Beet, daneben Platz für ein graues Beet', rede: 'Jetzt machst du es umgekehrt. Aus zwei Beeten wird wieder ein einziges Rechteck.', lob: 'Merke dir: Zwei Beete passen zusammen, wenn sie gleich breit sind. Die gemeinsame Breite kommt vor die Klammer.' }
}
/** Rückmeldung zu «als Breite mal Länge». zaehlt = false: Der Wert stimmt, nur die Form nicht */
export function klammerTipp(text: string, b: BeetMass, sonst: string): { text: string; zaehlt: boolean } {
  if (termGleich(text, flaecheTerm(b))) return { text: 'Das ist gleich gross, aber noch nicht Breite mal Länge. Schreibe es mit einer Zahl vor der Klammer.', zaehlt: false }
  if (termGleich(text, `${b.breit}(${vielN(b.lang)}+${b.breit * b.kurz})`)) return { text: 'In der Klammer steht die Länge, nicht die Fläche. Wie lang ist der graue Teil?', zaehlt: true }
  if (termGleich(text, `${b.breit}(${vielN(b.breit * b.lang)}+${b.kurz})`)) return { text: 'In der Klammer steht die Länge, nicht die Fläche. Wie lang ist der türkise Teil?', zaehlt: true }
  return { text: sonst, zaehlt: true }
}

/* ═══════ Schritt 3: Zahlentricks erklären. Beutel = deine Zahl (n Kugeln, türkis), einzelne Kugeln = bekannte Zahlen (grau) ═══════ */
/** Eine Anweisung eines Tricks. «weg» = die gedachte Zahl abziehen */
export type TrickSchritt = { art: 'plus' | 'minus' | 'mal' | 'durch'; z: number } | { art: 'weg' }
/** Zwischenstand: a Beutel und b einzelne Kugeln */
export interface TrickStand { a: number; b: number }
const ZEICHEN = { plus: '+', minus: '−', mal: '⋅', durch: '÷' }
export const schrittKurz = (s: TrickSchritt) => (s.art === 'weg' ? '− deine Zahl' : `${ZEICHEN[s.art]} ${s.z}`)
export const schrittText = (s: TrickSchritt) => (s.art === 'plus' ? `Zähle ${s.z} dazu.` : s.art === 'minus' ? `Zähle ${s.z} weg.` : s.art === 'mal' ? `Rechne mal ${s.z}.` : s.art === 'durch' ? (s.z === 2 ? 'Halbiere.' : `Teile durch ${s.z}.`) : 'Zähle deine Zahl weg.')
export const trickSchritt = (x: TrickStand, s: TrickSchritt): TrickStand => (s.art === 'plus' ? { a: x.a, b: x.b + s.z } : s.art === 'minus' ? { a: x.a, b: x.b - s.z } : s.art === 'mal' ? { a: x.a * s.z, b: x.b * s.z } : s.art === 'durch' ? { a: x.a / s.z, b: x.b / s.z } : { a: x.a - 1, b: x.b })
/** Alle Zwischenstände, beginnend mit der gedachten Zahl */
export const trickStaende = (schritte: TrickSchritt[]): TrickStand[] => schritte.reduce((l, s) => [...l, trickSchritt(l[l.length - 1], s)], [{ a: 1, b: 0 }])
export const trickWert = (x: TrickStand, n: number) => Math.round((x.a * n + x.b) * 1000) / 1000
/** «2n+6», «n−1», «3» */
export function standTerm(x: TrickStand): string {
  const rund = (y: number) => String(Math.round(Math.abs(y) * 100) / 100)
  const n = x.a === 0 ? '' : `${x.a < 0 ? '−' : ''}${Math.abs(x.a) === 1 ? '' : rund(x.a)}n`
  if (x.b === 0) return n || '0'
  return n ? `${n}${x.b < 0 ? '−' : '+'}${rund(x.b)}` : `${x.b < 0 ? '−' : ''}${rund(x.b)}`
}

export interface TrickAufgabe extends StandSchritt {
  /** probe: eigene Zahl wählen und den Trick rechnen · zahl · term: Term zu einer Zeile · wahl · satz */
  art: 'probe' | 'zahl' | 'term' | 'wahl' | 'satz'
  /** So viele Zeilen der Tabelle zeigen schon ihren Term */
  terme?: number
  /** Zeile, um die es geht (leuchtet) */
  zeile?: number
  richtig?: string
  /** probe: nur eine Kommazahl zählt */
  komma?: boolean
  vor?: string
  falsch?: [string, string][]
  antworten?: { text: string; richtig?: boolean; tipp: string }[]
}
export interface Trick { schritte: TrickSchritt[]; rede: string; bildText: string; aufgaben: TrickAufgabe[]; lob: string }

/** Der Trick von Theorie und den ersten zwei Stationen: Am Schluss kommt immer c − d heraus */
export interface TrickMass { c: number; d: number; k: number }
function trickMass(r: Zufall, niveau: Niveau): TrickMass {
  const k = niveau === 'schwer' ? 3 : 2, c = r.int(3, niveau === 'leicht' ? 5 : niveau === 'mittel' ? 7 : 5)
  return { k, c, d: r.int(1, c - 2) }
}
export const immerGleich = ({ c, d, k }: TrickMass): TrickSchritt[] => [{ art: 'plus', z: c }, { art: 'mal', z: k }, { art: 'minus', z: k * d }, { art: 'durch', z: k }, { art: 'weg' }]
function ausprobieren(r: Zufall, niveau: Niveau): Trick {
  const m = trickMass(r, niveau), schritte = immerGleich(m), e = m.c - m.d, gross = r.int(3, 9) * 100
  const hinweise = ['Rechne Zeile für Zeile von oben nach unten.', `Schreibe dir nach jeder Zeile das Zwischenergebnis auf.`]
  const aufgaben: TrickAufgabe[] = [
    { art: 'probe', text: 'Denk dir eine Zahl von 1 bis 50. Rechne den Trick durch. Was kommt am Schluss heraus?', tipp: '', hinweise, danach: '' },
    { art: 'probe', text: 'Nimm jetzt eine ganz andere Zahl. Was kommt heraus?', tipp: '', hinweise, danach: '' },
    { art: 'wahl', text: 'Was fällt dir auf?', tipp: '', hinweise: ['Vergleiche deine beiden Ergebnisse.', 'Vergleiche sie auch mit den Zahlen, mit denen du begonnen hast.'], danach: `Beide Male kam ${e} heraus. Warum das so ist, siehst du in der nächsten Station.`,
      antworten: r.mischen([{ text: 'Das Ergebnis ist beide Male gleich.', richtig: true, tipp: '' }, { text: 'Es kommt meine Zahl wieder heraus.', tipp: 'Vergleiche das Ergebnis mit deiner Zahl oben in der Tabelle.' }, { text: 'Das Ergebnis ist doppelt so gross wie meine Zahl.', tipp: 'Verdopple deine Zahl und vergleiche mit dem Ergebnis.' }, { text: 'Eine grössere Zahl gibt ein grösseres Ergebnis.', tipp: 'Vergleiche die beiden Ergebnisse nochmals.' }]) },
    ...(niveau === 'leicht' ? [] : [{ art: 'probe' as const, komma: true, text: 'Klappt es auch mit einer Kommazahl? Wähle eine, zum Beispiel mit .5 am Schluss.', tipp: '', hinweise, danach: '' }]),
    { art: 'zahl', richtig: String(e), vor: 'Ergebnis:', text: `Was kommt wohl bei der Zahl ${gross} heraus?`, tipp: 'Schau dir die Ergebnisse von vorher an.', hinweise: ['Musst du überhaupt rechnen?', 'Was war bei allen Zahlen bisher gleich?'], danach: `Auch bei ${gross} kommt ${e} heraus.` },
  ]
  return { schritte, aufgaben, bildText: 'Eine Tabelle mit den Anweisungen des Tricks und den Zwischenergebnissen',
    rede: 'Hier ist ein neuer Zahlentrick. Du wählst selbst, mit welcher Zahl du beginnst.', lob: 'Merke dir: Beispiele zeigen, dass ein Trick klappen könnte. Sicher bist du erst mit einem Term.' }
}

/* ═══════ Station «Mit Beuteln legen»: jede Anweisung mit Beuteln und Kugeln nachlegen ═══════ */
export interface LegenAufgabe extends StandSchritt { art: 'legen' | 'zahl'; zeile: number; soll: TrickStand; /** So liegt es vorher */ start: TrickStand; richtig?: string }
export interface Legen { schritte: TrickSchritt[]; rede: string; bildText: string; aufgaben: LegenAufgabe[]; lob: string }
export const mengeText = (x: TrickStand) => [x.a ? (x.a === 1 ? '1 Beutel' : `${x.a} Beutel`) : '', x.b ? (x.b === 1 ? '1 Kugel' : `${x.b} Kugeln`) : ''].filter(Boolean).join(' und ') || 'nichts'
function legenBau(r: Zufall, niveau: Niveau): Legen {
  const m = trickMass(r, niveau), schritte = immerGleich(m), st = trickStaende(schritte), e = m.c - m.d
  const tipps = [['Was kommt dazu: ein Beutel oder einzelne Kugeln?', 'Der Beutel bleibt, wie er ist. Du legst nur einzelne Kugeln dazu.'], ['Was liegt jetzt alles auf dem Tisch?', 'Alles gehört dazu: die Beutel und die Kugeln.'], ['Welche Kugeln kannst du wegnehmen?', 'In die Beutel kannst du nicht hineinschauen. Nimm nur einzelne Kugeln weg.'], [`Verteile alles auf ${m.k} gleich grosse Haufen.`, 'Übrig bleibt nur ein Haufen, mit Beuteln und Kugeln.'], ['Wo steckt deine Zahl auf dem Tisch?', 'Deine Zahl ist im Beutel.']]
  const aufgaben: LegenAufgabe[] = [
    ...schritte.map((s, i): LegenAufgabe => ({ art: 'legen', zeile: i + 1, start: st[i], soll: st[i + 1], text: `${schrittText(s)} Zeige das auf dem Tisch.`, tipp: '', hinweise: tipps[i], danach: `Auf dem Tisch: ${mengeText(st[i + 1])}, also ${standTerm(st[i + 1])}.` })),
    { art: 'zahl', zeile: 5, start: st[5], soll: st[5], richtig: '0', text: 'Wie viele Beutel liegen am Schluss noch auf dem Tisch?', tipp: 'Zähle nur die Beutel, nicht die Kugeln.', hinweise: ['Schau auf den Tisch.', 'Ein Beutel ist türkis.'], danach: `Es liegt kein Beutel mehr da. Das Ergebnis hängt nicht von deiner Zahl ab. Darum kommt immer ${e} heraus.` },
  ]
  return { schritte, aufgaben, bildText: 'Ein Tisch mit einem türkisen Beutel. Darunter liegen Beutel und Kugeln zum Hinlegen.',
    rede: 'Warum klappt der Trick mit jeder Zahl? Im Beutel liegt deine Zahl. Du weisst nicht, wie viele Kugeln es sind. Es sind n Kugeln.', lob: 'Merke dir: Der Beutel steht für jede mögliche Zahl. Was mit dem Beutel klappt, klappt immer.' }
}

/* ═══════ Station «Gedanken lesen»: Term für jede Zeile, dann aus dem Ergebnis auf die Zahl schliessen ═══════ */
function gedankenLesen(r: Zufall, niveau: Niveau): Trick {
  const a = r.int(2, 6), k = niveau === 'leicht' ? 2 : r.int(3, 4), u = r.int(1, 5)
  /* leicht: n+a · mittel: k·n+u · schwer: Klammer mal gerade Zahl, dann halbieren */
  const schritte: TrickSchritt[] = niveau === 'leicht' ? [{ art: 'mal', z: 2 }, { art: 'plus', z: 2 * a }, { art: 'durch', z: 2 }]
    : niveau === 'mittel' ? [{ art: 'plus', z: a + u }, { art: 'mal', z: k }, { art: 'minus', z: k * a }] : [{ art: 'plus', z: a }, { art: 'mal', z: 2 * k }, { art: 'durch', z: 2 }, { art: 'plus', z: u }]
  const st = trickStaende(schritte), ende = st[st.length - 1]
  const [p, q] = r.mischen(NAMEN), [n1, n2] = r.mischen([6, 7, 8, 9, 11, 12, 13, 14, 15])
  const fragen = (name: string, n: number, erst: boolean): TrickAufgabe => ({ art: 'zahl', terme: st.length, richtig: String(n), vor: 'Zahl:', text: `${name} hat mit einer geheimen Zahl gerechnet. Das Ergebnis ist ${trickWert(ende, n)}. Welche Zahl war es?`, tipp: `Das Ergebnis ist ${standTerm(ende)}. ${ende.a === 1 ? `Was musst du also mit ${trickWert(ende, n)} machen?` : 'Gehe rückwärts: zuerst die einzelne Zahl weg, dann teilen.'}`,
    hinweise: erst ? ['Der letzte Term sagt, was mit der Zahl passiert ist.', 'Rechne vom Ergebnis aus rückwärts.'] : ['Brauchst du den ganzen Trick? Oder reicht der letzte Term?', 'Mache den letzten Term rückwärts.'],
    danach: ende.a === 1 ? `${trickWert(ende, n)} − ${ende.b} = ${n}` : `${trickWert(ende, n)} − ${ende.b} = ${ende.a * n}, und ${ende.a * n} ÷ ${ende.a} = ${n}` })
  const zeile = (s: TrickSchritt, i: number): TrickAufgabe => {
    const vor = st[i], nach = st[i + 1]
    const falsch: [string, string][] = s.art === 'mal' && vor.b ? [[standTerm({ a: vor.a * s.z, b: vor.b }), `Alles wird mal ${s.z} gerechnet, auch die ${vor.b}.`], [standTerm({ a: vor.a, b: vor.b * s.z }), `Alles wird mal ${s.z} gerechnet, auch der Teil mit n.`]]
      : s.art === 'durch' ? [[standTerm({ a: vor.a / s.z, b: vor.b }), `Alles wird geteilt, auch die ${vor.b}.`], [standTerm({ a: vor.a, b: vor.b / s.z }), 'Alles wird geteilt, auch der Teil mit n.']] : s.art === 'plus' ? [[`${vor.a + s.z}n`, 'Die Zahl kommt dazu. Sie gehört nicht zum Teil mit n.']] : []
    return { art: 'term', terme: i + 1, zeile: i + 1, richtig: standTerm(nach), vor: 'Term:', falsch, text: `${schrittText(s)} Wie heisst der Term jetzt?`, tipp: `Vorher war es ${standTerm(vor)}. Mache damit, was in der Anweisung steht.`,
      hinweise: s.art === 'mal' || s.art === 'durch' ? ['Stell dir Beutel und Kugeln vor. Was passiert mit ihnen?', 'Die Anweisung gilt für alles, was auf dem Tisch liegt.'] : ['Ändert sich die Zahl der Beutel oder die der Kugeln?', 'Der Teil mit n bleibt gleich.'], danach: `${schrittText(s)} → ${standTerm(nach)}` }
  }
  const aufgaben: TrickAufgabe[] = [...schritte.map(zeile), fragen(p, n1, true), fragen(q, n2, false),
    ...(niveau === 'schwer' ? [{ art: 'satz' as const, terme: st.length, text: 'Erkläre in einem Satz, wie du die geheime Zahl so schnell findest.', tipp: '', hinweise: [], danach: `Zum Vergleichen: Am Schluss ist das Ergebnis immer ${standTerm(ende)}. Ich zähle ${ende.b} weg und teile durch ${ende.a}.` }] : [])]
  return { schritte, aufgaben, bildText: 'Eine Tabelle mit den Anweisungen des Tricks und den Termen dazu', rede: 'Mit diesem Trick kannst du Gedanken lesen. Schreibe zuerst zu jeder Zeile den Term.', lob: 'Merke dir: Der letzte Term verrät dir den kürzesten Weg zurück zur geheimen Zahl.' }
}

/* ═══════ Station «Einen Trick bauen»: Anweisungen in eine Reihenfolge ziehen, bis das Ziel stimmt ═══════ */
export interface BauAufgabe extends StandSchritt { art: 'bauen' | 'luecke' | 'satz'; karten: TrickSchritt[]; ziel?: TrickStand; /** eine richtige Reihenfolge */ loesung?: number[]; /** luecke: Diese Zeile fehlt */ fehlt?: number; richtig?: string }
export interface TrickBau { rede: string; bildText: string; aufgaben: BauAufgabe[]; lob: string }
/** Stand am Schluss für eine Reihenfolge der Karten */
export const trickEnde = (karten: TrickSchritt[], folge: number[]) => trickStaende(folge.map((i) => karten[i])).at(-1)!
export const gleicherStand = (x: TrickStand, y: TrickStand) => Math.abs(x.a - y.a) < 1e-9 && Math.abs(x.b - y.b) < 1e-9
function trickBau(r: Zufall, niveau: Niveau): TrickBau {
  const [a, a2, a3] = r.mischen([2, 3, 4, 5, 6, 7]), k = niveau === 'leicht' ? 2 : r.int(2, 3), k2 = niveau === 'schwer' ? 3 : 2
  /** Karten so mischen, dass die Reihenfolge im Vorrat noch nicht stimmt */
  const misch = (echte: TrickSchritt[], ziel: TrickStand) => {
    for (;;) { const p = r.mischen(echte.map((_, i) => i)), karten = p.map((i) => echte[i]); if (!gleicherStand(trickEnde(karten, karten.map((_, i) => i)), ziel)) return { karten, loesung: echte.map((_, i) => p.indexOf(i)) } }
  }
  const z1: TrickStand = { a: 1, b: 0 }, z2: TrickStand = { a: 0, b: a2 }
  const A = misch([{ art: 'plus', z: a }, { art: 'mal', z: k }, { art: 'minus', z: k * a }, { art: 'durch', z: k }], z1)
  const B = misch([{ art: 'mal', z: k2 }, { art: 'plus', z: k2 * a2 }, { art: 'durch', z: k2 }, { art: 'weg' }], z2)
  const L: TrickSchritt[] = [{ art: 'plus', z: a3 }, { art: 'mal', z: 2 }, { art: 'minus', z: 2 * a3 }, { art: 'durch', z: 2 }]
  const aufgaben: BauAufgabe[] = [
    { art: 'bauen', ...A, ziel: z1, text: 'Baue einen Trick, bei dem am Schluss wieder die gedachte Zahl herauskommt. Benutze alle vier Karten.', tipp: '', hinweise: ['Welche Anweisungen heben einander auf?', 'Achte darauf, was zwischen + und − mit den Kugeln passiert.'], danach: 'Dein Trick klappt mit jeder Zahl: Am Schluss bleibt n.' },
    { art: 'luecke', karten: L, fehlt: 2, richtig: String(2 * a3), text: 'Hier fehlt eine Zahl. Am Schluss soll wieder die gedachte Zahl herauskommen.', tipp: `Nach dem Verdoppeln sind aus den ${a3} Kugeln mehr geworden. Wie viele müssen weg?`, hinweise: ['Wie viele einzelne Kugeln liegen da, bevor du wegzählst?', 'Alle einzelnen Kugeln müssen verschwinden.'], danach: `n+${a3} wird zu ${standTerm({ a: 2, b: 2 * a3 })}. Darum müssen ${2 * a3} weg.` },
    ...(niveau === 'leicht' ? [] : [{ art: 'bauen' as const, ...B, ziel: z2, text: `Baue einen Trick, bei dem am Schluss immer ${a2} herauskommt. Benutze alle vier Karten.`, tipp: '', hinweise: ['Was muss mit dem Beutel passieren, damit das Ergebnis immer gleich ist?', 'Am Schluss darf nur 1 Beutel da sein, damit du ihn wegzählen kannst.'], danach: `Am Schluss ist kein n mehr da. Es bleibt immer ${a2}.` }]),
    ...(niveau === 'schwer' ? [{ art: 'satz' as const, karten: B.loesung.map((i) => B.karten[i]), text: `Jemand sagt: «Dieser Trick klappt nur bei kleinen Zahlen.» Was antwortest du?`, tipp: '', hinweise: [], danach: `Zum Vergleichen: Der Trick klappt mit jeder Zahl. Am Schluss ist kein n mehr im Term, es bleibt immer ${a2}.` }] : []),
  ]
  return { aufgaben, bildText: 'Karten mit Anweisungen und vier leere Zeilen für deinen Trick', rede: 'Jetzt erfindest du selbst einen Trick. Ziehe die Karten in die richtige Reihenfolge.', lob: 'Merke dir: Mit dem Term kannst du einen Trick planen, bevor du ihn jemandem zeigst.' }
}

interface Bauplan { id: string; titel: string; bau: (r: Zufall, n: Niveau) => Pick<Station, 'beet' | 'garten' | 'randFlaeche' | 'zerlegen' | 'verbinden' | 'trick' | 'legenTisch' | 'trickBau' | 'beweis'> }
const STATIONEN_1: Bauplan[] = [
  { id: 'f1', titel: 'Ein Beet abstecken', bau: (r, n) => ({ beet: abstecken(r, n) }) },
  { id: 'f2', titel: 'Vom Term zum Beet', bau: (r, n) => ({ beet: termZumBeet(r, n) }) },
  { id: 'f3', titel: 'Schilder stecken', bau: (r, n) => ({ garten: garten(r, n) }) },
  { id: 'f4', titel: 'Rand oder Fläche?', bau: (r, n) => ({ randFlaeche: randFlaeche(r, n) }) },
]
const STATIONEN_2: Bauplan[] = [
  { id: 'h1', titel: 'Das Beet teilen', bau: (r, n) => ({ zerlegen: teilen(r, n) }) },
  { id: 'h2', titel: 'Beete zusammenschieben', bau: (r, n) => ({ verbinden: verbinden(r, n) }) },
  { id: 'h3', titel: 'Geschickt rechnen', bau: (r, n) => ({ zerlegen: geschickt(r, n) }) },
  { id: 'h4', titel: 'Der unfertige Plan', bau: (r, n) => ({ zerlegen: plan(r, n) }) },
]
const STATIONEN_3: Bauplan[] = [
  { id: 't1', titel: 'Den Trick ausprobieren', bau: (r, n) => ({ trick: ausprobieren(r, n) }) },
  { id: 't2', titel: 'Mit Beuteln legen', bau: (r, n) => ({ legenTisch: legenBau(r, n) }) },
  { id: 't3', titel: 'Gedanken lesen', bau: (r, n) => ({ trick: gedankenLesen(r, n) }) },
  { id: 't4', titel: 'Einen Trick bauen', bau: (r, n) => ({ trickBau: trickBau(r, n) }) },
]
/** Schritte der Lektion 5, soweit sie schon stehen */
export function lektion5Niveau(niveau: Niveau, kind: string, seeds: Seeds = {}): Schritt[] {
  const stationen = (plan: Bauplan[], lernziel: string): Station[] => plan.map((s) => ({ id: s.id, titel: s.titel, lernziel, ...s.bau(zufall(hash(`${kind}|l5-${s.id === 't2' ? 't1' : s.id}-${niveau}|${seeds[s.id] ?? 1}`)), niveau) }))
  return [
    { id: 'schritt-1', lernziel: 'tv-5-6', titel: 'Flächen als Term', stationen: stationen(STATIONEN_1, 'tv-5-6'),
      zusammenfassung: ['Die Fläche eines Rechtecks ist Breite mal Länge, auch wenn die Länge n unbekannt ist.', 'Besteht die Länge aus zwei Teilen, kommt sie in eine Klammer: 3(n+2).'] },
    { id: 'schritt-2', lernziel: 'tv-5-2', titel: 'Rechtecke zerlegen', stationen: stationen(STATIONEN_2, 'tv-5-2'),
      zusammenfassung: ['Teilst du ein Rechteck, bleibt die Fläche gleich: 4(n+3) = 4n+12.', 'Die Breite gilt für beide Teile. Umgekehrt kommt die gemeinsame Breite vor die Klammer.'] },
    { id: 'schritt-3', lernziel: 'tv-7-7', titel: 'Zahlentricks erklären', stationen: stationen(STATIONEN_3, 'tv-7-7'),
      zusammenfassung: ['Nenne die gedachte Zahl n und schreibe zu jeder Anweisung den Term.', 'Der letzte Term zeigt, warum der Trick mit jeder Zahl klappt.'] },
    ...(niveau === 'leicht' ? [] : [{ id: 'schritt-4', lernziel: 'tv-7-1', titel: 'Stimmt das immer?', stationen: stationen(STATIONEN_4, 'tv-7-1'),
      zusammenfassung: ['Ein einziges Gegenbeispiel widerlegt eine Behauptung.', 'Mit einem Term beweist du sie für alle Zahlen: 3n+3 = 3(n+1) ist immer durch 3 teilbar.'] }]),
  ]
}
/** Lernkontrolle: Jeder Platz in der Klasse beginnt mit einem eigenen Beet */
export function kontrolleL5(niveau: Niveau, kind: string, samen = 1, platz?: number, klasse?: string): KontrollAufgabe[] {
  const wurzel = platz !== undefined && klasse ? `klasse-${klasse}` : kind
  const start = hash(`${wurzel}#kontrolle5#${samen}`)
  const erstes = zufall(hash(`${wurzel}|mischen5|${samen}`)).mischen([...KONTROLL_BEETE])[(start + (platz ?? 0)) % KONTROLL_BEETE.length]
  return kontrolleBauenL5(zufall(hash(`${kind}|${platz}|kontrolle5|${erstes.breit}-${erstes.kurz}|${samen}`)), niveau, erstes)
}

/* Jeder Platz in der Klasse bekommt pro Station eine eigene Aufgabe (wie in Lektion 4) */
const CACHE = new Map<string, Record<string, number[]>>()
export function seedsFuerPlatzL5(niveau: Niveau, klasse: string, platz: number): Seeds {
  const ck = `${niveau}|${klasse}`
  let liste = CACHE.get(ck)
  if (!liste) {
    liste = {}
    const start = hash(`platz5|${klasse}|${niveau}`) % 100000
    const kind = klassenKind(klasse)
    const gesehen: Record<string, Set<string>> = {}
    const ids = lektion5Niveau(niveau, kind).flatMap((s) => s.stationen.map((st) => st.id))
    for (let i = 0; i < 900 && ids.some((id) => (liste![id]?.length ?? 0) < PLATZ_MAX); i++) {
      const samen = start + i + 1
      for (const s of lektion5Niveau(niveau, kind, Object.fromEntries(ids.map((id) => [id, samen])))) for (const st of s.stationen) {
        const g = (gesehen[st.id] ??= new Set()), l = (liste[st.id] ??= []), schluessel = JSON.stringify(st)
        if (l.length >= PLATZ_MAX || g.has(schluessel)) continue
        g.add(schluessel); l.push(samen)
      }
    }
    CACHE.set(ck, liste)
  }
  return Object.fromEntries(Object.entries(liste).map(([id, l]) => [id, l[platz % l.length]]))
}
