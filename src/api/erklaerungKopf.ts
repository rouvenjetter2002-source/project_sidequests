/* Der Weg für die Erklärungen zum Kopfrechnen, Level 1 bis 7 (siehe docs/KOPFRECHNEN-ERKLAERUNGEN.md).
   Immer die Zahlen der gelösten Aufgabe. Plus und Minus springen am Zahlenstrahl, Mal ist ein Punktefeld, Teilen sind Schachteln.
   Ab Level 6 zeigen zerschnittene Felder (wie bei den Grundoperationen) die Teile einer grossen Rechnung.
   Ganz leichte Rechnungen (mal 2, mal 10) haben nur eine Karte. */
import type { Aufgabe } from './types'
import { KOPF_VORLAGEN } from './kopfrechnen'
import type { StrahlBogen, StrahlPunkt } from './erklaerungGrund2'
import type { GrundBild3, Wechsel } from './erklaerungGrund3'
import { tausender as t } from './zahlAnzeige'
import { zahlKarte, type ErkBild, type ErkKarte } from './erklaerungKarte'

/** a = blau, b = orange, matt = zählt gerade nicht */
export type KopfFarbe = 'a' | 'b' | 'matt'
export interface KopfZeile { t: string; d: string }
export type KopfBild =
  /** Punktefeld: eine Farbe pro Reihe. nach: so sieht es nach der Antwort aus. platz: So viele Reihen haben Platz */
  | { art: 'feld'; spalten: number; platz: number; vor: KopfFarbe[]; nach: KopfFarbe[]; zeile: KopfZeile; /** So viel zählt jeder Punkt, vorher und nachher */ wert?: [string, string] }
  /** Pro Schachtel die blauen und die orangen Stifte. platz: So viele Schachteln haben Platz */
  | { art: 'schachteln'; platz: number; vor: [number, number][]; nach: [number, number][]; zeile: KopfZeile }

const kopf = (k: KopfBild): ErkBild => ({ art: 'kopf', k })
const mal = <T,>(n: number, x: T): T[] => Array<T>(n).fill(x)
const zeile = (rechnung: string, r: number): KopfZeile => ({ t: `${rechnung} = ?`, d: `${rechnung} = ${t(r)}` })
const reihen = (n: number) => (n === 1 ? '1 Reihe' : `${n} Reihen`)
const stifte = (n: number) => (n === 1 ? '1 Stift' : `${n} Stifte`)

/** x + y in zwei Schritten, ohne das Ergebnis */
function tippPlus(x: number, y: number): string {
  const z = Math.floor(y / 10) * 10, e = y - z
  return z && e ? `Rechne ${x} + ${z}, dann noch + ${e}.` : `Rechne ${x} + ${y}.`
}

/* ---------- Plus und Minus: zwei Sprünge ---------- */
function sprungBild(punkte: [number, number, number], texte: [string, string], phase: 1 | 2 | 3, zurueck = false, zuerstKlein = false, gegeben = false): ErkBild {
  const x = (n: number) => (zurueck ? 360 - n : n)
  const [a, m, c] = [x(40), x(zuerstKlein ? 118 : 235), x(325)]
  const p: StrahlPunkt[] = gegeben
    ? [{ x: a, wert: punkte[0] }, { x: m, wert: punkte[1] }, { x: c, wert: punkte[2] }]
    : [{ x: a, wert: punkte[0] }, { x: m, wert: punkte[1], danach: phase === 1 }, { x: c, wert: phase === 1 ? NaN : punkte[2], danach: phase === 2 }]
  /* gegeben: Die Zahlen stehen da, gesucht ist die Länge des Sprungs */
  const frage = (nr: 1 | 2) => (gegeben && phase === nr ? '+ ?' : undefined)
  const boegen: StrahlBogen[] = [
    { von: a, bis: m, text: texte[0], farbe: 'a', stand: phase === 1 ? 'neu' : 'da', frage: frage(1) },
    { von: m, bis: c, text: gegeben && phase === 1 ? '' : texte[1], farbe: 'b', stand: phase === 1 ? 'offen' : phase === 2 ? 'neu' : 'da', frage: frage(2) },
  ]
  return { art: 'grund2', g: { art: 'sprung', punkte: p, boegen } }
}
/** Vor dem zweiten Sprung beim runden Halt anhalten, wenn er darüber geht. stelle: 10 oder 100 */
function tippSprung(m: number, plus: boolean, rest: number, stelle: number): string {
  const w = plus ? m + rest : m - rest, e = m % stelle
  if (e === 0) return plus ? `Bei ${m} kommt nur die ${rest} dazu.` : `Zähle von ${m} aus ${rest} zurück.`
  const halt = plus ? m + stelle - e : m - e, weit = Math.abs(halt - m)
  if (plus ? w > halt : w < halt) return `Halte beim ${stelle === 10 ? 'Zehner' : 'Hunderter'} an: Bis ${halt} ${weit === 1 ? 'ist es 1' : `sind es ${weit}`}. Springe dann den Rest.`
  return stelle === 10 ? `Rechne nur mit den Einern: ${e} ${plus ? '+' : '−'} ${rest}.` : 'Die Hunderter ändern sich noch nicht. Rechne mit den Zehnern.'
}
/** Ein einziger Sprung */
function einSprung(titel: string, start: string, m: number, op: '+' | '−', c: number, schluss: string): ErkKarte {
  const plus = op === '+', w = plus ? m + c : m - c
  const [von, bis] = plus ? [40, 320] : [320, 40]
  const bild: ErkBild = { art: 'grund2', g: { art: 'sprung', punkte: [{ x: von, wert: m }, { x: bis, wert: w, danach: true }], boegen: [{ von, bis, text: `${op} ${c}`, farbe: 'b', stand: 'neu' }] } }
  return zahlKarte(titel, `${start}Springe ${c} ${plus ? 'vorwärts' : 'zurück'}. Wo landest du?`, 'Ergebnis:', w, tippSprung(m, plus, c, 10), `${m} ${op} ${c} = ${w}, also ${schluss}`, bild)
}
/** stelle: Bis 100 zuerst die Zehner springen, bis 1000 zuerst die Hunderter */
function plusMinusWeg(a: number, op: '+' | '−', b: number, stelle: 10 | 100 = 10, schluss = ''): ErkKarte[] {
  const v = op === '+' ? 1 : -1, plus = v === 1
  const gross = Math.floor(b / stelle) * stelle, rest = b - gross
  const m = a + v * gross, w = m + v * rest
  const wort = plus ? 'vorwärts' : 'zurück'
  const [erst, dann, gleich] = stelle === 10 ? ['Zehner', 'Einer', 'Die Einer bleiben'] : ['Hunderter', 'Zehner', 'Zehner und Einer bleiben']
  const bild = (phase: 1 | 2) => sprungBild([a, m, w], [`${op} ${gross}`, `${op} ${rest}`], phase, !plus)
  return [
    zahlKarte(`Zuerst die ${erst}`, `Zerlege die ${b} in ${gross} und ${rest}. Springe zuerst ${gross} ${wort}. Wo landest du?`, 'Landung:', m, `${gleich} gleich. Nur die ${erst} werden ${plus ? 'grösser' : 'kleiner'}.`, `${a} ${op} ${gross} = ${m}`, bild(1)),
    zahlKarte(`Dann die ${dann}`, `Springe jetzt noch ${rest} ${wort}. Wo landest du?`, 'Ergebnis:', w, tippSprung(m, plus, rest, stelle), `${m} ${op} ${rest} = ${w}, also ${schluss || `${a} ${op} ${b} = ${w}`}`, bild(2)),
  ]
}
function plusLueckeWeg(a: number, c: number): ErkKarte[] {
  const z = Math.ceil(a / 10) * 10, eins = z - a, zwei = c - z
  const bild = (phase: 1 | 2 | 3) => sprungBild([a, z, c], [`+ ${eins}`, `+ ${zwei}`], phase, false, true, true)
  return [
    zahlKarte('Bis zum nächsten Zehner', `Du startest bei ${a} und willst zu ${c}. Wie weit ist es bis ${z}?`, 'Sprung:', eins, `Zähle von ${a} aus weiter, bis du bei ${z} bist.`, `${a} + ${eins} = ${z}`, bild(1)),
    zahlKarte('Bis zum Ziel', `Wie weit ist es von ${z} bis ${c}?`, 'Sprung:', zwei, zwei < 10 ? `Zähle von ${z} aus weiter, bis du bei ${c} bist.` : zwei % 10 === 0 ? `Zähle von ${z} aus in Zehnerschritten bis ${c}.` : `Zähle von ${z} aus zuerst die Zehner, dann die Einer.`, `${z} + ${zwei} = ${c}`, bild(2)),
    zahlKarte('Beide Sprünge zusammen', `Wie weit bist du von ${a} bis ${c} gesprungen?`, 'Fehlende Zahl:', c - a, tippPlus(zwei, eins), `${eins} + ${zwei} = ${c - a}, also ${a} + ${c - a} = ${c}`, bild(3)),
  ]
}

