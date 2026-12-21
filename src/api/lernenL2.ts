/* Lektion 2 «Quadratische Muster» (1. Sek). Schritt 1: Quadrate weiterbauen und zählen (Lernziel tv-6-1).
   Figur n ist ein Quadrat aus Plättchen mit n Reihen zu je n Plättchen. Die Stationen sind Regel-Stationen im Aufbau von Lektion 1
   (Einstieg der Lehrperson, Eingabe im Bild, Führung, Übungsvorschlag). Alle Zahlen hängen vom Kind ab.
   In der Lektion gibt es keine Coins und keine Sterne, Hinweise sind gratis. */
import type { AufgabeTeil } from './types'
import { hash, zufall } from './plaettchen'
import { fuehre, klassenKind, mitErsatz, PLATZ_MAX, vierZahlen, type KontrollAufgabe, type Regel, type RegelAufgabe, type RegelEinstieg, type RegelLuecke, type Schritt, type Seeds, type Station } from './lernenL1'

type Niveau = 'leicht' | 'mittel' | 'schwer'
type Zufall = ReturnType<typeof zufall>

/* ---------- Bausteine ---------- */
/** Satzteile für eine Aufzählung von c Lücken: «…, …, … und …» */
const aufzaehlung = (c: number, vorn: string, ende = '.') => [vorn, ...Array.from({ length: c - 1 }, (_, i) => (i === c - 2 ? ' und ' : ', ')), ende]
const luecke = (richtig: number): RegelLuecke => ({ art: 'zahl', richtig: String(richtig) })
const wahlLuecke = (optionen: string[], richtig: string): RegelLuecke => ({ art: 'wahl', optionen, richtig })
const liste = (z: number[]) => z.join(', ')
const fuehren = (a: RegelAufgabe[], niveau: Niveau) => { if (niveau !== 'leicht') fuehre(a, niveau) }
const NAMEN = ['Ben', 'Mia', 'Lena', 'Noah', 'Jana', 'Luca', 'Sara', 'Timo']
const quadrate = (bis: number, anzahl = false) => ({ art: 'quadrat' as const, bis, anzahl })
const zahlenBild = (zahlen: (number | null)[]) => ({ art: 'zahlen' as const, reihen: [{ name: '', zahlen }] })

/** Nummern der Plättchen, die bei Figur f gegenüber Figur f − 1 neu sind: die rechte Spalte und die untere Reihe (Plättchen Nummer = Spalte ⋅ f + Zeile von unten) */
export const randPlaettchen = (f: number): number[] => [
  ...Array.from({ length: f }, (_, j) => (f - 1) * f + j),
  ...Array.from({ length: f - 1 }, (_, g) => g * f),
].sort((a, b) => a - b)

/** Vier verschiedene Antworten: die richtige und drei typische Fehler (gemischt) */
const vier = (r: Zufall, richtig: string, falsche: string[]) => r.mischen([richtig, ...falsche.slice(0, 3)])

/** Einstieg der Lehrperson (nur mittel und schwer): eine andere Reihe, bei der jedes Mal mehr dazukommt, ein Satz pro «Weiter».
 *  Es sind nie die Quadratzahlen der Aufgabe. */
function einstiegWachsend(r: Zufall, niveau: Niveau, art: 'regel' | 'weiter', saetze: (x: { reihe: number[]; dazu: number[]; text: string }) => string[]): RegelEinstieg | undefined {
  if (niveau === 'leicht') return undefined
  let d1 = r.int(2, 5)
  let s = r.int(1, 2)
  if (d1 === 3 && s === 2) { d1 = 4; s = 1 }
  const dazu = [d1, d1 + s, d1 + 2 * s]
  const reihe = [r.int(1, 6)]
  for (const x of dazu) reihe.push(reihe[reihe.length - 1] + x)
  return { art, reihe, e: s, dazu, saetze: saetze({ reihe, dazu, text: `${dazu[0]}, dann ${dazu[1]}, dann ${dazu[2]}` }) }
}
const SAETZE_WEITER = ({ reihe, dazu, text }: { reihe: number[]; dazu: number[]; text: string }) => [
  `Hier siehst du den Anfang einer anderen Reihe: ${liste(reihe.slice(0, 3))}.`,
  `Von Zahl zu Zahl kommen ${dazu[0]}, dann ${dazu[1]} dazu. Jedes Mal kommt mehr dazu.`,
  `Als Nächstes kommen ${dazu[2]} dazu: ${reihe[2]} + ${dazu[2]} = ${reihe[3]}. Alle Zuwächse: ${text}.`,
]

