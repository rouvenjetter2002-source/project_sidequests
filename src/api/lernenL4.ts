/* Lektion 4 «Terme umformen» (1. Sek). In der Werkstatt haben lange Bretter eine unbekannte Länge n, kurze Stücke eine Zahl.
   n steht immer für eine Zahl (die Länge), nie für das Brett selbst. Alle Zahlen hängen vom Kind ab.
   Bis jetzt stehen Schritt 1 (Längen als Term), Schritt 2 (Gleich oder nicht?), Schritt 3 (Terme zusammenfassen) und Schritt 4 (Klammern auflösen, nur mittel und schwer). */
import { hash, zufall } from './plaettchen'
import type { AufgabeTeil } from './types'
import { klassenKind, PLATZ_MAX, type KontrollAufgabe, type Schritt, type Seeds, type Station } from './lernenL1'
import type { StandSchritt } from './lernenL1'
import { termGleich, termWert } from './termPruefen'

type Niveau = 'leicht' | 'mittel' | 'schwer'
type Zufall = ReturnType<typeof zufall>
const NAMEN = ['Ben', 'Mia', 'Lena', 'Noah', 'Jana', 'Luca', 'Sara', 'Timo']

/** Ein Stück der Latte: 0 = langes Brett (n cm), sonst die Länge des kurzen Stücks in cm */
export type Brett = number
export interface LatteAufgabe extends StandSchritt {
  /** bauen: Latte zum Term legen · term: Term zur Latte schreiben · verbessern: falsche Latte richtig legen · eigene: selbst legen und Term schreiben */
  art: 'bauen' | 'term' | 'verbessern' | 'eigene'
  /** Was am Anfang schon daliegt */
  start: Brett[]
  /** Gesuchte Anzahl langer Bretter und Zentimeter der kurzen Stücke (bei «eigene» leer) */
  lang?: number
  kurz?: number
}
export interface Latte { stuecke: number[]; rede: string; bildText: string; aufgaben: LatteAufgabe[]; mindestens: { lang: number; kurz: number }; lob: string }

/** «n+5», «2n+5» */
export const latteTerm = (lang: number, kurz: number) => [lang ? `${lang === 1 ? '' : lang}n` : '', kurz ? String(kurz) : ''].filter(Boolean).join('+')
export const langeVon = (l: Brett[]) => l.filter((x) => x === 0).length
export const kurzeVon = (l: Brett[]) => l.reduce((a, x) => a + x, 0)
/** Massstab der Zeichnung in Prozent der Werkbank. Das lange Brett ist absichtlich kein Vielfaches eines Zentimeters. */
export const BREITE_N = 20.7
export const BREITE_CM = 2.5
export const latteBreite = (l: Brett[]) => langeVon(l) * BREITE_N + kurzeVon(l) * BREITE_CM
const lange = (k: number) => (k === 1 ? '1 langes Brett' : `${k} lange Bretter`)

function latte(r: Zufall, niveau: Niveau): Latte {
  /* Auf leicht gibt es nur eine Sorte kurzer Stücke */
  const a = r.int(3, niveau === 'leicht' ? 6 : 4)
  const b = a + r.int(1, 3)
  const stuecke = niveau === 'leicht' ? [a] : [a, b]
  /* Aus welchen kurzen Stücken eine Latte bestehen kann, höchstens 14 cm */
  const wahlen = (niveau === 'leicht' ? [[a], [a, a]] : niveau === 'mittel' ? [[a, b], [a, a], [b, b]] : [[a, b], [a, a, b], [b, b], [a, a, a]]).filter((l) => kurzeVon(l) <= 14)
  const [k1, k2, k3] = r.mischen([...wahlen, ...wahlen, ...wahlen])
  const [l1, l2] = r.mischen(niveau === 'leicht' ? [2, 3] : [2, 3, niveau === 'schwer' ? 3 : 1])
  const l3 = r.int(1, 2)
  /* Die Latte zum Ablesen liegt durcheinander da, damit das Kind sortieren muss */
  const gelegt = r.mischen([...Array.from({ length: l2 }, () => 0), ...k2])
  const name = r.wahl(NAMEN)
  /* Häufiger Fehler: ein langes Brett zu viel, dafür ein kurzes Stück zu wenig */
  const falsch = [...Array.from({ length: l3 + 1 }, () => 0), ...k3.slice(1)]
  const c1 = kurzeVon(k1), c2 = kurzeVon(k2), c3 = kurzeVon(k3)
  const aufgaben: LatteAufgabe[] = [
    { art: 'bauen', start: [], lang: l1, kurz: c1, text: `Lege eine Latte, die ${latteTerm(l1, c1)} Zentimeter lang ist.`, tipp: '', hinweise: ['Der Term hat zwei Teile. Welcher Teil gehört zu den langen Brettern?', 'Die Zahl vor dem n sagt, wie viele lange Bretter du brauchst. Die Zahl ohne n sind Zentimeter.'], danach: `${lange(l1)} und ${c1} cm dazu: ${latteTerm(l1, c1)}.` },
    { art: 'term', start: gelegt, lang: l2, kurz: c2, text: 'Wie lang ist diese Latte? Schreibe als Term.', tipp: 'Zähle zuerst nur die langen Bretter, dann nur die kurzen Stücke.', hinweise: ['Schiebe gleiche Stücke zueinander. Welche haben die Länge n, welche haben eine Zahl?', 'Schreibe zuerst, wie viele n es sind. Zähle dann die Zentimeter der kurzen Stücke dazu.'], danach: `${gelegt.map((x) => (x ? String(x) : 'n')).join('+')} ist kurz geschrieben ${latteTerm(l2, c2)}.` },
    { art: 'verbessern', start: falsch, lang: l3, kurz: c3, text: `${name} sollte eine Latte mit der Länge ${latteTerm(l3, c3)} legen. Diese Latte ist falsch. Verbessere sie.`, tipp: '', hinweise: ['Vergleiche die Latte mit dem Term. Was ist zu viel, was fehlt?', 'Ein Brett, das zu viel ist, ziehst du von der Werkbank weg.'], danach: `Es braucht ${lange(l3)} und ${c3} cm: ${latteTerm(l3, c3)}.` },
  ]
  const mindestens = { lang: niveau === 'schwer' ? 2 : 1, kurz: 2 }
  if (niveau !== 'leicht') aufgaben.push({ art: 'eigene', start: [], text: `Lege eine eigene Latte mit mindestens ${mindestens.lang === 1 ? '1 langen Brett' : '2 langen Brettern'} und 2 kurzen Stücken. Schreibe ihre Länge als Term.`, tipp: 'Dein Term passt noch nicht zu deiner Latte. Zähle nochmals.', hinweise: ['Wie viele Stücke mit der Länge n liegen da?', 'Zähle die Zentimeter der kurzen Stücke zusammen.'], danach: '' })
  return {
    stuecke, mindestens, aufgaben, bildText: 'Eine Werkbank mit einem Vorrat an langen Brettern und kurzen Stücken',
    rede: `In der Werkstatt legst du Bretter zu einer langen Latte zusammen. Alle langen Bretter sind gleich lang, aber du weisst nicht, wie lang. Darum heisst ihre Länge n. ${niveau === 'leicht' ? `Die kurzen Stücke sind ${a} cm lang.` : `Die kurzen Stücke sind ${a} cm oder ${b} cm lang.`}`,
    lob: 'Merke dir: 2n+5 heisst 2 lange Bretter und noch 5 cm. n steht für eine Zahl, die du noch nicht kennst.',
  }
}

/* ═══════ Station «Die Länge ändern»: am Griff ziehen, alle langen Bretter wachsen gleich mit ═══════ */
export interface LaengeAufgabe extends StandSchritt {
  /** wert: n einstellen und Länge ausrechnen · mehr: Zuwachs bei n+1 · suche: ziehen, bis die Latte passt · kopf: zu gross für die Werkbank */
  art: 'wert' | 'mehr' | 'suche' | 'kopf'
  n?: number
  ziel?: number
  richtig: number
  vor: string
  nach: string
}
export interface Laenge { lang: number; kurz: number; nMax: number; bis: number; rede: string; bildText: string; aufgaben: LaengeAufgabe[]; lob: string }
function laenge(r: Zufall, niveau: Niveau): Laenge {
  const a = niveau === 'leicht' ? 2 : niveau === 'mittel' ? r.int(2, 3) : r.int(3, 4)
  const c = niveau === 'leicht' ? r.int(3, 6) : r.int(4, 9)
  const nMax = niveau === 'schwer' ? 8 : 9
  /* Die gesuchte Zahl steht nach den ersten beiden Aufgaben noch nicht da */
  const [n1, ...rest] = r.mischen([3, 4, 5, 6, 7, 8].filter((x) => x !== a && x !== c))
  const n2 = rest.find((x) => x !== n1 + 1)!
  const gross = niveau === 'leicht' ? r.int(10, 12) : niveau === 'mittel' ? r.wahl([15, 20, 25]) : r.int(21, 35)
  const t = latteTerm(a, c)
  const w = (n: number) => a * n + c
  return {
    lang: a, kurz: c, nMax, bis: Math.ceil((w(nMax) + 1) / 5) * 5, bildText: `Eine Latte aus ${a} langen Brettern und einem kurzen Stück auf einem Massstab. Die langen Bretter lassen sich ziehen.`,
    rede: `Diese Latte ist ${t} Zentimeter lang. Du kannst für n verschiedene Zahlen einsetzen. Ziehe am gelben Griff und beobachte alle langen Bretter.`,
    aufgaben: [
      { art: 'wert', n: n1, richtig: w(n1), text: `Stelle n = ${n1} ein. Wie lang ist die ganze Latte?`, vor: 'Sie ist', nach: 'cm lang.', tipp: `${a}n heisst ${a} ⋅ n. Es sind ${a} Bretter, und jedes ist ${n1}\u00a0cm lang.`, hinweise: ['Wie lang ist jetzt ein langes Brett? Wie viele davon liegen da?', 'Rechne zuerst alle langen Bretter aus. Zähle dann das kurze Stück dazu.'], danach: `${a} ⋅ ${n1} + ${c} = ${w(n1)}. Die Latte ist ${w(n1)}\u00a0cm lang.` },
      { art: 'mehr', richtig: a, text: 'n wird um 1 grösser. Um wie viel wird die ganze Latte länger?', vor: 'Sie wird um', nach: 'cm länger.', tipp: 'Probiere es aus: Ziehe um 1 weiter und schau auf alle langen Bretter.', hinweise: ['Welche Stücke werden länger, welche bleiben gleich?', 'Jedes lange Brett wird 1\u00a0cm länger.'], danach: `Jedes der ${a} langen Bretter wird 1\u00a0cm länger. Zusammen sind das ${a}\u00a0cm.` },
      { art: 'suche', ziel: w(n2), richtig: n2, text: `Die Latte soll genau ${w(n2)}\u00a0cm lang sein. Ziehe, bis sie passt.`, vor: '', nach: '', tipp: '', hinweise: ['Wo endet die Latte jetzt? Muss sie länger oder kürzer werden?', `Nimm vom Ganzen die ${c}\u00a0cm weg. Der Rest gehört zu ${a} gleich langen Brettern.`], danach: `Für n = ${n2} passt sie: ${a} ⋅ ${n2} + ${c} = ${w(n2)}.` },
      { art: 'kopf', n: gross, richtig: w(gross), text: `Für n = ${gross} hat die Latte keinen Platz mehr. Wie lang wäre sie?`, vor: 'Sie wäre', nach: 'cm lang.', tipp: `Setze ${gross} für n ein. Rechne zuerst ⋅, dann +.`, hinweise: ['Was kommt an die Stelle von n?', `Wie lang sind ${a} Bretter, wenn jedes ${gross}\u00a0cm lang ist? Vergiss das kurze Stück nicht.`], danach: `${a} ⋅ ${gross} + ${c} = ${w(gross)}. Die Latte wäre ${w(gross)}\u00a0cm lang.` },
    ],
    lob: `Merke dir: Im Term ${t} steht n für eine Zahl. Setzt du eine Zahl ein, bekommst du die Länge.`,
  }
}

