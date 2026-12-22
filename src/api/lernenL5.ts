/* Lektion 5 «Rechtecke und Zahlentricks» (1. Sek). Schritt 1: Gartenbeete. Die Fläche ist Breite mal Länge, auch wenn die Länge n unbekannt ist.
   n steht immer für eine Zahl (Meter). Türkis gehört zu n, Grau zu den Zahlen, wie in Lektion 3 und 4. Alle Zahlen hängen vom Kind ab. */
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

interface Bauplan { id: string; titel: string; bau: (r: Zufall, n: Niveau) => Pick<Station, 'beet' | 'garten' | 'randFlaeche'> }
const STATIONEN_1: Bauplan[] = [
  { id: 'f1', titel: 'Ein Beet abstecken', bau: (r, n) => ({ beet: abstecken(r, n) }) },
  { id: 'f2', titel: 'Vom Term zum Beet', bau: (r, n) => ({ beet: termZumBeet(r, n) }) },
  { id: 'f3', titel: 'Schilder stecken', bau: (r, n) => ({ garten: garten(r, n) }) },
  { id: 'f4', titel: 'Rand oder Fläche?', bau: (r, n) => ({ randFlaeche: randFlaeche(r, n) }) },
]
/** Schritte der Lektion 5, soweit sie schon stehen */
export function lektion5Niveau(niveau: Niveau, kind: string, seeds: Seeds = {}): Schritt[] {
  const stationen = (plan: Bauplan[], lernziel: string): Station[] => plan.map((s) => ({ id: s.id, titel: s.titel, lernziel, ...s.bau(zufall(hash(`${kind}|l5-${s.id}-${niveau}|${seeds[s.id] ?? 1}`)), niveau) }))
  return [
    { id: 'schritt-1', lernziel: 'tv-5-6', titel: 'Flächen als Term', stationen: stationen(STATIONEN_1, 'tv-5-6'),
      zusammenfassung: ['Die Fläche eines Rechtecks ist Breite mal Länge, auch wenn die Länge n unbekannt ist.', 'Besteht die Länge aus zwei Teilen, kommt sie in eine Klammer: 3(n+2).'] },
  ]
}
/** Die Lernkontrolle kommt, wenn alle Schritte stehen */
export const kontrolleL5 = (): KontrollAufgabe[] => []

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