/** Station 1: Genau hinschauen. Das Kind zählt Reihen und Plättchen und rechnet Reihen ⋅ Plättchen pro Reihe. */
function genauHinschauen(r: Zufall, niveau: Niveau): Regel {
  const bis = r.int(3, 4)
  const figuren = Array.from({ length: bis }, (_, i) => i + 1)
  const teile = figuren.map((i) => (i === 1 ? 'Figur 1 hat ' : i === bis ? ` und Figur ${i} hat ` : `, Figur ${i} hat `))
  const q = bis + 1
  const m = niveau === 'leicht' ? r.int(5, 6) : niveau === 'mittel' ? r.int(6, 9) : r.int(8, 12)
  const wahlZahl = (richtig: number): RegelLuecke => ({ art: 'wahl', optionen: vierZahlen(r, richtig, [2 * q, q + 1, q * (q + 1), richtig - 1]), richtig: String(richtig) })
  const aufgaben: RegelAufgabe[] = [{
    teile: [...teile, ' Plättchen.'],
    luecken: figuren.map((i) => luecke(i * i)),
    tipp: 'Zähle die Reihen und die Plättchen in einer Reihe. Rechne Reihen ⋅ Plättchen pro Reihe.',
    hinweise: ['Zähle zuerst nur Figur 1.', 'Jede Figur hat so viele Reihen wie Plättchen in einer Reihe.'],
  }, {
    teile: [`Figur ${q} hat `, ' Reihen mit je ', ' Plättchen.'],
    luecken: niveau === 'leicht' ? [wahlZahl(q), wahlZahl(q)] : [luecke(q), luecke(q)],
    tipp: 'Schau, wie viele Reihen und wie viele Plättchen in einer Reihe die Figuren davor haben.',
    hinweise: ['Wie viele Reihen haben die Figuren davor? Wie viele Plättchen liegen in einer Reihe?', 'Die Zahl der Reihen und die Zahl der Plättchen in einer Reihe wachsen mit der Figurnummer.'],
  }, {
    teile: [`Figur ${m} hat `, ' Plättchen.'],
    luecken: [niveau === 'leicht' ? { art: 'wahl', optionen: vierZahlen(r, m * m, [2 * m, m * (m + 1), m * m - 1, (m - 1) * (m - 1)]), richtig: String(m * m) } : luecke(m * m)],
    tipp: `Figur ${m} hat ${m} Reihen mit je ${m} Plättchen.`,
    hinweise: ['Wie viele Reihen hat die Figur? Wie viele Plättchen liegen in einer Reihe?', 'Rechne Reihen ⋅ Plättchen pro Reihe.', `Rechne ${m} ⋅ ${m}.`],
  }, {
    teile: ['Die Plättchen einer Figur rechnest du so: ', '.'],
    luecken: [wahlLuecke(vier(r, 'Reihen ⋅ Plättchen pro Reihe', ['Reihen + Plättchen pro Reihe', 'Figurnummer ⋅ 2', 'Figurnummer + 3']), 'Reihen ⋅ Plättchen pro Reihe')],
    tipp: 'Denke an das, was du bei den ersten Figuren gezählt hast.',
    hinweise: ['Wie bist du von den Reihen zur Zahl der Plättchen gekommen?'],
  }]
  fuehren(aufgaben, niveau)
  return {
    bild: quadrate(bis),
    bildText: `Die ersten ${bis} Figuren aus Plättchen, jede ist ein Quadrat`,
    rede: 'Hier siehst du die ersten Figuren aus Plättchen. Jede Figur ist ein Quadrat.',
    auftrag: 'Zähle die Plättchen.',
    aufgaben,
    lob: 'Merke dir: Jede Figur hat so viele Reihen, wie ihre Nummer sagt. In jeder Reihe liegen genauso viele Plättchen.',
  }
}

