/* Der Weg für die Erklärungen zu Grundoperationen, Level 4 (siehe docs/GRUNDOPERATIONEN-ERKLAERUNGEN-4.md).
   Zwei Bilder tragen das Level: Mal und Geteilt sind Schachteln mit Stiften, die Klammer ist eine Tüte. */
import type { Aufgabe, GrundSpiel4 } from './types'
import type { ErkBild, ErkKarte } from './erklaerungKarte'
import type { Wechsel } from './erklaerungGrund3'
import { auswahl, nb, wahl, zahl } from './erklaerungGrund1'
import { GRUND4_VORLAGEN, klammerLoesung, klammerPaare, klammernPassen, lies, mitKlammern, musterSchritte, schrumpfe, warumNicht, wertVon } from './grundStufe4'
import { rechenText, rechenzeichen, type Rechenstein } from './grundRechenweg'

/** Eine Rechnung als Teile. Die Klammer ist eine Tüte mit eigenen Teilen. i: Stelle in der Rechnung, neu: gerade ausgerechnet, an: Darum geht es */
export type Teil = { t: string; i: number; neu?: boolean; an?: boolean } | { tuete: Teil[]; neu?: boolean }
export type GrundBild4 =
  /** Schachteln mit Stiften. inhalt: Stifte pro Schachtel, verdeckt: noch unbekannt, zeigt: nach der Antwort steht die Zahl da. bewegung: So bewegen sie sich nach der Antwort, nurEine: nur eine davon */
  | { art: 'schachteln'; dosen: number; inhalt: number; verdeckt: boolean; zeigt?: boolean; bewegung?: 'weg' | 'dazu'; nurEine?: boolean; rechnung: Wechsel }
  /** Leute steigen nach der Antwort aus oder ein */
  | { art: 'bus'; leute: Wechsel; gruppe: number; richtung: 'aus' | 'ein'; rechnung: Wechsel }
  /** Rechnung mit Tüten. vorher: Zeilen darüber, danach: So sieht sie nach der Antwort aus */
  | { art: 'zeile'; vorher: string[]; teile: Teil[]; danach: Teil[]; tippbar: boolean }
  /** Zeilen im Heft: vor dem Stück, das Stück, nach dem Stück. befund: Zeichen nach der Antwort */
  | { art: 'heft'; zeilen: { t: [string, string, string]; an: boolean; befund?: 'gut' | 'falsch'; schon?: boolean }[]; weiter?: Wechsel }
  /** Oben mit Tüte, unten ohne: Wie viel geht weg? */
  | { art: 'weg'; start: string; tuete: Wechsel; heft: string; weg: [Wechsel, Wechsel] }
  /** Rechnung und Zahlenlinie mit dem Ziel. marke: Der Punkt wandert (sofort oder nach der Antwort) */
  | { art: 'linie'; teile: Teil[]; danach?: Teil[]; ziel: number; skala: [number, number]; marke: { von?: number; nach: number; sofort: boolean } }
  /** links, Zeichen, rechts, Ziel. Was fehlt, fällt nach der Antwort hinein */
  | { art: 'rueck'; platz: [Wechsel, Wechsel, Wechsel]; ziel: string; pfeil?: 0 | 2; karten: { t: string; aus: boolean }[]; danach?: Teil[] }

type Art<A extends GrundSpiel4['art']> = Extract<GrundSpiel4, { art: A }>
type Steine = Rechenstein[]
const g = (x: GrundBild4): ErkBild => ({ art: 'grund4', g: x })
const punkt = (x: unknown) => x === '·' || x === ':'
const text = rechenText

/** Die Rechnung als Teile, Klammern als Tüten */
export function teileVon(z: Steine, neu = -1): Teil[] {
  let i = 0
  const lesen = (): Teil[] => {
    const aus: Teil[] = []
    while (i < z.length && z[i] !== ')') {
      const k = i++
      if (z[k] === '(') { const tuete = lesen(); i++; aus.push({ tuete }) } else aus.push({ t: String(z[k]), i: k, ...(k === neu ? { neu: true } : {}) })
    }
    return aus
  }
  return lesen()
}

/** Die Rechnung bleibt stehen, dahinter erscheint das Ergebnis */
const gleich = (z: Steine, r: number): Teil[] => [...teileVon(z), { t: '=', i: 98 }, { t: String(r), i: 99, neu: true }]

