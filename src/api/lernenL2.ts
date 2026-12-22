/* Lektion 2 «Quadratische Muster» (1. Sek). Schritt 1: Quadrate weiterbauen und zählen (Lernziel tv-6-1).
   Figur n ist ein Quadrat aus Plättchen mit n Reihen zu je n Plättchen. Die Stationen sind Regel-Stationen im Aufbau von Lektion 1
   (Einstieg der Lehrperson, Eingabe im Bild, Führung, Übungsvorschlag). Alle Zahlen hängen vom Kind ab.
   In der Lektion gibt es keine Coins und keine Sterne, Hinweise sind gratis. */
import type { AufgabeTeil } from './types'
import { hash, zufall } from './plaettchen'
import { fuehre, klassenKind, mitErsatz, PLATZ_MAX, vierZahlen, type KontrollAufgabe, type Regel, type RegelAufgabe, type RegelLuecke, type Schritt, type Seeds, type Station } from './lernenL1'

type Niveau = 'leicht' | 'mittel' | 'schwer'
type Zufall = ReturnType<typeof zufall>

/* ---------- Bausteine ---------- */
/** Satzteile für eine Aufzählung von c Lücken: «…, …, … und …» */
const aufzaehlung = (c: number, vorn: string, ende = '.') => [vorn, ...Array.from({ length: c - 1 }, (_, i) => (i === c - 2 ? ' und ' : ', ')), ende]
const luecke = (richtig: number): RegelLuecke => ({ art: 'zahl', richtig: String(richtig) })
const wahlLuecke = (optionen: string[], richtig: string): RegelLuecke => ({ art: 'wahl', optionen, richtig })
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

/** Station 1: Genau hinschauen. Das Kind zählt Reihen und Plättchen und rechnet Reihen ⋅ Plättchen pro Reihe. */
function genauHinschauen(r: Zufall, niveau: Niveau): Regel {
  const bis = r.int(3, 4)
  const figuren = Array.from({ length: bis }, (_, i) => i + 1)
  const teile = figuren.map((i) => (i === 1 ? 'Figur 1 hat ' : i === bis ? ` und Figur ${i} hat ` : `, Figur ${i} hat `))
  const q = bis + 1
  const m = niveau === 'leicht' ? r.int(5, 6) : niveau === 'mittel' ? r.int(6, 9) : r.int(8, 12)
  const aufgaben: RegelAufgabe[] = [{
    teile: [...teile, ' Plättchen.'],
    luecken: figuren.map((i) => luecke(i * i)),
    tipp: 'Zähle die Reihen und die Plättchen in einer Reihe. Rechne Reihen ⋅ Plättchen pro Reihe.',
    hinweise: ['Zähle zuerst nur Figur 1.', 'Jede Figur hat so viele Reihen wie Plättchen in einer Reihe.'],
  }, {
    teile: [`Figur ${q} hat `, ' Reihen mit je ', ' Plättchen.'],
    luecken: [luecke(q), luecke(q)],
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
    rede: 'Jetzt schaust du die Quadrate selbst genau an. Zähle zuerst die Reihen.',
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
  const n = niveau === 'leicht' ? 5 : r.int(5, 9)
  const q = niveau === 'leicht' ? r.int(6, 8) : r.int(n + 2, n + 9)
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
    bild: zahlenBild(quadrat.map((z, i) => (leer.includes(i) ? null : z))),
    bildText: 'Eine Zahlenreihe, bei der die letzten Zahlen fehlen',
    rede: 'Die Zahlen sind die Plättchen der Figuren 1, 2, 3 und so weiter. Einige Zahlen fehlen.',
    auftrag: 'Führe die Reihe weiter.',
    aufgaben,
    lob: 'Merke dir: Du kommst auf zwei Arten zur nächsten Zahl: mit dem wachsenden Zuwachs oder mit Reihen ⋅ Plättchen pro Reihe.',
  }
}

/** Schwer, wie in Lektion 1: Das Kind schreibt einen eigenen Satz und vergleicht ihn mit einem Mustersatz (keine Note) */
const eigenerSatz = (aufgabe: string, muster: string, vergleich: string, hinweise: string[]): RegelAufgabe => ({ teile: [''], luecken: [], tipp: '', hinweise, frei: { aufgabe, muster, vergleich } })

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
  if (niveau === 'schwer') aufgaben.push(eigenerSatz(
    'Warum kommen bei jeder neuen Figur mehr Plättchen dazu als vorher? Erkläre mit eigenen Worten.',
    'Das Quadrat wird jedes Mal breiter und höher, darum wird auch der neue Rand länger. Es kommen immer 2 Plättchen mehr dazu als vorher.',
    'Sagt dein Satz dasselbe? Achte darauf, dass du den neuen Rand erwähnst.',
    ['Schau im Bild, wo die neuen Plättchen liegen.', 'Vergleiche den neuen Rand von Figur 3 mit dem von Figur 4.']))
  return {
    bild: quadrate(4, true),
    bildText: 'Die ersten vier Quadrate aus Plättchen mit ihrer Plättchenzahl',
    rede: satz,
    auftrag: `Prüfe, was bei ${name} nicht stimmt.`,
    aufgaben,
    lob: 'Merke dir: Bei den Quadraten wird der Zuwachs immer grösser. Die Plättchen rechnest du mit Reihen ⋅ Plättchen pro Reihe.',
  }
}

const ZUSAMMEN_1 = ['Jede Figur ist ein Quadrat: Reihen ⋅ Plättchen pro Reihe.', 'Der Zuwachs wird jedes Mal um 2 grösser: 3, 5, 7, 9 …']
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
  return { id: 'schritt-1', lernziel: 'tv-6-1', titel: 'Quadrate weiterbauen und zählen', zusammenfassung: ZUSAMMEN_1, stationen: ([1, 2, 5, 3, 4] as const).map((n) => quadratStation(n, kind, seeds[`q${n}`] ?? 1, niveau)) }
}

/* ====================== Schritt 2: Den Term für die Quadrate finden (Lernziel tv-6-1) ====================== */
const zeile = (f: number) => ({ teile: [`Figur ${f} hat `, ' ⋅ ', ' = ', ' Plättchen.'], luecken: [luecke(f), luecke(f), luecke(f * f)] })
const HW_REIHEN = 'Wie viele Reihen hat die Figur? Wie viele Plättchen liegen in einer Reihe?'
const termWahl = (r: Zufall, richtig: string, falsche: string[]): RegelLuecke => wahlLuecke(vier(r, richtig, falsche), richtig)
/** Terme tippt das Kind ein; im leichten Niveau wählt es den Term aus (der Term kommt nur gestützt) */
const termLuecke = (r: Zufall, niveau: Niveau, richtig: string, falsche: string[]): RegelLuecke => (niveau === 'leicht' ? termWahl(r, richtig, falsche) : { art: 'term', richtig })
const HOCHZAHL = ' Eine Hochzahl tippst du mit ^, zum Beispiel x^2 für x².'