/** Station 2: Was kommt dazu? Das Kind tippt den neuen Rand an und zählt ihn. */
function wasKommtDazu(r: Zufall, niveau: Niveau): Regel {
  const bis = r.int(4, 5)
  const f = r.int(3, 4)
  const q = niveau === 'leicht' ? r.int(5, 6) : niveau === 'mittel' ? r.int(5, 7) : r.int(7, 10)
  const aufgaben: RegelAufgabe[] = [{
    teile: [''],
    luecken: [],
    auftragText: `Tippe die Plättchen an, die von Figur ${f - 1} zu Figur ${f} neu dazukommen.`,
    antippen: { fig: f, richtig: randPlaettchen(f), fertigText: `Das ist der neue Rand von Figur ${f}.`, loesungText: 'Der neue Rand liegt unten und rechts. Die Ecke gehört zu beiden Seiten.' },
    tipp: 'Vergleiche die beiden Figuren: Neu sind die Plättchen, die in der Figur davor noch nicht da waren.',
    hinweise: [`Welche Plättchen von Figur ${f} gehören schon zu Figur ${f - 1}?`, 'Das kleinere Quadrat liegt oben links in der grösseren Figur.'],
  }, {
    teile: [`Von Figur ${f - 1} zu Figur ${f} kommen `, ' Plättchen dazu.'],
    luecken: [luecke(2 * f - 1)],
    tipp: 'Die Ecke gehört zur unteren Reihe und zur rechten Reihe. Zähle sie nur einmal.',
    hinweise: ['Zähle den neuen Rand: eine Reihe unten und eine Reihe rechts.', 'Die Ecke darf nur einmal gezählt werden.'],
  }, {
    teile: [`Von Figur ${q - 1} zu Figur ${q} kommen `, ' Plättchen dazu.'],
    luecken: [niveau === 'leicht' ? { art: 'wahl', optionen: vierZahlen(r, 2 * q - 1, [2 * q, q, q * q, 2 * q - 2]), richtig: String(2 * q - 1) } : luecke(2 * q - 1)],
    tipp: `Der neue Rand hat unten ${q} Plättchen. Rechts kommen weitere dazu, aber die Ecke zählt nur einmal.`,
    hinweise: ['Wie viele Plättchen liegen in der unteren Reihe der grösseren Figur?', 'Rechts kommen weitere Plättchen dazu. Die Ecke zählt nur einmal.'],
  }, {
    teile: ['Der neue Rand liegt ', '.'],
    luecken: [wahlLuecke(vier(r, 'unten und rechts, die Ecke zählt einmal', ['nur unten', 'nur rechts', 'unten und rechts, die Ecke zählt zweimal']), 'unten und rechts, die Ecke zählt einmal')],
    tipp: 'Schau, wo bei der grösseren Figur Plättchen dazugekommen sind.',
    hinweise: ['Wo sind bei der grösseren Figur Plättchen dazugekommen?'],
  }]
  fuehren(aufgaben, niveau)
  return {
    bild: quadrate(bis, true),
    bildText: `Die ersten ${bis} Quadrate aus Plättchen mit ihrer Plättchenzahl`,
    rede: 'Von Figur zu Figur kommen neue Plättchen dazu. Sie liegen am Rand.',
    auftrag: 'Finde den neuen Rand.',
    aufgaben,
    lob: 'Merke dir: Der neue Rand liegt unten und rechts. Die Ecke zählt nur einmal.',
  }
}

