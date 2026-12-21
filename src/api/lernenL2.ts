/* Lektion 2 «Muster, die weiterwachsen» (1. Sek). Schritt 1: Die Tabelle (Lernziel tv-1-3).
   Reihen aus Plättchen: Startstück s und Gruppen mit je k Plättchen, Figur n hat s + k ⋅ n Plättchen.
   Jede Station ist eine Aufgabe mit mehreren Teilen (Eingabe, Auswahl, Karten) und einer Tabelle darüber.
   Alle Zahlen hängen vom Kind ab. In der Lektion gibt es keine Coins und keine Sterne, Hinweise sind gratis. */
import type { AufgabeTeil } from './types'
import { hoelzchenErklaerung, waechstumErklaerung } from './vorlagen'
import { LEICHTE_FORMEN, type HoelzchenForm } from './hoelzchen'
import { hash, zufall } from './plaettchen'
import { klassenKind, PLATZ_MAX, type KontrollAufgabe, type Schritt, type Seeds, type Station } from './lernenL1'

type Niveau = 'leicht' | 'mittel' | 'schwer'
type Zufall = ReturnType<typeof zufall>

/** Startstück s, Zuwachs k und die Zahl der Spalten in der Tabelle pro Niveau */
const BEREICH = {
  leicht: { s: [1, 6], k: [2, 7], spalten: 5 },
  mittel: { s: [1, 6], k: [3, 8], spalten: 6 },
  schwer: { s: [1, 7], k: [3, 9], spalten: 7 },
} as const
const MINI: Record<string, HoelzchenForm> = { quadrate: 'treppe', dreiecke: 'rechtecke', treppe: 'dreiecke', zickzack: 'quadrate', rechtecke: 'zickzack' }

interface Reihe { s: number; k: number; A: (n: number) => number }
function reihe(r: Zufall, niveau: Niveau): Reihe {
  const b = BEREICH[niveau]
  const s = r.int(b.s[0], b.s[1])
  const k = r.int(b.k[0], b.k[1])
  return { s, k, A: (n) => s + k * n }
}
/** Eine Tabellenzeile: Zahlen der Figuren 1 bis n; die Figuren in «gesucht» sind noch unbekannt (null) */
const zeile = (d: Reihe, n: number, gesucht: number[] = []): (number | null)[] => Array.from({ length: n }, (_, i) => (gesucht.includes(i + 1) ? null : d.A(i + 1)))

const zahl = (frage: string, richtig: number, etikett: string, hinweise: string[], extra: Partial<AufgabeTeil> = {}): AufgabeTeil => ({
  frage, art: 'zahl', richtig: String(richtig), etikett, hinweise, ...extra,
})
const wahl = (frage: string, antworten: string[], richtig: string, hinweise: string[], extra: Partial<AufgabeTeil> = {}): AufgabeTeil => ({
  frage, art: 'wahl', antworten, richtig: String(antworten.indexOf(richtig)), hinweise, ...extra,
})
/** Typische falsche Zahlen mit Rückmeldung; die richtige Zahl und doppelte fallen weg */
function fehlerListe(richtig: number, l: { antwort: number; text: string }[]): AufgabeTeil['fehler'] {
  return l.filter((x, i) => x.antwort !== richtig && x.antwort > 0 && l.findIndex((y) => y.antwort === x.antwort) === i).map((x) => ({ antwort: String(x.antwort), text: x.text }))
}

/** Station 1: Die Tabelle ausfüllen. Jede Zahl wird aus der vorigen gerechnet; die Tabelle wächst mit. */
function ausfuellen(_r: Zufall, niveau: Niveau, d: Reihe): Station {
  const figuren = niveau === 'leicht' ? [2, 3, 4] : niveau === 'mittel' ? [2, 3, 4, 5] : [2, 3, 4, 5, 6]
  return {
    id: 't1', titel: 'Die Tabelle ausfüllen', lernziel: 'tv-1-3',
    intro: `Figur 1 hat ${d.A(1)} Plättchen. Bei jeder neuen Figur kommen ${d.k} dazu. Trage die Zahlen in die Tabelle ein.`,
    teile: figuren.map((fig): AufgabeTeil => zahl(`Wie viele Plättchen hat Figur ${fig}?`, d.A(fig), `Figur ${fig}:`,
      ['Wie viele Plättchen hat die Figur davor?', 'Von einer Figur zur nächsten kommt immer gleich viel dazu.', `Nimm die Zahl von Figur ${fig - 1} und rechne ${d.k} dazu.`], {
        tabelle: { zahlen: zeile(d, fig, [fig]) },
        fehler: fehlerListe(d.A(fig), [
          { antwort: d.A(fig - 1), text: 'Das sind die Plättchen der Figur davor. Es kommen noch Plättchen dazu.' },
          { antwort: d.k * fig, text: 'Das Startstück fehlt noch.' },
          { antwort: d.A(fig) + d.k, text: 'Das sind zu viele. Es kommen nur einmal Plättchen dazu.' },
        ]),
        ...(niveau !== 'schwer' ? { streifen: { s: d.s, k: d.k, n: fig, neu: true } } : {}),
      })),
  }
}