/* ═══════ Station «Das verdeckte Stück»: vermuten, was unter dem Tuch liegt, dann das Tuch wegziehen ═══════ */
export interface TuchAufgabe extends StandSchritt {
  /** legen: verdeckte Bretter nachlegen · term: verdeckten Teil als Term schreiben · ganz: aus beiden Teilen die ganze Länge schreiben */
  art: 'legen' | 'term' | 'ganz'
  offen: Brett[]
  verdeckt: Brett[]
}
export interface Tuch { stuecke: number[]; rede: string; bildText: string; aufgaben: TuchAufgabe[]; lob: string }
const termVon = (l: Brett[]) => latteTerm(langeVon(l), kurzeVon(l))
function tuch(r: Zufall, niveau: Niveau): Tuch {
  const a = r.int(3, niveau === 'leicht' ? 6 : 4)
  const b = a + r.int(1, 3)
  const N = (k: number): Brett[] => Array.from({ length: k }, () => 0)
  /* Auf leicht gibt es nur eine Sorte, dafür ein oder zwei Stücke davon */
  const s = (): Brett[] => (niveau === 'leicht' ? Array.from({ length: r.int(1, 2) }, () => a) : [r.wahl([a, b])])
  /** Sichtbar und verdeckt nie gleich, keine Rechnung zweimal, und das Tuch hat neben der Latte noch Platz */
  const schon = new Set<string>()
  const paar = (bau: () => [Brett[], Brett[]]): [Brett[], Brett[]] => {
    for (let k = 0; k < 80; k++) {
      const [o, v] = bau(), ganz = termVon([...o, ...v])
      if (termVon(o) === termVon(v) || schon.has(ganz) || schon.has(termVon(v)) || latteBreite([...o, ...v]) > 93) continue
      schon.add(ganz).add(termVon(v))
      return [o, v]
    }
    return [[...N(1), a], [...N(2), a]]
  }
  /* Zuerst ist nur Langes sichtbar, danach auch ein kurzes Stück */
  const [o1, v1] = paar(() => [N(r.int(1, 2)), [...N(1), ...s()]])
  const [o2, v2] = paar(() => [[...s(), ...N(1)], [...N(r.int(1, 2)), ...s()]])
  const [o3, v3] = paar(() => [[...N(r.int(1, 2)), ...s()], [...s(), ...N(1)]])
  const [o4, v4] = paar(() => [[...s(), ...N(r.int(1, 2))], [...N(1), ...s()]])
  const weg = (o: Brett[], v: Brett[]) => `${termVon([...o, ...v])} ohne ${termVon(o)} ist ${termVon(v)}.`
  const hinweise = ['Was siehst du von der Latte? Was gehört noch dazu?', 'Schau die langen Bretter und die Zentimeter getrennt an: Wie viel fehlt jeweils bis zum Ganzen?']
  const nach = (o: Brett[], v: Brett[], text: string): TuchAufgabe => ({ art: 'legen', offen: o, verdeckt: v, text, tipp: '', hinweise, danach: weg(o, v) })
  const aufgaben: TuchAufgabe[] = [
    nach(o1, v1, `Die ganze Latte ist ${termVon([...o1, ...v1])} Zentimeter lang. Was liegt unter dem Tuch? Lege es nach.`),
    nach(o2, v2, `Jetzt ist die ganze Latte ${termVon([...o2, ...v2])} Zentimeter lang. Lege nach, was verdeckt ist.`),
    { art: 'term', offen: o3, verdeckt: v3, text: `Die ganze Latte ist ${termVon([...o3, ...v3])} Zentimeter lang. Wie lang ist der verdeckte Teil? Schreibe als Term.`, tipp: '', hinweise, danach: weg(o3, v3) },
  ]
  if (niveau !== 'leicht') aufgaben.push({ art: 'ganz', offen: o4, verdeckt: v4, text: `Der verdeckte Teil ist ${termVon(v4)} Zentimeter lang. Wie lang ist die ganze Latte? Schreibe als Term.`, tipp: 'Zähle Sichtbares und Verdecktes zusammen: zuerst die langen Bretter, dann die Zentimeter.', hinweise: ['Jetzt kennst du beide Teile. Was ist gesucht?', 'Wie viele lange Bretter sind es in beiden Teilen zusammen? Wie viele Zentimeter kommen dazu?'], danach: `${termVon(o4)} und ${termVon(v4)} sind zusammen ${termVon([...o4, ...v4])}.` })
  return {
    stuecke: niveau === 'leicht' ? [a] : [a, b], aufgaben, bildText: 'Eine Latte, deren rechter Teil unter einem Tuch liegt',
    rede: 'Auf der Werkbank liegt eine Latte. Den rechten Teil verdeckt ein Tuch. Es reicht über das Ende der Latte hinaus. Darum kannst du die Länge nicht ablesen.',
    lob: 'Merke dir: Lange Bretter und Zentimeter schaust du getrennt an. So findest du, was fehlt.',
  }
}

/* ═══════ Station «Der Bilderrahmen»: die Seiten auf die Werkbank ziehen, der Umfang wird zu einer geraden Latte ═══════ */
export type RahmenForm = 'rechteck' | 'dreieck' | 'haus' | 'quadrat'
/** Eine Seite von Punkt zu Punkt in cm. beschriftet = die Länge steht im Bild */
export interface RahmenSeite { b: Brett; beschriftet: boolean; x1: number; y1: number; x2: number; y2: number }
export interface RahmenAufgabe extends StandSchritt {
  /** umfang: Seiten ziehen und Term schreiben · seite: aus dem Umfang eine Seite finden · zahl: n einsetzen */
  art: 'umfang' | 'seite' | 'zahl'
  form: RahmenForm
  seiten: RahmenSeite[]
  start: Brett[]
  richtig: string
}
export interface Rahmen { rede: string; bildText: string; aufgaben: RahmenAufgabe[]; lob: string }
/** So lang ist n in den Zeichnungen (in cm): kein ganzer Zentimeter, damit man n nicht ablesen kann */
export const N_BILD = BREITE_N / BREITE_CM
export function rahmenSeiten(form: RahmenForm, c = 0, d = 0): RahmenSeite[] {
  const n = N_BILD
  const punkte: [number, number][] = form === 'dreieck' ? [[0, 0], [c, 0], [c / 2, Math.sqrt(n * n - (c * c) / 4)]]
    : form === 'haus' ? [[0, 0], [n, 0], [n, c], [n / 2, c + Math.sqrt(d * d - (n * n) / 4)], [0, c]]
      : [[0, 0], [n, 0], [n, form === 'quadrat' ? n : c], [0, form === 'quadrat' ? n : c]]
  const b: Brett[] = form === 'dreieck' ? [c, 0, 0] : form === 'haus' ? [0, c, d, d, c] : form === 'quadrat' ? [0, 0, 0, 0] : [0, c, 0, c]
  /* Beim Rechteck und beim Quadrat stehen nicht alle Längen da: Gleich lange Seiten soll das Kind selbst erkennen */
  const da = form === 'rechteck' ? [0, 1] : form === 'quadrat' ? [0] : b.map((_, i) => i)
  return b.map((x, i) => { const [p, q] = [punkte[i], punkte[(i + 1) % punkte.length]]; return { b: x, beschriftet: da.includes(i), x1: p[0], y1: p[1], x2: q[0], y2: q[1] } })
}
function rahmen(r: Zufall, niveau: Niveau): Rahmen {
  const [c, e] = r.mischen(niveau === 'leicht' ? [3, 4, 5, 6, 7, 8] : [4, 5, 6, 7, 8])
  const basis = r.int(3, 9)
  const wand = r.int(3, 5), dach = r.int(5, 7)
  const n = niveau === 'schwer' ? r.int(12, 25) : r.int(8, 12)
  const umfang = (form: RahmenForm, seiten: RahmenSeite[], text: string, tipp: string, danach: string): RahmenAufgabe => ({ art: 'umfang', form, seiten, start: [], text, tipp, danach, richtig: termVon(seiten.map((s) => s.b)), hinweise: ['Hast du jede Seite einmal gezählt, auch die ohne Beschriftung?', 'Ziehe alle Seiten auf die Werkbank. Zähle dann zuerst die langen Bretter, danach die Zentimeter.'] })
  const eck = rahmenSeiten('rechteck', c)
  const aufgaben: RahmenAufgabe[] = [umfang('rechteck', eck, 'Wie viele Zentimeter Holz braucht dieser rechteckige Rahmen? Schreibe als Term.', 'Ein Rechteck hat vier Seiten. Gegenüberliegende Seiten sind gleich lang.', `n+${c}+n+${c} ist kurz geschrieben 2n+${2 * c}.`)]
  if (niveau === 'leicht') {
    aufgaben.push(umfang('dreieck', rahmenSeiten('dreieck', basis), 'Dieser Rahmen hat drei Seiten. Wie viele Zentimeter Holz braucht er?', 'Gehe einmal rund um den Rahmen und zähle jede Seite genau einmal.', `n+n+${basis} ist kurz geschrieben 2n+${basis}.`))
    aufgaben.push(umfang('quadrat', rahmenSeiten('quadrat'), 'Dieser Rahmen ist ein Quadrat. Wie viele Zentimeter Holz braucht er?', 'Beim Quadrat sind alle vier Seiten gleich lang.', 'n+n+n+n ist kurz geschrieben 4n.'))
  } else {
    aufgaben.push(umfang('haus', rahmenSeiten('haus', wand, dach), 'Dieser Rahmen sieht aus wie ein Haus. Wie viele Zentimeter Holz braucht er?', 'Gehe einmal rund um den Rahmen und zähle jede Seite genau einmal.', `n+${wand}+${dach}+${dach}+${wand} ist kurz geschrieben n+${2 * wand + 2 * dach}.`))
    const zu = rahmenSeiten('rechteck', e).map((s) => ({ ...s, beschriftet: s.b === 0 }))
    aufgaben.push({ art: 'seite', form: 'rechteck', seiten: zu, start: [0, 0, 2 * e], richtig: String(e), text: `Für diesen rechteckigen Rahmen braucht es 2n+${2 * e} Zentimeter Holz. Wie lang ist eine kurze Seite?`, tipp: `Die ${2 * e}\u00a0cm sind für beide kurzen Seiten zusammen.`, hinweise: ['Welche Stücke der Latte gehören zu den langen Seiten?', 'Was übrig bleibt, verteilst du auf die beiden kurzen Seiten.'], danach: `Für die kurzen Seiten bleiben ${2 * e}\u00a0cm: ${2 * e} ÷ 2 = ${e}.` })
    aufgaben.push({ art: 'zahl', form: 'rechteck', seiten: eck, start: [0, c, 0, c], richtig: String(2 * n + 2 * c), text: `Der erste Rahmen braucht 2n+${2 * c} Zentimeter Holz. Wie viel ist das, wenn n = ${n} ist?`, tipp: `Setze ${n} für n ein. Rechne zuerst ⋅, dann +.`, hinweise: ['Was kommt an die Stelle von n?', 'Rechne zuerst die beiden langen Seiten aus.'], danach: `2 ⋅ ${n} + ${2 * c} = ${2 * n + 2 * c}. Es braucht ${2 * n + 2 * c}\u00a0cm Holz.` })
  }
  return {
    aufgaben, bildText: 'Ein Bilderrahmen aus Brettern, darunter die Werkbank',
    rede: 'Für einen Bilderrahmen brauchst du auf jeder Seite ein Brett. Wie viel Holz ist das zusammen? Lege alle Seiten in eine Reihe, dann siehst du es.',
    lob: 'Merke dir: Der Umfang ist die Länge aller Seiten zusammen. Gleiche Seiten zählst du zusammen.',
  }
}

/* ═══════ Schritt 2: Gleich oder nicht? ═══════ */
const teile = (l: Brett[]) => l.map((b) => (b ? String(b) : 'n')).join('+')
const nMal = (k: number): Brett[] => Array.from({ length: k }, () => 0)
/** Länge einer Latte, wenn für n eine Zahl eingesetzt wird */
export const latteLaenge = (l: Brett[], n: number) => l.reduce((a, b) => a + (b || n), 0)