/** Station 3: Der Zuwachs wird immer grösser */
function zuwachsGroesser(r: Zufall, niveau: Niveau): Regel {
  const n = niveau === 'leicht' ? 5 : r.int(5, 7)
  const q = niveau === 'leicht' ? r.int(6, 8) : r.int(n + 2, n + 6)
  const quadrat = Array.from({ length: n }, (_, i) => (i + 1) * (i + 1))
  const aufgaben: RegelAufgabe[] = [{
    teile: aufzaehlung(n - 1, 'Von Figur zu Figur kommen ', ' dazu.'),
    luecken: Array.from({ length: n - 1 }, (_, i) => luecke(2 * (i + 1) + 1)),
    bogen: true,
    auftragText: 'Schreibe auf jeden Bogen, wie viel von Figur zu Figur dazukommt.',
    tipp: 'Rechne: eine Zahl − die Zahl davor.',
    hinweise: ['Nimm zwei Zahlen, die nebeneinander stehen.'],
  }, {
    teile: ['Der Zuwachs wird bei jeder Figur um ', ' grösser.'],
    luecken: [niveau === 'leicht' ? { art: 'wahl', optionen: vierZahlen(r, 2, [1, 3, 4, 5]), richtig: '2' } : luecke(2)],
    tipp: 'Vergleiche zwei Zuwächse, die nebeneinander stehen.',
    hinweise: ['Wie gross ist der erste Zuwachs? Wie gross ist der nächste?', 'Rechne: der spätere Zuwachs − der Zuwachs davor.'],
  }, {
    teile: [`Von Figur ${q - 1} zu Figur ${q} kommen `, ' dazu.'],
    luecken: [luecke(2 * q - 1)],
    tipp: 'Der Zuwachs wird bei jeder Figur um gleich viel grösser.',
    hinweise: ['Wie viel kommt beim letzten Sprung im Bild dazu? Wie oft wird der Zuwachs noch grösser?', 'Bei jeder Figur wird der Zuwachs um den gleichen Betrag grösser.'],
  }]
  fuehren(aufgaben, niveau)
  return {
    einstieg: einstiegWachsend(r, niveau, 'weiter', SAETZE_WEITER),
    bild: zahlenBild(quadrat),
    bildText: 'Die Plättchenzahlen der ersten Figuren als Zahlenreihe',
    rede: 'Die Zahlen sind die Plättchen der Figuren 1, 2, 3 und so weiter.',
    auftrag: 'Finde heraus, wie viel dazukommt.',
    aufgaben,
    lob: 'Merke dir: Bei den Quadraten kommt jedes Mal mehr dazu. Der Zuwachs wird bei jeder Figur um 2 grösser.',
  }
}

/** Station 4: Die Reihe weiterführen */
function reiheWeiter(r: Zufall, niveau: Niveau): Regel {
  const luecken = niveau === 'leicht' ? 2 : niveau === 'mittel' ? 3 : 4
  const laenge = 4 + luecken + r.int(0, 2)
  const leer = Array.from({ length: luecken }, (_, i) => laenge - luecken + i)
  const rueck = niveau === 'mittel' ? r.int(7, 9) : r.int(10, 12)
  const aufgaben: RegelAufgabe[] = [{
    teile: aufzaehlung(luecken, 'Die fehlenden Zahlen sind '),
    luecken: leer.map((i) => luecke((i + 1) * (i + 1))),
    imBild: leer,
    auftragText: 'Tippe die fehlenden Zahlen direkt in die Kästchen.',
    tipp: 'Von Zahl zu Zahl wird der Zuwachs jedes Mal um 2 grösser.',
    hinweise: ['Wie viel kommt zwischen den letzten beiden bekannten Zahlen dazu?', 'Es kommt jedes Mal 2 mehr dazu als beim Sprung davor.'],
  }, {
    teile: ['Die Zahl einer Figur rechnest du so: ', '.'],
    luecken: [wahlLuecke(vier(r, 'Figurnummer ⋅ Figurnummer', ['Figurnummer ⋅ 2', 'Figurnummer + 3', 'immer gleich viel dazuzählen']), 'Figurnummer ⋅ Figurnummer')],
    tipp: 'Denke an die Reihen und die Plättchen in einer Reihe.',
    hinweise: ['Wie hast du bei den Quadraten die Plättchen einer Figur gezählt?'],
  }]
  if (niveau !== 'leicht') aufgaben.push({
    teile: [`Eine Figur hat ${rueck * rueck} Plättchen. Das ist Figur `, '.'],
    luecken: [luecke(rueck)],
    tipp: 'Welche Zahl mit sich selbst multipliziert ergibt die Plättchenzahl?',
    hinweise: ['Die Figur ist ein Quadrat. Wie viele Reihen hat es?', 'Gesucht ist die Zahl, die mit sich selbst multipliziert die Plättchenzahl ergibt.'],
  })
  fuehren(aufgaben, niveau)
  const quadrat = Array.from({ length: laenge }, (_, i) => (i + 1) * (i + 1))
  return {
    einstieg: einstiegWachsend(r, niveau, 'weiter', SAETZE_WEITER),
    bild: zahlenBild(quadrat.map((z, i) => (leer.includes(i) ? null : z))),
    bildText: 'Eine Zahlenreihe, bei der die letzten Zahlen fehlen',
    rede: 'Die Zahlen sind die Plättchen der Figuren 1, 2, 3 und so weiter. Einige Zahlen fehlen.',
    auftrag: 'Führe die Reihe weiter.',
    aufgaben,
    lob: 'Merke dir: Du kommst auf zwei Arten zur nächsten Zahl: mit dem wachsenden Zuwachs oder mit Reihen ⋅ Plättchen pro Reihe.',
  }
}