/** Station 2: Karten in die Tabelle */
function karten(r: Zufall, niveau: Niveau, d: Reihe): Station {
  const werte = [2, 3, 4, 5].map(d.A)
  const kartenW = r.mischen([...werte, d.A(1), d.A(6)].filter((x, i, l) => l.indexOf(x) === i))
  const mehr = niveau === 'leicht' ? 5 : 6
  const liste = kartenW.slice(0, mehr).length >= werte.length && werte.every((w) => kartenW.slice(0, mehr).includes(w)) ? kartenW.slice(0, mehr) : kartenW
  return {
    id: 't2', titel: 'Karten in die Tabelle', lernziel: 'tv-1-3',
    intro: 'Tippe eine Zahlenkarte an und dann die Lücke. Nicht jede Karte passt.',
    teile: [{
      frage: 'Welche Zahl gehört zu welcher Figur?', art: 'karten', text: 'Figur 2: {0} · Figur 3: {1} · Figur 4: {2} · Figur 5: {3}',
      karten: liste.map(String), felder: [{}, {}, {}, {}], richtig: werte.map((w) => liste.indexOf(w)).join(','), fehler: [],
      tabelle: { zahlen: [d.A(1), null, null, null, null] },
      tipp: `Von einer Figur zur nächsten kommen immer ${d.k} dazu.`,
      hinweise: ['Figur 1 steht schon in der Tabelle.', 'Die Zahlen werden von links nach rechts immer um dieselbe Zahl grösser.', `Rechne ${d.A(1)} + ${d.k}.`],
    }],
  }
}

/** Station 3: Fehler in der Tabelle */
function fehlerStation(r: Zufall, niveau: Niveau, d: Reihe): Station {
  const n = BEREICH[niveau].spalten + (niveau === 'leicht' ? 0 : 1)
  const obere = niveau === 'leicht' ? 5 : niveau === 'mittel' ? 6 : 7
  const optionen = Array.from({ length: obere - 1 }, (_, i) => `Figur ${i + 2}`)
  const fe = r.int(2, obere)
  const falsch = d.A(fe) + r.wahl([-2, -1, 1, 2, d.k, -d.k].filter((x) => x !== 0 && d.A(fe) + x > 0))
  const werte: (number | null)[] = zeile(d, n)
  werte[fe - 1] = falsch
  return {
    id: 't3', titel: 'Fehler in der Tabelle', lernziel: 'tv-1-3',
    intro: 'Ein Kind hat die Tabelle ausgefüllt. Eine Zahl stimmt nicht.',
    teile: [
      wahl('Bei welcher Figur ist die Zahl falsch?', optionen, `Figur ${fe}`, ['Rechne von einer Figur zur nächsten. Der Abstand muss immer gleich sein.', 'Suche die Stelle, an der der Abstand anders ist.'],
        { tabelle: { zahlen: werte, dazu: niveau === 'leicht' }, tipp: 'Prüfe den Abstand zwischen den Zahlen. Er muss immer gleich sein.' }),
      zahl(`Wie viele Plättchen hat Figur ${fe} wirklich?`, d.A(fe), 'Richtig:', ['Wie gross ist der Abstand bei den Figuren, die stimmen?', `Rechne von einer Figur, die stimmt: Es kommen immer ${d.k} dazu.`],
        { tabelle: { zahlen: werte, dazu: niveau === 'leicht' }, fehler: fehlerListe(d.A(fe), [{ antwort: falsch, text: 'Das ist die falsche Zahl aus der Tabelle.' }]) }),
    ],
  }
}