/* ---------- Mal: ein Punktefeld ---------- */
/** Die einfachere der beiden Zahlen gibt die Reihen, wie bei den Hinweisen */
const EINFACH = [10, 2, 5, 9, 3, 4, 6, 7, 8]
function malWeg(a: number, b: number, vorher = '', schluss = `${a} ⋅ ${b} = ${a * b}`, label = 'Ergebnis:'): ErkKarte[] {
  const f = EINFACH.find((x) => x === a || x === b)!, m = f === a ? b : a, w = a * b
  const gedreht = f !== a && f !== 10 ? `${a} ⋅ ${b} gibt gleich viel wie ${f} ⋅ ${m}. ` : ''
  const start = vorher + gedreht
  const feld = (vor: KopfFarbe[], nach: KopfFarbe[], z: KopfZeile, spalten = m) => kopf({ art: 'feld', spalten, platz: vor.length, vor, nach, zeile: z })
  const ende = (titel: string, auftrag: string, tipp: string, weg: string, bild: ErkBild) => zahlKarte(titel, auftrag, label, w, tipp, weg === schluss ? weg : `${weg}, also ${schluss}`, bild)

  if (f === 10) return [ende('In Zehnern zählen', `${start}Hier sind ${reihen(m)}, in jeder liegen 10 Punkte. Wie viele Punkte sind es?`, 'Zähle in Zehnerschritten, bei jeder Reihe einen Schritt.', `${m} ⋅ 10 = ${w}`, feld(mal(m, 'a'), mal(m, 'a'), zeile(`${m} ⋅ 10`, w), 10))]
  if (f === 2) return [ende('Verdoppeln', `${start}Hier sind 2 Reihen, in jeder liegen ${m} Punkte. Wie viele Punkte sind es?`, `Rechne ${m} + ${m}.`, `${m} + ${m} = ${w}`, feld(['a', 'b'], ['a', 'b'], zeile(`${m} + ${m}`, w)))]
  if (f === 5 || f === 9) {
    const zehn = zahlKarte('Zuerst 10 Reihen', `${start}Nimm zuerst 10 Reihen statt ${f}. In jeder liegen ${m} Punkte. Wie viele Punkte sind es?`, 'Punkte:', 10 * m, `Rechne 10 ⋅ ${m}. Aus ${m} Einern werden ${m} Zehner.`, `10 ⋅ ${m} = ${10 * m}`, feld(mal(10, 'a'), mal(10, 'a'), zeile(`10 ⋅ ${m}`, 10 * m)))
    return [zehn, f === 5
      ? ende('Die Hälfte', '5 Reihen sind die Hälfte von 10 Reihen. Wie viele Punkte leuchten noch?', `Teile die ${10 * m} in zwei gleiche Teile.`, `Die Hälfte von ${10 * m} ist ${w}`, feld([...mal<KopfFarbe>(5, 'a'), ...mal<KopfFarbe>(5, 'matt')], [...mal<KopfFarbe>(5, 'a'), ...mal<KopfFarbe>(5, 'matt')], zeile(`5 ⋅ ${m}`, w)))
      : ende('Eine Reihe weg', `Das ist eine Reihe zu viel. Nimm die orange Reihe mit ${m} Punkten weg. Wie viele Punkte bleiben?`, `Rechne ${10 * m} − ${m}.`, `${10 * m} − ${m} = ${w}`, feld([...mal<KopfFarbe>(9, 'a'), 'b'], [...mal<KopfFarbe>(9, 'a'), 'matt'], zeile(`${10 * m} − ${m}`, w)))]
  }
  /* In zwei Stücke zerlegen: 3 = 2 + 1, 4 = 2 + 2, 6 = 5 + 1, 7 = 5 + 2, 8 = 5 + 3 */
  const k = f < 5 ? 2 : 5, r = f - k, [x, y] = [k * m, r * m]
  const farben = (eins: KopfFarbe, zwei: KopfFarbe) => [...mal(k, eins), ...mal(r, zwei)]
  const erste = zahlKarte(`Zuerst ${k} Reihen`, `${start}Die oberen ${k} Reihen leuchten. In jeder liegen ${m} Punkte. Wie viele Punkte sind das?`, 'Punkte:', x, k === 2 ? `Rechne ${m} + ${m}.` : `Rechne 5 ⋅ ${m}. Das ist die Hälfte von 10 ⋅ ${m}.`, `${k} ⋅ ${m} = ${x}`, feld(farben('a', 'matt'), farben('a', 'matt'), zeile(`${k} ⋅ ${m}`, x)))
  const bild = feld(farben('a', 'b'), farben('a', 'b'), zeile(`${x} + ${y}`, w))
  if (r === 1) return [erste, ende('Noch eine Reihe', `Jetzt kommt noch eine Reihe mit ${m} Punkten dazu. Wie viele Punkte sind es zusammen?`, tippPlus(x, y), `${x} + ${y} = ${w}`, bild)]
  if (f === 4) return [erste, ende('Nochmals gleich viele', 'Die unteren 2 Reihen haben gleich viele Punkte wie die oberen. Wie viele Punkte sind es zusammen?', `Verdopple die ${x}.`, `${x} + ${y} = ${w}`, bild)]
  return [erste,
    zahlKarte(`Dann die anderen ${r} Reihen`, `Jetzt leuchten die unteren ${r} Reihen. Wie viele Punkte sind das?`, 'Punkte:', y, `Rechne ${mal(r, m).join(' + ')}.`, `${r} ⋅ ${m} = ${y}`, feld(farben('matt', 'b'), farben('matt', 'b'), zeile(`${r} ⋅ ${m}`, y))),
    ende('Beide Stücke zusammen', 'Wie viele Punkte sind es zusammen?', tippPlus(x, y), `${x} + ${y} = ${w}`, bild)]
}