/* ---------- Rechentipps: ein Weg, nie das Ergebnis ---------- */
export const ruhig = (tipp: string, r: number, sonst: string) => ((tipp.match(/\d+/g) ?? []).some((x) => x === String(r)) ? sonst : tipp)
export function rechenTipp(a: number, op: string, b: number): string {
  const [z, e] = [b - (b % 10), b % 10]
  if (op === '+') return z && e ? ruhig(`Rechne zuerst ${a} + ${z}, dann noch + ${e}.`, a + b, `Rechne ${a} + ${b}.`) : `Zähle ${b} zu ${a} dazu.`
  if (op === '−' && b < 10 && a - b > 5) return `Zähle von ${a} um ${b} zurück.`
  if (op === '−') return a - b < 6 ? `Zähle von ${b} weiter bis ${a}.` : z && e ? ruhig(`Rechne zuerst ${a} − ${z}, dann noch − ${e}.`, a - b, `Wie weit ist es von ${b} bis ${a}?`) : `Wie weit ist es von ${b} bis ${a}?`
  if (op === ':') return `Wie oft passt ${b} in ${a}?`
  const [gross, klein] = a >= b ? [a, b] : [b, a]
  const [Z, E] = [gross - (gross % 10), gross % 10]
  if (!E && klein < 10) return `Rechne ${gross / 10} · ${klein} und hänge eine Null an.`
  return Z && E && klein < 10 ? ruhig(`Rechne ${Z} · ${klein} und ${E} · ${klein}. Zähle dann zusammen.`, a * b, `Zerlege die ${gross} in Zehner und Einer.`) : `${a} · ${b} heisst: ${a}-mal die ${b}.`
}
/** Von links nach rechts käme man unter 0 (28 − 32 + 24): Dann hilft es, zuerst alles mit Plus zusammenzuzählen */
const unterNull = (z: Steine) => musterSchritte(text(z)).some((s) => s.wert < 0)
const plusZuerst = (z: Steine): Steine => {
  const glieder = z.flatMap((x, i) => (typeof x === 'number' ? [{ n: x, o: i ? (z[i - 1] as string) : '+' }] : []))
  return [...glieder.filter((x) => x.o === '+'), ...glieder.filter((x) => x.o === '−')].flatMap((x, i): Steine => (i ? [x.o as Rechenstein, x.n] : [x.n]))
}
/** Tipp für eine ganze Rechnung: bei mehreren Zeichen nur, was zuerst kommt */
function tippFuer(z: Steine): string {
  const s = musterSchritte(text(z))
  if (unterNull(z)) return punkt(z[s[0].op]) ? `Rechne zuerst ${s[0].stueck}. Zähle danach alles mit Plus zusammen und nimm dann weg.` : 'Zähle zuerst alles mit Plus zusammen. Nimm dann weg.'
  return s.length === 1 ? rechenTipp(z[s[0].op - 1] as number, z[s[0].op] as string, z[s[0].op + 1] as number) : `Rechne zuerst ${s[0].stueck}.`
}
/** Der Rechenweg als Kette, zum Beispiel «13 + 4 · 17 = 13 + 68 = 81» */
export function kette(z: Steine): string {
  const zeilen = [text(z)]
  let jetzt = z
  for (const s of musterSchritte(text(z))) {
    if (!jetzt.some(punkt) && !jetzt.includes('(') && unterNull(jetzt)) return [...zeilen, kette(plusZuerst(jetzt))].join(' = ')
    jetzt = schrumpfe(jetzt, s.op, s.wert).zeile; zeilen.push(text(jetzt))
  }
  return zeilen.join(' = ')
}
const nachSchritt = (z: Steine) => { const s = musterSchritte(text(z))[0]; return { s, ...schrumpfe(z, s.op, s.wert) } }
/** Alle äusseren Tüten ausgerechnet */
function tuetenLeer(z: Steine): { zeile: Steine; werte: number[] } {
  const zeile: Steine = []
  const werte: number[] = []
  for (let i = 0; i < z.length; i++) {
    if (z[i] !== '(') { zeile.push(z[i]); continue }
    let [tiefe, k] = [1, i + 1]
    while (tiefe) { tiefe += z[k] === '(' ? 1 : z[k] === ')' ? -1 : 0; k++ }
    const w = wertVon(z.slice(i, k))
    zeile.push(w); werte.push(w); i = k - 1
  }
  return { zeile, werte }
}

/* ---------- Rechnung schrumpfen ---------- */
/** «Tippe das Zeichen an»: Jedes Zeichen, das jetzt drankommen darf, zählt */
function zeichenKarte(z: Steine, vorher: string[], titel: string, auftrag: string): ErkKarte {
  const { s } = nachSchritt(z)
  const ops = z.map((x, i) => (rechenzeichen(x) ? i : -1)).filter((i) => i >= 0)
  const frei = ops.filter((i) => typeof z[i - 1] === 'number' && typeof z[i + 1] === 'number' && !warumNicht(z, i))
  const tiefe = (i: number) => z.slice(0, i).reduce<number>((n, x) => n + (x === '(' ? 1 : x === ')' ? -1 : 0), 0)
  const tippZu = (e: string) => {
    const i = Number(e)
    if (tiefe(i) < tiefe(s.op)) return tiefe(s.op) > 1 ? 'Suche die Tüte, die ganz innen ist.' : 'Die Klammer ist wie eine Tüte. Schau zuerst hinein.'
    return tiefe(i) ? 'Auch in der Tüte gilt: Mal und Geteilt kommen vor Plus und Minus.' : 'Denke an die Schachteln: Was gehört zusammen?'
  }
  const weg = frei.length > 1 ? `Du darfst mit ${frei.map((i) => `${z[i - 1]} ${z[i]} ${z[i + 1]}`).join(' oder ')} beginnen. Wir nehmen zuerst ${s.stueck}.` : `${s.stueck} kommt zuerst.`
  return { ...auswahl({ titel, auftrag, bild: g({ art: 'zeile', vorher, teile: teileVon(z), danach: teileVon(z).map(leuchte([s.op - 1, s.op, s.op + 1])), tippbar: true }), tipp: tippZu(String(ops.find((i) => !frei.includes(i)) ?? ops[0])), tippZu }, [s.op], weg), auch: frei.map(String) }
}
const leuchte = (stellen: number[]) => (x: Teil): Teil => ('tuete' in x ? { ...x, tuete: x.tuete.map(leuchte(stellen)) } : stellen.includes(x.i) ? { ...x, an: true } : x)
const wertKarte = (z: Steine, vorher: string[], titel: string, auftrag: string): ErkKarte => {
  const { s, zeile, stelle } = nachSchritt(z)
  return zahl({ titel, auftrag, bild: g({ art: 'zeile', vorher, teile: teileVon(z).map(leuchte([s.op - 1, s.op, s.op + 1])), danach: zeile.length === 1 ? gleich(z, s.wert) : teileVon(zeile, stelle), tippbar: false }), tipp: rechenTipp(z[s.op - 1] as number, z[s.op] as string, z[s.op + 1] as number) }, 'Ergebnis:', s.wert, `${s.stueck} = ${s.wert}`)
}