/** Station 4: Die Regel aus der Tabelle ablesen */
function regelStation(r: Zufall, niveau: Niveau, d: Reihe): Station {
  const n = niveau === 'leicht' ? 4 : 5
  const richtigSatz = `Figur 1 hat ${d.A(1)} Plättchen. Mit jeder Figur kommen ${d.k} dazu.`
  const saetze = r.mischen([
    richtigSatz,
    `Figur 1 hat ${d.k} Plättchen. Mit jeder Figur kommen ${d.A(1)} dazu.`,
    `Figur 1 hat ${d.A(1)} Plättchen. Mit jeder Figur kommen immer mehr dazu.`,
    `Figur 1 hat ${d.A(1)} Plättchen. Mit jeder Figur kommen ${d.A(1)} dazu.`,
  ])
  return {
    id: 't4', titel: 'Die Regel aus der Tabelle', lernziel: 'tv-1-3',
    intro: 'Lies die Tabelle genau.',
    teile: [
      zahl('Wie viele Plättchen kommen von einer Figur zur nächsten dazu?', d.k, 'Es kommen dazu:', ['Vergleiche zwei Zahlen, die nebeneinander stehen.', 'Rechne die zweite Zahl minus die erste.'],
        { tabelle: { zahlen: zeile(d, n) } }),
      wahl('Welcher Satz passt zur Tabelle?', saetze, richtigSatz, ['Wie viele Plättchen hat Figur 1? Was kommt jedes Mal dazu?', 'Die Zahl dazu ist nicht die Zahl von Figur 1.'],
        { tabelle: { zahlen: zeile(d, n), dazu: true }, tipp: 'Prüfe zwei Dinge: die Zahl bei Figur 1 und die Zahl, die dazukommt.' }),
      zahl('Wie viele Plättchen bleiben in jeder Figur gleich (das Startstück)?', d.s, 'Plättchen:', ['Wie viele Plättchen hat Figur 1? Wie viele davon gehören zu einer Gruppe?', `Figur 1 besteht aus dem Startstück und einer Gruppe mit ${d.k} Plättchen. Ziehe die Gruppe ab.`],
        { tabelle: { zahlen: zeile(d, n), dazu: true }, fehler: fehlerListe(d.s, [{ antwort: d.A(1), text: 'Das ist die ganze Figur 1. Eine Gruppe gehört nicht zum Startstück.' }, { antwort: d.k, text: 'Das ist eine Gruppe. Gesucht sind die Plättchen, die immer gleich bleiben.' }]) }),
    ],
  }
}

/** Station 5: Weiter in der Tabelle */
function weiter(r: Zufall, niveau: Niveau, d: Reihe): Station {
  const n = BEREICH[niveau].spalten + (niveau === 'schwer' ? 1 : 0)
  const bekannt = 3
  const m = r.int(bekannt + 1, n - 1)
  const gross = niveau === 'leicht' ? r.int(8, 9) : niveau === 'mittel' ? r.int(10, 11) : r.int(12, 14)
  const luecken = Array.from({ length: n - bekannt }, (_, i) => bekannt + 1 + i)
  return {
    id: 't5', titel: 'Weiter in der Tabelle', lernziel: 'tv-1-3',
    intro: `Die Tabelle zeigt nur Figur 1 bis ${bekannt}. Rechne weiter.`,
    teile: [
      zahl(`Wie viele Plättchen hat Figur ${n}?`, d.A(n), 'Plättchen:', ['Wie oft kommt etwas dazu, wenn du von Figur 3 bis zur gesuchten Figur gehst?', `Gehe Schritt für Schritt weiter. Bei jedem Schritt kommen ${d.k} dazu.`],
        { tabelle: { zahlen: zeile(d, n, luecken) }, fehler: fehlerListe(d.A(n), [{ antwort: d.A(n - 1), text: 'Das ist die Figur davor. Rechne einen Schritt weiter.' }, { antwort: d.A(n) + d.k, text: 'Das ist ein Schritt zu viel.' }]) }),
      zahl(`Eine Figur hat ${d.A(m)} Plättchen. Welche Figur ist das?`, m, 'Figur:', ['Gehe in der Tabelle weiter, bis du die Zahl triffst.', `Die Zahlen werden immer um ${d.k} grösser.`],
        { tabelle: { zahlen: zeile(d, n, luecken) } }),
      zahl(`Wie viele Plättchen hat Figur ${gross}? Sie steht nicht in der Tabelle.`, d.A(gross), 'Plättchen:', ['Die Figur ist weit weg. Du musst nicht jede Figur ausrechnen.', `Wie viele Schritte sind es von Figur ${n} bis Figur ${gross}? So viele Mal kommen ${d.k} dazu.`],
        { fehler: fehlerListe(d.A(gross), [{ antwort: d.k * gross, text: 'Das Startstück fehlt noch.' }, { antwort: d.A(n) + d.k * (gross - n + 1), text: 'Das sind zu viele Schritte. Zähle genau, wie viele Schritte es von Figur ' + n + ' sind.' }]) }),
    ],
  }
}