/** Mit wie vielen Gruppen das Kind beginnt, wenn «n» gesucht ist */
const anfang = (n: number) => (n > 5 ? 5 : n > 2 ? 2 : 1)

/** «a ⋅ ? = p» und «? ⋅ a = p»: Reihen mit je a Punkten, bis es p sind */
function malLueckeWeg(a: number, p: number, offen: string): ErkKarte[] {
  const n = p / a, k = anfang(n), da = k * a, rest = p - da
  const schluss = offen.replace('?', String(n))
  const bild = (vor: KopfFarbe[], nach: KopfFarbe[], z: KopfZeile) => kopf({ art: 'feld', spalten: a, platz: 10, vor, nach, zeile: z })
  if (a === 2 || a === 10) return [zahlKarte('Reihen legen', `Lege Reihen mit je ${a} Punkten, bis es ${p} sind. Wie viele Reihen brauchst du?`, 'Fehlende Zahl:', n, `Zähle in ${a}er-Schritten bis ${p}. Bei jedem Schritt kommt eine Reihe dazu.`, schluss, bild([], mal<KopfFarbe>(n, 'a'), { t: offen, d: schluss }))]
  const blau = mal<KopfFarbe>(k, 'a'), alle = [...blau, ...mal<KopfFarbe>(n - k, 'b')]
  return [
    ...(k > 1 ? [zahlKarte(`${k} Reihen legen`, `Lege Reihen mit je ${a} Punkten, bis es ${p} sind. ${k} Reihen liegen schon da. Wie viele Punkte sind das?`, 'Punkte:', da, k === 2 ? `Rechne ${a} + ${a}.` : `Rechne 5 ⋅ ${a}. Das ist die Hälfte von 10 ⋅ ${a}.`, `${k} ⋅ ${a} = ${da}`, bild(blau, blau, zeile(`${k} ⋅ ${a}`, da)))] : []),
    zahlKarte('Wie viele fehlen noch?', `${k > 1 ? '' : `Lege Reihen mit je ${a} Punkten, bis es ${p} sind. 1 Reihe liegt schon da. `}Wie viele Punkte fehlen noch bis ${p}?`, 'Es fehlen:', rest, `Rechne ${p} − ${da}.`, `${p} − ${da} = ${rest}`, bild(blau, blau, zeile(`${p} − ${da}`, rest))),
    zahlKarte('Alle Reihen zählen', `Lege die ${rest} Punkte dazu, in jede Reihe ${a}. Wie viele Reihen sind es am Schluss?`, 'Fehlende Zahl:', n, `Überlege zuerst: Wie viele Reihen geben die ${rest} Punkte? Zähle dann ${k === 1 ? 'die erste Reihe' : `die ${k} Reihen`} dazu.`, `${k} + ${n - k} = ${n} Reihen, also ${schluss}`, bild(blau, alle, { t: offen, d: schluss })),
  ]
}