/** Zwei Latten übereinander: links Bild, daneben der Term, der dazu gehört */
export interface LattenPaar { oben: Brett[]; unten: Brett[]; tOben: string; tUnten: string }
export type Urteil = 'immer' | 'manchmal' | 'nie'
export interface ZweiLattenAufgabe extends StandSchritt, LattenPaar { art: 'urteil' | 'finde'; urteil: Urteil; /** Nur hier sind beide gleich lang */ gleich?: number }
export interface ZweiLatten { nMax: number; bis: number; rede: string; bildText: string; aufgaben: ZweiLattenAufgabe[]; lob: string }
export const URTEILE: { id: Urteil; text: string }[] = [{ id: 'immer', text: 'immer gleich lang' }, { id: 'manchmal', text: 'nur manchmal gleich lang' }, { id: 'nie', text: 'nie gleich lang' }]
const N_MAX = 6
function zweiLatten(r: Zufall, niveau: Niveau): ZweiLatten {
  const c = r.int(2, 4), d = niveau === 'leicht' ? c : r.wahl([2, 3, 4].filter((x) => x !== c))
  const obenGleich: Brett[] = niveau === 'schwer' ? [0, c, 0, d, 0] : r.wahl([[0, c, 0, d], [c, 0, d, 0]])
  const immer: LattenPaar = { oben: obenGleich, unten: [...nMal(langeVon(obenGleich)), c + d], tOben: teile(obenGleich), tUnten: latteTerm(langeVon(obenGleich), c + d) }
  /* an+c und bn sind nur für ein einziges n gleich */
  const [k1, k2] = r.mischen([2, 3, 4, 5])
  const nurFuer = (k: number): LattenPaar => {
    const a = niveau === 'leicht' ? 1 : r.int(1, 2), mehr = niveau === 'leicht' || k > 3 ? 1 : r.int(1, 2)
    const oben = [...nMal(a), mehr * k], unten = nMal(a + mehr)
    return { oben, unten, tOben: latteTerm(a, mehr * k), tUnten: latteTerm(a + mehr, 0) }
  }
  const a3 = r.int(1, 2) + (niveau === 'schwer' ? 1 : 0), c3 = r.int(2, 5), e3 = r.int(1, 2)
  const nie: LattenPaar = { oben: [...nMal(a3), c3], unten: [...nMal(a3), c3 + e3], tOben: latteTerm(a3, c3), tUnten: latteTerm(a3, c3 + e3) }
  const frage = 'Sind die beiden Latten gleich lang?'
  const hinweise = ['Ziehe n ganz klein und ganz gross. Was machen die Enden der beiden Latten?', 'Zähle in jeder Latte zuerst die langen Bretter, dann die Zentimeter. Was ist gleich, was ist verschieden?']
  const m1 = nurFuer(k1), m2 = nurFuer(k2)
  const urteile: ZweiLattenAufgabe[] = r.mischen([
    { ...immer, art: 'urteil' as const, urteil: 'immer' as const, text: frage, tipp: 'Zähle in beiden Latten die langen Bretter und die Zentimeter.', hinweise, danach: `${immer.tOben} und ${immer.tUnten} sind immer gleich lang: gleich viele lange Bretter und gleich viele Zentimeter.` },
    { ...m1, art: 'urteil' as const, urteil: 'manchmal' as const, gleich: k1, text: frage, tipp: 'Hast du alle Zahlen für n ausprobiert? Achte auf die Enden.', hinweise, danach: `Nur für n = ${k1} sind beide gleich lang, sonst nicht. ${m1.tOben} und ${m1.tUnten} sind also verschiedene Terme.` },
    { ...nie, art: 'urteil' as const, urteil: 'nie' as const, text: frage, tipp: 'Schau auf den Abstand zwischen den beiden Enden. Ändert er sich?', hinweise, danach: `Die untere Latte ist immer ${e3}\u00a0cm länger, egal wie gross n ist.` },
  ])
  const paare = [immer, m1, nie, m2]
  return {
    nMax: N_MAX, bis: Math.ceil((Math.max(...paare.flatMap((p) => [latteLaenge(p.oben, N_MAX), latteLaenge(p.unten, N_MAX)])) + 1) / 5) * 5,
    bildText: 'Zwei Latten übereinander auf einem Massstab. Die langen Bretter lassen sich ziehen.',
    rede: 'Hier liegen zwei Latten übereinander. Alle langen Bretter sind gleich lang, in beiden Latten. Ziehst du am gelben Griff, ändern sich alle zusammen.',
    aufgaben: [...urteile, { ...m2, art: 'finde', urteil: 'manchmal', gleich: k2, text: 'Ziehe am Griff, bis beide Latten genau gleich lang sind.', tipp: '', hinweise: ['Welche Latte ist jetzt länger? Was passiert, wenn n grösser wird?', 'Vergleiche: Was hat die untere Latte mehr, was hat die obere Latte mehr?'], danach: `Für n = ${k2} sind beide ${latteLaenge(m2.oben, k2)}\u00a0cm lang. Bei jeder anderen Zahl nicht.` }],
    lob: 'Merke dir: Zwei Terme sind nur dann gleich, wenn für jede Zahl dasselbe herauskommt. Eine einzige Zahl reicht nicht als Beweis.',
  }
}

/** Station «Gegenbeispiel gesucht»: eine Behauptung mit einer einzigen Zahl widerlegen */
export interface GegenAufgabe extends StandSchritt {
  /** ziehen: n am Griff · waehlen: n eintippen · urteil: Stimmt sie überhaupt? · satz: in eigenen Worten */
  art: 'ziehen' | 'waehlen' | 'urteil' | 'satz'
  name: string
  paar: LattenPaar
  gleich?: number
  optionen?: { text: string; richtig: boolean; tipp: string }[]
  muster?: string
}
export interface Gegen { nMax: number; bis: number; rede: string; bildText: string; aufgaben: GegenAufgabe[]; lob: string }
function gegen(r: Zufall, niveau: Niveau): Gegen {
  const [n1, n2, n3] = r.mischen(NAMEN)
  const a = niveau === 'schwer' ? 3 : 2, c = r.int(2, niveau === 'leicht' ? 3 : 4)
  /* «2n+3 ist 5n»: stimmt nur für n = 1 */
  const p1: LattenPaar = { oben: [...nMal(a), c], unten: nMal(a + c), tOben: latteTerm(a, c), tUnten: latteTerm(a + c, 0) }
  const b = niveau === 'leicht' ? 1 : r.int(1, 3), mehr = niveau === 'schwer' ? r.int(2, 3) : r.int(1, 2), k = r.int(2, 5)
  const p2: LattenPaar = { oben: [], unten: [], tOben: latteTerm(b + mehr, 0), tUnten: latteTerm(b, mehr * k) }
  const e = r.int(3, 9), g = r.int(2, 4)
  const p3: LattenPaar = { oben: [], unten: [], tOben: g === 2 ? `n+${e}+n` : `${g - 1}n+${e}+n`, tUnten: latteTerm(g, e) }
  const hinweise = ['Bei welcher Zahl kommt nicht dasselbe heraus? Eine einzige genügt.', 'Setze deine Zahl in beide Terme ein. Rechne zuerst ⋅, dann +.']
  const aufgaben: GegenAufgabe[] = [
    { art: 'ziehen', name: n1, paar: p1, gleich: 1, text: `Zeige, dass ${n1} nicht recht hat. Ziehe am Griff und rechne beide Längen aus.`, tipp: '', hinweise, danach: '' },
    { art: 'waehlen', name: n2, paar: p2, gleich: k, text: `Finde eine Zahl, mit der du ${n2} widerlegst.`, tipp: '', hinweise, danach: '' },
    { art: 'urteil', name: n3, paar: p3, text: 'Stimmt diese Behauptung?', tipp: '', hinweise: ['Suche zuerst ein Gegenbeispiel. Findest du eines?', 'Zähle in beiden Termen, wie viele n es sind und welche Zahl dazukommt.'], danach: `Die Behauptung stimmt: In beiden Termen ${g === 1 ? 'steckt' : 'stecken'} ${g} n und dazu ${e}.`,
      optionen: r.mischen([
        { text: `Ja. In beiden Termen stecken ${g} n und dazu ${e}.`, richtig: true, tipp: '' },
        { text: 'Ja. Ich habe eine Zahl eingesetzt und es hat gestimmt.', richtig: false, tipp: 'Eine einzige Zahl beweist nicht, dass es immer stimmt. Suche einen besseren Grund.' },
        { text: 'Nein. Die beiden Terme sehen verschieden aus.', richtig: false, tipp: 'Verschieden aussehen heisst nicht verschieden sein. Setze eine Zahl ein.' },
        { text: `Nein. Für grosse Zahlen ist ${p3.tOben} grösser.`, richtig: false, tipp: 'Prüfe es mit einer grossen Zahl, zum Beispiel mit 100.' },
      ]) },
  ]
  if (niveau === 'schwer') aufgaben.push({ art: 'satz', name: n1, paar: p1, text: 'Warum reicht ein einziges Gegenbeispiel, um eine Behauptung zu widerlegen? Erkläre es in einem Satz.', tipp: '', hinweise: [], danach: 'Ein Gegenbeispiel reicht, weil «immer» für jede Zahl gelten muss.', muster: '«Immer gleich» heisst, dass es für jede Zahl stimmt. Stimmt es für eine Zahl nicht, ist die Behauptung falsch.' })
  return {
    aufgaben, nMax: N_MAX, bis: Math.ceil(((a + c) * N_MAX + 1) / 5) * 5, bildText: 'Eine Behauptung über zwei Terme',
    rede: `${n1} behauptet, dass zwei Terme immer gleich sind. Für n = 1 stimmt das sogar. Findest du eine Zahl, bei der es nicht stimmt? So eine Zahl heisst Gegenbeispiel.`,
    lob: 'Merke dir: Ein Gegenbeispiel genügt, und die Behauptung «immer gleich» ist widerlegt.',
  }
}

/** Station «Paare finden»: gleiche Terme aufeinanderziehen, eine Karte bleibt übrig */
export interface Paare { karten: { term: string; paar: number }[]; rest: string; restPartner: string; rede: string; bildText: string; aufgaben: [StandSchritt, StandSchritt]; lob: string }
const vielN = (k: number) => (k === 1 ? 'n' : `${k}n`)
function paare(r: Zufall, niveau: Niveau): Paare {
  const [a, c] = r.mischen(niveau === 'leicht' ? [2, 3, 4] : [2, 3, 4, 5])
  /* Verwechslungen: n und Zahl vertauscht (2n+4 und 4n+2), alles zu n gezählt (2n+4 und 6n) */
  const alle: [number, number][] = [[a, c], [c, a], [a + c, 0], ...r.mischen<[number, number]>([[a, c + 1], [a + 1, c], [c, a + 1], [c + 1, a]]).filter(([x, y], i, l) => !(x === a && y === c) && !(x === c && y === a) && l.findIndex((z) => z[0] === x && z[1] === y) === i)]
  const wie = niveau === 'leicht' ? 3 : 4
  const kurz = ([x, y]: [number, number]) => (y ? r.wahl([`${vielN(x)}+${y}`, `${y}+${vielN(x)}`]) : vielN(x))
  const langForm = ([x, y]: [number, number]) => {
    if (!y) return `${vielN(a)}+${vielN(c)}`
    const t = r.int(1, y - 1)
    return niveau === 'schwer' ? r.wahl([`${t}+n+${y - t}+${vielN(x - 1)}`, `n+${t}+${vielN(x - 1)}+${y - t}`]) : r.wahl([`n+${y}+${vielN(x - 1)}`, `${t}+${vielN(x)}+${y - t}`, `${y}+n+${vielN(x - 1)}`])
  }
  const karten = alle.slice(0, wie).flatMap((x, i) => [{ term: kurz(x), paar: i }, { term: langForm(x), paar: i }])
  const rest = kurz(alle[wie])
  return {
    karten: r.mischen([...karten, { term: rest, paar: -1 }]), rest, restPartner: langForm(alle[wie]), bildText: 'Karten mit Termen',
    rede: 'Auf den Karten stehen Terme. Immer zwei Karten ergeben für jede Zahl dasselbe, auch wenn sie anders aussehen. Eine Karte hat keinen Partner.',
    aufgaben: [
      { text: 'Ziehe gleiche Terme aufeinander.', tipp: '', hinweise: ['Wie viele n stecken in jedem Term? Welche Zahl kommt dazu?', 'Bist du unsicher, setze in beide Terme die gleiche Zahl ein.'], danach: 'Alle Paare sind gefunden.' },
      { text: `Die Karte ${rest} ist übrig. Schreibe einen Partner dazu, der anders aussieht.`, tipp: 'Setze in beide Terme die Zahl 2 ein. Es muss dasselbe herauskommen.', hinweise: ['Dein Term braucht gleich viele n und dieselbe Zahl dazu. Was darfst du verändern?', 'Du darfst die Reihenfolge ändern oder etwas in zwei Teile zerlegen.'], danach: '' },
    ],
    lob: 'Merke dir: Reihenfolge und Zerlegung ändern nichts. Es zählt, wie viele n und welche Zahl zusammenkommen.',
  }
}