const ZUSAMMEN = ['Eine Tabelle ordnet jeder Figurnummer die Zahl der Plättchen zu.', 'Von Zeile zu Zeile kommt immer gleich viel dazu.', 'Passt eine Zahl nicht dazu, prüfe den Abstand zu den Nachbarzahlen.']

/** Station «Erklärung» zum Mitmachen: Tabelle mit einer Hölzchen-Reihe (wie bisher) */
function erklaerung(r: Zufall): Station {
  const form = r.wahl(LEICHTE_FORMEN)
  return { id: 't0', titel: 'Erklärung', lernziel: 'tv-1-3', erklaerung: { ...hoelzchenErklaerung(form), hoelzchenTabelleMitmach: { form, frage: { form: MINI[form] ?? 'treppe' } } } }
}

/** Eine Station von Schritt 1 (0 = Erklärung, 1 bis 5 = Aufgaben) */
export function tabelleStation(nr: 0 | 1 | 2 | 3 | 4 | 5, kind: string, samen: number, niveau: Niveau): Station {
  const r = zufall(hash(`${kind}|l2-tabelle-${nr}-${niveau}|${samen}`))
  if (nr === 0) return erklaerung(r)
  const d = reihe(r, niveau)
  const st = [ausfuellen, karten, fehlerStation, regelStation, weiter][nr - 1](r, niveau, d)
  /* Eine typische falsche Antwort ist nie gleich der richtigen */
  for (const x of st.teile ?? []) x.fehler = x.fehler?.filter((f) => f.antwort !== x.richtig)
  return st
}

/** Schritt 1 der Lektion 2: Die Tabelle */
export function tabelleSchritt(kind: string, niveau: Niveau, seeds: Seeds): Schritt {
  const nummern = [0, 1, 2, 3, 4, 5] as const
  return { id: 'schritt-1', lernziel: 'tv-1-3', titel: 'Die Tabelle', zusammenfassung: ZUSAMMEN, stationen: nummern.map((n) => tabelleStation(n, kind, seeds[`t${n}`] ?? 1, niveau)) }
}

/* ===================== Schritt 2: Gleichmässig oder immer schneller? (tv-1-5) ===================== */
type Art = 'gleich' | 'schneller' | 'weniger'
/** Eine Reihe: Zahlen der Figuren 1, 2, 3 … und was von Figur zu Figur dazukommt (eine Zahl weniger) */
interface Folge { art: Art; zahlen: number[]; dazu: number[] }
const NAMEN = ['Ben', 'Mia', 'Lena', 'Noah', 'Jana', 'Luca', 'Sara', 'Timo']