/** Station 5: Wer hat recht? Drei typische Denkfehler, einer pro Kind */
function werHatRecht(r: Zufall, niveau: Niveau): Regel {
  const name = r.wahl(NAMEN)
  const q = niveau === 'leicht' ? r.int(5, 6) : niveau === 'mittel' ? r.int(5, 8) : r.int(7, 12)
  const variante = r.int(1, 3)
  const gleich = 'Der Zuwachs bleibt nicht gleich. Er wird bei jeder Figur grösser.'
  const echt: RegelAufgabe = { teile: [`Figur ${q} hat in Wahrheit `, ' Plättchen.'], luecken: [luecke(q * q)], tipp: `Figur ${q} hat ${q} Reihen mit je ${q} Plättchen.`, hinweise: ['Wie viele Reihen hat die Figur? Wie viele Plättchen liegen in einer Reihe?', 'Rechne Reihen ⋅ Plättchen pro Reihe.'] }
  let satz: string
  let richtigText: string
  let falsche: string[]
  let folge: RegelAufgabe = echt
  if (variante === 1) {
    satz = `${name} sagt: «Bei jeder neuen Figur kommen 3 Plättchen dazu. Figur ${q} hat darum ${1 + 3 * (q - 1)} Plättchen.»`
    richtigText = gleich
    falsche = ['Figur 1 hat nicht 1 Plättchen.', 'Der Zuwachs wird bei jeder Figur kleiner.', 'Bei jeder neuen Figur kommen 4 Plättchen dazu.']
  } else if (variante === 2) {
    satz = `${name} rechnet für Figur ${q}: ${q} + ${q} = ${2 * q}. «Das sind die Plättchen von Figur ${q}.»`
    richtigText = 'Reihen und Plättchen pro Reihe werden mal gerechnet, nicht plus.'
    falsche = [`Figur ${q} hat weniger als ${q} Reihen.`, 'Die Plättchen werden von Figur zu Figur immer weniger.', 'Es kommt jedes Mal gleich viel dazu, also stimmt es.']
  } else {
    satz = `${name} sagt: «Der neue Rand von Figur ${q} hat ${q} + ${q} = ${2 * q} Plättchen.»`
    richtigText = 'Die Ecke wurde doppelt gezählt.'
    falsche = ['Der neue Rand liegt nur unten.', `Der neue Rand hat mehr als ${2 * q} Plättchen.`, 'Zum Rand gehören alle Plättchen der Figur.']
    folge = { teile: ['Der neue Rand hat in Wahrheit ', ' Plättchen.'], luecken: [luecke(2 * q - 1)], tipp: 'Die Ecke gehört zur unteren Reihe und zur rechten Reihe. Zähle sie nur einmal.', hinweise: ['Wie viele Plättchen liegen in der unteren Reihe? Wie viele rechts?', 'Die Ecke darf nur einmal gezählt werden.'] }
  }
  const aufgaben: RegelAufgabe[] = [{
    teile: [`Was stimmt bei ${name} nicht? `, ''],
    luecken: [wahlLuecke(vier(r, richtigText, falsche), richtigText)],
    tipp: 'Prüfe die Rechnung genau. Was wurde falsch gezählt oder gerechnet?',
    hinweise: ['Zeichne dir die Figur vor. Stimmt die Rechnung mit dem Bild?'],
  }, folge]
  fuehren(aufgaben, niveau)
  return {
    einstieg: einstiegWachsend(r, niveau, 'weiter', SAETZE_WEITER),
    bild: quadrate(4, true),
    bildText: 'Die ersten vier Quadrate aus Plättchen mit ihrer Plättchenzahl',
    rede: satz,
    auftrag: `Prüfe, was bei ${name} nicht stimmt.`,
    aufgaben,
    lob: 'Merke dir: Bei den Quadraten wird der Zuwachs immer grösser. Die Plättchen rechnest du mit Reihen ⋅ Plättchen pro Reihe.',
  }
}