const KURZ = { '+': 'dazu', '−': 'weg' } as Record<string, string>
function schrumpfLeicht(z: Steine): ErkKarte[] {
  const [a, o1, b, o2, c] = z as [number, string, number, string, number]
  const ganz = text(z)
  const r = wertVon(z)
  if (!punkt(o1) && !punkt(o2)) {
    const m = o1 === '+' ? a + b : a - b
    const steigt = (o: string, n: number) => (o === '+' ? `steigen ${n} ein` : `steigen ${n} aus`)
    const bus = (l: Wechsel, n: number, o: string, rechnung: Wechsel) => g({ art: 'bus', leute: l, gruppe: n, richtung: o === '+' ? 'ein' : 'aus', rechnung })
    return [
      zahl({ titel: 'Der Reihe nach', auftrag: `Im Bus sind ${a} Leute. Zuerst ${steigt(o1, b)}. Wie viele sind dann im Bus?`, bild: bus({ t: String(a), d: String(m) }, b, o1, { t: ganz, d: `${m} ${o2} ${c}` }), tipp: rechenTipp(a, o1, b) }, 'Leute:', m, `${a} ${o1} ${b} = ${m}`),
      zahl({ titel: 'Der nächste Halt', auftrag: `Danach ${steigt(o2, c)}. Wie viele sind jetzt im Bus?`, bild: bus({ t: String(m), d: String(r) }, c, o2, { t: `${m} ${o2} ${c}`, d: `${ganz} = ${r}` }), tipp: rechenTipp(m, o2, c) }, 'Leute:', r, `${m} ${o2} ${c} = ${r}. So rechnest du von links nach rechts.`),
    ]
  }
  if (punkt(o1)) {
    /* a : b · c */
    const m = a / b
    return [
      zahl({ titel: 'Zuerst verteilen', auftrag: `${a} Stifte kommen in ${b} Schachteln, in jede gleich viele. Wie viele sind in einer Schachtel?`, bild: g({ art: 'schachteln', dosen: b, inhalt: m, verdeckt: true, zeigt: true, rechnung: { t: ganz, d: `${m} · ${c}` } }), tipp: rechenTipp(a, ':', b) }, 'Stifte:', m, `${a} : ${b} = ${m}`),
      zahl({ titel: 'Dann vervielfachen', auftrag: `Jetzt nimmst du ${c} solche Schachteln. Wie viele Stifte sind das?`, bild: g({ art: 'schachteln', dosen: c, inhalt: m, verdeckt: false, rechnung: { t: `${m} · ${c}`, d: `${ganz} = ${r}` } }), tipp: rechenTipp(m, '·', c) }, 'Stifte:', r, `${m} · ${c} = ${r}. So rechnest du von links nach rechts.`),
    ]
  }
  const w = o2 === '·' ? b * c : b / c
  const [dosen, inhalt] = o2 === '·' ? [b, c] : [c, w]
  const bewegung = KURZ[o1] as 'weg' | 'dazu'
  const kurz = `${a} ${o1} ${w}`
  const bild = (nr: 1 | 2 | 3) => g({ art: 'schachteln', dosen, inhalt, verdeckt: o2 === ':' && nr < 3, zeigt: nr === 2, ...(nr === 3 ? { bewegung, nurEine: o2 === ':' } : {}), rechnung: nr === 1 ? { t: ganz } : nr === 2 ? { t: ganz, d: kurz } : { t: kurz, d: `${ganz} = ${r}` } })
  const gesucht = o2 === '·' ? 'Wie viele Stifte in den Schachteln sind' : 'Wie viele Stifte in einer Schachtel sind'
  const falsch = o2 === '·' ? `Wie viel ${a} ${o1} ${b} ist` : 'Wie viele Stifte alle Schachteln zusammen haben'
  const geschichte = o2 === '·' ? (o1 === '−' ? `Von ${a} Stiften gehen ${b} Schachteln weg. In jeder sind ${c} Stifte.` : `Zu ${a} Stiften kommen ${b} Schachteln dazu. In jeder sind ${c} Stifte.`)
    : (o1 === '−' ? `In ${c} Schachteln sind zusammen ${b} Stifte. Von ${a} Stiften gibst du eine Schachtel voll weg.` : `In ${c} Schachteln sind zusammen ${b} Stifte. Zu ${a} Stiften kommt eine Schachtel dazu.`)
  return [
    wahl({ titel: 'Was musst du zuerst wissen?', auftrag: `${geschichte} Was musst du zuerst wissen?`, bild: bild(1), tipp: o2 === '·' ? `Die ${b} sind keine Stifte. Was sind sie?` : `Das steht schon da: ${b} Stifte.` }, a % 2 ? [gesucht, falsch] : [falsch, gesucht], gesucht, `Darum rechnest du zuerst ${b} ${o2} ${c}.`),
    zahl({ titel: o2 === '·' ? 'Die Stifte in den Schachteln' : 'Eine Schachtel', auftrag: o2 === '·' ? `Wie viele Stifte sind in den ${b} Schachteln?` : `${b} Stifte sind in ${c} Schachteln, in jeder gleich viele. Wie viele sind in einer?`, bild: bild(2), tipp: rechenTipp(b, o2, c) }, 'Stifte:', w, `${b} ${o2} ${c} = ${w}`),
    zahl({ titel: 'Jetzt der Rest', auftrag: `Die Rechnung ist kürzer: ${kurz}. Wie viele Stifte ${o1 === '−' ? 'bleiben' : 'sind es zusammen'}?`, bild: bild(3), tipp: rechenTipp(a, o1, w) }, 'Stifte:', r, `${kurz} = ${r}`),
  ]
}
function schrumpfKarten(s: Art<'schrumpfen'>): ErkKarte[] {
  const z0 = lies(s.text)
  if (z0.length === 5) return schrumpfLeicht(z0)
  const schritte = musterSchritte(s.text)
  const zeilen = [z0]
  for (const x of schritte) zeilen.push(schrumpfe(zeilen[zeilen.length - 1], x.op, x.wert).zeile)
  const oben = (n: number) => zeilen.slice(0, n).map(text)
  const [z1, z2, z3] = zeilen.slice(1)
  if (schritte.length === 3) {
    const tuete = z0.includes('(')
    return [
      zeichenKarte(z0, [], 'Was kommt zuerst?', 'Welches Zeichen kommt zuerst dran? Tippe es an.'),
      wertKarte(z0, [], tuete ? 'In der Tüte' : 'Das erste Stück', tuete ? 'Wie viel ist in der Tüte?' : `Wie viel ist ${schritte[0].stueck}?`),
      zeichenKarte(z1, oben(1), 'Und jetzt?', `Jetzt steht da ${text(z1)}. Welches Zeichen kommt als nächstes?`),
      wertKarte(z1, oben(1), 'Das nächste Stück', `Wie viel ist ${schritte[1].stueck}?`),
      wertKarte(z2, oben(2), 'Der Schluss', `Übrig bleibt ${text(z2)}. Wie viel gibt das?`),
    ]
  }
  /* Tüte in der Tüte: Das zweite Stück rechnet die Karte vor, der Schluss kommt in einem */
  const zwei = zeichenKarte(z1, oben(1), 'Noch in der grossen Tüte', 'Du bist noch in der grossen Tüte. Welches Zeichen kommt jetzt?')
  const b = zwei.bild
  const vor = nb(`Mal und Geteilt kommen zuerst: ${schritte[1].stueck} = ${schritte[1].wert}.`)
  const r = wertVon(z0)
  return [
    zeichenKarte(z0, [], 'Tüte in der Tüte', 'In der Tüte steckt noch eine Tüte. Welches Zeichen kommt zuerst dran?'),
    wertKarte(z0, [], 'Die innere Tüte', 'Wie viel ist in der inneren Tüte?'),
    { ...zwei, lob: vor, loesung: vor, bild: b?.art === 'grund4' && b.g.art === 'zeile' ? g({ ...b.g, danach: teileVon(z2, schrumpfe(z1, schritte[1].op, schritte[1].wert).stelle) }) : b },
    wertKarte(z2, oben(2), 'Die grosse Tüte', `In der grossen Tüte steht ${schritte[2].stueck}. Wie viel ist das?`),
    zahl({ titel: 'Der Schluss', auftrag: `Jetzt steht da ${text(z3)}. Wie viel gibt das?`, bild: g({ art: 'zeile', vorher: oben(3).slice(1), teile: teileVon(z3), danach: gleich(z3, r), tippbar: false }), tipp: tippFuer(z3) }, 'Ergebnis:', r, kette(z3)),
  ]
}