/** Station t1: Die Rechnung für eine Figur */
function rechnungFigur(r: Zufall, niveau: Niveau): Regel {
  const bis = r.int(3, 5)
  const f = r.int(2, bis)
  const g = niveau === 'leicht' ? r.int(5, 9) : niveau === 'mittel' ? r.int(6, 11) : r.int(8, 13)
  const h = r.int(10, 15)
  const aufgaben: RegelAufgabe[] = [
    { ...zeile(f), tipp: 'Zähle die Reihen und die Plättchen in einer Reihe. Rechne Reihen ⋅ Plättchen pro Reihe.', hinweise: [HW_REIHEN, 'Rechne Reihen ⋅ Plättchen pro Reihe.'] },
    { ...zeile(g), tipp: 'Diese Figur ist nicht im Bild. Sie hat so viele Reihen, wie ihre Nummer sagt.', hinweise: ['Wie viele Reihen hat diese Figur? Wie viele Plättchen liegen in einer Reihe?', 'Beides ist so gross wie die Figurnummer.'] },
  ]
  if (niveau !== 'leicht') aufgaben.push({ ...zeile(h), tipp: 'Die Rechnung ist wie bei den anderen Figuren: Reihen ⋅ Plättchen pro Reihe.', hinweise: ['Wie viele Reihen hat diese Figur? Wie viele Plättchen liegen in einer Reihe?', 'Beides ist so gross wie die Figurnummer.'] })
  fuehren(aufgaben, niveau)
  return { bild: quadrate(bis), bildText: `Die ersten ${bis} Quadrate aus Plättchen`, rede: 'Jetzt schreibst du die Rechnungen zu den Quadraten selbst auf.', auftrag: 'Schreibe die Rechnung für die Figuren auf.', aufgaben, lob: 'Merke dir: Die Rechnung heisst Reihen ⋅ Plättchen pro Reihe. Beide Zahlen sind so gross wie die Figurnummer.' }
}

/** Station t2: Dieselbe Rechnung, andere Figuren */
function andereFiguren(r: Zufall, niveau: Niveau): Regel {
  const bis = r.int(3, 4)
  const a = r.int(2, 5)
  const h = r.int(10, 14)
  const aufgaben: RegelAufgabe[] = [{
    teile: [`Figur ${a}: ${a} ⋅ ${a} = ${a * a}. Figur ${a + 1}: `, ' ⋅ ', ' = ', '.'],
    luecken: [luecke(a + 1), luecke(a + 1), luecke((a + 1) * (a + 1))],
    tipp: 'Die Rechnung ist bei jeder Figur gleich gebaut. Nur die Figurnummer ändert sich.',
    hinweise: ['Vergleiche mit der Rechnung der Figur davor. Was ändert sich?', 'Die Figurnummer steht zweimal in der Rechnung.'],
  }, {
    teile: ['Bei jeder Figur rechnest du die Figurnummer ', '.'],
    luecken: [wahlLuecke(vier(r, 'mal sich selbst', ['plus 2', 'mal 2', 'plus 1']), 'mal sich selbst')],
    tipp: 'Schau auf die Rechnungen von vorhin. Was rechnest du mit der Figurnummer?',
    hinweise: ['Wie oft kommt die Figurnummer in der Rechnung vor, und welches Zeichen steht dazwischen?'],
  }]
  if (niveau !== 'leicht') aufgaben.push({ ...zeile(h), tipp: 'Die Rechnung ist bei jeder Figur gleich gebaut.', hinweise: ['Wie heisst die Rechnung für die Figuren davor?', 'Setze die Figurnummer zweimal ein.'] })
  fuehren(aufgaben, niveau)
  return { bild: quadrate(bis), bildText: `Die ersten ${bis} Quadrate aus Plättchen`, rede: 'Die Rechnung ist bei jeder Figur dieselbe. Nur die Figurnummer ändert sich.', auftrag: 'Schreibe die Rechnung für weitere Figuren auf.', aufgaben, lob: 'Merke dir: Du rechnest immer die Figurnummer mal sich selbst.' }
}

/** Station t3: Der Buchstabe n */
function buchstabeN(r: Zufall, niveau: Niveau): Regel {
  const bis = r.int(3, 6)
  const f = niveau === 'leicht' ? r.int(4, 9) : r.int(4, 14)
  const aufgaben: RegelAufgabe[] = [{
    teile: ['Figur n hat n Reihen mit je ', ' Plättchen.'],
    luecken: [termLuecke(r, niveau, 'n', ['2', 'n+1', '1'])],
    tipp: 'In jeder Reihe liegen so viele Plättchen, wie die Figur Reihen hat.',
    hinweise: ['Schau auf die Figuren im Bild: Wie viele Plättchen liegen in einer Reihe, verglichen mit der Zahl der Reihen?'],
  }, {
    teile: ['Figur n hat ', ' Plättchen.'],
    luecken: [termLuecke(r, niveau, 'n²', ['2n', 'n+n', 'n+2'])],
    tipp: 'Rechne Reihen ⋅ Plättchen pro Reihe, aber mit dem Buchstaben n.',
    hinweise: ['Wie rechnest du bei den Zahlen? Mache dasselbe mit n.', 'n steht für die Figurnummer. Sie kommt zweimal in der Rechnung vor.'],
  }, {
    teile: [`Setze für n die Zahl ${f} ein. Dann hat die Figur `, ' Plättchen.'],
    luecken: [luecke(f * f)],
    tipp: `Setze ${f} an die Stelle von n und rechne.`,
    hinweise: ['Ersetze jedes n im Term durch die Zahl.', 'Rechne dann wie bei den Figuren vorhin.'],
  }]
  fuehren(aufgaben, niveau)
  return { bild: quadrate(bis), bildText: `Die ersten ${bis} Quadrate aus Plättchen`, rede: `Der Buchstabe n steht für die Figurnummer. Figur n hat n Reihen.${niveau === 'leicht' ? '' : HOCHZAHL}`, auftrag: 'Beschreibe Figur n mit dem Buchstaben n.', aufgaben, lob: 'Merke dir: Der Term n² beschreibt alle Quadrate. Für n kannst du jede Figurnummer einsetzen.' }
}

/** Station t4: n² oder 2n? */
function quadratOderDoppelt(r: Zufall, niveau: Niveau): Regel {
  const bis = r.int(3, 4)
  const f = niveau === 'leicht' ? r.int(3, 6) : r.int(4, 9)
  const aufgaben: RegelAufgabe[] = [{
    teile: [`Setze n = ${f} ein: n² = `, ' und 2n = ', '.'],
    luecken: [luecke(f * f), luecke(2 * f)],
    tipp: 'n² heisst n mal n. 2n heisst n + n.',
    hinweise: ['Ersetze n durch die Zahl. Rechne die beiden Terme getrennt.', 'n² ist die Zahl mal sich selbst. 2n ist die Zahl zweimal.'],
  }, {
    teile: ['Welcher Term gehört zu den Quadraten? ', ''],
    luecken: [termWahl(r, 'n²', ['2n', 'n+2', '3n'])],
    tipp: `Figur ${f} hat ${f * f} Plättchen. Welcher Term ergibt bei n = ${f} diese Zahl?`,
    hinweise: ['Vergleiche mit den Zahlen aus der ersten Aufgabe.', 'Die richtige Plättchenzahl steht im Bild oder in der Rechnung der Figur.'],
  }]
  if (niveau === 'mittel') aufgaben.push({
    teile: ['Warum passt 2n nicht zu den Quadraten? ', ''],
    luecken: [wahlLuecke(vier(r, `Bei Figur ${f} ergibt 2n nur ${2 * f}, die Figur hat aber ${f * f} Plättchen.`, ['2n ist kein Term.', `2n ergibt bei Figur ${f} mehr Plättchen, als die Figur hat.`, 'Bei 2n darf man keine Zahl einsetzen.']), `Bei Figur ${f} ergibt 2n nur ${2 * f}, die Figur hat aber ${f * f} Plättchen.`)],
    tipp: 'Setze eine Figurnummer ein und vergleiche mit der Plättchenzahl der Figur.',
    hinweise: ['Rechne 2n für eine Figur aus, die du im Bild siehst.'],
  })
  fuehren(aufgaben, niveau)
  if (niveau === 'schwer') aufgaben.push(eigenerSatz(
    'Warum passt 2n nicht zu den Quadraten? Erkläre mit eigenen Worten und einem Beispiel.',
    `Bei Figur ${f} ergibt 2n nur ${2 * f}, die Figur hat aber ${f * f} Plättchen, weil es ${f} Reihen mit je ${f} Plättchen sind.`,
    'Sagt dein Satz dasselbe? Achte darauf, dass du eine Figur als Beispiel nennst.',
    ['Setze eine Figurnummer in beide Terme ein.', 'Vergleiche die Ergebnisse mit den Plättchen im Bild.']))
  return { bild: quadrate(bis, true), bildText: `Die ersten ${bis} Quadrate mit ihrer Plättchenzahl`, rede: 'Die Terme n² und 2n sehen ähnlich aus. Sie sind aber verschieden.', auftrag: 'Vergleiche die beiden Terme.', aufgaben, lob: 'Merke dir: n² heisst n mal n. 2n heisst n + n. Bei den Quadraten passt n².' }
}