/** Station «Dein eigener Term»: aus Karten einen gleichen Term bauen, danach selbst schreiben */
export interface EigenTermAufgabe extends StandSchritt { art: 'bauen' | 'schreiben' | 'satz'; ziel: string; lang: number; kurz: number; mindestens: number; loesung: string[]; muster?: string }
export interface EigenTerm { karten: string[]; platz: number; rede: string; bildText: string; aufgaben: EigenTermAufgabe[]; lob: string }
function eigenTerm(r: Zufall, niveau: Niveau): EigenTerm {
  const ZERLEGT: Record<number, [number, number]> = { 3: [1, 2], 4: [1, 3], 5: [2, 3], 6: [1, 5], 7: [2, 5], 8: [3, 5] }
  const [c1, c2, c3] = r.mischen([3, 4, 5, 6, 7, 8])
  const a1 = niveau === 'leicht' ? 2 : 3
  const a2 = niveau === 'leicht' ? 3 : 4, a3 = niveau === 'schwer' ? r.int(5, 8) : r.int(2, 5)
  const loesung = (a: number, c: number) => ['n', vielN(a - 1), ...ZERLEGT[c].map(String)]
  const hinweise = ['Wie viele n stecken im Term? Welche Zahl kommt dazu?', 'Zerlege die n in zwei Teile oder die Zahl in zwei Teile.']
  const [z1, z2, z3] = [r.wahl([`${vielN(a1 - 1)}+${c1}+n`, `n+${c1}+${vielN(a1 - 1)}`]), latteTerm(a2, c2), latteTerm(a3, c3)]
  const aufgaben: EigenTermAufgabe[] = [
    { art: 'bauen', ziel: z1, lang: a1, kurz: c1, mindestens: 2, loesung: loesung(a1, c1), text: `Baue einen anderen Term, der immer gleich viel ergibt wie ${z1}.`, tipp: '', hinweise, danach: '' },
    { art: 'bauen', ziel: z2, lang: a2, kurz: c2, mindestens: 4, loesung: loesung(a2, c2), text: `Baue jetzt einen Term, der immer gleich viel ergibt wie ${z2}. Brauche mindestens 4 Karten.`, tipp: '', hinweise, danach: '' },
    { art: 'schreiben', ziel: z3, lang: a3, kurz: c3, mindestens: niveau === 'leicht' ? 2 : 3, loesung: loesung(a3, c3), text: `Schreibe selbst einen anderen Term, der immer gleich viel ergibt wie ${z3}.${niveau === 'leicht' ? '' : ' Er soll mindestens 3 Teile haben.'}`, tipp: '', hinweise, danach: '' },
  ]
  if (niveau === 'schwer') aufgaben.push({ art: 'satz', ziel: z1, lang: a1, kurz: c1, mindestens: 0, loesung: [], text: `Warum ergibt ${z1} für jede Zahl gleich viel wie ${latteTerm(a1, c1)}? Erkläre es in einem Satz.`, tipp: '', hinweise: [], danach: `In beiden Termen stecken ${a1} n und dazu ${c1}.`, muster: `In beiden Termen stecken ${a1} n und dazu ${c1}. Die Reihenfolge spielt beim Zusammenzählen keine Rolle.` })
  return {
    karten: ['n', '2n', '3n', '1', '2', '3', '5'], platz: 7, aufgaben, bildText: 'Karten, aus denen du einen Term baust',
    rede: 'Ein Term lässt sich auf viele Arten schreiben. Aus diesen Karten baust du eigene Terme. Zwischen zwei Karten steht immer ein +.',
    lob: 'Merke dir: Zu jedem Term gibt es viele gleiche Terme. Der kürzeste ist meistens am einfachsten.',
  }
}