/* ---------- Teilen: Schachteln füllen ---------- */
/** «p : d»: in jede Schachtel d Stifte, wie viele Schachteln? */
function geteiltWeg(p: number, d: number): ErkKarte[] {
  const n = p / d, k = anfang(n), da = k * d, rest = p - da
  const voll = (i: number): [number, number][] => mal(i, [d, 0])
  const alle: [number, number][] = [...voll(k), ...mal<[number, number]>(n - k, [0, d])]
  const bild = (vor: [number, number][], nach: [number, number][], z: KopfZeile) => kopf({ art: 'schachteln', platz: 10, vor, nach, zeile: z })
  const start = `Du hast ${p} Stifte. In jede Schachtel kommen ${d}. `
  const schluss = `${p} : ${d} = ${n}`
  if (d === 2 || d === 10) return [zahlKarte('Schachteln füllen', `${start}Wie viele Schachteln werden voll?`, 'Ergebnis:', n, `Zähle in ${d}er-Schritten bis ${p}. Bei jedem Schritt wird eine Schachtel voll.`, schluss, bild([], voll(n), zeile(`${p} : ${d}`, n)))]
  return [
    ...(k > 1 ? [zahlKarte(`Zuerst ${k} Schachteln`, `${start}${k} Schachteln sind schon voll. Wie viele Stifte sind das?`, 'Stifte:', da, k === 2 ? `Rechne ${d} + ${d}.` : `Rechne 5 ⋅ ${d}. Das ist die Hälfte von 10 ⋅ ${d}.`, `${k} ⋅ ${d} = ${da}`, bild(voll(k), voll(k), zeile(`${k} ⋅ ${d}`, da)))] : []),
    zahlKarte('Wie viele bleiben?', `${k > 1 ? '' : `${start}1 Schachtel ist schon voll. `}Wie viele von den ${p} Stiften hast du noch?`, 'Es bleiben:', rest, `Rechne ${p} − ${da}.`, `${p} − ${da} = ${rest}`, bild(voll(k), voll(k), zeile(`${p} − ${da}`, rest))),
    zahlKarte('Alle Schachteln zählen', `Fülle die ${rest} Stifte auch noch ein. Wie viele Schachteln sind am Schluss voll?`, 'Ergebnis:', n, `Überlege zuerst: Wie viele Schachteln füllst du mit ${rest} Stiften? Zähle dann ${k === 1 ? 'die erste Schachtel' : `die ${k} Schachteln`} dazu.`, `${k} + ${n - k} = ${n} Schachteln, also ${schluss}`, bild(voll(k), alle, zeile(`${p} : ${d}`, n))),
  ]
}
/** «p : ? = q»: q Schachteln, wie viele Stifte in jeder? */
function geteiltDurchWasWeg(p: number, q: number): ErkKarte[] {
  const d = p / q, k = anfang(d), da = k * q, rest = p - da
  const vor = mal<[number, number]>(q, [k, 0]), nach = mal<[number, number]>(q, [k, d - k])
  const bild = (n: [number, number][], z: KopfZeile) => kopf({ art: 'schachteln', platz: q, vor, nach: n, zeile: z })
  const start = `Du verteilst ${p} Stifte auf ${q} Schachteln, in jede gleich viele. Zuerst kommt in jede Schachtel ${stifte(k)}. `.replace(/kommt (in jede Schachtel \d+ Stifte)/, 'kommen $1')
  return [
    ...(k > 1 ? [zahlKarte('Stifte verteilen', `${start}Wie viele Stifte sind das?`, 'Stifte:', da, k === 2 ? `Rechne ${q} + ${q}.` : `Rechne ${q} ⋅ 5. Das ist die Hälfte von ${q} ⋅ 10.`, `${q} ⋅ ${k} = ${da}`, bild(vor, zeile(`${q} ⋅ ${k}`, da)))] : []),
    zahlKarte('Wie viele bleiben?', `${k > 1 ? '' : start}Wie viele von den ${p} Stiften hast du noch?`, 'Es bleiben:', rest, `Rechne ${p} − ${da}.`, `${p} − ${da} = ${rest}`, bild(vor, zeile(`${p} − ${da}`, rest))),
    zahlKarte('Den Rest verteilen', `Verteile die ${rest} Stifte auch noch auf die ${q} Schachteln. Wie viele Stifte sind am Schluss in einer Schachtel?`, 'Fehlende Zahl:', d, `Überlege zuerst: Wie viele von den ${rest} Stiften kommen in eine Schachtel? Zähle dann ${k === 1 ? 'den ersten Stift' : `die ersten ${k}`} dazu.`, `${k} + ${d - k} = ${d}, also ${p} : ${d} = ${q}`, bild(nach, { t: `${p} : ? = ${q}`, d: `${p} : ${d} = ${q}` })),
  ]
}