/** Station t5: Weit entfernte Figuren und rückwärts rechnen */
function ferneFiguren(r: Zufall, niveau: Niveau): Regel {
  const bis = r.int(3, 4)
  const fz = niveau === 'leicht' ? r.int(10, 12) : niveau === 'mittel' ? r.int(12, 15) : r.int(14, 17)
  const rv = niveau === 'leicht' ? r.int(6, 9) : niveau === 'mittel' ? r.int(7, 10) : r.int(11, 15)
  const aufgaben: RegelAufgabe[] = [{
    teile: [`Setze n = ${fz} ein. Figur ${fz} hat `, ' Plättchen.'],
    luecken: [luecke(fz * fz)],
    tipp: `Rechne ${fz} ⋅ ${fz}.`,
    hinweise: ['Setze die Figurnummer im Term n² ein.', 'Rechne die Figurnummer mal sich selbst.'],
  }, niveau === 'leicht' ? {
    teile: [`Eine Figur hat ${rv * rv} Plättchen. Das ist Figur `, '.'],
    luecken: [{ art: 'wahl', optionen: vierZahlen(r, rv, [rv - 1, rv + 1, Math.floor((rv * rv) / 2)]), richtig: String(rv) } as RegelLuecke],
    tipp: 'Welche Zahl mal sich selbst gibt die Plättchenzahl?',
    hinweise: ['Probiere eine Figurnummer aus und rechne sie mal sich selbst.', 'Passt die Zahl nicht, probiere eine grössere oder kleinere.'],
  } : {
    teile: [`Es gilt n² = ${rv * rv}. Dann ist n = `, '.'],
    luecken: [luecke(rv)],
    tipp: 'Welche Zahl mal sich selbst gibt die Plättchenzahl?',
    hinweise: ['Probiere eine Zahl aus und rechne sie mal sich selbst.', 'Passt die Zahl nicht, probiere eine grössere oder kleinere.'],
  }]
  fuehren(aufgaben, niveau)
  return { bild: quadrate(bis), bildText: `Die ersten ${bis} Quadrate aus Plättchen`, rede: 'Mit dem Term n² kannst du jede Figur ausrechnen, auch sehr weit entfernte. Du kannst auch rückwärts rechnen.', auftrag: 'Rechne mit dem Term.', aufgaben, lob: 'Merke dir: Für n setzt du die Figurnummer ein. Rückwärts suchst du die Zahl, die mal sich selbst die Plättchenzahl ergibt.' }
}

const TITEL_2 = ['Die Rechnung für eine Figur', 'Dieselbe Rechnung, andere Figuren', 'Der Buchstabe n', 'n² oder 2n?', 'Weit entfernte Figuren']
const BAUER_2 = [rechnungFigur, andereFiguren, buchstabeN, quadratOderDoppelt, ferneFiguren]
const ZUSAMMEN_2 = ['Figur n hat n Reihen mit je n Plättchen. Der Term ist n², das heisst n mal n.', 'n² ist nicht 2n: Figur 5 hat 25 Plättchen, nicht 10.']

/* ====================== Schritt 3: Lineares und quadratisches Wachstum unterscheiden (Lernziel tv-6-8) ====================== */
type ReihenDaten = { d: number; len: number; a: number[]; b: number[] }
const reihenDaten = (r: Zufall, niveau: Niveau, mehr = 0): ReihenDaten => {
  const d = r.int(2, 6)
  const len = Math.max(niveau === 'leicht' ? 5 : 6, d + 3) + mehr
  return { d, len, a: Array.from({ length: len }, (_, i) => d * (i + 1)), b: Array.from({ length: len }, (_, i) => (i + 1) * (i + 1)) }
}
const zweiReihen = (x: ReihenDaten, aLeer: number[] = []) => ({ art: 'zahlen' as const, reihen: [{ name: 'Reihe A', zahlen: x.a.map((z, i) => (aLeer.includes(i) ? null : z)) }, { name: 'Reihe B', zahlen: x.b }] })
const BILD_TEXT_3 = 'Zwei Zahlenreihen: Reihe A und Reihe B'

/** Station w1: Wie wachsen die Reihen? */
function wieWaechst(r: Zufall, niveau: Niveau, q: Zufall): Regel {
  const x = reihenDaten(q, niveau)
  const aufgaben: RegelAufgabe[] = [{
    teile: ['Bei Reihe A kommen von Zahl zu Zahl immer ', ' dazu.'],
    luecken: [luecke(x.d)],
    tipp: 'Rechne bei zwei Zahlen, die nebeneinander stehen: die grössere Zahl minus die kleinere.',
    hinweise: ['Nimm zwei Zahlen von Reihe A, die nebeneinander stehen.'],
  }, {
    teile: ['Bei Reihe B wird der Zuwachs ', '.'],
    luecken: [wahlLuecke(vier(r, 'bei jeder Figur grösser', ['bei jeder Figur kleiner', 'immer gleich gross', 'mal grösser, mal kleiner']), 'bei jeder Figur grösser')],
    tipp: 'Rechne bei Reihe B die ersten Zuwächse aus und vergleiche sie.',
    hinweise: ['Wie viel kommt bei Reihe B vom ersten zum zweiten Wert dazu? Und vom zweiten zum dritten?'],
  }, {
    teile: ['Welche Reihe wächst gleichmässig? ', ''],
    luecken: [wahlLuecke(vier(r, 'Reihe A', ['Reihe B', 'beide Reihen', 'keine der beiden Reihen']), 'Reihe A')],
    tipp: 'Gleichmässig heisst: Es kommt jedes Mal gleich viel dazu.',
    hinweise: ['Vergleiche bei beiden Reihen, wie viel von Zahl zu Zahl dazukommt.'],
  }]
  fuehren(aufgaben, niveau)
  return { bild: zweiReihen(x), bildText: BILD_TEXT_3, rede: 'Jetzt untersuchst du die beiden Zahlenreihen selbst. Achte auf die Sprünge von Zahl zu Zahl.', auftrag: 'Untersuche, wie die Reihen wachsen.', aufgaben, lob: 'Merke dir: Bei Reihe A kommt immer gleich viel dazu. Das ist lineares Wachstum. Bei Reihe B wird der Zuwachs immer grösser. Das ist quadratisches Wachstum.' }
}