/** Aus Start a, erstem Zuwachs d1 und Änderung e (0 = gleichmässig, + = immer mehr, − = immer weniger) */
function folgeAus(art: Art, a: number, d1: number, e: number, n: number): Folge {
  const dazu = Array.from({ length: n - 1 }, (_, i) => d1 + i * e)
  const zahlen = [a]
  for (const d of dazu) zahlen.push(zahlen[zahlen.length - 1] + d)
  return { art, zahlen, dazu }
}
function neueFolge(r: Zufall, niveau: Niveau, art: Art, n: number): Folge {
  if (art === 'gleich') return folgeAus('gleich', r.int(1, niveau === 'leicht' ? 6 : 9), r.int(2, niveau === 'leicht' ? 6 : 8), 0, n)
  if (art === 'schneller') {
    if (niveau === 'leicht') return folgeAus('schneller', r.int(1, 6), r.int(2, 5), r.int(1, 2), n)
    return folgeAus('schneller', r.int(1, 6), r.int(2, niveau === 'mittel' ? 5 : 6), r.int(1, niveau === 'mittel' ? 2 : 3), n)
  }
  const e = r.int(1, 2)
  return folgeAus('weniger', r.int(2, 8), r.int(e * (n - 2) + 3, e * (n - 2) + 6), -e, n)
}
/** Tabelle zur Reihe: Zeile «dazu» von Hand; 'bekannt' = so viele Figuren von links sind bekannt, die übrigen leuchten als Fragezeichen */
function tabelleZu(f: Folge, opt: { dazu?: 'alle' | 'nein'; unbekannt?: number[]; dazuGesucht?: number[]; dazuBekannt?: number[] } = {}): NonNullable<AufgabeTeil['tabelle']> {
  const zahlen = f.zahlen.map((z, i) => (opt.unbekannt?.includes(i + 1) ? null : z))
  if (opt.dazu === 'alle') return { zahlen, dazuZeile: [null, ...f.dazu.map((d, i) => (opt.unbekannt?.includes(i + 2) ? '?' as const : d))] }
  if (opt.dazuGesucht || opt.dazuBekannt) {
    return { zahlen, dazuZeile: [null, ...f.dazu.map((d, i) => (opt.dazuGesucht?.includes(i + 1) ? '?' as const : opt.dazuBekannt?.includes(i + 1) ? d : null))] }
  }
  return { zahlen }
}
const A_GLEICH = 'Ja, es kommt jedes Mal gleich viel dazu.'
const A_MEHR = 'Nein, es kommt jedes Mal mehr dazu.'
const A_WENIGER = 'Nein, es kommt jedes Mal weniger dazu.'
const A_UNKLAR = 'Das kann man nicht sagen.'
const richtigeArt = (a: Art) => (a === 'gleich' ? A_GLEICH : a === 'schneller' ? A_MEHR : A_WENIGER)
function wachstumFrage(r: Zufall, f: Folge, tab: AufgabeTeil['tabelle'], was: string): AufgabeTeil {
  return wahl(`${was} Wächst die Reihe gleichmässig?`, r.mischen([A_GLEICH, A_MEHR, A_WENIGER, A_UNKLAR]), richtigeArt(f.art),
    ['Rechne aus, wie viel von Figur zu Figur dazukommt.', 'Vergleiche die Zahlen, die dazukommen: Sind sie gleich, oder ändern sie sich?'], { tabelle: tab, tipp: 'Schau, was bei jedem Schritt dazukommt. Ist es jedes Mal dieselbe Zahl?' })
}

function g1Dazu(r: Zufall, niveau: Niveau): Station {
  const n = 5
  const A = neueFolge(r, niveau, 'gleich', n)
  const B = neueFolge(r, niveau, 'schneller', n)
  const teil = (f: Folge, name: string, von: number, bekannt: number[]): AufgabeTeil => zahl(`Reihe ${name}: Wie viel kommt von Figur ${von} zu Figur ${von + 1} dazu?`, f.dazu[von - 1], 'Es kommen dazu:',
    ['Vergleiche die zwei Zahlen in der Tabelle.', `Rechne die grössere Zahl minus die kleinere.`], {
      tabelle: tabelleZu(f, { dazuGesucht: [von], dazuBekannt: bekannt }),
      fehler: fehlerListe(f.dazu[von - 1], [{ antwort: f.zahlen[von], text: 'Das ist die Zahl der Figur. Gesucht ist, wie viel dazukommt.' }, { antwort: f.zahlen[von - 1], text: 'Das ist die Zahl der Figur davor. Gesucht ist, wie viel dazukommt.' }]),
    })
  return {
    id: 'g1', titel: 'Was kommt dazu?', lernziel: 'tv-1-5',
    intro: 'Die Zeile «dazu» zeigt, wie viel von einer Figur zur nächsten dazukommt.',
    teile: [teil(A, 'A', 1, []), teil(A, 'A', 3, [1, 2]), teil(B, 'B', 1, []), teil(B, 'B', 2, [1]), teil(B, 'B', 3, [1, 2])],
  }
}

function g2Waehlen(r: Zufall, niveau: Niveau): Station {
  const n = 5
  const arten: Art[] = niveau === 'schwer' ? r.mischen<Art>(['gleich', 'schneller', 'weniger']) : r.mischen<Art>(['gleich', 'schneller', 'gleich'])
  const folgen = arten.map((a) => neueFolge(r, niveau, a, n))
  return {
    id: 'g2', titel: 'Gleichmässig oder schneller?', lernziel: 'tv-1-5',
    intro: niveau === 'leicht' ? 'Lies die Zeile «dazu».' : 'Rechne selbst aus, wie viel dazukommt.',
    teile: folgen.map((f, i) => wachstumFrage(r, f, tabelleZu(f, niveau === 'leicht' ? { dazu: 'alle' } : {}), `Reihe ${'ABC'[i]}.`)),
  }
}

