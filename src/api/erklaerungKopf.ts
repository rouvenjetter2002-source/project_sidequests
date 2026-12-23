/* Der Weg für die Erklärungen zum Kopfrechnen, Level 1 bis 4 (siehe docs/KOPFRECHNEN-ERKLAERUNGEN.md).
   Immer die Zahlen der gelösten Aufgabe. Plus und Minus springen am Zahlenstrahl, Mal ist ein Punktefeld, Teilen sind Schachteln.
   Ganz leichte Rechnungen (mal 2, mal 10) haben nur eine Karte. */
import type { Aufgabe } from './types'
import type { StrahlBogen, StrahlPunkt } from './erklaerungGrund2'
import { zahlKarte, type ErkBild, type ErkKarte } from './erklaerungKarte'

/** a = blau, b = orange, matt = zählt gerade nicht */
export type KopfFarbe = 'a' | 'b' | 'matt'
export interface KopfZeile { t: string; d: string }
export type KopfBild =
  /** Punktefeld: eine Farbe pro Reihe. nach: so sieht es nach der Antwort aus. platz: So viele Reihen haben Platz */
  | { art: 'feld'; spalten: number; platz: number; vor: KopfFarbe[]; nach: KopfFarbe[]; zeile: KopfZeile }
  /** Pro Schachtel die blauen und die orangen Stifte. platz: So viele Schachteln haben Platz */
  | { art: 'schachteln'; platz: number; vor: [number, number][]; nach: [number, number][]; zeile: KopfZeile }

const kopf = (k: KopfBild): ErkBild => ({ art: 'kopf', k })
const mal = <T,>(n: number, x: T): T[] => Array<T>(n).fill(x)
const zeile = (rechnung: string, r: number): KopfZeile => ({ t: `${rechnung} = ?`, d: `${rechnung} = ${r}` })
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
function plusMinusWeg(a: number, op: '+' | '−', b: number): ErkKarte[] {
  const v = op === '+' ? 1 : -1, plus = v === 1
  const gross = Math.floor(b / 10) * 10, rest = b - gross
  const m = a + v * gross, w = m + v * rest, e = m % 10
  const wort = plus ? 'vorwärts' : 'zurück'
  /* Geht der zweite Sprung über einen Zehner? Dann hilft ein Halt dort */
  const zehner = plus ? m + 10 - e : m - e
  const drueber = plus ? w > zehner : w < zehner
  const tipp = e === 0 ? (plus ? `Bei ${m} kommen nur Einer dazu.` : `Zähle von ${m} aus ${rest} zurück.`) : drueber ? `Halte beim Zehner an: Bis ${zehner} ${Math.abs(zehner - m) === 1 ? 'ist es 1' : `sind es ${Math.abs(zehner - m)}`}. Springe dann den Rest.` : `Rechne nur mit den Einern: ${e} ${op} ${rest}.`
  const bild = (phase: 1 | 2) => sprungBild([a, m, w], [`${op} ${gross}`, `${op} ${rest}`], phase, !plus)
  return [
    zahlKarte('Zuerst die Zehner', `Zerlege die ${b} in ${gross} und ${rest}. Springe zuerst ${gross} ${wort}. Wo landest du?`, 'Landung:', m, `Die Einer bleiben gleich. Nur die Zehner werden ${plus ? 'grösser' : 'kleiner'}.`, `${a} ${op} ${gross} = ${m}`, bild(1)),
    zahlKarte('Dann die Einer', `Springe jetzt noch ${rest} ${wort}. Wo landest du?`, 'Ergebnis:', w, tipp, `${m} ${op} ${rest} = ${w}, also ${a} ${op} ${b} = ${w}`, bild(2)),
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

/* ---------- Welcher Weg passt zur Aufgabe? ---------- */
/** «7 ⋅ 8» bleibt im Text auf einer Zeile */
const fest = (t: string) => t.replace(/ ([⋅:+−]) (?=\d)/g, '\u00a0$1\u00a0')
function kopfWeg(a: Aufgabe): ErkKarte[] {
  const n = (a.frage.match(/\d+/g) ?? []).map(Number), w = a.zahl!.wert
  const form = a.frage.replace(/\d+/g, 'n')
  switch (form) {
    case 'n + n = ?': return plusMinusWeg(n[0], '+', n[1])
    case 'n − n = ?': return plusMinusWeg(n[0], '−', n[1])
    case 'n + ? = n': return plusLueckeWeg(n[0], n[1])
    case 'n ⋅ n = ?': return malWeg(n[0], n[1])
    case 'n ⋅ ? = n': return malLueckeWeg(n[0], n[1], a.frage)
    case '? ⋅ n = n': return malLueckeWeg(n[0], n[1], a.frage)
    case 'n : n = ?': return geteiltWeg(n[0], n[1])
    case 'n : ? = n': return geteiltDurchWasWeg(n[0], n[1])
    case '? : n = n': {
      /* Die einfachere Zahl steht gleich vorne, damit die Rechnung nicht zweimal umgedreht wird */
      const [x, y] = EINFACH.indexOf(n[0]) < EINFACH.indexOf(n[1]) ? n : [n[1], n[0]]
      return malWeg(x, y, `Rechne umgekehrt mit Mal: ${x} ⋅ ${y}. `, `${w} : ${n[0]} = ${n[1]}`, 'Fehlende Zahl:')
    }
    default: throw new Error(`Kopfrechnen: kein Weg für ${a.frage}`)
  }
}
export const KOPF_WEGE: Record<string, (a: Aufgabe) => ErkKarte[]> = Object.fromEntries(['kopf1-plus', 'kopf1-minus', 'kopf2-zwei', 'kopf2-drei', 'kopf3-sechs', 'kopf3-sieben', 'kopf4-klein', 'kopf4-gross'].map((v) => [v, (a: Aufgabe) => kopfWeg(a).map((k) => ({ ...k, auftrag: fest(k.auftrag), tipp: fest(k.tipp) }))]))