/* ---------- Level 5: zuerst Mal oder Geteilt, dann Plus oder Minus ---------- */
/** Eine Malrechnung auf einer einzigen Karte: So hilft der Tipp, ohne das Ergebnis zu nennen */
function tippMal(a: number, b: number): string {
  const f = EINFACH.find((x) => x === a || x === b)!, m = f === a ? b : a
  if (f === 10) return `Zähle in Zehnerschritten, ${m} Schritte.`
  if (f === 2) return `Rechne ${m} + ${m}.`
  if (f === 5) return `Rechne 10 ⋅ ${m}. Nimm davon die Hälfte.`
  if (f === 9) return `Rechne 10 ⋅ ${m}. Nimm dann einmal die ${m} weg.`
  if (f === 3) return `Verdopple die ${m}. Zähle dann nochmals ${m} dazu.`
  if (f === 4) return `Verdopple die ${m}. Verdopple dann nochmals.`
  return `Rechne 5 ⋅ ${m}. Zähle dann noch ${f === 6 ? `einmal die ${m}` : `${f - 5} ⋅ ${m}`} dazu.`
}
function dannWeg(erste: ErkKarte, m: number, op: '+' | '−', c: number, schluss: string): ErkKarte[] {
  if (c < 10) return [erste, einSprung('Dann der Rest', `Du bist jetzt bei ${m}. `, m, op, c, schluss)]
  const [x, y] = plusMinusWeg(m, op, c, 10, schluss)
  return [erste, { ...x, titel: 'Dann die Zehner' }, { ...y, titel: 'Am Schluss die Einer' }]
}
function malDannWeg(a: number, b: number, op: '+' | '−', c: number, schluss: string): ErkKarte[] {
  /* Die einfachere Zahl gibt die Reihen, so passt das Bild zum Tipp */
  const f = EINFACH.find((x) => x === a || x === b)!, m = f === a ? b : a
  const farben: KopfFarbe[] = f > 5 && f < 9 ? [...mal<KopfFarbe>(5, 'a'), ...mal<KopfFarbe>(f - 5, 'b')] : mal<KopfFarbe>(f, 'a')
  return dannWeg(zahlKarte('Zuerst Mal', `Mal kommt vor ${op === '+' ? 'Plus' : 'Minus'}. Rechne zuerst ${a} ⋅ ${b}. Wie viele Punkte sind das?`, 'Punkte:', a * b, tippMal(a, b), `${a} ⋅ ${b} = ${a * b}`,
    kopf({ art: 'feld', spalten: m, platz: f, vor: farben, nach: farben, zeile: zeile(`${a} ⋅ ${b}`, a * b) })), a * b, op, c, schluss)
}
function geteiltDannWeg(p: number, d: number, op: '+' | '−', c: number, schluss: string): ErkKarte[] {
  const n = p / d
  return dannWeg(zahlKarte('Zuerst Geteilt', `Geteilt kommt vor ${op === '+' ? 'Plus' : 'Minus'}. Rechne zuerst ${p} : ${d}. Du hast ${p} Stifte, in jede Schachtel kommen ${d}. Wie viele Schachteln werden voll?`, 'Schachteln:', n, `Überlege: Wie viele Male hat die ${d} in ${p} Platz?`, `${p} : ${d} = ${n}`,
    kopf({ art: 'schachteln', platz: 10, vor: [], nach: mal<[number, number]>(n, [d, 0]), zeile: zeile(`${p} : ${d}`, n) })), n, op, c, schluss)
}

/* ---------- Level 6 und 7: Nullen, zerschnittene Felder ---------- */
const nullen = (n: number) => (n % 10 === 0 ? 1 : 0)
/** «6 ⋅ 60» und «40 ⋅ 70»: zuerst ohne Nullen, dann zählt jeder Punkt 10 oder 100 */
function malRundWeg(a: number, b: number): ErkKarte[] {
  const [x, y] = [nullen(a) ? a / 10 : a, nullen(b) ? b / 10 : b], p = x * y
  const farben = mal<KopfFarbe>(x, 'a')
  const bild = (wert: [string, string], z: KopfZeile) => kopf({ art: 'feld', spalten: y, platz: x, vor: farben, nach: farben, zeile: z, wert })
  const zwei = nullen(a) + nullen(b) === 2
  const karten = [zahlKarte('Zuerst ohne Null', `Lass ${zwei ? 'beide Nullen' : 'die Null'} zuerst weg und rechne ${x} ⋅ ${y}. Wie viele Punkte sind das?`, 'Punkte:', p, tippMal(x, y), `${x} ⋅ ${y} = ${p}`, bild(['', ''], zeile(`${x} ⋅ ${y}`, p)))]
  const mitNull = (titel: string, vorne: string, wert: [string, string], stand: number, label: string, schluss: string) =>
    zahlKarte(titel, `${vorne} Jeder Punkt zählt jetzt ${wert[1]}. Wie viel zählen alle ${p} Punkte zusammen?`, label, stand * 10, `Rechne ${t(stand)} ⋅ 10. Dafür hängst du eine Null an.`, `${t(stand)} ⋅ 10 = ${t(stand * 10)}${schluss}`, bild(wert, zeile(`${t(stand)} ⋅ 10`, stand * 10)))
  const ende = `, also ${a} ⋅ ${b} = ${t(a * b)}`
  if (!zwei) return [...karten, mitNull('Dann mal 10', nullen(b) ? `Aus der ${y} wird wieder ${b}.` : `Aus der ${x} wird wieder ${a}.`, ['', '10'], p, 'Ergebnis:', ende)]
  return [...karten, mitNull('Die erste Null', `Aus der ${y} wird wieder ${b}.`, ['', '10'], p, 'Zusammen:', ''), mitNull('Die zweite Null', `Aus der ${x} wird wieder ${a}.`, ['10', '100'], p * 10, 'Ergebnis:', ende)]
}
/** «420 : 6»: 42 Zehner auf 6 Schachteln verteilen */
function geteiltRundWeg(p: number, d: number): ErkKarte[] {
  const z = p / 10, q = z / d
  const leer = mal<[number, number]>(d, [0, 0]), voll = mal<[number, number]>(d, [q, 0])
  return [
    zahlKarte('Zehner verteilen', `${p} sind ${z} Zehner. Verteile sie auf ${d} Schachteln, in jede gleich viele. Wie viele Zehner kommen in jede?`, 'Zehner:', q, `Rechne ${z} : ${d}. Überlege: ${d} mal wie viel gibt ${z}?`, `${z} : ${d} = ${q}`, kopf({ art: 'schachteln', platz: d, vor: leer, nach: voll, zeile: zeile(`${z} : ${d}`, q) })),
    zahlKarte('Zehner sind mehr wert', `In jeder Schachtel liegen ${q} Zehner. Welche Zahl ist das?`, 'Ergebnis:', q * 10, `Rechne ${q} ⋅ 10. Dafür hängst du eine Null an.`, `${q} ⋅ 10 = ${q * 10}, also ${p} : ${d} = ${q * 10}`, kopf({ art: 'schachteln', platz: d, vor: voll, nach: voll, zeile: zeile(`${q} ⋅ 10`, q * 10) })),
  ]
}