function g3Naechste(r: Zufall, niveau: Niveau): Station {
  const f = neueFolge(r, niveau, 'schneller', 6)
  const e = f.dazu[1] - f.dazu[0]
  const tab = tabelleZu(f, { unbekannt: [5, 6], dazuBekannt: [1, 2, 3], dazuGesucht: [4] })
  return {
    id: 'g3', titel: 'Die nächste Zahl', lernziel: 'tv-1-5',
    intro: 'Bei dieser Reihe kommt jedes Mal mehr dazu. Führe die Reihe weiter.',
    teile: [
      zahl('Welche Zahl gehört zu Figur 5?', f.zahlen[4], 'Plättchen:',
        ['Wie viel ist bei den letzten Schritten dazugekommen? Wird es mehr oder weniger?', 'Es kommt jedes Mal gleich viel mehr dazu als beim Schritt davor.', 'Rechne zuerst, wie viel von Figur 4 zu Figur 5 dazukommt.'], {
          tabelle: tab,
          tipp: `Von Figur 3 zu Figur 4 sind ${f.dazu[2]} dazugekommen. Der Zuwachs wächst jedes Mal um ${e}.`,
          fehler: fehlerListe(f.zahlen[4], [{ antwort: f.zahlen[3] + f.dazu[2], text: 'Es kommt nicht wieder dasselbe dazu. Es kommt mehr dazu als beim Schritt davor.' }]),
        }),
      zahl('Welche Zahl gehört zu Figur 6?', f.zahlen[5], 'Plättchen:',
        ['Wie viel ist von Figur 4 zu Figur 5 dazugekommen? Und wie viel kommt jetzt dazu?', 'Es kommt jedes Mal gleich viel mehr dazu als beim Schritt davor.', 'Rechne zuerst, wie viel von Figur 5 zu Figur 6 dazukommt.'], {
          tabelle: { zahlen: f.zahlen.map((z, i) => (i === 5 ? null : z)), dazuZeile: [null, f.dazu[0], f.dazu[1], f.dazu[2], f.dazu[3], '?'] },
          fehler: fehlerListe(f.zahlen[5], [{ antwort: f.zahlen[4] + f.dazu[3], text: 'Es kommt nicht wieder dasselbe dazu. Es kommt mehr dazu als beim Schritt davor.' }]),
        }),
    ],
  }
}

function g4Recht(r: Zufall, niveau: Niveau): Station {
  const f = neueFolge(r, niveau, 'schneller', 5)
  const name = r.wahl(NAMEN)
  const richtig = 'Die Zahlen werden bei jeder Reihe grösser. Wichtig ist, wie viel dazukommt.'
  return {
    id: 'g4', titel: 'Wer hat recht?', lernziel: 'tv-1-5',
    intro: `${name} sagt: «Die Reihe wächst gleichmässig, weil die Zahlen immer grösser werden.»`,
    teile: [
      wahl(`Was stimmt an ${name}s Satz nicht?`, r.mischen([richtig, 'Die Zahlen werden gar nicht grösser.', 'Gleichmässig heisst, dass die Zahlen gerade sind.', 'Die Zahlen werden immer kleiner.']), richtig,
        ['Werden die Zahlen bei einer immer schneller wachsenden Reihe auch grösser?', 'Gleichmässig sagt etwas darüber, wie viel dazukommt.'], { tabelle: tabelleZu(f), tipp: 'Rechne nach, wie viel dazukommt. Dann siehst du, ob es gleich bleibt.' }),
      zahl('Wie viel kommt von Figur 4 zu Figur 5 dazu?', f.dazu[3], 'Es kommen dazu:', ['Vergleiche die Zahlen bei Figur 4 und Figur 5.', 'Rechne die grössere Zahl minus die kleinere.'],
        { tabelle: tabelleZu(f), fehler: fehlerListe(f.dazu[3], [{ antwort: f.dazu[0], text: 'So viel kam am Anfang dazu. Gesucht ist der letzte Schritt.' }, { antwort: f.zahlen[4], text: 'Das ist die Zahl der Figur. Gesucht ist, wie viel dazukommt.' }]) }),
    ],
  }
}