/* ═══════ Schritt 3: Terme zusammenfassen ═══════ */
/** Ein zusammengefasster Term: so viele n und dazu eine Zahl */
export interface Kurz { lang: number; kurz: number }
/** «3n+6», nach einer Klammer mit Minus auch «7−n» */
export const kurzTerm = (k: Kurz) => (k.lang < 0 ? `${k.kurz}−${vielN(-k.lang)}` : latteTerm(k.lang, k.kurz))
/** Prüft einen zusammengefassten Term. ok: stimmt · fast: stimmt, geht aber noch kürzer (kein Fehler) · tipp: was falsch ist */
export function pruefeKurz(text: string, k: Kurz): { ok: boolean; fast: boolean; tipp: string } {
  if (termGleich(text, kurzTerm(k))) {
    const teile = text.replace(/\s/g, '').replace(/^[+\-−–]/, '').split(/[+\-−–]/).length
    const ok = teile <= (k.lang ? 1 : 0) + (k.kurz ? 1 : 0) && !/[*⋅·×(]/.test(text)
    return { ok, fast: !ok, tipp: ok ? '' : 'Das stimmt, aber es geht noch kürzer. Fasse alles zusammen, was zusammenpasst.' }
  }
  const [w0, w1] = [termWert(text, 0), termWert(text, 1)]
  const tipp = w0 === null || w1 === null ? 'Das ist noch kein vollständiger Term. Schreibe zum Beispiel so: 2n+1.'
    : w0 === 0 && k.kurz > 0 && w1 > k.lang ? 'Zähle die Zahlen ohne n nicht zu den n dazu. Sie bleiben für sich.'
      : w0 === k.kurz ? 'Die Zahl ohne n stimmt. Rechne die n nochmals zusammen.'
        : w1 - w0 === k.lang ? 'Die Anzahl der n stimmt. Rechne die Zahlen ohne n nochmals aus.'
          : 'Rechne zuerst nur mit den n, dann nur mit den Zahlen ohne n.'
  return { ok: false, fast: false, tipp }
}

/** Station «Kiste sortieren»: Teile in zwei Fächer ziehen, dann den kurzen Term schreiben */
export interface SortierAufgabe extends StandSchritt, Kurz { teile: string[]; /** Kiste bleibt zu: ohne Fächer lösen */ zu: boolean }
export interface Sortieren { rede: string; bildText: string; aufgaben: SortierAufgabe[]; lob: string }
function sortieren(r: Zufall, niveau: Niveau): Sortieren {
  const mach = (ns: number[], zs: number[], zu: boolean): SortierAufgabe => {
    const lang = ns.reduce((a, b) => a + b, 0), kurz = zs.reduce((a, b) => a + b, 0)
    /* n und Zahlen abwechselnd, damit es etwas zu sortieren gibt */
    const [a, b] = r.mischen([ns.map(vielN), zs.map(String)]).sort((x, y) => y.length - x.length)
    const teile = a.flatMap((x, i) => (b[i] ? [x, b[i]] : [x]))
    return { teile, zu, lang, kurz, text: zu ? 'Fasse den Term zusammen. Diesmal bleibt die Kiste zu.' : 'Sortiere die Kiste. Schreibe dann den ganzen Term so kurz wie möglich.', tipp: '',
      hinweise: ['Welche Teile gehören zusammen? Achte auf das n.', 'Zähle alle n zusammen, danach alle Zahlen ohne n. Ein n allein zählt als 1n.'],
      danach: `${ns.map(vielN).join('+')} = ${vielN(lang)} und ${zs.join('+')} = ${kurz}. Zusammen: ${latteTerm(lang, kurz)}.` }
  }
  const z = () => r.int(2, 9), k = () => r.int(2, 5)
  const aufgaben = niveau === 'leicht' ? [mach(r.mischen([1, k()]), [z()], false), mach(r.mischen([1, k()]), [z(), z()], false), mach([k(), r.int(2, 4)], [z(), z()], true)]
    : niveau === 'mittel' ? [mach(r.mischen([1, k()]), [z(), z()], false), mach(r.mischen([1, k(), k()]), [z(), z()], false), mach(r.mischen([1, r.int(3, 7)]), [z(), z()], true)]
      : [mach(r.mischen([1, k(), k()]), [z(), z()], false), mach(r.mischen([1, k(), k()]), [z(), z(), z()], false), mach(r.mischen([1, r.int(3, 7), k()]), [z(), r.int(11, 19), z()], true)]
  return { aufgaben, bildText: 'Eine Kiste mit Teilen und zwei Fächer',
    rede: 'In der Kiste liegen die Teile eines Terms durcheinander. In das eine Fach kommen Teile mit n, in das andere Zahlen ohne n. Nur was im gleichen Fach liegt, darfst du zusammenzählen.',
    lob: 'Merke dir: n gehören zu n, Zahlen gehören zu Zahlen. 3n+2 bleibt 3n+2, kürzer geht es nicht.' }
}

/** Station «Absägen»: von beiden Enden einer Latte etwas absägen, dann den Rest als Term */
export interface SaegeAufgabe extends StandSchritt {
  /** rest: absägen und Rest aufschreiben · weg: auf ein Mass sägen und das Abgesägte aufschreiben · kopf: ohne Latte */
  art: 'rest' | 'weg' | 'kopf'
  ganz: Kurz
  ab: Kurz
  /** Das, was eingetippt wird */
  antwort: Kurz
  rechnung: string
}
export interface Saege { rede: string; bildText: string; aufgaben: SaegeAufgabe[]; lob: string }
function saege(r: Zufall, niveau: Niveau): Saege {
  const minus = (a: Kurz) => `${a.lang ? `−${vielN(a.lang)}` : ''}${a.kurz ? `−${a.kurz}` : ''}`
  const mach = (art: SaegeAufgabe['art'], ganz: Kurz, ab: Kurz, gemischt = false): SaegeAufgabe => {
    const rest = { lang: ganz.lang - ab.lang, kurz: ganz.kurz - ab.kurz }, antwort = art === 'weg' ? ab : rest
    const was = [ab.lang ? `${lange(ab.lang)}` : '', ab.kurz ? `${ab.kurz}\u00a0cm` : ''].filter(Boolean).join(' und ')
    const rechnung = art === 'weg' ? '' : gemischt ? `${ganz.kurz}+${vielN(ganz.lang)}−${ab.kurz}−${vielN(ab.lang)}` : kurzTerm(ganz) + minus(ab)
    const schritte = [ab.lang ? `${vielN(ganz.lang)}−${vielN(ab.lang)} = ${rest.lang ? vielN(rest.lang) : '0'}` : '', ab.kurz ? `${ganz.kurz}−${ab.kurz} = ${rest.kurz}` : ''].filter(Boolean).join(' und ')
    return { art, ganz, ab, antwort, rechnung, tipp: '',
      text: art === 'rest' ? `Die Latte ist ${kurzTerm(ganz)} lang. Säge ${was} ab. Wie lang ist der Rest?`
        : art === 'weg' ? `Die Latte ist ${kurzTerm(ganz)} lang. Säge so, dass ${kurzTerm(rest)} übrig bleibt. Wie viel sägst du weg?` : 'Fasse den Term zusammen. Diesmal ohne Säge.',
      hinweise: art === 'weg' ? ['Wie viele lange Bretter sollen bleiben? Wie viele Zentimeter?', 'Ziehe beide Sägen, bis genau das Gewünschte übrig ist. Zähle dann, was weg ist.']
        : ['Was wird von den n weggenommen, was von den Zahlen?', 'Das Minus gehört immer zum Teil direkt dahinter. Rechne zuerst mit den n, dann mit den Zahlen.'],
      danach: art === 'weg' ? `Weg sind ${kurzTerm(ab)}, denn ${schritte}.` : `${schritte}${rest.lang && rest.kurz ? `, also bleibt ${kurzTerm(rest)}` : ''}.` }
  }
  const L = r.mischen([4, 5, 6]), Z = r.mischen([5, 6, 7, 8, 9])
  const zahl = (g: number) => r.int(2, g - 2), n = (g: number) => r.int(2, g - 2 > 1 ? g - 2 : 2)
  const eins = mach('rest', { lang: L[0], kurz: Z[0] }, niveau === 'leicht' ? { lang: n(L[0]), kurz: 0 } : { lang: n(L[0]), kurz: zahl(Z[0]) })
  const zwei = mach('rest', { lang: L[1], kurz: Z[1] }, { lang: L[1] - 1, kurz: zahl(Z[1]) })
  const kopfN = r.int(6, 9), kopfZ = r.int(8, 15)
  const aufgaben = niveau === 'leicht' ? [eins, zwei, mach('rest', { lang: L[2], kurz: Z[2] }, { lang: n(L[2]), kurz: zahl(Z[2]) })]
    : [eins, niveau === 'schwer' ? mach('rest', { lang: L[1], kurz: Z[1] }, { lang: L[1] - 1, kurz: zahl(Z[1]) }, true) : zwei,
      mach('weg', { lang: L[2], kurz: Z[2] }, { lang: n(L[2]), kurz: zahl(Z[2]) }),
      mach('kopf', { lang: kopfN, kurz: kopfZ }, { lang: r.int(2, kopfN - 2), kurz: niveau === 'schwer' ? r.int(3, kopfZ - 2) : r.int(2, kopfZ - 2) }, niveau === 'schwer')]
  return { aufgaben, bildText: 'Eine Latte mit einer Säge an jedem Ende',
    rede: 'Links liegen lange Bretter, jedes ist n\u00a0cm lang. Rechts liegen Stücke von 1\u00a0cm. Ziehe die Sägen zur Mitte: So sägst du von beiden Enden etwas ab. Was weg ist, schreibst du mit einem Minus.',
    lob: 'Merke dir: Das Minus gehört zum Teil direkt dahinter. n nimmst du von den n weg, Zahlen von den Zahlen.' }
}

/** Station «Fehler im Rechenweg»: die falsche Zeile finden und das richtige Ergebnis schreiben */
export interface WegAufgabe extends StandSchritt, Kurz { art: 'finden' | 'satz'; name: string; zeilen: string[]; /** Nummer der ersten falschen Zeile */ falsch: number; muster?: string }
export interface Rechenweg { rede: string; bildText: string; aufgaben: WegAufgabe[]; lob: string }
function rechenweg(r: Zufall, niveau: Niveau): Rechenweg {
  const namen = r.mischen(NAMEN), z = () => r.int(2, 7)
  const wer = (i: number) => ({ art: 'finden' as const, name: namen[i], tipp: '', text: `${namen[i]} hat einen Fehler gemacht. Tippe die erste falsche Zeile an und schreibe das richtige Ergebnis.`,
    hinweise: ['Vergleiche jede Zeile mit der Zeile darüber. Was hat sich geändert?', 'Setze n = 1 in jede Zeile ein. Wo kommt zum ersten Mal etwas anderes heraus?'] })
  type Art = (i: number) => WegAufgabe
  /* n und Zahl in einen Topf geworfen: 6n+8 = 14n */
  const topf: Art = (i) => { const [a, c, b, d] = [r.int(2, 5), z(), r.int(2, 4), z()]; return { ...wer(i), lang: a + b, kurz: c + d, falsch: 3, zeilen: [`${a}n+${c}+${b}n+${d}`, `${a}n+${b}n+${c}+${d}`, `${a + b}n+${c + d}`, `${a + b + c + d}n`], danach: `${a + b}n und ${c + d} lassen sich nicht zusammenfassen. Das Ergebnis ist ${a + b}n+${c + d}.` } }
  /* ein n allein vergessen */
  const allein: Art = (i) => { const [a, c, d] = [r.int(2, 7), z(), z()]; return { ...wer(i), lang: a + 1, kurz: c + d, falsch: 2, zeilen: [`${a}n+${c}+n+${d}`, `${a}n+n+${c}+${d}`, `${a}n+${c + d}`], danach: `Ein n allein zählt als 1n: ${a}n+n = ${a + 1}n. Das Ergebnis ist ${a + 1}n+${c + d}.` } }
  /* Zahl gleich am Anfang zu den n gezählt */
  const frueh: Art = (i) => { const [a, c, b] = [r.int(2, 5), z(), r.int(2, 5)]; return { ...wer(i), lang: a + b, kurz: c, falsch: 1, zeilen: [`${a}n+${c}+${b}n`, `${a + c}n+${b}n`, `${a + b + c}n`], danach: `${a}n und ${c} lassen sich nicht zusammenfassen. Das Ergebnis ist ${a + b}n+${c}.` } }
  /* Minus beim Umstellen verloren */
  const verloren: Art = (i) => { const b = r.int(2, 4), a = b + r.int(2, 4), c = z(); return { ...wer(i), lang: a - b, kurz: c, falsch: 1, zeilen: [`${a}n+${c}−${b}n`, `${a}n+${b}n+${c}`, `${a + b}n+${c}`], danach: `Das Minus gehört zu ${b}n: ${a}n−${b}n = ${a - b}n. Das Ergebnis ist ${a - b}n+${c}.` } }
  const verloren2: Art = (i) => { const b = r.int(2, 4), a = b + r.int(2, 4), d = z(), c = d + r.int(2, 6); return { ...wer(i), lang: a - b, kurz: c - d, falsch: 1, zeilen: [`${a}n+${c}−${b}n−${d}`, `${a}n−${b}n+${c}+${d}`, `${a - b}n+${c + d}`], danach: `Das Minus gehört auch zu ${d}: ${c}−${d} = ${c - d}. Das Ergebnis ist ${a - b}n+${c - d}.` } }
  const arten = r.mischen(niveau === 'leicht' ? [topf, allein, frueh] : niveau === 'mittel' ? [topf, allein, verloren] : [topf, verloren, verloren2])
  const aufgaben = arten.map((f, i) => f(i))
  if (niveau === 'schwer') {
    const [a, c] = [r.int(3, 7), r.int(2, 8)]
    aufgaben.push({ art: 'satz', name: namen[3], lang: a, kurz: c, falsch: 1, zeilen: [`${a}n+${c}`, `${a + c}n`], tipp: '', hinweise: [], text: `${namen[3]} schreibt ${a}n+${c} = ${a + c}n. Erkläre kurz, warum das nicht stimmt.`,
      danach: `Für n = 2 ergibt ${a}n+${c} die Zahl ${2 * a + c}, ${a + c}n aber ${2 * (a + c)}.`, muster: `${a}n bedeutet ${a} ⋅ n, die ${c} wird aber nicht mit n multipliziert. Für n = 2 ergibt das eine ${2 * a + c}, das andere ${2 * (a + c)}.` })
  }
  return { aufgaben, bildText: 'Ein Rechenweg, Zeile für Zeile',
    rede: 'Hier siehst du, wie jemand einen Term zusammengefasst hat. Jede Zeile soll gleich viel ergeben wie die Zeile darüber. In einer Zeile ist aber ein Fehler passiert.',
    lob: 'Merke dir: Prüfe jede Zeile mit der Zeile darüber. So findest du auch deine eigenen Fehler.' }
}

/** Station «Die Termmauer»: Jeder Stein ist die Summe der beiden Steine darunter. Steine: 0 oben · 1, 2 Mitte · 3, 4, 5 unten */
export interface MauerAufgabe extends StandSchritt { art: 'ziehen' | 'tippen'; steine: Kurz[]; offen: number[]; /** Nur beim Ziehen: lose Steine, auch falsche */ vorrat: string[] }
export interface Mauer { rede: string; bildText: string; aufgaben: MauerAufgabe[]; lob: string }
function mauer(r: Zufall, niveau: Niveau): Mauer {
  const plus = (a: Kurz, b: Kurz): Kurz => ({ lang: a.lang + b.lang, kurz: a.kurz + b.kurz })
  const bau = (): Kurz[] => {
    const l = r.mischen(niveau === 'leicht' ? [1, 1, 2] : [1, 2, 3]), k = r.mischen(niveau === 'leicht' ? [1, 2, 3, 4] : [1, 2, 3, 4, 5, 6]).slice(0, 3)
    const [a, b, c] = l.map((x, i) => ({ lang: x, kurz: k[i] })), ab = plus(a, b), bc = plus(b, c)
    return [plus(ab, bc), ab, bc, a, b, c]
  }
  const [m1, m2, m3] = [bau(), bau(), bau()]
  const falsche = [`${m1[1].lang + m1[1].kurz}n`, latteTerm(m1[0].lang - m1[4].lang, m1[0].kurz - m1[4].kurz), latteTerm(m1[2].lang, m1[2].kurz + 1)]
  const hinweise = ['Welche zwei Steine liegen direkt unter dem leeren Stein?', 'Zähle die n der beiden Steine zusammen, danach die Zahlen ohne n.']
  const zurueck = niveau === 'leicht' ? [4, 2, 0] : niveau === 'mittel' ? [4, 2, 5] : [2, 3, 5]
  const aufgaben: MauerAufgabe[] = [
    { art: 'ziehen', steine: m1, offen: [1, 2, 0], vorrat: r.mischen([...new Set([0, 1, 2].map((i) => kurzTerm(m1[i])).concat(falsche.slice(0, niveau === 'leicht' ? 2 : 3)))]), text: 'Setze die passenden Steine auf die Mauer. Einige Steine bleiben übrig.', tipp: '', hinweise, danach: 'Die Mauer steht.' },
    { art: 'tippen', steine: m2, offen: [1, 2, 0], vorrat: [], text: 'Beschrifte die leeren Steine.', tipp: '', hinweise, danach: `Ganz oben steht ${kurzTerm(m2[0])}.` },
    { art: 'tippen', steine: m3, offen: zurueck, vorrat: [], text: 'Jetzt fehlen auch Steine weiter unten. Beschrifte die leeren Steine.', tipp: '', hinweise: ['Wo kennst du schon zwei von drei Steinen, die zusammengehören?', 'Kennst du den oberen Stein und einen darunter, dann nimm den unteren vom oberen weg.'], danach: 'Nach unten rechnest du mit Minus, nach oben mit Plus.' },
  ]
  return { aufgaben, bildText: 'Eine Mauer aus sechs Steinen mit Termen',
    rede: 'Das ist eine Mauer aus Termen. Jeder Stein ist so viel wie die beiden Steine direkt darunter zusammen.',
    lob: 'Merke dir: Fasse n mit n zusammen und Zahlen mit Zahlen. Das gilt auch, wenn du ganze Terme zusammenzählst.' }
}

/** Kurze Rechnungen im Satz sollen am Handy nicht mitten drin umbrechen */
const fest = (t: string) => t.replace(/ ([⋅=]) /g, '\u00a0$1\u00a0').replace(/−/g, '\u2060−\u2060')
/* ═══════ Schritt 4: Klammern auflösen (nur mittel und schwer) ═══════ */
/** «2n+3» in Klammern mit Zahl davor: «4(2n+3)» */
export const klammer = (vor: number, k: Kurz) => `${vor}(${kurzTerm(k)})`
const mal = (vor: number, k: Kurz): Kurz => ({ lang: vor * k.lang, kurz: vor * k.kurz })

/** Stationen «Pakete auspacken» und «Klammer und mehr»: Pakete auf den Tisch ziehen, der Inhalt fällt heraus */
export interface PaketAufgabe extends StandSchritt {
  /** auspacken: mit Paketen · minus: Paket von einer Latte wegnehmen · kopf: ohne Bild · satz: in eigenen Worten */
  art: 'auspacken' | 'minus' | 'kopf' | 'satz'
  rechnung: string
  loesung: Kurz
  anzahl: number
  inhalt: Kurz
  /** Teile, die schon auf dem Tisch liegen */
  lose: string[]
  /** Länge der Latte bei «minus» */
  ganz?: number
  /** Typische falsche Ergebnisse mit eigenem Tipp */
  typisch: { term: string; tipp: string }[]
  muster?: string
}
export interface Auspacken { rede: string; bildText: string; aufgaben: PaketAufgabe[]; lob: string }
const H_PAKET = ['Was ist in einem Paket? Wie oft kommt es vor?', 'Die Zahl vor der Klammer gilt für jeden Teil in der Klammer.']
function paketAufgabe(art: 'auspacken' | 'kopf', anzahl: number, inhalt: Kurz, vorne: string[] = [], hinten: string[] = []): PaketAufgabe {
  const lose = [...vorne, ...hinten], n = lose.filter((t) => t.includes('n')).reduce((a, t) => a + termWert(t, 1)!, 0), z = lose.filter((t) => !t.includes('n')).reduce((a, t) => a + Number(t), 0)
  const aus = mal(anzahl, inhalt), loesung = { lang: aus.lang + n, kurz: aus.kurz + z }, k = klammer(anzahl, inhalt)
  const vergessen = 'Auch die Zahl in der Klammer ist in jedem Paket, nicht nur in einem.'
  return { art, anzahl, inhalt, lose, loesung, tipp: '', rechnung: [...vorne, k, ...hinten].join('+'),
    text: lose.length ? (art === 'kopf' ? 'Löse die Klammer auf und fasse zusammen. Diesmal ohne Pakete.' : 'Packe alles aus. Was liegt am Schluss auf dem Tisch?') : art === 'kopf' ? 'Schreibe ohne Klammer. Diesmal bleiben die Pakete zu.' : 'Packe alle Pakete aus. Schreibe dann den Term ohne Klammer.',
    hinweise: lose.length ? ['Löse zuerst nur die Klammer auf. Was kommt danach noch dazu?', H_PAKET[1]] : H_PAKET,
    typisch: [{ term: latteTerm(aus.lang + n, inhalt.kurz + z), tipp: vergessen }, ...(lose.length ? [{ term: kurzTerm(aus), tipp: 'Die Klammer ist richtig aufgelöst. Was steht noch ausserhalb der Klammer?' }] : [])],
    danach: fest(`${anzahl} ⋅ ${vielN(inhalt.lang)} = ${vielN(aus.lang)} und ${anzahl} ⋅ ${inhalt.kurz} = ${aus.kurz}. ${lose.length ? `Zusammen mit ${lose.join(' und ')} ergibt das ${kurzTerm(loesung)}.` : `Also ist ${k} = ${kurzTerm(aus)}.`}`) }
}
function auspacken(r: Zufall, niveau: Niveau): Auspacken {
  const [a1, a2] = r.mischen([2, 3, 4]), [c1, c2, c3, c4] = r.mischen([2, 3, 4, 5, 6, 7])
  const aufgaben = [paketAufgabe('auspacken', a1 === 2 ? 3 : a1, { lang: 1, kurz: c1 }), paketAufgabe('auspacken', a2, { lang: r.int(2, 3), kurz: c2 }), paketAufgabe('kopf', r.int(5, 9), { lang: niveau === 'schwer' ? r.int(2, 4) : 1, kurz: c3 })]
  if (niveau === 'schwer') {
    const vor = r.int(3, 6)
    aufgaben.push({ ...paketAufgabe('kopf', vor, { lang: 1, kurz: c4 }), art: 'satz', text: `Warum ist ${vor}(n+${c4}) nicht dasselbe wie ${vor}n+${c4}? Erkläre es in einem Satz.`, hinweise: [], muster: fest(`In jedem der ${vor} Pakete ist auch eine ${c4}, darum kommt ${vor} ⋅ ${c4} dazu und nicht nur ${c4}.`), danach: `${vor}(n+${c4}) ist ${vor}n+${vor * c4}.` })
  }
  return { aufgaben, bildText: 'Gleiche Pakete und ein Tisch zum Auspacken',
    rede: 'Hier stehen gleiche Pakete. In der Klammer steht, was in jedem Paket ist. Die Zahl vor der Klammer sagt, wie viele Pakete es sind.',
    lob: 'Merke dir: Die Zahl vor der Klammer nimmst du mal jeden Teil in der Klammer.' }
}
/** «9−(n+2)»: Beides wird weggenommen */
function minusAufgabe(ganz: number, c: number): PaketAufgabe {
  return { art: 'minus', ganz, anzahl: 1, inhalt: { lang: 1, kurz: c }, lose: [], loesung: { lang: -1, kurz: ganz - c }, rechnung: `${ganz}−(n+${c})`, tipp: '',
    text: `Die Latte ist ${ganz}\u00a0cm lang. Nimm n+${c} davon weg. Was bleibt übrig?`, hinweise: ['Was ist alles im Paket? Wird es dazugelegt oder weggenommen?', 'Das Minus vor der Klammer gilt für jeden Teil in der Klammer.'],
    typisch: [{ term: `${ganz + c}−n`, tipp: `Auch die ${c} wird weggenommen, nicht dazugezählt.` }, { term: `${ganz - c}+n`, tipp: 'Auch das n wird weggenommen, nicht dazugezählt.' }],
    danach: fest(`Weg sind n und ${c}: ${ganz}−n−${c} = ${ganz - c}−n.`) }
}
function klammerMehr(r: Zufall, niveau: Niveau): Auspacken {
  const [c1, c2, c3] = r.mischen([2, 3, 4, 5]), a = r.int(2, 3)
  const erste = paketAufgabe('auspacken', a, { lang: 1, kurz: c1 }, [], [r.wahl(['n', '2n'])])
  if (niveau !== 'schwer') return { aufgaben: [erste, paketAufgabe('auspacken', r.int(2, 3), { lang: 2, kurz: c2 }, [String(r.int(4, 9))]), paketAufgabe('kopf', r.int(4, 6), { lang: 1, kurz: c3 }, [String(r.int(2, 9))], [r.wahl(['n', '2n', '3n'])])], bildText: 'Pakete und ein Tisch, auf dem schon etwas liegt',
    rede: 'Auf dem Tisch liegt schon etwas. Dazu kommt der Inhalt der Pakete. Zuerst packst du aus, dann fasst du zusammen.', lob: 'Merke dir: Zuerst die Klammer auflösen, dann n mit n und Zahlen mit Zahlen zusammenfassen.' }
  const m = minusAufgabe(r.int(9, 13), r.int(2, 4)), [vn, wn] = [r.int(4, 7), r.int(2, 3)], wz = r.int(2, 6), vz = wz + r.int(3, 9)
  const kopf: PaketAufgabe = { ...m, art: 'kopf', ganz: undefined, inhalt: { lang: wn, kurz: wz }, loesung: { lang: vn - wn, kurz: vz - wz }, rechnung: `${vielN(vn)}+${vz}−(${latteTerm(wn, wz)})`, text: 'Löse die Klammer auf und fasse zusammen. Diesmal ohne Latte.',
    typisch: [{ term: latteTerm(vn - wn, vz + wz), tipp: `Auch die ${wz} wird weggenommen, nicht dazugezählt.` }], danach: fest(`Weg sind ${wn}n und ${wz}: ${vn}n+${vz}−${wn}n−${wz} = ${latteTerm(vn - wn, vz - wz)}.`) }
  const satz: PaketAufgabe = { ...m, art: 'satz', text: fest(`Jemand rechnet ${m.rechnung} = ${m.ganz! + m.inhalt.kurz}−n. Erkläre kurz, was daran falsch ist.`), hinweise: [], muster: `Es wird das ganze Paket weggenommen, also n und auch die ${m.inhalt.kurz}. Die ${m.inhalt.kurz} darf man nicht dazuzählen.` }
  return { aufgaben: [erste, m, kopf, satz], bildText: 'Pakete, ein Tisch und eine Latte',
    rede: 'Auf dem Tisch liegt schon etwas. Dazu kommt der Inhalt der Pakete. Achte auf das Zeichen vor der Klammer: Bei einem Minus nimmst du das ganze Paket weg.', lob: 'Merke dir: Steht ein Minus vor der Klammer, nimmst du jeden Teil in der Klammer weg.' }
}

/** Station «Pakete packen»: Vorrat gerecht auf gleiche Pakete verteilen */
export interface PackAufgabe extends StandSchritt { /** packen: ziehen · kopf: nur die Klammer schreiben · frei: Zahl und Klammer selbst wählen */ art: 'packen' | 'kopf' | 'frei'; anzahl: number; inhalt: Kurz; ganz: Kurz }
export interface Packen { rede: string; bildText: string; aufgaben: PackAufgabe[]; lob: string }
function packen(r: Zufall, niveau: Niveau): Packen {
  const mach = (art: PackAufgabe['art'], anzahl: number, inhalt: Kurz): PackAufgabe => {
    const ganz = mal(anzahl, inhalt), t = kurzTerm(ganz)
    return { art, anzahl, inhalt, ganz, tipp: '', danach: fest(`${t} = ${klammer(anzahl, inhalt)}, denn ${anzahl} ⋅ ${vielN(inhalt.lang)} = ${vielN(ganz.lang)} und ${anzahl} ⋅ ${inhalt.kurz} = ${ganz.kurz}.`),
      text: art === 'packen' ? `Verteile ${t} auf ${anzahl} gleiche Pakete. Es darf nichts übrig bleiben.` : art === 'kopf' ? `Verteile ${t} im Kopf auf ${anzahl} gleiche Pakete.` : `Schreibe ${t} als gleiche Pakete. Wie viele Pakete es sind, wählst du selbst.`,
      hinweise: art === 'frei' ? ['Durch welche Zahl kannst du beide Teile teilen?', 'Vor der Klammer steht die Anzahl der Pakete, in der Klammer der Inhalt von einem Paket.'] : ['Wie viele n bekommt jedes Paket? Wie viele Einer?', 'Teile beide Teile durch die Anzahl der Pakete.'] }
  }
  const [a1, a2] = r.mischen([2, 3, 4]), [c1, c2, c3] = r.mischen([2, 3, 4])
  const aufgaben = [mach('packen', a1, { lang: 1, kurz: c1 }), mach('packen', a2, { lang: 2, kurz: a2 === 4 ? Math.min(c2, 3) : c2 }), mach('kopf', r.int(3, niveau === 'schwer' ? 8 : 6), { lang: r.int(2, 4), kurz: r.wahl([3, 5, 7]) })]
  if (niveau === 'schwer') aufgaben.push(mach('frei', r.wahl([4, 6]), { lang: r.wahl([1, 2, 3]), kurz: c3 }))
  return { aufgaben, bildText: 'Leere Pakete und ein Vorrat aus n und Einern',
    rede: 'Jetzt geht es umgekehrt: Du packst Pakete. Alle Pakete bekommen gleich viel. Legst du etwas in ein Paket, kommt das Gleiche auch in die anderen.',
    lob: 'Merke dir: Klammer auflösen heisst auspacken. Umgekehrt packst du ein, was alle Teile gemeinsam haben.' }
}
/** «3(2n+4)»: Zahl ab 2 vor der Klammer und gleich viel wie der Term */
export function istKlammerTerm(text: string, ganz: Kurz): boolean {
  const m = /^(\d+)[*⋅·×]?\(([^()]+)\)$/.exec(text.toLowerCase().replace(/\s+/g, ''))
  return !!m && Number(m[1]) >= 2 && termGleich(`${m[1]}(${m[2]})`, kurzTerm(ganz))
}

/** Station «Stimmt die Rechnung?»: Rechnungen sortieren, dann die falschen verbessern */
export interface StimmtKarte { links: string; rechts: string; stimmt: boolean }
export interface StimmtAufgabe extends StandSchritt { art: 'sortieren' | 'verbessern' | 'satz'; links: string; rechts: string; loesung: Kurz; muster?: string }
export interface Stimmt { karten: StimmtKarte[]; rede: string; bildText: string; aufgaben: StimmtAufgabe[]; lob: string }
function stimmt(r: Zufall, niveau: Niveau): Stimmt {
  const vor = r.mischen([2, 3, 4, 5, 6]), c = r.mischen([3, 4, 5, 7, 8])
  const k = (i: number, lang: number) => ({ v: vor[i], in: { lang, kurz: c[i] } })
  const [f1, f2, g1, g2] = [k(0, 1), k(1, 2), k(2, 1), k(3, r.int(2, 3))]
  const falsch1: StimmtKarte = { links: klammer(f1.v, f1.in), rechts: latteTerm(f1.v, f1.in.kurz), stimmt: false }
  /* zusammengezählt statt malgenommen; 2 und 2 gäbe zufällig dasselbe, c ist darum nie 2 */
  const falsch2: StimmtKarte = { links: klammer(f2.v, f2.in), rechts: latteTerm(f2.v * 2, f2.in.kurz + f2.v), stimmt: false }
  const richtig = (g: typeof g1): StimmtKarte => ({ links: klammer(g.v, g.in), rechts: kurzTerm(mal(g.v, g.in)), stimmt: true })
  const extra = k(4, 1), minus = { g: r.int(12, 19), c: r.int(3, 8) }
  const karten = [falsch1, falsch2, richtig(g1), richtig(g2), niveau === 'schwer' ? { links: `${minus.g}−(n+${minus.c})`, rechts: `${minus.g + minus.c}−n`, stimmt: false } : richtig(extra)]
  const verbessern = (x: StimmtKarte, loesung: Kurz): StimmtAufgabe => ({ art: 'verbessern', links: x.links, rechts: x.rechts, loesung, text: fest(`${x.links} = ${x.rechts} ist falsch. Schreibe das richtige Ergebnis.`), tipp: '', hinweise: H_PAKET, danach: `${x.links} = ${kurzTerm(loesung)}` })
  const aufgaben: StimmtAufgabe[] = [
    { art: 'sortieren', links: '', rechts: '', loesung: { lang: 0, kurz: 0 }, text: 'Sortiere die Rechnungen.', tipp: '', hinweise: ['Setze n = 1 ein. Kommt links und rechts dasselbe heraus?', 'Löse die Klammer selbst auf und vergleiche.'], danach: 'Alle Rechnungen sind sortiert.' },
    verbessern(falsch1, mal(f1.v, f1.in)), verbessern(falsch2, mal(f2.v, f2.in)),
  ]
  if (niveau === 'schwer') aufgaben.push({ ...verbessern(karten[4], { lang: -1, kurz: minus.g - minus.c }), hinweise: ['Was wird hier alles weggenommen?', 'Das Minus vor der Klammer gilt für jeden Teil in der Klammer.'] })
  return { karten: r.mischen(karten), aufgaben, bildText: 'Karten mit Rechnungen und zwei Fächer',
    rede: 'Auf den Karten wurden Klammern aufgelöst. Einige Rechnungen stimmen, bei anderen ist ein Fehler passiert.', lob: 'Merke dir: Bist du unsicher, setze eine Zahl für n ein. So prüfst du jede Klammer.' }
}

interface Bauplan { id: string; titel: string; bau: (r: Zufall, n: Niveau) => Pick<Station, 'latte' | 'laenge' | 'tuch' | 'rahmen' | 'zweiLatten' | 'gegen' | 'paare' | 'eigenTerm' | 'sortieren' | 'saege' | 'rechenweg' | 'mauer' | 'auspacken' | 'packen' | 'stimmt'> }
const STATIONEN_1: Bauplan[] = [
  { id: 'l1', titel: 'Bretter legen', bau: (r, n) => ({ latte: latte(r, n) }) },
  { id: 'l2', titel: 'Die Länge ändern', bau: (r, n) => ({ laenge: laenge(r, n) }) },
  { id: 'l3', titel: 'Das verdeckte Stück', bau: (r, n) => ({ tuch: tuch(r, n) }) },
  { id: 'l4', titel: 'Der Bilderrahmen', bau: (r, n) => ({ rahmen: rahmen(r, n) }) },
]
const STATIONEN_2: Bauplan[] = [
  { id: 'e1', titel: 'Zwei Latten', bau: (r, n) => ({ zweiLatten: zweiLatten(r, n) }) },
  { id: 'e2', titel: 'Gegenbeispiel gesucht', bau: (r, n) => ({ gegen: gegen(r, n) }) },
  { id: 'e3', titel: 'Paare finden', bau: (r, n) => ({ paare: paare(r, n) }) },
  { id: 'e4', titel: 'Dein eigener Term', bau: (r, n) => ({ eigenTerm: eigenTerm(r, n) }) },
]
const STATIONEN_3: Bauplan[] = [
  { id: 'z1', titel: 'Kiste sortieren', bau: (r, n) => ({ sortieren: sortieren(r, n) }) },
  { id: 'z2', titel: 'Absägen', bau: (r, n) => ({ saege: saege(r, n) }) },
  { id: 'z3', titel: 'Fehler im Rechenweg', bau: (r, n) => ({ rechenweg: rechenweg(r, n) }) },
  { id: 'z4', titel: 'Die Termmauer', bau: (r, n) => ({ mauer: mauer(r, n) }) },
]
const STATIONEN_4: Bauplan[] = [
  { id: 'p1', titel: 'Pakete auspacken', bau: (r, n) => ({ auspacken: auspacken(r, n) }) },
  { id: 'p2', titel: 'Pakete packen', bau: (r, n) => ({ packen: packen(r, n) }) },
  { id: 'p3', titel: 'Klammer und mehr', bau: (r, n) => ({ auspacken: klammerMehr(r, n) }) },
  /* zuletzt, weil bei schwer auch ein Minus vor der Klammer vorkommt */
  { id: 'p4', titel: 'Stimmt die Rechnung?', bau: (r, n) => ({ stimmt: stimmt(r, n) }) },
]
/** Schritte der Lektion 4, soweit sie schon stehen */
export function lektion4Niveau(niveau: Niveau, kind: string, seeds: Seeds = {}): Schritt[] {
  const stationen = (plan: Bauplan[], lernziel: string): Station[] => plan.map((s) => ({ id: s.id, titel: s.titel, lernziel, ...s.bau(zufall(hash(`${kind}|l4-${s.id}-${niveau}|${seeds[s.id] ?? 1}`)), niveau) }))
  return [
    { id: 'schritt-1', lernziel: 'tv-4-3', titel: 'Längen als Term', stationen: stationen(STATIONEN_1, 'tv-4-3'),
      zusammenfassung: ['Eine unbekannte Länge bekommt einen Buchstaben, zum Beispiel n.', 'Gleiche Längen zählst du: n+n+5 ist kurz 2n+5.', 'Setzt du für n eine Zahl ein, bekommst du die Länge in Zentimetern.'] },
    { id: 'schritt-2', lernziel: 'tv-4-1', titel: 'Gleich oder nicht?', stationen: stationen(STATIONEN_2, 'tv-4-1'),
      zusammenfassung: ['Zwei Terme sind gleich, wenn für jede Zahl dasselbe herauskommt.', 'Ein einziges Gegenbeispiel zeigt, dass sie nicht gleich sind.'] },
    { id: 'schritt-3', lernziel: 'tv-4-2', titel: 'Terme zusammenfassen', stationen: stationen(STATIONEN_3, 'tv-4-2'),
      zusammenfassung: ['n fasst du mit n zusammen, Zahlen mit Zahlen: 3n+2+n+5 = 4n+7.', 'Ein n allein zählt als 1n.', 'Das Minus gehört zum Teil direkt dahinter: 5n+6−2n−4 = 3n+2.'] },
    ...(niveau === 'leicht' ? [] : [{ id: 'schritt-4', lernziel: 'tv-5-1', titel: 'Klammern auflösen', stationen: stationen(STATIONEN_4, 'tv-5-1'),
      zusammenfassung: ['Die Zahl vor der Klammer nimmst du mal jeden Teil in der Klammer: 3(n+2) = 3n+6.', ...(niveau === 'schwer' ? ['Steht ein Minus davor, nimmst du jeden Teil weg: 9−(n+2) = 7−n.'] : ['Zuerst die Klammer auflösen, dann zusammenfassen.'])] }]),
  ]
}

/* Jeder Platz in der Klasse bekommt pro Station eine eigene Aufgabe (wie in Lektion 3) */
const CACHE = new Map<string, Record<string, number[]>>()
export function seedsFuerPlatzL4(niveau: Niveau, klasse: string, platz: number): Seeds {
  const ck = `${niveau}|${klasse}`
  let liste = CACHE.get(ck)
  if (!liste) {
    liste = {}
    const start = hash(`platz4|${klasse}|${niveau}`) % 100000
    const kind = klassenKind(klasse)
    const gesehen: Record<string, Set<string>> = {}
    const ids = lektion4Niveau(niveau, kind).flatMap((s) => s.stationen.map((st) => st.id))
    for (let i = 0; i < 600 && ids.some((id) => (liste![id]?.length ?? 0) < PLATZ_MAX); i++) {
      const samen = start + i + 1
      for (const s of lektion4Niveau(niveau, kind, Object.fromEntries(ids.map((id) => [id, samen])))) for (const st of s.stationen) {
        const g = (gesehen[st.id] ??= new Set()), l = (liste[st.id] ??= []), schluessel = JSON.stringify(st)
        if (l.length >= PLATZ_MAX || g.has(schluessel)) continue
        g.add(schluessel); l.push(samen)
      }
    }
    CACHE.set(ck, liste)
  }
  return Object.fromEntries(Object.entries(liste).map(([id, l]) => [id, l[platz % l.length]]))
}

/** Lernkontrolle der Lektion 4: leicht eine Aufgabe pro Schritt, mittel und schwer je zwei */
export function kontrolleL4(niveau: Niveau, kind: string, samen = 1, platz?: number, klasse?: string): KontrollAufgabe[] {
  /* Jeder Platz in der Klasse bekommt eine eigene Latte */
  const alle = [2, 3, 4, 5].flatMap((lang) => Array.from({ length: 10 }, (_, i) => ({ lang, kurz: i + 3 })))
  const wurzel = platz !== undefined && klasse ? `klasse-${klasse}` : kind
  const start = hash(`${wurzel}#kontrolle4#${samen}`)
  const erste: Kurz = zufall(hash(`${wurzel}|mischen4|${samen}`)).mischen([...alle])[(start + (platz ?? 0)) % alle.length]
  const r = zufall(hash(`${kind}|${platz}|kontrolle4|${kurzTerm(erste)}|${samen}`))
  const schwer = niveau === 'schwer', namen = r.mischen(NAMEN)
  const t = (frage: string, richtig: Kurz, hinweise: string[], etikett = 'Term:'): AufgabeTeil => ({ frage, art: 'term', kurz: true, richtig: kurzTerm(richtig), etikett, fehler: [], hinweise })
  const wahl = (frage: string, richtig: string, falsche: string[], hinweise: string[]): AufgabeTeil => { const l = r.mischen([richtig, ...falsche]); return { frage, art: 'wahl', antworten: l, richtig: String(l.indexOf(richtig)), hinweise } }

  /* Schritt 1: Längen als Term */
  const latteT = t(`Eine Latte besteht aus ${erste.lang} langen Brettern und einem Stück von ${erste.kurz} cm. Jedes lange Brett ist n cm lang. Wie lang ist die ganze Latte? Schreibe einen Term.`, erste, ['Welche Länge kennst du, welche nicht?', 'Zähle, wie oft die Länge n vorkommt. Schreibe die Zahl vor das n.', 'Das Stück mit der bekannten Länge kommt mit + dazu.'])
  const l2: Kurz = { lang: r.int(2, 5), kurz: r.int(3, 12) }, n2 = r.int(...(niveau === 'leicht' ? [4, 9] : [11, 19]) as [number, number])
  const einsetzen: AufgabeTeil = { frage: `Eine andere Latte ist ${kurzTerm(l2)} cm lang. Wie lang ist sie, wenn n = ${n2} ist?`, art: 'zahl', richtig: String(l2.lang * n2 + l2.kurz), etikett: 'Zentimeter:', hinweise: [`Was bedeutet ${l2.lang}n?`, 'Setze die Zahl für n ein. Rechne zuerst ⋅, dann +.', `Der erste Teil ist ${l2.lang} ⋅ ${n2}.`] }
  const hoch = r.int(6, 15)
  const rahmenT = t(`Ein Bilderrahmen ist n cm breit und ${hoch} cm hoch. Wie viele Zentimeter Leiste braucht es rundherum? Schreibe einen Term.`, { lang: 2, kurz: 2 * hoch }, ['Wie viele Seiten hat der Rahmen? Welche sind gleich lang?', 'Zähle alle vier Seiten zusammen: zuerst die mit n, dann die Zahlen.', `Schreibe zuerst alle Seiten auf: n+${hoch}+n+${hoch}.`])
  const frei: Kurz = { lang: r.int(1, 3), kurz: r.int(2, 6) }, tuchK: Kurz = { lang: r.int(2, 4), kurz: r.int(2, 7) }, ganz = { lang: frei.lang + tuchK.lang, kurz: frei.kurz + tuchK.kurz }
  const tuchT = t(`Eine Latte ist ${kurzTerm(ganz)} cm lang. Ein Teil liegt unter einem Tuch. Sichtbar sind ${kurzTerm(frei)} cm. Wie viele Zentimeter sind verdeckt? Schreibe einen Term.`, tuchK, ['Kennst du das Ganze oder einen Teil?', 'Nimm das Sichtbare vom Ganzen weg: zuerst bei den n, dann bei den Zahlen.', `Bei den n rechnest du ${vielN(ganz.lang)} − ${vielN(frei.lang)}.`])

  /* Schritt 2: gleich oder nicht */
  const a3 = r.int(2, 4), c3 = r.wahl([2, 3, 4, 5, 6, 7].filter((x) => x !== a3 + 1))
  const gleichW = wahl(`Welcher Term ergibt für jede Zahl gleich viel wie n+${c3}+${a3}n?`, latteTerm(a3 + 1, c3), [`${a3 + 1 + c3}n`, latteTerm(a3, c3), latteTerm(c3, a3 + 1)], ['Musst du alle Teile gleich behandeln? Achte auf das n.', 'Zähle, wie viele n es sind und welche Zahl dazukommt.', 'Ein n allein zählt als 1n.'])
  const ziel: Kurz = { lang: r.int(2, 5), kurz: r.int(3, 9) }
  const andersT: AufgabeTeil = { frage: `Schreibe einen anderen Term, der für jede Zahl gleich viel ergibt wie ${kurzTerm(ziel)}.`, art: 'term', anders: kurzTerm(ziel), richtig: `${vielN(ziel.lang - 1)}+${ziel.kurz}+n`, etikett: 'Term:', fehler: [], hinweise: ['Was darfst du an einem Term ändern, ohne dass sich das Ergebnis ändert?', 'Du darfst die Reihenfolge ändern oder einen Teil in zwei Teile zerlegen.', 'Setze zur Kontrolle n = 2 in beide Terme ein.'] }
  const a4 = r.int(1, 3), k4 = r.int(3, 5)
  const [g1, g2] = [latteTerm(a4, 2 * k4), latteTerm(a4 + 2, 0)]
  const wann = wahl(`Für welche Zahlen ergeben ${g1} und ${g2} dasselbe?`, `nur für n = ${k4}`, ['für jede Zahl', 'für keine Zahl', `nur für n = ${2 * k4}`], ['Reicht es, eine einzige Zahl auszuprobieren?', 'Setze verschiedene Zahlen in beide Terme ein und vergleiche.', 'Beginne mit n = 1 und nimm dann immer grössere Zahlen.'])
  const b4 = r.int(2, 4), c4 = r.int(2, 5)
  const [h1, h2] = [latteTerm(b4, c4), latteTerm(b4 + c4, 0)]
  const gegenT: AufgabeTeil = { frage: `${namen[0]} behauptet: «${h1} ist immer gleich viel wie ${h2}.» Schreibe eine Zahl für n auf, mit der du das widerlegst.`, art: 'zahl', gegenbeispiel: [h1, h2], richtig: '2', etikett: 'n =', hinweise: ['Was muss passieren, damit eine Behauptung mit «immer» falsch ist?', 'Suche eine Zahl, bei der die beiden Terme nicht dasselbe ergeben.', 'Für n = 1 kommt beide Male dasselbe heraus. Probiere eine andere Zahl.'] }

  /* Schritt 3: zusammenfassen */
  const H3 = (erst: string) => ['Welche Teile gehören zusammen? Achte auf das n.', 'Rechne zuerst nur mit den n, dann nur mit den Zahlen. Ein n allein zählt als 1n.', erst]
  const a5 = r.int(2, 6), [c5, d5] = [r.int(2, 9), r.int(2, 9)], e5 = r.int(2, 4)
  const summe = schwer ? t(`Fasse zusammen: ${c5}+${a5}n+${d5}+n+${e5}n`, { lang: a5 + 1 + e5, kurz: c5 + d5 }, H3(`Bei den n rechnest du ${a5}n + 1n + ${e5}n.`)) : t(`Fasse zusammen: ${a5}n+${c5}+n+${d5}`, { lang: a5 + 1, kurz: c5 + d5 }, H3(`Bei den n rechnest du ${a5}n + 1n.`))
  const w6: Kurz = { lang: r.int(2, 4), kurz: r.int(2, 5) }, v6: Kurz = { lang: w6.lang + r.int(2, 4), kurz: w6.kurz + r.int(2, 6) }
  const minusT = t(`Fasse zusammen: ${schwer ? `${v6.kurz}+${v6.lang}n−${w6.kurz}−${w6.lang}n` : `${v6.lang}n+${v6.kurz}−${w6.lang}n−${w6.kurz}`}`, { lang: v6.lang - w6.lang, kurz: v6.kurz - w6.kurz }, ['Was wird dazugezählt, was weggenommen?', 'Das Minus gehört immer zum Teil direkt dahinter.', `Bei den n rechnest du ${v6.lang}n − ${w6.lang}n.`])
  const a7 = r.int(3, 6), c7 = r.int(2, 8), b7 = r.int(2, 5)
  const fehlerT = t(`${namen[1]} rechnet ${a7}n+${c7}+${b7}n = ${a7 + c7 + b7}n. Das ist falsch. Wie heisst das richtige Ergebnis?`, { lang: a7 + b7, kurz: c7 }, ['Welche Teile wurden hier zusammengezählt, die nicht zusammengehören?', 'n zählst du nur mit n zusammen. Zahlen ohne n bleiben für sich.', `Bei den n rechnest du ${a7}n + ${b7}n.`])
  const [m1, m2]: Kurz[] = [{ lang: r.int(1, 4), kurz: r.int(2, 9) }, { lang: r.int(2, 5), kurz: r.int(1, 8) }]
  const oben: Kurz = { lang: m1.lang + m2.lang, kurz: m1.kurz + m2.kurz }
  const mauerT = schwer
    ? t(`In einer Termmauer ist jeder Stein so viel wie die beiden Steine darunter zusammen. Oben steht ${kurzTerm(oben)}, darunter links ${kurzTerm(m1)}. Was steht darunter rechts?`, m2, ['Kennst du das Ganze oder einen Teil?', 'Nimm den linken Stein vom oberen weg: zuerst bei den n, dann bei den Zahlen.', `Bei den n rechnest du ${vielN(oben.lang)} − ${vielN(m1.lang)}.`])
    : t(`In einer Termmauer ist jeder Stein so viel wie die beiden Steine darunter zusammen. Unten stehen ${kurzTerm(m1)} und ${kurzTerm(m2)}. Was steht im Stein darüber?`, oben, ['Was machst du mit den beiden unteren Steinen?', 'Zähle zuerst die n zusammen, dann die Zahlen.', `Bei den n rechnest du ${vielN(m1.lang)} + ${vielN(m2.lang)}.`])
  /** Zahl und «cm» bleiben auf derselben Zeile */
  const fertig = (l: KontrollAufgabe[]) => l.map((k) => ({ ...k, teile: k.teile.map((x) => ({ ...x, frage: x.frage.replace(/ cm/g, '\u00a0cm') })) }))
  if (niveau === 'leicht') return fertig([
    { id: 'k1', station: 'l1', lernziel: 'tv-4-3', titel: 'Längen als Term', teile: [latteT, einsetzen] },
    { id: 'k2', station: 'e2', lernziel: 'tv-4-1', titel: 'Gleich oder nicht?', teile: [gleichW, gegenT] },
    { id: 'k3', station: 'z1', lernziel: 'tv-4-2', titel: 'Terme zusammenfassen', teile: [summe, minusT] },
  ])

  /* Schritt 4: Klammern */
  const v8 = r.int(3, 9), i8: Kurz = { lang: schwer ? r.int(2, 4) : 1, kurz: r.int(2, 7) }
  const klammerT = t(`Schreibe ohne Klammer: ${klammer(v8, i8)}`, mal(v8, i8), ['Was steht in der Klammer? Wie oft kommt es vor?', 'Die Zahl vor der Klammer gilt für jeden Teil in der Klammer.', `Für den ersten Teil rechnest du ${v8} ⋅ ${vielN(i8.lang)}.`])
  const g9 = r.int(11, 19), c9 = r.int(2, 8), v9 = r.int(2, 5), n9 = r.int(1, 3)
  const mehrT = schwer
    ? t(`Löse die Klammer auf und fasse zusammen: ${g9}−(n+${c9})`, { lang: -1, kurz: g9 - c9 }, ['Was wird hier alles weggenommen?', 'Das Minus vor der Klammer gilt für jeden Teil in der Klammer.', `Bei den Zahlen rechnest du ${g9} − ${c9}.`])
    : t(`Löse die Klammer auf und fasse zusammen: ${v9}(n+${c9})+${vielN(n9)}`, { lang: v9 + n9, kurz: v9 * c9 }, ['Was machst du zuerst: die Klammer auflösen oder zusammenfassen?', 'Die Zahl vor der Klammer gilt für jeden Teil in der Klammer. Danach kommt der Rest dazu.', `Bei den Zahlen rechnest du ${v9} ⋅ ${c9}.`])
  const v10 = r.int(3, 6), i10: Kurz = { lang: r.int(2, 4), kurz: r.int(2, 7) }
  const packT = t(`Du verteilst ${kurzTerm(mal(v10, i10))} auf ${v10} gleiche Pakete. Was kommt in ein Paket?`, i10, ['Wie viele n bekommt jedes Paket? Wie viele Einer?', 'Teile beide Teile durch die Anzahl der Pakete.', `Bei den n rechnest du ${vielN(v10 * i10.lang)} ÷ ${v10}.`])
  const [x1, x2, x3, x4] = r.mischen([2, 3, 4, 5, 6]), [y1, y2, y3, y4] = r.mischen([3, 4, 5, 7, 8])
  const stimmtW = wahl('Welche Rechnung stimmt?', `${x1}(n+${y1}) = ${x1}n+${x1 * y1}`, [`${x2}(n+${y2}) = ${x2}n+${y2}`, `${x3}(n+${y3}) = ${x3}n+${x3 + y3}`, schwer ? `${10 + y4}−(n+${y4}) = ${10 + 2 * y4}−n` : `${x4}(2n+${y4}) = ${x4}n+${x4 * y4}`], ['Wie kannst du prüfen, ob links und rechts dasselbe herauskommt?', 'Löse jede Klammer selbst auf und vergleiche.', 'Setze n = 1 auf beiden Seiten ein.'])
  return fertig([
    { id: 'k1', station: 'l1', lernziel: 'tv-4-3', titel: 'Längen als Term', teile: [latteT, einsetzen] },
    { id: 'k2', station: 'l4', lernziel: 'tv-4-3', titel: 'Rahmen und Tuch', teile: [rahmenT, tuchT] },
    { id: 'k3', station: 'e4', lernziel: 'tv-4-1', titel: 'Gleiche Terme', teile: [gleichW, andersT] },
    { id: 'k4', station: 'e2', lernziel: 'tv-4-1', titel: 'Immer gleich?', teile: [wann, gegenT] },
    { id: 'k5', station: 'z2', lernziel: 'tv-4-2', titel: 'Terme zusammenfassen', teile: [summe, minusT] },
    { id: 'k6', station: 'z4', lernziel: 'tv-4-2', titel: 'Fehler und Termmauer', teile: [fehlerT, mauerT] },
    { id: 'k7', station: 'p1', lernziel: 'tv-5-1', titel: 'Klammern auflösen', teile: [klammerT, mehrT] },
    { id: 'k8', station: 'p4', lernziel: 'tv-5-1', titel: 'Packen und prüfen', teile: [packT, stimmtW] },
  ])
}