/** Ein Feld aus zwei Stücken nebeneinander. Die Texte zeigen «vorher» und «nachher» */
function zweiStuecke(anteil: number, oben: [Wechsel, Wechsel], links: number, stuecke: [Wechsel, Wechsel], z: KopfZeile, offen = true): ErkBild {
  const g: GrundBild3 = { art: 'feld', anteil: [anteil, 1], oben, links: [{ t: String(links) }], stuecke, spalt: [offen, offen], zeile: z }
  return { art: 'grund3', g }
}
/** Rechnen mit einer grossen Zahl, Teil für Teil, ohne das Ergebnis */
const tippTeile = (a: number, b: number) => (a > 10 && b < 10 && a % 10 ? `Rechne ${a - (a % 10)} ⋅ ${b} und ${a % 10} ⋅ ${b}. Zähle dann zusammen.` : `Rechne ${a} ⋅ ${b}.`)
/** x − y in zwei Schritten, ohne das Ergebnis */
function tippMinus(x: number, y: number): string {
  const z = Math.floor(y / 10) * 10, e = y - z
  return z && e ? `Rechne ${t(x)} − ${z}, dann noch − ${e}.` : `Rechne ${t(x)} − ${y}.`
}
function tippPlusGross(x: number, y: number): string {
  const h = Math.floor(y / 100) * 100
  return h && y > h ? `Rechne ${t(x)} + ${h}, dann noch + ${y - h}.` : `Rechne ${t(x)} + ${y > 20 && y % 10 ? `${y - (y % 10)}, dann noch + ${y % 10}` : y}.`
}