/** Station w2: Zwei Reihen vergleichen */
function zweiVergleichen(r: Zufall, niveau: Niveau, q: Zufall): Regel {
  const x = reihenDaten(q, niveau, r.int(0, 2))
  const name = r.wahl(NAMEN)
  const leer = niveau === 'leicht' ? [x.len - 2, x.len - 1] : [x.len - 3, x.len - 2, x.len - 1]
  const k = x.len + 1
  const k2 = r.int(8, 12)
  const aufgaben: RegelAufgabe[] = [{
    teile: aufzaehlung(leer.length, 'Die fehlenden Zahlen von Reihe A sind '),
    luecken: leer.map((i) => luecke(x.a[i])),
    imBild: leer,
    auftragText: 'Tippe die fehlenden Zahlen von Reihe A direkt in die Kästchen.',
    tipp: 'Bei Reihe A kommt von Zahl zu Zahl immer gleich viel dazu.',
    hinweise: ['Wie viel kommt zwischen den bekannten Zahlen von Reihe A dazu?', 'Zähle diesen Betrag jedes Mal dazu.'],
  }, {
    teile: [`Bei Figur ${k} hat Reihe A `, ' und Reihe B ', ' Plättchen.'],
    luecken: [luecke(x.d * k), luecke(k * k)],
    tipp: 'Reihe A kannst du mit dem Zuwachs weiterführen. Reihe B rechnest du Figurnummer mal Figurnummer.',
    hinweise: ['Führe beide Reihen bis zu dieser Figur weiter.', 'Bei Reihe B ist die Zahl die Figurnummer mal sich selbst.'],
  }]
  if (niveau !== 'leicht') aufgaben.push({
    teile: [`Bei Figur ${k2} hat Reihe B `, ' Plättchen mehr als Reihe A.'],
    luecken: [luecke(k2 * k2 - x.d * k2)],
    tipp: 'Rechne zuerst beide Zahlen aus. Ziehe dann die kleinere von der grösseren ab.',
    hinweise: ['Wie viele Plättchen haben Reihe A und Reihe B bei dieser Figur?', 'Der Unterschied ist die grössere Zahl minus die kleinere.'],
  })
  fuehren(aufgaben, niveau)
  return { bild: zweiReihen(x, leer), bildText: BILD_TEXT_3, rede: `${name} hat zwei Zahlenreihen aufgeschrieben. Reihe A wächst linear, Reihe B quadratisch. Bei Reihe A fehlen einige Zahlen.`, auftrag: 'Führe Reihe A weiter und vergleiche.', aufgaben, lob: 'Merke dir: Reihe A führst du mit dem gleichen Zuwachs weiter. Bei Reihe B rechnest du Figurnummer mal Figurnummer.' }
}

/** Station w3: Wer hat recht? (drei Denkfehler, pro Kind einer) */
function werRecht3(r: Zufall, niveau: Niveau): Regel {
  const x = reihenDaten(r, niveau)
  const name = r.wahl(NAMEN)
  const variante = r.int(0, 2)
  const q = r.int(6, 8)
  let satz: string, richtigText: string, falsche: string[], folge: RegelAufgabe
  if (variante === 0) {
    satz = `${name} sagt: «Reihe B wächst auch gleichmässig, weil die Zahlen immer grösser werden.»`
    richtigText = 'Die Zahlen werden grösser, aber der Zuwachs wird auch grösser.'
    falsche = ['Reihe B wird kleiner.', 'Bei Reihe B kommt immer gleich viel dazu.', 'Das stimmt, weil die Zahlen grösser werden.']
    folge = { teile: [`Bei Reihe B kommen von Figur ${q - 1} zu Figur ${q} `, ' Plättchen dazu.'], luecken: [luecke(2 * q - 1)], tipp: 'Rechne: die Zahl der Figur minus die Zahl der Figur davor.', hinweise: ['Wie viele Plättchen haben die beiden Figuren? Der Zuwachs ist der Unterschied.', 'Die Zahl der Figur ist Figurnummer mal Figurnummer.'] }
  } else if (variante === 1) {
    satz = `${name} sagt: «Reihe A wächst immer schneller.»`
    richtigText = 'Bei Reihe A kommt jedes Mal gleich viel dazu.'
    falsche = ['Bei Reihe A wird der Zuwachs immer kleiner.', 'Reihe A hat grössere Zahlen als Reihe B.', 'Das stimmt, weil Reihe A mit einer grösseren Zahl beginnt.']
    folge = { teile: ['Bei Reihe A kommen immer ', ' Plättchen dazu.'], luecken: [luecke(x.d)], tipp: 'Rechne bei zwei Zahlen, die nebeneinander stehen: die grössere Zahl minus die kleinere.', hinweise: ['Nimm zwei Zahlen von Reihe A, die nebeneinander stehen.'] }
  } else {
    satz = `${name} sagt: «Bei Figur ${x.d} sind beide Reihen gleich gross. Also wachsen sie gleich.»`
    richtigText = 'Gleich gross heisst nicht gleich wachsen: Danach wird Reihe B grösser.'
    falsche = ['Das stimmt, gleich grosse Zahlen wachsen gleich.', 'Danach wird Reihe A grösser.', 'Die Reihen sind bei Figur 1 gleich gross.']
    folge = { teile: [`Bei Figur ${x.d + 1} hat Reihe A `, ' und Reihe B ', ' Plättchen.'], luecken: [luecke(x.d * (x.d + 1)), luecke((x.d + 1) * (x.d + 1))], tipp: 'Reihe A führst du mit dem Zuwachs weiter. Bei Reihe B rechnest du Figurnummer mal Figurnummer.', hinweise: ['Führe beide Reihen um eine Figur weiter.', 'Schau im Bild auf die Zahlen von Reihe A und Reihe B.'] }
  }
  const aufgaben: RegelAufgabe[] = [{
    teile: [`Was stimmt bei ${name} nicht? `, ''],
    luecken: [wahlLuecke(vier(r, richtigText, falsche), richtigText)],
    tipp: 'Gleichmässig heisst: Es kommt jedes Mal gleich viel dazu. Prüfe das an den Zahlen.',
    hinweise: ['Vergleiche, wie viel bei beiden Reihen von Zahl zu Zahl dazukommt.'],
  }, folge]
  fuehren(aufgaben, niveau)
  return { bild: zweiReihen(x), bildText: BILD_TEXT_3, rede: satz, auftrag: `Prüfe, was bei ${name} nicht stimmt.`, aufgaben, lob: 'Merke dir: Linear heisst, es kommt jedes Mal gleich viel dazu. Quadratisch heisst, der Zuwachs wird bei jeder Figur grösser.' }
}