function g5Vergleich(r: Zufall, niveau: Niveau): Station {
  const A = neueFolge(r, niveau, 'gleich', 6)
  let B = neueFolge(r, niveau, 'schneller', 6)
  for (let i = 0; i < 20 && B.zahlen[5] === A.zahlen[5]; i++) B = neueFolge(r, niveau, 'schneller', 6)
  const tab = (f: Folge) => ({ zahlen: f.zahlen.map((z, i) => (i >= 4 ? null : z)) })
  const mehr = A.zahlen[5] > B.zahlen[5] ? 'Reihe A' : 'Reihe B'
  const grund = 'bei B jedes Mal mehr dazukommt'
  return {
    id: 'g5', titel: 'Zwei Reihen vergleichen', lernziel: 'tv-1-5',
    intro: 'Reihe A wächst gleichmässig. Reihe B wächst immer schneller.',
    teile: [
      zahl('Reihe A: Wie viele Plättchen hat Figur 6?', A.zahlen[5], 'Plättchen:', ['Wie viel kommt bei A jedes Mal dazu?', 'Bei A kommt jedes Mal gleich viel dazu.'], { tabelle: tab(A) }),
      zahl('Reihe B: Wie viele Plättchen hat Figur 6?', B.zahlen[5], 'Plättchen:', ['Wie viel kommt bei B von Figur zu Figur dazu? Wird es mehr oder weniger?', 'Es kommt jedes Mal gleich viel mehr dazu als beim Schritt davor.'], { tabelle: tab(B) }),
      wahl('Welche Reihe hat bei Figur 6 mehr Plättchen?', ['Reihe A', 'Reihe B', 'Beide gleich viele', 'Das kann man nicht wissen'], mehr, ['Vergleiche die Zahlen, die du gerade ausgerechnet hast.']),
      wahl('Reihe B wächst immer schneller. Das heisst:', r.mischen([grund, 'bei B mit mehr Plättchen angefangen wird', 'bei B jedes Mal gleich viel dazukommt', 'bei B die Zahlen kleiner sind']), grund, ['Denke an die Zeile «dazu».', 'Es geht darum, wie viel von Figur zu Figur dazukommt.']),
    ],
  }
}

const ZUSAMMEN_2 = ['Gleichmässig: Es kommt jedes Mal gleich viel dazu.', 'Immer schneller: Es kommt jedes Mal mehr dazu.', 'Die Zeile «dazu» zeigt den Unterschied.']
/** Eine Station von Schritt 2 (0 = Erklärung, 1 bis 5 = Aufgaben) */
export function wachstumStation(nr: 0 | 1 | 2 | 3 | 4 | 5, kind: string, samen: number, niveau: Niveau): Station {
  const r = zufall(hash(`${kind}|l2-wachstum-${nr}-${niveau}|${samen}`))
  if (nr === 0) {
    const gleiche: HoelzchenForm[] = ['quadrate', 'dreiecke', 'treppe', 'zickzack', 'rechtecke']
    return { id: 'g0', titel: 'Erklärung', lernziel: 'tv-1-5', erklaerung: waechstumErklaerung(r.wahl(gleiche), r.int(0, 3)) }
  }
  const st = [g1Dazu, g2Waehlen, g3Naechste, g4Recht, g5Vergleich][nr - 1](r, niveau)
  for (const x of st.teile ?? []) x.fehler = x.fehler?.filter((f) => f.antwort !== x.richtig)
  return st
}
export function wachstumSchritt(kind: string, niveau: Niveau, seeds: Seeds): Schritt {
  return { id: 'schritt-2', lernziel: 'tv-1-5', titel: 'Gleichmässig oder immer schneller?', zusammenfassung: ZUSAMMEN_2, stationen: ([0, 1, 2, 3, 4, 5] as const).map((n) => wachstumStation(n, kind, seeds[`g${n}`] ?? 1, niveau)) }
}

/** Alle Schritte der Lektion 2 (Schritt 1: Tabelle, Schritt 2: gleichmässig oder immer schneller) */
export function lektion2Niveau(niveau: Niveau, kind: string, seeds: Seeds = {}): Schritt[] {
  return [tabelleSchritt(kind, niveau, seeds), wachstumSchritt(kind, niveau, seeds)]
}