/* ---------- Fehlerjagd im Heft ---------- */
function fehlerKarten(s: Art<'fehler'>): ErkKarte[] {
  const z = s.zeilen.map(lies)
  const r = wertVon(z[0])
  const f = s.falsch
  if (s.grund.includes('Klammer')) {
    /* a − (b ∘ c) … */
    const [a, , , b, o, c] = z[0] as [number, string, string, number, string, number]
    const w = o === '+' ? b + c : b - c
    const imHeft = o === '+' ? b : b + c
    const heft = `${a} − ${b} ${o} ${c}`
    const { zeile } = tuetenLeer(z[0])
    const bild = (k: number) => g({ art: 'weg', start: `${a} −`, tuete: { t: `${b} ${o} ${c}` }, heft, weg: [k === 1 ? { t: 'weg: ?', d: `weg: ${w}`, an: true } : { t: `weg: ${w}` }, k === 1 ? { t: '' } : k === 2 ? { t: 'weg: ?', d: `weg: ${imHeft}`, an: true } : { t: `weg: ${imHeft}` }] })
    return [
      zahl({ titel: 'Zeile 1: mit Tüte', auftrag: `Von ${a} geht die ganze Tüte weg. Wie viel ist in der Tüte?`, bild: bild(1), tipp: rechenTipp(b, o, c) }, 'In der Tüte:', w, `${b} ${o} ${c} = ${w}`),
      zahl({ titel: 'Zeile 2: ohne Tüte', auftrag: `Im Heft steht ${heft}. Wie viel geht dort weg?`, bild: bild(2), tipp: o === '+' ? 'Nur was nach einem Minus steht, geht weg.' : `Zuerst gehen ${b} weg, dann noch ${c}.` }, 'Weg:', imHeft, o === '+' ? `Nur ${b} ${b === 1 ? 'geht' : 'gehen'} weg. Die ${c} ${c === 1 ? 'kommt' : 'kommen'} sogar dazu.` : `${b} + ${c} = ${imHeft}`),
      wahl({ titel: 'Zeile 1 und Zeile 2', auftrag: `Es sollten ${w} weg, im Heft sind es ${imHeft}. Ist Zeile 2 richtig?`, bild: bild(3), tipp: 'Geht in beiden Zeilen gleich viel weg?' }, ['Ja', 'Nein'], 'Nein', 'Die Klammer darf erst weg, wenn sie ausgerechnet ist.'),
      zahl({ titel: 'Richtig weiter', auftrag: `In der Tüte sind ${w}. Rechne richtig weiter: Wie viel gibt ${text(zeile)}?`, bild: g({ art: 'zeile', vorher: [text(z[0])], teile: teileVon(zeile), danach: gleich(zeile, r), tippbar: false }), tipp: tippFuer(zeile) }, 'Ergebnis:', r, kette(zeile)),
    ]
  }
  const falschesStueck = s.grund.match(/wurde (.+) zu früh/)?.[1] ?? ''
  const stuecke = z.slice(0, -1).map((x, i) => (i === f - 1 ? falschesStueck : musterSchritte(text(x))[0].stueck))
  const zeilen = (i: number, wie: 'gut' | 'falsch') => s.zeilen.map((t, k) => {
    const p = k === i ? t.indexOf(stuecke[i]) : -1
    return { t: (p < 0 ? [t, '', ''] : [t.slice(0, p), stuecke[i], t.slice(p + stuecke[i].length)]) as [string, string, string], an: k === i || k === i + 1, ...(k === i + 1 ? { befund: wie } : {}) }
  })
  const bis = f || z.length - 2
  const fragen = Array.from({ length: bis }, (_, i) => {
    const gut = i !== f - 1
    const op = stuecke[i].split(' ')[1]
    const x = z[i]
    const mitTuete = x.includes('(')
    const nachher = x[musterStelle(x, stuecke[i]) + 2]
    const tipp = gut ? (mitTuete ? 'Die Klammer ist wie eine Tüte. Was ist darin?' : punkt(op) ? 'Mal und Geteilt kommen vor Plus und Minus.' : 'Kommt noch ein Zeichen, das früher dran wäre?')
      : mitTuete ? 'Schau, was in der Klammer steht.' : punkt(nachher) || punkt(x[musterStelle(x, stuecke[i]) - 2]) ? 'Gleich daneben steht noch ein Malzeichen.' : 'Plus und Minus sind gleich stark. In welche Richtung rechnest du dann?'
    const warum = gut ? `Ja, ${stuecke[i]} kommt zuerst dran.` : `Nein, ${stuecke[i]} kommt noch nicht dran. Zeile ${i + 2} ist falsch.`
    return wahl({ titel: `Zeile ${i + 1} und Zeile ${i + 2}`, auftrag: `Von Zeile ${i + 1} zu Zeile ${i + 2} wurde ${stuecke[i]} gerechnet. Durfte das zuerst drankommen?`, bild: g({ art: 'heft', zeilen: zeilen(i, gut ? 'gut' : 'falsch') }), tipp }, ['Ja', 'Nein'], gut ? 'Ja' : 'Nein', warum)
  })
  if (!f) {
    const vor = z[z.length - 2]
    return [...fragen, zahl({ titel: 'Die letzte Zeile', auftrag: `Rechne die letzte Zeile nach: Wie viel gibt ${text(vor)}?`, bild: g({ art: 'zeile', vorher: s.zeilen.slice(0, -2), teile: teileVon(vor), danach: gleich(vor, r), tippbar: false }), tipp: tippFuer(vor) }, 'Ergebnis:', r, `${text(vor)} = ${r}. Jede Zeile gibt gleich viel: Alles stimmt.`)]
  }
  const vor = z[f - 1]
  const { s: erster, zeile, stelle } = nachSchritt(vor)
  return [...fragen,
    wahl({ titel: 'Was kommt zuerst?', auftrag: `Zeile ${f + 1} ist falsch. Was kommt in ${text(vor)} zuerst?`, bild: g({ art: 'zeile', vorher: s.zeilen.slice(0, f - 1), teile: teileVon(vor), danach: teileVon(zeile, stelle), tippbar: false }), tipp: `${falschesStueck} war der Fehler.` }, erster.wert % 2 ? [erster.stueck, falschesStueck] : [falschesStueck, erster.stueck], erster.stueck, `${erster.stueck} = ${erster.wert}`),
    zahl({ titel: 'Richtig weiter', auftrag: `Rechne richtig weiter: Wie viel gibt ${text(zeile)}?`, bild: g({ art: 'zeile', vorher: s.zeilen.slice(0, f), teile: teileVon(zeile), danach: gleich(zeile, r), tippbar: false }), tipp: tippFuer(zeile) }, 'Ergebnis:', r, kette(zeile)),
  ]
}
/** Stelle des Rechenzeichens von «stueck» in der Zeile */
function musterStelle(z: Steine, stueck: string): number {
  const [a, o, b] = stueck.split(' ')
  return z.findIndex((x, i) => x === o && String(z[i - 1]) === a && String(z[i + 1]) === b)
}