const ZUSAMMEN_1 = ['Jede Figur ist ein Quadrat: Reihen ⋅ Plättchen pro Reihe.', 'Der neue Rand wächst bei jeder Figur: 3, 5, 7, 9 …', 'Der Zuwachs wird jedes Mal um 2 grösser.']
const TITEL_1 = ['Genau hinschauen', 'Was kommt dazu?', 'Der Zuwachs wird immer grösser', 'Die Reihe weiterführen', 'Wer hat recht?']
const BAUER = [genauHinschauen, wasKommtDazu, zuwachsGroesser, reiheWeiter, werHatRecht]
function quadratRegel(nr: 1 | 2 | 3 | 4 | 5, kind: string, samen: number, niveau: Niveau): Regel {
  return BAUER[nr - 1](zufall(hash(`${kind}|l2-quadrat-${nr}-${niveau}|${samen}`)), niveau)
}
/** Eine Station von Schritt 1 (1 bis 5) */
export function quadratStation(nr: 1 | 2 | 3 | 4 | 5, kind: string, samen: number, niveau: Niveau): Station {
  return { id: `q${nr}`, titel: TITEL_1[nr - 1], lernziel: 'tv-6-1', regel: mitErsatz(quadratRegel(nr, kind, samen, niveau), (sm) => quadratRegel(nr, kind, sm, niveau), samen) }
}
/** Schritt 1 der Lektion 2: Quadrate weiterbauen und zählen */
export function quadratSchritt(kind: string, niveau: Niveau, seeds: Seeds): Schritt {
  return { id: 'schritt-1', lernziel: 'tv-6-1', titel: 'Quadrate weiterbauen und zählen', zusammenfassung: ZUSAMMEN_1, stationen: ([1, 2, 3, 4, 5] as const).map((n) => quadratStation(n, kind, seeds[`q${n}`] ?? 1, niveau)) }
}

/** Alle Schritte der Lektion 2 (bisher Schritt 1) */
export function lektion2Niveau(niveau: Niveau, kind: string, seeds: Seeds = {}): Schritt[] {
  return [quadratSchritt(kind, niveau, seeds)]
}

/* ---------- Lernkontrolle (Lernziel tv-6-1) ---------- */
const zahl = (frage: string, richtig: number, hinweise: string[]): AufgabeTeil => ({ frage, art: 'zahl', richtig: String(richtig), etikett: 'Plättchen:', hinweise })
const wahl = (frage: string, antworten: string[], richtig: string, hinweise: string[]): AufgabeTeil => ({ frage, art: 'wahl', antworten, richtig: String(antworten.indexOf(richtig)), hinweise })