/* ---------- Lernkontrolle (Lernziele tv-1-3 und tv-1-5) ---------- */
interface Opt { kind: string; samen: number; platz?: number; klasse?: string }
/** Alle Kombinationen aus Startstück, Zuwachs und Fehlerstelle; der Platz springt in Fünferschritten durch die Liste, also bekommt jeder Platz eine eigene */
function kombi(niveau: Niveau, o: Opt): { s: number; k: number; fe: number } {
  const b = BEREICH[niveau]
  const liste: { s: number; k: number; fe: number }[] = []
  for (let s = b.s[0]; s <= b.s[1]; s++) for (let k = b.k[0]; k <= b.k[1]; k++) for (const fe of [2, 3, 4, 5]) liste.push({ s, k, fe })
  const wurzel = o.platz !== undefined && o.klasse ? `klasse-${o.klasse}` : o.kind
  return liste[(hash(`${wurzel}#kontrolle2#${o.samen}`) + (o.platz ?? 0) * 5) % liste.length]
}
/** Pro Lernziel zwei Aufgaben (Tabelle füllen und Fehler finden; gleichmässig oder schneller und die nächste Zahl), in jedem Niveau */
export function kontrolleL2(niveau: Niveau, kind: string, samen = 1, platz?: number, klasse?: string): KontrollAufgabe[] {
  const o: Opt = { kind, samen, platz, klasse }
  const { s, k, fe } = kombi(niveau, o)
  const d: Reihe = { s, k, A: (n) => s + k * n }
  const r = zufall(hash(`${kind}|${platz}|kontrolle2|${s}|${k}|${samen}`))
  const n = BEREICH[niveau].spalten
  const a: AufgabeTeil[] = [
    zahl(`Figur 1 hat ${d.A(1)} Plättchen. Bei jeder neuen Figur kommen ${k} dazu. Wie viele Plättchen hat Figur 4?`, d.A(4), 'Plättchen:', ['Rechne von Figur zu Figur weiter.'], { tabelle: { zahlen: zeile(d, 4, [2, 3, 4]) } }),
    zahl(`Wie viele Plättchen hat Figur ${n}?`, d.A(n), 'Plättchen:', ['Rechne weiter.'], { tabelle: { zahlen: zeile(d, n, Array.from({ length: n - 1 }, (_, i) => i + 2)) } }),
  ]
  const falsch = d.A(fe) + r.wahl([-2, -1, 1, 2, k, -k].filter((x) => x !== 0 && d.A(fe) + x > 0))
  const werte: (number | null)[] = zeile(d, n)
  werte[fe - 1] = falsch
  const b: AufgabeTeil[] = [
    wahl('Bei welcher Figur ist die Zahl falsch?', Array.from({ length: n - 1 }, (_, i) => `Figur ${i + 2}`), `Figur ${fe}`, ['Prüfe den Abstand zwischen den Zahlen.'], { tabelle: { zahlen: werte } }),
    zahl(`Wie viele Plättchen hat Figur ${fe} wirklich?`, d.A(fe), 'Richtig:', ['Rechne von einer Figur, die stimmt.'], { tabelle: { zahlen: werte } }),
  ]
  /* Gleichmässig oder immer schneller (tv-1-5): Startwert, erster Zuwachs und Änderung kommen aus derselben Kombination */
  const d1 = 2 + (k % 4)
  const e = 1 + (fe % 2)
  const F = folgeAus('schneller', s, d1, e, 6)
  const G = folgeAus('gleich', s, k, 0, 5)
  const tauschen = (fe + k) % 2 === 0
  const c: AufgabeTeil[] = (tauschen ? [G, F] : [F, G]).map((f, i) => wachstumFrage(r, f, tabelleZu(f.art === 'schneller' ? { ...f, zahlen: f.zahlen.slice(0, 5), dazu: f.dazu.slice(0, 4) } : f), `Reihe ${'AB'[i]}.`))
  const dd: AufgabeTeil[] = [
    zahl(`Bei dieser Reihe kommt jedes Mal mehr dazu. Welche Zahl gehört zu Figur 5?`, F.zahlen[4], 'Plättchen:', ['Wie viel ist zuletzt dazugekommen? Wird es mehr oder weniger?'], { tabelle: tabelleZu(F, { unbekannt: [5, 6], dazuBekannt: [1, 2, 3], dazuGesucht: [4] }) }),
    zahl('Welche Zahl gehört zu Figur 6?', F.zahlen[5], 'Plättchen:', ['Wie viel kommt von Figur 5 zu Figur 6 dazu?'], { tabelle: { zahlen: F.zahlen.map((z, i) => (i === 5 ? null : z)), dazuZeile: [null, F.dazu[0], F.dazu[1], F.dazu[2], F.dazu[3], '?'] } }),
  ]
  const alle: KontrollAufgabe[] = [
    { id: 'k1', station: 't1', lernziel: 'tv-1-3', titel: 'Die Tabelle ausfüllen', teile: a },
    { id: 'k2', station: 't3', lernziel: 'tv-1-3', titel: 'Fehler in der Tabelle', teile: b },
    { id: 'k3', station: 'g2', lernziel: 'tv-1-5', titel: 'Gleichmässig oder schneller?', teile: c },
    { id: 'k4', station: 'g3', lernziel: 'tv-1-5', titel: 'Die nächste Zahl', teile: dd },
  ]
  return alle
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