/* ---------- Klammern setzen ---------- */
const ganz = (w: number) => Number.isInteger(w) && w >= 0
/** Geht die Rechnung ohne Komma und ohne Zahlen unter 0 auf? Nur solche Tüten kommen in den Karten vor */
const sauber = (z: Steine) => ganz(wertVon(z)) && musterSchritte(text(z)).every((s) => ganz(s.wert))
function klammerKarten(s: Art<'klammern'>): ErkKarte[] {
  const mit = (p: string[]) => mitKlammern(s, p)
  const w = (p: string[]) => wertVon(mit(p))
  const ohne = w([])
  const l = klammerLoesung(s)
  const nackt = mit([])
  const paare = klammerPaare(s.zahlen.length)
  const falschTipp = (p: string[], basis: number) => (w(p) === basis ? 'Diese Tüte ändert nichts. Was soll früher drankommen?' : ganz(w(p)) ? `So gibt es ${w(p)}. Gesucht ist ${s.ziel}.` : `Diese Rechnung geht nicht auf. Gesucht ist ${s.ziel}.`)
  const erste = s.anzahl === 1 ? undefined : l.find((p) => sauber(mit([p])) && w([p]) !== ohne) ?? l.find((p) => sauber(mit([p])))
  const probe = s.anzahl === 1 ? paare.filter((p) => sauber(mit([p])) && w([p]) !== ohne && w([p]) !== s.ziel).sort((x, y) => Math.abs(w([x]) - s.ziel) - Math.abs(w([y]) - s.ziel))[0] : erste
  const werte = [ohne, s.ziel, ...(probe ? [w([probe])] : [])]
  const skala: [number, number] = [Math.min(...werte), Math.max(...werte)]
  const linie = (teile: Steine, marke: Extract<GrundBild4, { art: 'linie' }>['marke'], danach?: Steine) => g({ art: 'linie', teile: teileVon(teile), ...(danach ? { danach: teileVon(danach) } : {}), ziel: s.ziel, skala, marke })
  const karten = [zahl({ titel: s.anzahl === 1 ? 'Ohne Klammer' : 'Ohne Klammern', auftrag: `Wie viel gibt die Rechnung ohne ${s.anzahl === 1 ? 'Klammer' : 'Klammern'}?`, bild: linie(nackt, { nach: ohne, sofort: false }), tipp: tippFuer(nackt) }, 'Ergebnis:', ohne, kette(nackt))]
  const mehr = s.ziel > ohne ? 'mehr' : 'weniger'
  if (s.anzahl === 1) karten.push(wahl({ titel: 'Mehr oder weniger?', auftrag: `Ohne Klammer gibt es ${ohne}, gesucht ist ${s.ziel}. Was brauchst du?`, bild: linie(nackt, { von: ohne, nach: ohne, sofort: true }), tipp: `Vergleiche ${ohne} und ${s.ziel}.` }, ['mehr', 'weniger'], mehr, `Du brauchst ${mehr}, also muss ein anderes Stück zuerst drankommen.`))
  let basis = ohne
  if (probe) {
    const p = w([probe])
    basis = p
    const passt = p > s.ziel ? 'zu viel' : 'zu wenig'
    if (s.anzahl === 1) karten.push(wahl({ titel: 'Eine Tüte probieren', auftrag: `Probiere eine Tüte: ${text(mit([probe]))} = ${p}. Passt das zu ${s.ziel}?`, bild: linie(mit([probe]), { von: ohne, nach: p, sofort: true }), tipp: `Vergleiche ${p} und ${s.ziel}.` }, ['zu viel', 'zu wenig', 'genau'], passt, `${p} ist ${passt}. Die Tüte gehört an einen anderen Ort.`))
    else {
      const leer = tuetenLeer(mit([probe]))
      karten.push(zahl({ titel: 'Die erste Tüte', auftrag: `Die erste Tüte ist schon da: ${text(mit([probe]))}. Wie viel gibt das?`, bild: linie(mit([probe]), { von: ohne, nach: p, sofort: false }), tipp: `In der Tüte sind ${leer.werte[0]}. ${leer.zeile.length > 3 ? tippFuer(leer.zeile) : `Rechne ${text(leer.zeile)}.`}` }, 'Ergebnis:', p, `${text(mit([probe]))} = ${kette(leer.zeile)}`))
    }
  }
  /* Die falsche Antwort: am liebsten eine Tüte, die nichts ändert */
  const richtig = s.anzahl === 1 ? l : [erste ?? l[0], ...l.filter((p) => p !== (erste ?? l[0]))]
  const start = s.anzahl === 1 ? [] : [richtig[0]]
  /* kurze Tüten zuerst, am liebsten um eine Malrechnung */
  const rang = (p: string) => { const [a, b] = p.split('-').map(Number); return (b - a) * 2 - (punkt(s.ops[a]) ? 1 : 0) }
  const andere = [...paare].sort((x, y) => rang(x) - rang(y)).map((p) => [...start, p]).filter((p) => p.every((x, i) => i === 0 || klammernPassen(x, start[0])) && w(p) !== s.ziel && (s.anzahl > 1 || p[0] !== probe))
  const falsch = andere.find((p) => w(p) === (s.anzahl === 1 ? ohne : basis)) ?? andere.find((p) => sauber(mit(p))) ?? andere[0]
  const [R, F] = [text(mit(richtig)), text(mit(falsch))]
  const { zeile, werte: innen } = tuetenLeer(mit(richtig))
  karten.push(wahl({ titel: s.anzahl === 1 ? 'Wo gehört die Tüte hin?' : 'Die zweite Tüte', auftrag: s.anzahl === 1 ? `Welche Tüte gibt ${s.ziel}?` : `${probe ? `${basis} ist noch ${basis > s.ziel ? 'zu viel' : 'zu wenig'}. ` : `Eine Tüte ist schon da: ${text(mit(start))}. `}Wo muss die zweite Tüte hin, damit es ${s.ziel} gibt?`,
    bild: linie(mit(start), { von: basis, nach: s.ziel, sofort: false }, mit(richtig)), tipp: falschTipp(falsch, s.anzahl === 1 ? ohne : basis) }, s.ziel % 2 ? [F, R] : [R, F], R, s.anzahl === 1 ? 'Jetzt kommt die Tüte zuerst dran.' : 'Jetzt kommen beide Tüten früher dran.'))
  karten.push(zahl({ titel: 'Nachrechnen', auftrag: `${innen.length > 1 ? `In den Tüten sind ${innen.join(' und ')}` : `In der ${s.anzahl > 1 ? 'grossen ' : ''}Tüte ${innen[0] === 1 ? 'ist 1' : `sind ${innen[0]}`}`}. Prüfe: Wie viel gibt ${text(zeile)}?`, bild: g({ art: 'zeile', vorher: [R], teile: teileVon(zeile), danach: gleich(zeile, s.ziel), tippbar: false }), tipp: tippFuer(zeile) }, 'Ergebnis:', s.ziel, kette(zeile)))
  return karten
}