/** Station w4: Welche Reihe ist bei einer Figur grösser? */
function wannGroesser(r: Zufall, niveau: Niveau): Regel {
  const x = reihenDaten(r, niveau, r.int(1, 3))
  const name = r.wahl(NAMEN)
  const aufgaben: RegelAufgabe[] = [{
    teile: [`Bei Figur ${x.d} haben beide Reihen `, ' Plättchen.'],
    luecken: [luecke(x.d * x.d)],
    tipp: `Suche Figur ${x.d} im Bild und lies die Zahl bei beiden Reihen ab.`,
    hinweise: ['Schau bei beiden Reihen auf die Zahl dieser Figur.'],
  }, {
    teile: ['Ab Figur ', ' ist Reihe B grösser als Reihe A.'],
    luecken: [luecke(x.d + 1)],
    tipp: 'Vergleiche die Zahlen beider Reihen Figur für Figur.',
    hinweise: ['Bei welcher Figur sind die Reihen gleich gross? Was kommt danach?', 'Prüfe die nächste Figur.'],
  }]
  if (niveau === 'mittel') aufgaben.push({
    teile: ['Je weiter man baut, desto ', '.'],
    luecken: [wahlLuecke(vier(r, 'grösser wird der Vorsprung von Reihe B', ['kleiner wird der Vorsprung von Reihe B', 'näher kommen sich beide Reihen', 'grösser wird der Vorsprung von Reihe A']), 'grösser wird der Vorsprung von Reihe B')],
    tipp: 'Bei Reihe B wird der Zuwachs immer grösser, bei Reihe A bleibt er gleich.',
    hinweise: ['Wer wächst bei jeder Figur stärker, Reihe A oder Reihe B?'],
  })
  fuehren(aufgaben, niveau)
  if (niveau === 'schwer') aufgaben.push(eigenerSatz(
    'Kann Reihe A die Reihe B später wieder einholen? Erkläre mit eigenen Worten.',
    `Nein. Bei Reihe A kommen immer ${x.d} dazu, bei Reihe B wird der Zuwachs immer grösser. Darum wird der Vorsprung von Reihe B immer grösser.`,
    'Sagt dein Satz dasselbe? Achte darauf, dass du den Zuwachs beider Reihen vergleichst.',
    ['Wie viel kommt bei Reihe A dazu, wie viel bei Reihe B?', 'Wird der Abstand der beiden Reihen grösser oder kleiner?']))
  return { bild: zweiReihen(x), bildText: BILD_TEXT_3, rede: `${name} vergleicht zwei Zahlenreihen. Reihe A wächst linear, Reihe B quadratisch. Sie sind an einer Stelle gleich gross.`, auftrag: 'Finde heraus, wann Reihe B grösser wird.', aufgaben, lob: 'Merke dir: Eine quadratische Reihe wächst irgendwann schneller als eine lineare. Danach bleibt sie vorne.' }
}

const TITEL_3 = ['Wie wachsen die Reihen?', 'Zwei Reihen vergleichen', 'Wer hat recht?', 'Welche Reihe ist grösser?']
const BAUER_3 = [wieWaechst, zweiVergleichen, werRecht3, wannGroesser]
const ZUSAMMEN_3 = ['Linear: Es kommt jedes Mal gleich viel dazu.', 'Quadratisch: Der Zuwachs wird bei jeder Figur grösser.']

/* ====================== Schritt 4: Quadrate mit Zusatzreihen beschreiben (nur mittel und schwer, Lernziel tv-6-1) ====================== */
const zusatzWort = (z: number) => (z === 1 ? 'Zusatzreihe' : 'Zusatzreihen')
const zusatzTerm = (z: number) => (z === 1 ? 'n' : `${z}n`)
const gesamtTerm = (z: number) => `n²+${zusatzTerm(z)}`
const gesamt = (n: number, z: number) => n * n + z * n

/** Station z1: Quadrat und Zusatzreihen */
function zusatzAufbau(r: Zufall, niveau: Niveau, q: Zufall): Regel {
  const z = q.int(1, 3)
  const bis = r.int(3, 4)
  const f = r.int(2, bis)
  const g = niveau === 'mittel' ? r.int(5, 7) : r.int(6, 9)
  const aufgaben: RegelAufgabe[] = [{
    teile: [`Figur ${f} hat `, ` Plättchen im Quadrat und `, ` Plättchen in ${z === 1 ? 'der' : 'den'} ${zusatzWort(z)}.`],
    luecken: [luecke(f * f), luecke(z * f)],
    tipp: 'Das Quadrat hat so viele Reihen wie Plättchen pro Reihe. Die farbigen Plättchen zählst du extra.',
    hinweise: ['Zähle zuerst nur das Quadrat, dann die farbigen Plättchen.', `Die farbigen Plättchen bilden ${z === 1 ? 'eine Reihe' : 'Reihen'} unter dem Quadrat.`],
  }, {
    teile: [`Figur ${f} hat zusammen `, ' Plättchen.'],
    luecken: [luecke(gesamt(f, z))],
    tipp: 'Zähle das Quadrat und die farbigen Plättchen zusammen.',
    hinweise: ['Wie viele Plättchen hat das Quadrat, wie viele die Zusatzreihen?', 'Zähle beide Zahlen zusammen.'],
  }, {
    teile: [`Figur ${g} hat zusammen `, ' Plättchen.'],
    luecken: [luecke(gesamt(g, z))],
    tipp: `Figur ${g} ist nicht im Bild. Rechne das Quadrat und die Zusatzreihen getrennt.`,
    hinweise: ['Wie viele Plättchen hat das Quadrat dieser Figur?', 'Wie viele Plättchen haben die Zusatzreihen?'],
  }]
  fuehren(aufgaben, niveau)
  return { bild: { art: 'quadrat', bis, anzahl: false, zusatz: z }, bildText: `Quadrate mit ${z} farbigen ${zusatzWort(z)} darunter`, rede: `Jetzt zählst du selbst. Unter jedem Quadrat ${z === 1 ? 'liegt eine farbige Zusatzreihe' : `liegen ${z} farbige Zusatzreihen`}.`, auftrag: 'Zähle das Quadrat und die Zusatzreihen.', aufgaben, lob: `Merke dir: Du zählst das Quadrat und die ${zusatzWort(z)} getrennt und zählst beides zusammen.` }
}

/** Station z2: Den Term finden */
function zusatzTermStation(r: Zufall, niveau: Niveau, q: Zufall): Regel {
  const z = q.int(1, 3)
  const bis = r.int(3, 6)
  const einleitung = r.wahl(['Jetzt beschreibst du die Figuren mit dem Buchstaben n.', 'Jetzt schreibst du den Term für die Figuren auf.', 'Jetzt kommt der Buchstabe n ins Spiel.'])
  const aufgaben: RegelAufgabe[] = [{
    teile: ['Das Quadrat hat bei Figur n ', ' Plättchen.'],
    luecken: [{ art: 'term', richtig: 'n²' }],
    tipp: 'Das Quadrat hat n Reihen mit je n Plättchen.',
    hinweise: ['Wie viele Reihen hat das Quadrat? Wie viele Plättchen liegen in einer Reihe?'],
  }, {
    teile: [`${z === 1 ? 'Die Zusatzreihe hat' : `Die ${zusatzWort(z)} haben`} bei Figur n `, ' Plättchen.'],
    luecken: [{ art: 'term', richtig: zusatzTerm(z) }],
    tipp: `${z === 1 ? 'Die Zusatzreihe liegt' : 'Die Zusatzreihen liegen'} unter dem Quadrat. Wie breit ist das Quadrat?`,
    hinweise: z === 1 ? ['Wie viele Plättchen liegen in der Zusatzreihe, wenn die Figur n breit ist?'] : ['Wie viele Plättchen liegen in einer Zusatzreihe, wenn die Figur n breit ist? Wie viele Reihen sind es?'],
  }, {
    teile: ['Figur n hat zusammen ', ' Plättchen.'],
    luecken: [{ art: 'term', richtig: gesamtTerm(z) }],
    tipp: 'Setze die beiden Terme von vorhin mit einem Plus zusammen.',
    hinweise: ['Das Quadrat und die Zusatzreihen werden zusammengezählt.'],
  }]
  fuehren(aufgaben, niveau)
  if (niveau === 'schwer') aufgaben.push(eigenerSatz(
    `Was bedeuten n² und ${zusatzTerm(z)} im Term ${gesamtTerm(z)}? Erkläre mit eigenen Worten.`,
    `n² sind die Plättchen im Quadrat, also n Reihen mit je n Plättchen. ${zusatzTerm(z)} ${z === 1 ? 'sind die Plättchen der Zusatzreihe' : `sind die Plättchen der ${z} Zusatzreihen mit je n Plättchen`}.`,
    'Sagt dein Satz dasselbe? Achte darauf, dass du beide Teile der Figur nennst.',
    ['Aus welchen zwei Teilen besteht die Figur?', 'Welcher Teil des Terms gehört zu den farbigen Plättchen?']))
  return { bild: { art: 'quadrat', bis, anzahl: false, zusatz: z }, bildText: `Quadrate mit ${z} farbigen ${zusatzWort(z)} darunter`, rede: `${einleitung}${HOCHZAHL}`, auftrag: 'Schreibe den Term für Figur n auf.', aufgaben, lob: `Merke dir: Der Term ${gesamtTerm(z)} besteht aus dem Quadrat und den ${zusatzWort(z)}.` }
}