/** «16 ⋅ 6» und «18 ⋅ 18»: die grosse Zahl in Zehner und Einer zerlegen. hoch bleibt ganz */
function malZerlegenWeg(hoch: number, breit: number, schluss: string): ErkKarte[] {
  const e = breit % 10, z = breit - e, [x, y] = [hoch * z, hoch * e], w = x + y
  const oben: [Wechsel, Wechsel] = [{ t: String(z) }, { t: String(e) }]
  const bild = (i: 0 | 1 | 2) => zweiStuecke(0.62, oben, hoch,
    [i === 0 ? { t: '?', d: t(x), an: true } : { t: t(x), an: i === 2 }, i === 0 ? { t: '' } : i === 1 ? { t: '?', d: t(y), an: true } : { t: t(y), an: true }],
    i === 0 ? zeile(`${hoch} ⋅ ${z}`, x) : i === 1 ? zeile(`${hoch} ⋅ ${e}`, y) : zeile(`${t(x)} + ${t(y)}`, w), i < 2)
  return [
    zahlKarte('Das erste Stück', `Zerlege ${hoch === breit ? `eine ${breit}` : `die ${breit}`} in ${z} und ${e}. Rechne zuerst das blaue Stück: ${hoch} ⋅ ${z}.`, 'Stück:', x, z === 10 ? `Mal 10: Hänge an die ${hoch} eine Null an.` : `Rechne ${hoch} ⋅ ${z / 10} und hänge eine Null an.`, `${hoch} ⋅ ${z} = ${t(x)}`, bild(0)),
    zahlKarte('Das zweite Stück', `Rechne jetzt das orange Stück: ${hoch} ⋅ ${e}.`, 'Stück:', y, hoch < 10 ? tippMal(hoch, e) : e === 1 ? 'Mal 1: Die Zahl bleibt gleich.' : tippTeile(hoch, e), `${hoch} ⋅ ${e} = ${t(y)}`, bild(1)),
    zahlKarte('Beide Stücke zusammen', 'Zähle beide Stücke zusammen. Wie gross ist das ganze Feld?', 'Ergebnis:', w, tippPlusGross(x, y), `${t(x)} + ${t(y)} = ${t(w)}, also ${schluss}`, bild(2)),
  ]
}
/** «90 : 6»: Das Feld hat 90 Punkte und ist 6 hoch. Wie breit ist es? */
function geteiltZerlegenWeg(p: number, d: number): ErkKarte[] {
  const n = p / d, x = 10 * d, y = p - x, e = n - 10
  const bild = (i: 0 | 1 | 2) => zweiStuecke(0.62,
    [i === 0 ? { t: '?', d: '10', an: true } : { t: '10', an: i === 2 }, i === 0 ? { t: '' } : i === 1 ? { t: '?', d: String(e), an: true } : { t: String(e), an: true }], d,
    [{ t: String(x), an: i !== 1 }, { t: String(y), an: i > 0 }], i === 0 ? zeile(`${x} : ${d}`, 10) : i === 1 ? zeile(`${y} : ${d}`, e) : zeile(`10 + ${e}`, n), i < 2)
  return [
    zahlKarte('Das erste Stück', `Zerlege die ${p} in ${x} und ${y}. Beide kannst du gut durch ${d} teilen. Wie viel ist ${x} : ${d}?`, 'Oben steht:', 10, `Überlege: ${d} mal wie viel gibt ${x}?`, `${x} : ${d} = 10`, bild(0)),
    zahlKarte('Das zweite Stück', `Jetzt das orange Stück. Wie viel ist ${y} : ${d}?`, 'Oben steht:', e, `Überlege: ${d} mal wie viel gibt ${y}?`, `${y} : ${d} = ${e}`, bild(1)),
    zahlKarte('Beide zusammen', 'Zähle die beiden Zahlen oben zusammen. Wie breit ist das ganze Feld?', 'Ergebnis:', n, `Rechne 10 + ${e}.`, `10 + ${e} = ${n}, also ${p} : ${d} = ${n}`, bild(2)),
  ]
}
/** «16 ⋅ 15»: die Quadratzahl und noch ein Streifen */
function nachbarWeg(a: number, b: number): ErkKarte[] {
  const n = Math.min(a, b), q = n * n, w = a * b
  const oben: [Wechsel, Wechsel] = [{ t: String(n) }, { t: '1' }]
  return [
    zahlKarte('Zuerst das Quadrat', `Das blaue Stück ist ein Quadrat: ${n} ⋅ ${n}. Wie gross ist es?`, 'Quadrat:', q, `Rechne ${n} ⋅ 10 und ${n} ⋅ ${n - 10}. Zähle dann zusammen.`, `${n} ⋅ ${n} = ${q}`, zweiStuecke(0.8, oben, n, [{ t: '?', d: String(q), an: true }, { t: '' }], zeile(`${n} ⋅ ${n}`, q))),
    zahlKarte('Noch ein Streifen', `Es fehlt noch der orange Streifen: einmal die ${n}. Wie gross ist das ganze Feld?`, 'Ergebnis:', w, tippPlus(q, n), `${q} + ${n} = ${w}, also ${a} ⋅ ${b} = ${w}`, zweiStuecke(0.8, oben, n, [{ t: String(q), an: true }, { t: String(n), an: true }], zeile(`${q} + ${n}`, w), false)),
  ]
}
/** Eine runde Zahl statt einer krummen: «42 ⋅ 38» mit 40, «99 ⋅ 7» und «102 ⋅ 4» mit 100. d: So viel ist die runde Zahl zu gross (oder zu klein) */
function rundeWeg(krumm: number, rund: number, hoch: number, schluss: string): ErkKarte[] {
  const d = Math.abs(rund - krumm), weg = rund > krumm, x = rund * hoch, y = d * hoch, w = krumm * hoch, op = weg ? '−' : '+'
  const oben: [Wechsel, Wechsel] = [{ t: String(weg ? krumm : rund) }, { t: String(d) }]
  const bild = (st: [Wechsel, Wechsel], z: KopfZeile, offen = true) => zweiStuecke(0.8, oben, hoch, st, z, offen)
  const orange: Wechsel = { t: String(y), an: true }
  const tipp1 = rund === 100 ? `Mal 100: Hänge an die ${hoch} zwei Nullen an.` : `Rechne ${rund / 10} ⋅ ${hoch} und hänge eine Null an.`
  return [
    zahlKarte('Mit der runden Zahl', `Rechne mit ${rund} statt mit ${krumm}. Wie viel ist ${rund} ⋅ ${hoch}?`, 'Zuerst:', x, tipp1, `${rund} ⋅ ${hoch} = ${t(x)}`, bild(weg ? [{ t: '', an: true }, { t: '', an: true }] : [{ t: '?', d: t(x), an: true }, { t: '' }], zeile(`${rund} ⋅ ${hoch}`, x), !weg)),
    ...(d > 1 ? [zahlKarte(weg ? 'Was ist zu viel?' : 'Was fehlt noch?', `${rund} ist ${d} ${weg ? 'mehr' : 'weniger'} als ${krumm}. ${weg ? 'Das orange Stück ist zu viel' : 'Das orange Stück fehlt noch'}: ${d} ⋅ ${hoch}. Wie gross ist es?`, weg ? 'Zu viel:' : 'Es fehlen:', y, d === 2 ? `Rechne ${hoch} + ${hoch}.` : hoch < 10 ? tippMal(d, hoch) : tippTeile(hoch, d), `${d} ⋅ ${hoch} = ${y}`, bild([{ t: weg ? '' : t(x) }, { t: '?', d: String(y), an: true }], zeile(`${d} ⋅ ${hoch}`, y)))] : []),
    zahlKarte(weg ? 'Das Stück wegnehmen' : 'Das Stück dazuzählen', weg ? `${d === 1 ? `${rund} ist 1 mehr als ${krumm}. Das orange Stück mit ${hoch} ist zu viel. ` : ''}Nimm das orange Stück weg. Wie viel bleibt?` : `${d === 1 ? `${rund} ist 1 weniger als ${krumm}. Es fehlt noch einmal die ${hoch}. ` : ''}Zähle das orange Stück dazu. Wie viel ist es zusammen?`, 'Ergebnis:', w,
      weg ? tippMinus(x, y) : tippPlus(x, y), `${t(x)} ${op} ${y} = ${t(w)}, also ${schluss}`, bild(weg ? [{ t: '?', d: t(w), an: true }, { t: String(y), an: true, weg: true }] : [{ t: t(x), an: true }, orange], zeile(`${t(x)} ${op} ${y}`, w), weg)),
  ]
}
/** «32 ⋅ 5» und «22 ⋅ 50»: die Hälfte von mal 10 oder mal 100 */
function haelfteWeg(n: number, f: 5 | 50, schluss: string): ErkKarte[] {
  const g = 2 * f, x = n * g, w = n * f, oben: [Wechsel, Wechsel] = [{ t: String(f) }, { t: String(f) }]
  return [
    zahlKarte(`Zuerst mal ${g}`, `${g} ist das Doppelte von ${f}. Rechne zuerst ${n} ⋅ ${g}.`, 'Zuerst:', x, `Hänge an die ${n} ${g === 10 ? 'eine Null' : 'zwei Nullen'} an.`, `${n} ⋅ ${g} = ${t(x)}`, zweiStuecke(0.5, oben, n, [{ t: '', an: true }, { t: '', an: true }], zeile(`${n} ⋅ ${g}`, x), false)),
    zahlKarte('Die Hälfte', `Mal ${f} ist nur die Hälfte: das blaue Stück. Wie gross ist es?`, 'Ergebnis:', w, `Nimm zuerst die Hälfte von ${n}. Hänge dann ${g === 10 ? 'die Null' : 'die zwei Nullen'} wieder an.`, `Die Hälfte von ${t(x)} ist ${t(w)}, also ${schluss}`, zweiStuecke(0.5, oben, n, [{ t: '?', d: t(w), an: true }, { t: '' }], { t: `Die Hälfte von ${t(x)} = ?`, d: `Die Hälfte von ${t(x)} = ${t(w)}` })),
  ]
}
/** «48 ⋅ 25»: Immer vier 25er geben 100 */
function mal25Weg(n: number, schluss: string): ErkKarte[] {
  const k = n / 4, voll = (i: number): [number, number][] => mal(i, [4, 0])
  const bild = (vor: [number, number][], nach: [number, number][], z: KopfZeile) => kopf({ art: 'schachteln', platz: Math.max(10, k), vor, nach, zeile: z })
  return [
    zahlKarte('Vier 25er', 'Jeder Punkt zählt 25. In einer Schachtel liegen 4 Punkte. Wie viel zählt eine Schachtel?', 'Schachtel:', 100, 'Rechne 25 + 25. Verdopple dann nochmals.', '4 ⋅ 25 = 100', bild(voll(1), voll(1), zeile('4 ⋅ 25', 100))),
    zahlKarte('Schachteln füllen', `Du hast ${n} Punkte. In jede Schachtel kommen 4. Wie viele Schachteln werden voll?`, 'Schachteln:', k, n > 40 ? `40 Punkte füllen 10 Schachteln. Wie viele füllt der Rest?` : `Rechne ${n} : 4. Halbiere die ${n}, dann nochmals.`, `${n} : 4 = ${k}`, bild(voll(1), voll(k), zeile(`${n} : 4`, k))),
    zahlKarte('Hunderter zählen', `Jede Schachtel zählt 100. Wie viel zählen ${k} Schachteln?`, 'Ergebnis:', k * 100, `Hänge an die ${k} zwei Nullen an.`, `${k} ⋅ 100 = ${t(k * 100)}, also ${schluss}`, bild(voll(k), voll(k), zeile(`${k} ⋅ 100`, k * 100))),
  ]
}
/** Mal ab Level 6: Welcher Kniff passt? */
function malGrossWeg(vorlage: string, a: number, b: number): ErkKarte[] {
  const schluss = `${a} ⋅ ${b} = ${t(a * b)}`
  if (vorlage === 'kopf7-kniffe') {
    for (const [x, n] of [[a, b], [b, a]]) {
      if (x === 5 || x === 50) return haelfteWeg(n, x, schluss)
      if (x === 25) return mal25Weg(n, schluss)
      if (Math.abs(x - 100) < 3) return rundeWeg(x, 100, n, schluss)
    }
  }
  if (vorlage === 'kopf7-quadrat' && Math.abs(a - b) === 1) return nachbarWeg(a, b)
  if (vorlage === 'kopf7-quadrat' && a !== b) return rundeWeg(Math.min(a, b), (a + b) / 2, Math.max(a, b), schluss)
  if (nullen(a) || nullen(b)) return malRundWeg(a, b)
  return malZerlegenWeg(Math.min(a, b), Math.max(a, b), schluss)
}
/** Aufgaben mit dem gleichen Kniff gehören bei «Jetzt du» zusammen */
export function kopfArt(a: Aufgabe): string {
  const n = (a.frage.match(/\d+/g) ?? []).map(Number)
  const kniff = a.vorlage === 'kopf7-kniffe' ? (n.includes(25) ? '25' : n.includes(50) ? '50' : n.some((x) => x > 100) ? 'plus' : 'minus') : a.vorlage === 'kopf7-quadrat' && n[0] === n[1] && n[0] % 10 === 0 ? 'rund' : ''
  return `${a.frage.replace(/\d+/g, '')}|${kniff}`
}