/* ---------- Ziel-Zahl: vom Ziel aus rückwärts ---------- */
type Baum = { o: string; l: Baum; r: Baum; w: number; t: string } | { w: number; t: string; o?: undefined }
function baumVon(z: Steine): Baum {
  /* Das letzte Zeichen ausserhalb der Tüten, das zuletzt gerechnet wird */
  let tiefe = 0
  let stelle = -1
  z.forEach((x, i) => { if (x === '(') tiefe++; else if (x === ')') tiefe--; else if (!tiefe && rechenzeichen(x) && (stelle < 0 || punkt(z[stelle]) || !punkt(x))) stelle = i })
  if (stelle < 0) return z.length === 1 ? { w: z[0] as number, t: String(z[0]) } : baumVon(z.slice(1, -1))
  return { o: z[stelle] as string, l: baumVon(z.slice(0, stelle)), r: baumVon(z.slice(stelle + 1)), w: wertVon(z), t: text(z) }
}
const zahlenIn = (b: Baum): number[] => (b.o ? [...zahlenIn(b.l), ...zahlenIn(b.r)] : [b.w])
const AM_SCHLUSS: Record<string, (n: number) => string> = { '+': (n) => `kommt ${n} dazu`, '−': (n) => `geht ${n} weg`, '·': (n) => `rechnest du mal ${n}`, ':': (n) => `teilst du durch ${n}` }
function zielKarten(s: Art<'zielzahl'>): ErkKarte[] {
  const karten: ErkKarte[] = []
  const alleKarten = (frei: number[]) => s.zahlen.map((n) => ({ t: String(n), aus: !frei.includes(n) }))
  let b = baumVon(lies(s.muster))
  let stufe = 0
  while (b.o && (b.l.o || b.r.o)) {
    const beide = !!b.l.o && !!b.r.o
    const links = !!b.l.o
    const [offen, fest] = links ? [b.l, b.r] : [b.r, b.l]
    const z = b.w
    const platz: [Wechsel, Wechsel, Wechsel] = [links ? { t: '?', d: String(offen.w), an: true } : { t: String(fest.w) }, { t: b.o }, links ? { t: String(fest.w) } : { t: '?', d: String(offen.w), an: true }]
    const [n, m] = [fest.w, offen.w]
    const probe = links ? (b.o === '+' ? `${z} − ${n}` : b.o === '−' ? `${z} + ${n}` : b.o === '·' ? `${z} : ${n}` : `${z} · ${n}`) : b.o === '+' ? `${z} − ${n}` : b.o === '−' ? `${n} − ${z}` : b.o === '·' ? `${z} : ${n}` : `${n} : ${z}`
    const luecke = links ? `□ ${b.o} ${n} = ${z}` : `${n} ${b.o} □ = ${z}`
    const satz = beide ? `Aus ${zahlenIn(fest).join(' und ')} machst du ${n}. ` : links ? `${stufe ? 'Davor' : 'Am Schluss'} ${AM_SCHLUSS[b.o](n)}. ` : `Beginne mit der ${n}. `
    karten.push(zahl({ titel: stufe ? 'Noch einen Schritt zurück' : 'Vom Ziel aus denken', auftrag: `${satz}Welche Zahl fehlt? ${luecke}`, bild: g({ art: 'rueck', platz, ziel: String(z), pfeil: links ? 0 : 2, karten: alleKarten(zahlenIn(offen)) }), tipp: probe.includes(':') ? `Wie oft passt ${probe.split(' : ')[1]} in ${probe.split(' : ')[0]}?` : `Rechne ${probe}.` }, 'Zahl:', m, links ? `${m} ${b.o} ${n} = ${z}` : `${n} ${b.o} ${m} = ${z}`))
    b = offen
    stufe++
  }
  if (!b.o) return karten
  const [x, y] = [b.l.w, b.r.w]
  const richtig = `${x} ${b.o} ${y}`
  const wert = (o: string) => (o === '+' ? x + y : o === '−' ? x - y : o === '·' ? x * y : x / y)
  const moeglich = ['+', '−', '·', ':'].filter((o) => o === b.o || (wert(o) !== b.w && ganz(wert(o))))
  const ops = moeglich.filter((o) => o === b.o || moeglich.filter((q) => q !== b.o).slice(0, 2).includes(o))
  karten.push(wahl({ titel: 'Die übrigen Zahlen', auftrag: `Übrig sind ${x} und ${y}. Wie machst du daraus ${b.w}?`, bild: g({ art: 'rueck', platz: [{ t: String(x) }, { t: '?', d: b.o, an: true }, { t: String(y) }], ziel: String(b.w), karten: alleKarten([x, y]) }), tipp: 'Rechne jede Aufgabe aus und vergleiche.' }, ops.map((o) => `${x} ${o} ${y}`), richtig, `${richtig} = ${b.w}`))
  const muster = lies(s.muster)
  if (!muster.includes('(')) {
    karten.push(zahl({ titel: 'Zusammensetzen', auftrag: `Setze zusammen und prüfe: Wie viel gibt ${s.muster}?`, bild: g({ art: 'zeile', vorher: [], teile: teileVon(muster), danach: gleich(muster, s.ziel), tippbar: false }), tipp: tippFuer(muster) }, 'Ergebnis:', s.ziel, kette(muster)))
    return karten
  }
  const nackt = text(muster.filter((q) => q !== '(' && q !== ')'))
  const inhalt = s.muster.match(/\(([^()]+)\)/)![1]
  const aussen = baumVon(muster)
  const letztes: [Wechsel, Wechsel, Wechsel] = aussen.o ? [{ t: String(aussen.l.w) }, { t: aussen.o }, { t: String(aussen.r.w) }] : [{ t: '' }, { t: '' }, { t: '' }]
  karten.push(wahl({ titel: 'Zusammensetzen', auftrag: `Du brauchst ${inhalt} zuerst. Welche Rechnung gibt ${s.ziel}?`, bild: g({ art: 'rueck', platz: letztes, ziel: String(s.ziel), karten: [], danach: teileVon(muster) }), tipp: `Hier bleibt ${inhalt} nicht zusammen. Das soll aber zuerst drankommen.` }, s.ziel % 2 ? [s.muster, nackt] : [nackt, s.muster], s.muster, kette(muster)))
  return karten
}