/** Station z3: Weit entfernte Figuren und rückwärts rechnen */
function zusatzFern(r: Zufall, niveau: Niveau): Regel {
  const z = r.int(1, 3)
  const bis = r.int(3, 4)
  const fz = r.int(10, 14)
  const rv = niveau === 'mittel' ? r.int(5, 7) : r.int(7, 9)
  const aufgaben: RegelAufgabe[] = [{
    teile: [`Setze n = ${fz} ein. Figur ${fz} hat `, ' Plättchen.'],
    luecken: [luecke(gesamt(fz, z))],
    tipp: `Rechne das Quadrat und die ${zusatzWort(z)} getrennt und zähle sie zusammen.`,
    hinweise: ['Setze die Figurnummer im Term ein.', 'Rechne zuerst das Quadrat, dann die Zusatzreihen.'],
  }, {
    teile: [`Eine Figur hat ${gesamt(rv, z)} Plättchen. Das ist Figur `, '.'],
    luecken: [luecke(rv)],
    tipp: 'Probiere eine Figurnummer aus und rechne die Plättchen nach.',
    hinweise: ['Setze eine Figurnummer in den Term ein und rechne.', 'Ist das Ergebnis zu klein, probiere eine grössere Figur. Ist es zu gross, eine kleinere.'],
  }]
  fuehren(aufgaben, niveau)
  return { bild: { art: 'quadrat', bis, anzahl: false, zusatz: z }, bildText: `Quadrate mit ${z} farbigen ${zusatzWort(z)} darunter`, rede: `Mit dem Term ${gesamtTerm(z)} rechnest du jede Figur aus. Du kannst auch rückwärts rechnen.`, auftrag: 'Rechne mit dem Term.', aufgaben, lob: 'Merke dir: Vorwärts setzt du die Figurnummer ein. Rückwärts probierst du Figurnummern aus.' }
}
const TITEL_4 = ['Quadrat und Zusatzreihen', 'Den Term finden', 'Weit entfernte Figuren']
const BAUER_4 = [zusatzAufbau, zusatzTermStation, zusatzFern]
const ZUSAMMEN_4 = ['Das Quadrat und die Zusatzreihen zählst du getrennt.', 'Darum hat der Term zwei Teile, zum Beispiel n²+2n.']

function schrittStation(kuerzel: string, titel: string, bauer: (r: Zufall, n: Niveau, q: Zufall) => Regel, kind: string, samen: number, niveau: Niveau, lernziel: string): Station {
  /* q: Theorie und Erarbeiten zeigen dieselbe Reihe. Sie hängt vom Schritt ab, nicht von der Station */
  const bauen = (sm: number) => bauer(zufall(hash(`${kind}|l2-${kuerzel}-${niveau}|${sm}`)), niveau, zufall(hash(`${kind}|l2-reihe-${kuerzel[0]}-${niveau}|${sm}`)))
  return { id: kuerzel, titel, lernziel, regel: mitErsatz(bauen(samen), bauen, samen) }
}
/** Eine Station von Schritt 2 (1 bis 5) */
export function termStation(nr: 1 | 2 | 3 | 4 | 5, kind: string, samen: number, niveau: Niveau): Station { return schrittStation(`t${nr}`, TITEL_2[nr - 1], BAUER_2[nr - 1], kind, samen, niveau, 'tv-6-6') }
/** Eine Station von Schritt 3 (1 bis 4) */
export function wachstumStation(nr: 1 | 2 | 3 | 4, kind: string, samen: number, niveau: Niveau): Station { return schrittStation(`w${nr}`, TITEL_3[nr - 1], BAUER_3[nr - 1], kind, samen, niveau, 'tv-6-8') }
/** Eine Station von Schritt 4 (1 bis 3) */
export function zusatzStation(nr: 1 | 2 | 3, kind: string, samen: number, niveau: Niveau): Station { return schrittStation(`z${nr}`, TITEL_4[nr - 1], BAUER_4[nr - 1], kind, samen, niveau, 'tv-6-7') }

export function termSchritt(kind: string, niveau: Niveau, seeds: Seeds): Schritt {
  return { id: 'schritt-2', lernziel: 'tv-6-6', titel: 'Den Term für die Quadrate finden', zusammenfassung: ZUSAMMEN_2, stationen: ([1, 2, 3, 4, 5] as const).map((n) => termStation(n, kind, seeds[`t${n}`] ?? 1, niveau)) }
}
export function wachstumSchritt(kind: string, niveau: Niveau, seeds: Seeds): Schritt {
  return { id: 'schritt-3', lernziel: 'tv-6-8', titel: 'Lineares und quadratisches Wachstum unterscheiden', zusammenfassung: ZUSAMMEN_3, stationen: ([1, 2, 3, 4] as const).map((n) => wachstumStation(n, kind, seeds[`w${n}`] ?? 1, niveau)) }
}
export function zusatzSchritt(kind: string, niveau: Niveau, seeds: Seeds): Schritt {
  return { id: 'schritt-4', lernziel: 'tv-6-7', titel: 'Quadrate mit Zusatzreihen beschreiben', zusammenfassung: ZUSAMMEN_4, stationen: ([1, 2, 3] as const).map((n) => zusatzStation(n, kind, seeds[`z${n}`] ?? 1, niveau)) }
}

/** Alle Schritte der Lektion 2: leicht 3 Schritte, mittel und schwer 4 */
export function lektion2Niveau(niveau: Niveau, kind: string, seeds: Seeds = {}): Schritt[] {
  const schritte = [quadratSchritt(kind, niveau, seeds), termSchritt(kind, niveau, seeds), wachstumSchritt(kind, niveau, seeds)]
  return niveau === 'leicht' ? schritte : [...schritte, zusatzSchritt(kind, niveau, seeds)]
}

/* ---------- Lernkontrolle (wie in Lektion 1): leicht 3 Aufgaben (je Schritt eine), mittel und schwer 8 (je Schritt A und B) ---------- */
const zahl = (frage: string, richtig: number, hinweise: string[], etikett = 'Plättchen:'): AufgabeTeil => ({ frage, art: 'zahl', richtig: String(richtig), etikett, hinweise })
const wahl = (frage: string, antworten: string[], richtig: string, hinweise: string[]): AufgabeTeil => ({ frage, art: 'wahl', antworten, richtig: String(antworten.indexOf(richtig)), hinweise })
const termFrage = (frage: string, richtig: string, hinweise: string[]): AufgabeTeil => ({ frage, art: 'term', richtig, etikett: 'Term:', hinweise, fehler: [] })