/* ---------- Welcher Weg passt zur Aufgabe? ---------- */
/** «7 ⋅ 8» bleibt im Text auf einer Zeile */
const fest = (t: string) => t.replace(/ ([⋅:+−]) (?=\d)/g, '\u00a0$1\u00a0')
function kopfWeg(a: Aufgabe): ErkKarte[] {
  const n = (a.frage.match(/\d+/g) ?? []).map(Number), w = a.zahl!.wert
  const form = a.frage.replace(/\d+/g, 'n')
  const stelle = a.vorlage === 'kopf6-plusminus' ? 100 : 10
  const schluss = a.frage.replace('?', t(w))
  const gross = /^kopf[67]/.test(a.vorlage!)
  switch (form) {
    case 'n + n = ?': return plusMinusWeg(n[0], '+', n[1], stelle)
    case 'n − n = ?': return plusMinusWeg(n[0], '−', n[1], stelle)
    case 'n ⋅ n + n = ?': return malDannWeg(n[0], n[1], '+', n[2], schluss)
    case 'n ⋅ n − n = ?': return malDannWeg(n[0], n[1], '−', n[2], schluss)
    case 'n : n + n = ?': return geteiltDannWeg(n[0], n[1], '+', n[2], schluss)
    case 'n : n − n = ?': return geteiltDannWeg(n[0], n[1], '−', n[2], schluss)
    case 'n + ? = n': return plusLueckeWeg(n[0], n[1])
    case 'n ⋅ n = ?': return gross ? malGrossWeg(a.vorlage!, n[0], n[1]) : malWeg(n[0], n[1])
    case 'n ⋅ ? = n': return malLueckeWeg(n[0], n[1], a.frage)
    case '? ⋅ n = n': return malLueckeWeg(n[0], n[1], a.frage)
    case 'n : n = ?': return !gross ? geteiltWeg(n[0], n[1]) : w % 10 === 0 ? geteiltRundWeg(n[0], n[1]) : geteiltZerlegenWeg(n[0], n[1])
    case 'n : ? = n': return geteiltDurchWasWeg(n[0], n[1])
    case '? : n = n': {
      /* Die einfachere Zahl steht gleich vorne, damit die Rechnung nicht zweimal umgedreht wird */
      const [x, y] = EINFACH.indexOf(n[0]) < EINFACH.indexOf(n[1]) ? n : [n[1], n[0]]
      return malWeg(x, y, `Rechne umgekehrt mit Mal: ${x} ⋅ ${y}. `, `${w} : ${n[0]} = ${n[1]}`, 'Fehlende Zahl:')
    }
    default: throw new Error(`Kopfrechnen: kein Weg für ${a.frage}`)
  }
}
export const KOPF_WEGE: Record<string, (a: Aufgabe) => ErkKarte[]> = Object.fromEntries(KOPF_VORLAGEN.map((v) => [v, (a: Aufgabe) => kopfWeg(a).map((k) => ({ ...k, auftrag: fest(k.auftrag), tipp: fest(k.tipp) }))]))