/** Jeder Platz in der Klasse bekommt eigene Figurnummern: der Platz springt durch die Liste möglicher Paare */
function figurNummern(niveau: Niveau, samen: number, platz: number | undefined, klasse: string | undefined, kind: string): { m: number; q: number } {
  const [von, bis] = niveau === 'leicht' ? [5, 9] : niveau === 'mittel' ? [6, 12] : [8, 16]
  const paare: { m: number; q: number }[] = []
  for (let m = von; m <= bis; m++) for (let q = von; q <= bis; q++) if (m !== q) paare.push({ m, q })
  const wurzel = platz !== undefined && klasse ? `klasse-${klasse}` : kind
  return paare[(hash(`${wurzel}#kontrolle2#${samen}`) + (platz ?? 0) * 11) % paare.length]
}
/** Lernkontrolle: Plättchen einer Figur, neuer Rand und Verständnisfrage, in jedem Niveau */
export function kontrolleL2(niveau: Niveau, kind: string, samen = 1, platz?: number, klasse?: string): KontrollAufgabe[] {
  const { m, q } = figurNummern(niveau, samen, platz, klasse, kind)
  const r = zufall(hash(`${kind}|${platz}|kontrolle2|${m}|${q}|${samen}`))
  const wachs = 'Der Zuwachs wird bei jeder Figur grösser.'
  return [
    { id: 'k1', station: 'q1', lernziel: 'tv-6-1', titel: 'Wie viele Plättchen?', teile: [zahl(`Figur 1 hat 1 Plättchen, Figur 2 hat 4 und Figur 3 hat 9. Wie viele Plättchen hat Figur ${m}?`, m * m, ['Rechne Reihen ⋅ Plättchen pro Reihe.'])] },
    { id: 'k2', station: 'q2', lernziel: 'tv-6-1', titel: 'Der neue Rand', teile: [zahl(`Wie viele Plättchen kommen von Figur ${q - 1} zu Figur ${q} dazu?`, 2 * q - 1, ['Zähle den neuen Rand. Die Ecke zählt nur einmal.'])] },
    { id: 'k3', station: 'q3', lernziel: 'tv-6-1', titel: 'Der Zuwachs', teile: [wahl('Von Figur zu Figur kommen 3, 5, 7 und 9 Plättchen dazu. Was stimmt?', r.mischen([wachs, 'Es kommt jedes Mal gleich viel dazu.', 'Der Zuwachs wird bei jeder Figur kleiner.', 'Man kann es nicht sagen.']), wachs, ['Vergleiche die Zahlen, die dazukommen.'])] },
  ]
}

/* ---------- Jedes Kind andere Zahlen (wie in Lektion 1): Jeder Platz in der Klasse bekommt pro Station eine eigene Aufgabe ---------- */
const PLATZ_CACHE = new Map<string, Record<string, number[]>>()
export function platzSamenL2(niveau: Niveau, klasse: string): Record<string, number[]> {
  const ck = `${niveau}|${klasse}`
  const da = PLATZ_CACHE.get(ck)
  if (da) return da
  const start = hash(`platz2|${klasse}|${niveau}`) % 100000
  const kind = klassenKind(klasse)
  const liste: Record<string, number[]> = {}
  const gesehen: Record<string, Set<string>> = {}
  const stationIds = lektion2Niveau(niveau, kind).flatMap((sch) => sch.stationen.map((st) => st.id))
  for (let i = 0; i < 400; i++) {
    const samen = start + i + 1
    const ids: Seeds = Object.fromEntries(stationIds.map((id) => [id, samen]))
    let alleVoll = true
    for (const sch of lektion2Niveau(niveau, kind, ids)) for (const st of sch.stationen) {
      const g = (gesehen[st.id] ??= new Set())
      const li = (liste[st.id] ??= [])
      if (li.length >= PLATZ_MAX) continue
      alleVoll = false
      const schluessel = JSON.stringify({ ...st, erklaerung: undefined })
      if (g.has(schluessel)) continue
      g.add(schluessel)
      li.push(samen)
    }
    if (alleVoll && i > 0) break
  }
  PLATZ_CACHE.set(ck, liste)
  return liste
}
export function seedsFuerPlatzL2(niveau: Niveau, klasse: string, platz: number): Seeds {
  const out: Seeds = {}
  for (const [id, li] of Object.entries(platzSamenL2(niveau, klasse))) out[id] = li[platz % li.length]
  return out
}