/** Jeder Platz in der Klasse bekommt ein eigenes Paar Figurnummern: der Platz springt in Elferschritten durch die Liste der Paare */
function figurNummern(niveau: Niveau, samen: number, platz: number | undefined, klasse: string | undefined, kind: string): { m: number; q: number } {
  const [von, bis] = niveau === 'leicht' ? [5, 10] : niveau === 'mittel' ? [6, 13] : [8, 17]
  const paare: { m: number; q: number }[] = []
  for (let m = von; m <= bis; m++) for (let q = von; q <= bis; q++) if (m !== q) paare.push({ m, q })
  const wurzel = platz !== undefined && klasse ? `klasse-${klasse}` : kind
  return paare[(hash(`${wurzel}#kontrolle2#${samen}`) + (platz ?? 0) * 11) % paare.length]
}

/** Bild zur Frage: die ersten vier Quadrate aus Plättchen (mit Zusatzreihen, wenn z angegeben) */
/* Nennt die Frage die Figuren 1 bis 3, zeigt das Bild auch nur diese */
const mitBild = (t: AufgabeTeil, zusatz?: number): AufgabeTeil => ({ ...t, quadrate: { bis: /Figur 3 hat/.test(t.frage) ? 3 : 4, ...(zusatz ? { zusatz } : {}) } })
const QU = 'Die Figuren sind Quadrate aus Plättchen. '
/** Vier Zahlenreihen: eine quadratische (1, 4, 9, …) und drei lineare mit verschiedenem Start und Zuwachs */
function reihenWahl(r: Zufall, n: number): { optionen: string[]; richtig: string } {
  const quad = Array.from({ length: n }, (_, i) => (i + 1) * (i + 1)).join(', ')
  const linear = (start: number, d: number) => Array.from({ length: n }, (_, i) => start + d * i).join(', ')
  const ds = r.mischen([2, 3, 4, 5, 6])
  const sts = r.mischen([1, 2, 3, 4, 5])
  const lin = [linear(sts[0], ds[0]), linear(sts[1], ds[1]), linear(sts[2], ds[2])]
  return { optionen: r.mischen([quad, ...lin]), richtig: quad }
}