/* ---------- Der Einstieg ---------- */
export const hatGrund4 = (a: Aufgabe) => !!a.spiel && (GRUND4_VORLAGEN as readonly string[]).includes(a.vorlage ?? '')
/** Lange Ketten dürfen vor dem Gleichzeichen umbrechen, sonst ragen sie auf dem Handy hinaus */
const umbruch = (t: string) => t.replace(/\u00a0=/g, ' =')
function weg(s: GrundSpiel4): ErkKarte[] {
  if (s.art === 'schrumpfen') return schrumpfKarten(s)
  if (s.art === 'fehler') return fehlerKarten(s)
  return s.art === 'klammern' ? klammerKarten(s) : zielKarten(s)
}
export const grundWeg4 = (a: Aufgabe): ErkKarte[] => weg(a.spiel as GrundSpiel4).map((k) => ({ ...k, lob: umbruch(k.lob), loesung: umbruch(k.loesung), auftrag: umbruch(k.auftrag) }))
/** «Jetzt du» braucht den gleichen Weg: gleiche Bauart der Rechnung, gleiche Art Fehler */
export const grundBauart4 = (a: Aufgabe) => {
  const s = a.spiel as GrundSpiel4
  const form = (t: string) => t.replace(/\d+/g, 'n')
  return `${a.vorlage}|${a.schwierigkeit}|${s.art === 'schrumpfen' ? form(s.text) : s.art === 'zielzahl' ? form(s.muster) : s.art === 'fehler' ? (s.falsch ? s.grund.includes('Klammer') : 'gut') : ''}`
}