/** Lernkontrolle der Lektion 2: Plättchen und Rand (Schritt 1), Term (Schritt 2), linear oder quadratisch (Schritt 3), Zusatzreihen (Schritt 4, nur mittel und schwer) */
export function kontrolleL2(niveau: Niveau, kind: string, samen = 1, platz?: number, klasse?: string): KontrollAufgabe[] {
  const { m, q } = figurNummern(niveau, samen, platz, klasse, kind)
  const r = zufall(hash(`${kind}|${platz}|kontrolle2|${m}|${q}|${samen}`))
  const leicht = niveau === 'leicht'
  const name = r.wahl(NAMEN)
  const f = r.int(4, leicht ? 8 : 12)
  const d = r.int(2, 6)
  const z = r.int(1, 4)
  const fz = r.int(10, 14)
  const rv = leicht ? r.int(6, 9) : niveau === 'mittel' ? r.int(7, 11) : r.int(11, 16)
  const rz = r.int(5, 9)
  const g = r.int(6, 10)

  /* Schritt 1 */
  const plaett = zahl(`${QU}Figur 1 hat 1 Plättchen, Figur 2 hat 4 und Figur 3 hat 9. Wie viele Plättchen hat Figur ${m}?`, m * m, ['Schau das Bild an: Wie viele Reihen hat Figur 3, und wie viele Plättchen sind in einer Reihe?', 'Rechne Reihen ⋅ Plättchen pro Reihe.', `Figur ${m} hat ${m} Reihen. Wie viele Plättchen sind in jeder Reihe?`])
  const wachs = 'Der Zuwachs wird bei jeder Figur grösser.'
  const a0 = r.int(1, 6)
  const zuwachs = wahl(`${QU}Bei den Figuren ${a0 + 1}, ${a0 + 2}, ${a0 + 3} und ${a0 + 4} kommen ${[1, 2, 3, 4].map((i) => 2 * (a0 + i) - 1).join(', ')} Plättchen neu dazu. Was stimmt?`, r.mischen([wachs, 'Es kommt jedes Mal gleich viel dazu.', 'Der Zuwachs wird bei jeder Figur kleiner.', 'Der Zuwachs wechselt unregelmässig.']), wachs, ['Vergleiche die Zahlen, die dazukommen.', 'Rechne jede Zahl minus die Zahl davor. Kommt immer dasselbe heraus?', `Beginne mit den ersten beiden: ${2 * a0 + 1} und ${2 * a0 + 3}. Welche ist grösser?`])
  const rand = zahl(`${QU}Wie viele Plättchen kommen von Figur ${q - 1} zu Figur ${q} dazu?`, 2 * q - 1, ['Wo liegen im Bild die Plättchen, die bei einer neuen Figur dazukommen?', 'Zähle den neuen Rand: eine Reihe und eine Spalte. Die Ecke zählt nur einmal.', `Die neue Reihe hat ${q} Plättchen. Wie viele kommen in der Spalte noch dazu, ohne die Ecke?`])
  const eckeText = 'Die Ecke wurde doppelt gezählt.'
  const ecke = wahl(`${QU}${name} rechnet für den neuen Rand von Figur ${q}: ${q} + ${q} = ${2 * q}. Was stimmt nicht?`, r.mischen([eckeText, 'Der neue Rand liegt nur unten.', `Der neue Rand hat mehr als ${2 * q} Plättchen.`, 'Zum Rand gehören alle Plättchen der Figur.']), eckeText, ['Schau den neuen Rand im Bild an. Wo liegt er?', 'Wie viele Plättchen liegen unten, wie viele rechts? Gehört eines zu beiden?', 'Prüfe es mit Figur 2: Wie viele Plättchen kommen dort wirklich dazu?'])

  /* Schritt 2 */
  const termWahl = wahl(`${QU}Welcher Term beschreibt die Plättchen von Figur n?`, r.mischen(['n²', '2n', 'n+2', '3n']), 'n²', ['Wie viele Reihen hat Figur n, und wie viele Plättchen sind in einer Reihe?', 'Setze eine Figurnummer ein und vergleiche mit der Plättchenzahl der Figur.', 'Prüfe mit Figur 3: Sie hat 9 Plättchen. Welcher Term ergibt für n = 3 auch 9?'])
  const termTipp = termFrage(`${QU}Figur n hat n Reihen mit je n Plättchen. Schreibe den Term für die Plättchen von Figur n.`, 'n²', ['Wie rechnest du die Plättchen von Figur 3 aus?', 'Rechne Reihen mal Plättchen pro Reihe, aber mit dem Buchstaben n.', 'Eine Zahl mal sich selbst schreibt man kurz mit einer Hochzahl.'])
  const einsetzen = zahl(`${QU}Der Term heisst n². Wie viele Plättchen hat Figur ${f}?`, f * f, ['Wofür steht der Buchstabe n?', 'Setze die Figurnummer für n ein. n² heisst n mal n.', `Schreibe zuerst die Rechnung auf: ${f} ⋅ ${f}.`])
  const rueck = zahl(`${QU}Eine Figur hat ${rv * rv} Plättchen. Das ist Figur …`, rv, ['Wie hängen die Figurnummer und die Plättchenzahl zusammen?', 'Welche Zahl mal sich selbst gibt die Plättchenzahl?', `Probiere: ${rv - 2} ⋅ ${rv - 2} = ${(rv - 2) * (rv - 2)}. Ist das zu wenig oder zu viel?`], 'Figur:')
  const warum2n = `Bei Figur ${f} ergibt 2n nur ${2 * f}, die Figur hat aber ${f * f} Plättchen.`
  const doppelt = wahl(`${QU}Warum passt 2n nicht zu den Quadraten?`, r.mischen([warum2n, '2n ist kein Term.', `2n ergibt bei Figur ${f} mehr Plättchen, als die Figur hat.`, 'Bei 2n darf man keine Zahl einsetzen.']), warum2n, ['Was bedeutet 2n, und was bedeutet n²?', 'Setze eine Figurnummer in 2n ein und vergleiche mit der Plättchenzahl.', `Rechne 2 ⋅ ${f}. Vergleiche mit den Plättchen von Figur ${f}.`])

  /* Schritt 3 */
  const rw = reihenWahl(r, leicht ? 4 : 5)
  const quadWahl = wahl('Welche Zahlenreihe wächst quadratisch?', rw.optionen, rw.richtig, ['Wie viel kommt in jeder Reihe von Zahl zu Zahl dazu?', 'Quadratisch heisst: Der Zuwachs wird bei jeder Figur grösser.', 'Rechne bei jeder Reihe die zweite Zahl minus die erste und die dritte minus die zweite.'])
  const linText = 'Es kommt jedes Mal gleich viel dazu.'
  const linWahl = wahl(`Eine Reihe heisst ${d}, ${2 * d}, ${3 * d}, ${4 * d}, … Wie wächst sie?`, r.mischen([linText, 'Der Zuwachs wird bei jeder Figur grösser.', 'Der Zuwachs wird bei jeder Figur kleiner.', 'Sie wächst quadratisch.']), linText, ['Wie viel kommt von Zahl zu Zahl dazu?', 'Vergleiche die Zuwächse. Werden sie grösser, kleiner oder ändern sie sich nicht?', `Rechne zuerst ${2 * d} − ${d} und dann ${3 * d} − ${2 * d}.`])
  const ab = zahl(`Reihe A heisst ${d}, ${2 * d}, ${3 * d}, … und Reihe B heisst 1, 4, 9, … Ab welcher Figur ist Reihe B grösser als Reihe A?`, d + 1, ['Welche Reihe hat bei Figur 1 mehr?', 'Schreibe beide Reihen weiter und vergleiche sie Figur für Figur.', `Bei Figur 2 hat Reihe A ${2 * d} und Reihe B 4. Mache mit Figur 3 weiter.`], 'Figur:')
  const vorsprungText = 'Reihe B liegt immer weiter vorne.'
  const vorsprung = wahl('Reihe A wächst linear, Reihe B quadratisch. Was gilt, wenn man weiter baut?', r.mischen([vorsprungText, 'Reihe A holt Reihe B wieder ein.', 'Beide Reihen bleiben gleich gross.', 'Reihe A liegt immer weiter vorne.']), vorsprungText, ['Was passiert bei jeder Reihe mit dem Zuwachs?', 'Bei einer Reihe bleibt der Zuwachs gleich, bei der anderen wird er immer grösser.', 'Vergleiche zum Beispiel 3, 6, 9, 12, 15 mit 1, 4, 9, 16, 25.'])

  /* Schritt 4 */
  const zusatz = z === 1 ? 'eine Zusatzreihe' : `${z} Zusatzreihen`
  const termZ = termFrage(`${QU}Unter jedem Quadrat aus n Reihen mit je n Plättchen liegen ${zusatz} mit je n Plättchen. Schreibe den Term für die Plättchen von Figur n.`, `n²+${z === 1 ? 'n' : `${z}n`}`, ['Aus welchen zwei Teilen besteht die Figur?', 'Schreibe für das Quadrat und für die Zusatzreihen je einen Term. Zähle beide zusammen.', 'Das Quadrat hat n² Plättchen. Wie viele haben die Zusatzreihen zusammen?'])
  const gesamtZ = zahl(`${QU}Ein Quadrat aus ${rz} Reihen mit je ${rz} Plättchen hat darunter ${zusatz} mit je ${rz} Plättchen. Wie viele Plättchen hat die Figur zusammen?`, rz * rz + z * rz, ['Aus welchen zwei Teilen besteht die Figur?', 'Rechne das Quadrat und die Zusatzreihen getrennt. Zähle dann zusammen.', `Das Quadrat hat ${rz} ⋅ ${rz} = ${rz * rz} Plättchen. Was kommt noch dazu?`])
  const fernZ = zahl(`${QU}Der Term heisst n²+${z === 1 ? 'n' : `${z}n`}. Wie viele Plättchen hat Figur ${fz}?`, fz * fz + z * fz, ['Wofür steht der Buchstabe n?', 'Setze die Figurnummer für n ein und rechne in zwei Teilen.', `Der erste Teil ist ${fz} ⋅ ${fz} = ${fz * fz}. Was kommt noch dazu?`])
  const rueckZ = zahl(`${QU}Der Term heisst n²+${z === 1 ? 'n' : `${z}n`}. Eine Figur hat ${g * g + z * g} Plättchen. Das ist Figur …`, g, ['Welche Zahl für n passt?', 'Probiere eine Figurnummer aus und rechne die Plättchen nach. Passe sie dann an.', `Probiere n = ${g - 2}: Das ergibt ${(g - 2) * (g - 2) + z * (g - 2)} Plättchen. Ist das zu wenig oder zu viel?`], 'Figur:')

  if (leicht) {
    return [
      { id: 'k1', station: 'q1', lernziel: 'tv-6-1', titel: 'Plättchen und Rand', teile: [mitBild(plaett), mitBild(rand)] },
      { id: 'k2', station: 't3', lernziel: 'tv-6-6', titel: 'Der Term', teile: [mitBild(termWahl), mitBild(einsetzen)] },
      { id: 'k3', station: 'w1', lernziel: 'tv-6-8', titel: 'Linear oder quadratisch', teile: [quadWahl, linWahl] },
    ]
  }
  return [
    { id: 'k1', station: 'q1', lernziel: 'tv-6-1', titel: 'Wie viele Plättchen?', teile: [mitBild(plaett), mitBild(zuwachs)] },
    { id: 'k2', station: 'q2', lernziel: 'tv-6-1', titel: 'Der neue Rand', teile: [mitBild(rand), mitBild(ecke)] },
    { id: 'k3', station: 't3', lernziel: 'tv-6-6', titel: 'Den Term schreiben', teile: [mitBild(termTipp), mitBild(einsetzen)] },
    { id: 'k4', station: 't5', lernziel: 'tv-6-6', titel: 'Rückwärts denken', teile: [mitBild(rueck), mitBild(doppelt)] },
    { id: 'k5', station: 'w1', lernziel: 'tv-6-8', titel: 'Linear oder quadratisch', teile: [quadWahl, linWahl] },
    { id: 'k6', station: 'w4', lernziel: 'tv-6-8', titel: 'Wer liegt vorne?', teile: [ab, vorsprung] },
    { id: 'k7', station: 'z2', lernziel: 'tv-6-7', titel: 'Quadrate mit Zusatzreihen', teile: [mitBild(termZ, z), mitBild(gesamtZ, z)] },
    { id: 'k8', station: 'z3', lernziel: 'tv-6-7', titel: 'Weit entfernte Figuren', teile: [mitBild(fernZ, z), mitBild(rueckZ, z)] },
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
