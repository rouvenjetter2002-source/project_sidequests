/* 2. Sek, Lektion 4 «Flächen und Volumen». Schritt 3: Rauminhalt.
   Ein Quader besteht aus gleichen Scheiben. Die Länge ist offen, darum gibt es so viele Scheiben, wie der Buchstabe sagt. Alle Zahlen hängen vom Kind ab. */
import { hash, zufall } from './plaettchen'
import type { KontrollAufgabe } from './lernenL1'
import type { AufgabeTeil } from './types'
import { fallen, kombis, NAMEN, verschieden, type Niveau, type Zufall } from './lernenSek2Basis'
import { teil, type FigurAufgabe, type FigurStation } from './lernenSek2L4'

export const MERKSATZ_RAUM = 'Der Rauminhalt eines Quaders ist Länge ⋅ Breite ⋅ Höhe. Bei mehreren Quadern rechnest du jeden einzeln.'
export const ZIEL_RAUM = 'tv-5-4-raum'

/* ---------- Körper ---------- */
/** Breite und Höhe. Die Länge ist bei allen Quadern im Bild gleich */
export interface QuaderMass { b: number; h: number }
export interface KoerperBild {
  art: 'koerper'
  L: string
  /** So lang ist der Quader gezeichnet (bei einem Buchstaben nur ein Beispiel) */
  n: number
  /** Ein Quader oder zwei: Der zweite liegt hinten auf dem ersten */
  teile: (QuaderMass & { /** Name oder Rauminhalt, steht vorne drauf */ text?: string })[]
  /** Die zwei Quader stehen nebeneinander statt aufeinander */
  neben?: boolean
  /** An der Ecke fehlt ein Würfel mit dieser Kante */
  weg?: number
  /** Leere Kiste, darin so viele Scheiben */
  scheiben?: number
  /** Eine Scheibe liegt neben der Kiste */
  lose?: boolean
  /** Alle Würfel sind gezeichnet, nicht nur die der letzten Scheibe */
  alle?: boolean
  /** Die Länge ist als Zahl angeschrieben */
  zahl?: boolean
  /** Die letzte Scheibe leuchtet */
  hell?: boolean
  /** Für so grosse Quader ist mindestens Platz */
  feldMass?: QuaderMass
  term?: string
  wert?: string
}
const LANG = 6
type Mehr = Partial<Omit<KoerperBild, 'art' | 'L' | 'teile'>>
export const quader = (L: string, b: number, h: number, mehr: Mehr & { text?: string } = {}): KoerperBild => { const { text, ...x } = mehr; return { art: 'koerper', L, n: LANG, teile: [{ b, h, text }], ...x } }
const zweiQuader = (L: string, a: QuaderMass, b: QuaderMass, mehr: Mehr = {}, texte: [string, string] = ['A', 'B']): KoerperBild => ({ art: 'koerper', L, n: LANG, teile: [{ ...a, text: texte[0] }, { ...b, text: texte[1] }], ...mehr })
/** Rauminhalt eines Bildes: Zahl vor dem Buchstaben und Zahl ohne Buchstaben */
export const raumVon = (k: KoerperBild) => ({ a: k.teile.reduce((s, q) => s + q.b * q.h, 0), z: k.weg ? -(k.weg ** 3) : 0 })
export const raumTerm = (k: KoerperBild) => { const r = raumVon(k); return teil(r.a, r.z, k.L) }

/* ---------- Kiste wählen ---------- */
export const KISTE_MAX = 8
const passtZu = (c: number, x: QuaderMass) => x.b * x.h === c
export const gleicheKiste = (x: QuaderMass, y: QuaderMass) => (x.b === y.b && x.h === y.h) || (x.b === y.h && x.h === y.b)
/** Eine passende Kiste, die noch nicht da war */
export const kisteLoesung = (c: number, schon: QuaderMass[]): QuaderMass => kombis([[1, KISTE_MAX], [1, KISTE_MAX]], (b, h) => passtZu(c, { b, h })).sort((x, y) => Math.abs(x[0] - x[1]) - Math.abs(y[0] - y[1])).map(([b, h]) => ({ b, h })).find((x) => !schon.some((y) => gleicheKiste(x, y)))!
export const kisteBild = (L: string, x: QuaderMass, fest?: QuaderMass): KoerperBild => fest
  ? zweiQuader(L, fest, x, { n: 4, neben: true, feldMass: { b: 6, h: 6 } }) : quader(L, x.b, x.h, { feldMass: { b: 6, h: 6 } })
export function kisteTipp(x: QuaderMass, c: number, L: string): string | null {
  const v = x.b * x.h
  return v === c ? null : `Der Rauminhalt ist jetzt ${teil(v, 0, L)}. Das ist ${v > c ? 'zu viel' : 'zu wenig'}.`
}

/* ---------- Aufgaben ---------- */
type Fallen = [string, string][]
const TIPP = 'Wie viele Würfel hat eine Scheibe? Und wie viele Scheiben sind es?'
const PLUS = 'Du hast Länge, Breite und Höhe zusammengezählt. Beim Rauminhalt rechnest du Länge ⋅ Breite ⋅ Höhe.'
const sauber = (l: Fallen, r: string): Fallen => l.filter(([x], i) => x !== r && !/^−|^0/.test(x) && l.findIndex((y) => y[0] === x) === i)
/** Typische falsche Rauminhalte */
function raumFallen(k: KoerperBild): Fallen {
  const { L, teile, weg } = k, r = raumVon(k), t = (a: number, z: number) => teil(a, z, L), s = teile.reduce((x, q) => x + q.b + q.h, 0)
  const l: Fallen = weg ? [
    [t(r.a, 0), 'So gross ist der ganze Quader. Es fehlt aber ein Würfel.'],
    [t(r.a, weg ** 3), 'Es fehlt etwas. Wird der Rauminhalt grösser oder kleiner?'],
    ...(weg > 1 ? [[t(r.a, -3 * weg), 'Beim fehlenden Würfel rechnest du Kante ⋅ Kante ⋅ Kante.'], [t(r.a, -weg * weg), 'Das ist nur eine Fläche des fehlenden Würfels. Er hat auch eine Höhe.'], [t(r.a, -weg), `${weg} ist nur die Kante. Wie gross ist der ganze Würfel?`]] as Fallen : []),
    [t(r.a - weg ** 3, 0), `Der Würfel hat keine Länge ${L}. Er bleibt als Zahl stehen.`],
  ] : teile.length > 1 ? [
    ...teile.map((q): [string, string] => [t(q.b * q.h, 0), 'Das ist erst einer der beiden Quader.']),
    [t(teile[0].b * teile[0].h * teile[1].b * teile[1].h, 0), 'Die beiden Rauminhalte zählst du zusammen.'],
    [t(2, r.a), 'Eine Scheibe hat viele Würfel, und es sind viele Scheiben. Rechne bei jedem Quader ⋅.'],
    [t(1, r.a), `Jede Scheibe hat gleich viele Würfel. Wie rechnest du für ${L} Scheiben?`],
  ] : [
    [t(1, s), PLUS],
    [t(s, 0), 'Zähle die Würfel einer Scheibe im Bild. Rechnest du Breite + Höhe oder Breite ⋅ Höhe?'],
    [t(1, r.a), `Eine Scheibe hat ${r.a} Würfel. Wie rechnest du für ${L} Scheiben?`],
    [String(r.a), 'So viele Würfel hat erst eine Scheibe.'],
    [t(teile[0].b, 0), 'Du hast die Höhe vergessen.'], [t(teile[0].h, 0), 'Du hast die Breite vergessen.'],
  ]
  return sauber([...l, [t(1, s), PLUS], [t(s, 0), 'Rechnest du bei einer Scheibe Breite + Höhe oder Breite ⋅ Höhe?']], raumTerm(k))
}
const mitTexten = (k: KoerperBild): KoerperBild => ({ ...k, teile: k.teile.map((q) => ({ ...q, text: teil(q.b * q.h, 0, k.L) })) })
type TMehr = { rede?: string; text?: string; bild?: FigurAufgabe['bild']; hinweise?: string[]; danach?: string }
/** Der ganze Rauminhalt als Term */
function ganzer(k: KoerperBild, mehr: TMehr = {}): FigurAufgabe {
  const r = raumTerm(k), { a } = raumVon(k), [p, q] = k.teile, L = k.L
  return { art: 'term', bild: k, geloest: { ...mitTexten(k), term: `Rauminhalt: ${r}` }, text: 'Wie gross ist der ganze Rauminhalt? Schreibe einen Term.', richtig: r, fallen: raumFallen(k), tipp: k.weg ? 'Rechne zuerst den ganzen Quader. Was fehlt davon?' : TIPP,
    hinweise: k.weg ? ['Wie gross wäre der Quader ohne die Lücke?', 'Rechne den ganzen Quader und den fehlenden Würfel einzeln. Ziehe dann ab.'] : q ? ['Wie viele Quader sind es?', 'Rechne jeden Quader einzeln und zähle dann zusammen.'] : ['Wie viele Würfel hat eine einzige Scheibe?', 'Rechne Breite ⋅ Höhe. So viele Würfel hat jede Scheibe.'],
    danach: k.weg ? `${teil(a, 0, L)} ohne ${k.weg ** 3}: ${r}` : q ? `${teil(p.b * p.h, 0, L)}+${teil(q.b * q.h, 0, L)} = ${r}` : `${L} Scheiben mit je ${p.b} ⋅ ${p.h} Würfeln: ${r}`, ...mehr }
}
/** Für den Buchstaben eine Zahl einsetzen */
function wertAufgabe(k: KoerperBild, n: number, mehr: { rede?: string } = {}): FigurAufgabe {
  const { a, z } = raumVon(k), v = a * n + z, L = k.L, t = raumTerm(k)
  return { art: 'zahl', vor: 'Der Rauminhalt ist ', nach: '.', bild: { ...mitTexten(k), term: `Rauminhalt: ${t}`, wert: `${L} = ${n}` }, geloest: { ...mitTexten(k), term: `Rauminhalt: ${v}`, wert: `${L} = ${n}` }, text: `Wie gross ist der Rauminhalt für ${L} = ${n}?`, richtig: v,
    fallen: fallen(v, [[a + n + z, `Bei ${a}${L} rechnest du ⋅, nicht +.`], [a, 'So viele Würfel hat erst eine Scheibe.'], ...(z ? [[a * n, 'Das ist erst der ganze Quader.'], [a * n - z, 'Achte auf das Zeichen im Term.']] as [number, string][] : [[a * (n - 1), 'Es fehlt noch eine Scheibe.'], [a * (n + 1), 'Das ist eine Scheibe zu viel.']] as [number, string][])]), tipp: `Setze ${n} für ${L} ein. Was bedeutet ${a}${L}?`, hinweise: [`Setze die Zahl für ${L} in den Term ein.`, z ? 'Rechne zuerst ⋅, dann −.' : `${a}${L} heisst: ${a} Würfel in jeder Scheibe, und ${L} Scheiben.`], danach: z ? `${a} ⋅ ${n} − ${-z} = ${v}` : `${a} ⋅ ${n} = ${v}`, ...mehr }
}
/** Rauminhalt bekannt, Länge gesucht */
function laengeGesucht(k: KoerperBild, n: number, mehr: { rede?: string } = {}): FigurAufgabe {
  const { a } = raumVon(k), v = a * n, L = k.L
  return { art: 'zahl', vor: `${L} = `, nach: '', bild: { ...k, term: `Rauminhalt: ${v}` }, geloest: { ...k, term: `Rauminhalt: ${v}`, wert: `${L} = ${n}` }, text: `Der Rauminhalt ist ${v}. Wie lang ist ${L}?`, richtig: n, fallen: fallen(n, [[a, 'So viele Würfel hat eine Scheibe. Wie viele Scheiben sind es?'], [v - a, 'Du hast nur eine Scheibe weggenommen. Wie viele Scheiben sind es?'], [v, 'Das ist der ganze Rauminhalt.'], [v / k.teile[0].b, 'Teile durch die Würfel einer ganzen Scheibe, nicht nur durch die Breite.'], [v / k.teile[0].h, 'Teile durch die Würfel einer ganzen Scheibe, nicht nur durch die Höhe.']].filter(([x]) => Number.isInteger(x)) as [number, string][]), tipp: 'Wie viele Würfel hat eine Scheibe? Wie oft passt das in den Rauminhalt?', hinweise: ['Wie viele Würfel hat eine Scheibe?', 'Teile den Rauminhalt durch die Würfel einer Scheibe.'], danach: `${v} ÷ ${a} = ${n}`, ...mehr }
}
const buchstaben = (r: Zufall) => r.mischen(['a', 'x', 'n'])
const satz = (bild: FigurAufgabe['bild'], text: string, muster: string, rede?: string): FigurAufgabe => ({ art: 'satz', rede, bild, text, tipp: '', hinweise: [], danach: '', muster })

/* ═══════ Station 1: Scheibe um Scheibe (gleiche Kiste wie die Theorie) ═══════ */
function scheiben(r: Zufall, niveau: Niveau): FigurStation {
  const [b, h, k, n] = r.wahl(kombis([[2, niveau === 'leicht' ? 4 : 5], [2, 4], [3, 5], [7, 12]], (x, y) => x !== y)), s = b * h, [M] = r.mischen(['a', 'x'])
  const voll = quader('n', b, h, { hell: true })
  const aufgaben: FigurAufgabe[] = [
    { art: 'fuellen', anzahl: k, je: s, bild: quader('n', b, h, { scheiben: 0, lose: true, zahl: true }), geloest: { ...quader('n', b, h, { scheiben: k, zahl: true, lose: true }), term: `${k} ⋅ ${s} = ${k * s} Würfel` }, text: `Fülle Scheiben ein, bis genau ${k * s} Würfel in der Kiste sind. Zieh die Scheibe in die Kiste oder tippe sie an.`, tipp: '', hinweise: ['Wie viele Würfel hat eine Scheibe?', `Wie oft passen die Würfel einer Scheibe in ${k * s}?`], danach: `${k} Scheiben mit je ${s} Würfeln: ${k} ⋅ ${s} = ${k * s}` },
    ganzer(voll, { rede: 'Jetzt ist die Kiste n lang und ganz voll. Du weisst nicht, wie viele Scheiben es sind. Es sind n Scheiben.', text: 'Wie viele Würfel sind in der Kiste? Schreibe einen Term.' }),
    wertAufgabe(voll, n),
  ]
  const [c, d, m] = r.wahl(kombis([[3, 6], [2, 5], [4, 9]], (x, y, z) => x !== y && x * y !== s && z !== n)), neu = quader(M, c, d)
  aufgaben.push(ganzer(neu, { rede: `Das ist ein neuer Quader. Seine Länge heisst ${M}.` }))
  if (niveau !== 'leicht') aufgaben.push(laengeGesucht(neu, m))
  if (niveau === 'schwer') aufgaben.push(satz(voll, `Warum rechnest du beim Rauminhalt ⋅ und nicht +? Erkläre es in einem Satz.`, `Jede Scheibe hat gleich viele Würfel, nämlich ${b} ⋅ ${h}, und es sind n gleiche Scheiben.`, 'Hier siehst du noch einmal die erste Kiste.'))
  return { raum: { b, h }, rede: `Das ist die Kiste aus der Theorie. Sie ist ${b} breit und ${h} hoch. Daneben liegt eine Scheibe aus Würfeln.`, bildText: 'Eine Kiste und eine Scheibe aus Würfeln', aufgaben, lob: 'Merke dir: Rechne zuerst die Würfel einer Scheibe. Dann rechnest du ⋅ die Länge.' }
}

/* ═══════ Station 2: Zwei Quader ═══════ */
const PAARE = kombis([[3, 5], [2, 3], [2, 4], [2, 4]], (a, b, c, d) => a > c && a * b !== c * d && a !== b && c !== d)
function zwei(r: Zufall, niveau: Niveau): FigurStation {
  const [L, M] = buchstaben(r), [p, q] = r.mischen(PAARE), A = { b: p[0], h: p[1] }, B = { b: p[2], h: p[3] }, k = zweiQuader(L, A, B), ta = teil(A.b * A.h, 0, L), tb = teil(B.b * B.h, 0, L)
  const einzeln = (m: QuaderMass, name: string, texte: [string, string], fertig: [string, string]): FigurAufgabe => ({ ...ganzer(quader(L, m.b, m.h)), bild: zweiQuader(L, A, B, {}, texte), geloest: zweiQuader(L, A, B, {}, fertig), text: `Wie gross ist der Rauminhalt von Quader ${name}?`, hinweise: [`Wie breit und wie hoch ist Quader ${name}?`, 'Rechne Breite ⋅ Höhe. Schreibe die Zahl vor den Buchstaben.'] } as FigurAufgabe)
  const aufgaben: FigurAufgabe[] = [
    einzeln(A, 'A', ['A', 'B'], [ta, 'B']), einzeln(B, 'B', [ta, 'B'], [ta, tb]),
    ganzer(k, { bild: zweiQuader(L, A, B, {}, [ta, tb]), text: 'Wie gross ist der ganze Körper? Fasse zusammen.', hinweise: ['Welche zwei Rauminhalte gehören dazu?', `Zähle die Zahlen vor ${L} zusammen.`] }),
  ]
  const C = { b: q[0], h: q[1] }, D = { b: q[2], h: q[3] }, neu = zweiQuader(M, C, D)
  if (niveau === 'leicht') aufgaben.push(ganzer(neu, { rede: `Das ist ein neuer Körper. Seine Länge heisst ${M}.` }))
  else if (niveau === 'mittel') aufgaben.push(ganzer(neu, { rede: `Das ist ein neuer Körper. Seine Länge heisst ${M}.` }), wertAufgabe(neu, r.int(5, 9)))
  else {
    const [b, h, w] = r.wahl(kombis([[3, 5], [3, 5], [1, 2]], (x, y) => x !== y)), e = quader(M, b, h, { weg: w }), [b2, h2, w2] = r.wahl(kombis([[4, 7], [4, 7], [2, 3]], (x, y, z) => x !== y && x > z && y > z && z !== w))
    aufgaben.push(
      ganzer(e, { rede: `Bei diesem Quader fehlt an einer Ecke ein Würfel mit der Kante ${w}.` }),
      ganzer(quader(L, b2, h2, { weg: w2 }), { rede: 'Dieser Körper ist nur beschrieben. Zeichne ihn auf ein Blatt, wenn es dir hilft.', bild: { art: 'angaben', zeilen: [`Quader: ${L} lang, ${b2} breit und ${h2} hoch`, `An einer Ecke fehlt ein Würfel mit der Kante ${w2}.`] } }),
      satz(zweiQuader(L, A, B, { term: `Rauminhalt: ${raumTerm(k)}` }, [ta, tb]), `Warum darfst du ${ta} und ${tb} zusammenfassen? Erkläre es in einem Satz.`, `Beide Quader sind ${L} lang, darum hat der ganze Körper ${L} Scheiben mit je ${A.b * A.h + B.b * B.h} Würfeln.`, 'Hier siehst du noch einmal den ersten Körper.'),
    )
  }
  return { rede: `Dieser Körper besteht aus zwei Quadern. Beide sind ${L} lang.`, bildText: 'Ein Körper aus zwei Quadern', aufgaben, lob: niveau === 'schwer' ? 'Merke dir: Was dazukommt, zählst du dazu. Was fehlt, ziehst du ab.' : 'Merke dir: Rechne jeden Quader einzeln und zähle dann zusammen.' }
}

/* ═══════ Station 3: Wo steckt der Fehler? ═══════ */
interface Rechnung { k: KoerperBild; zeilen: string[]; falsch: number; /** Rückmeldung nach dem Finden */ danach: string }
const VORNE = 'Diese Zeile rechnet mit einer falschen Zahl weiter. Der Fehler ist schon vorher passiert.', STIMMT = 'Diese Zeile stimmt. Rechne auch die anderen nach.'
function ersterFehler(x: Rechnung, name: string, rede?: string): FigurAufgabe {
  return { art: 'wahl', rede, bild: x.k, text: `So hat ${name} gerechnet. Welche Zeile ist als erste falsch?`, antworten: x.zeilen, richtig: x.falsch, tipps: x.zeilen.map((_, i) => (i < x.falsch ? STIMMT : i > x.falsch ? VORNE : '')), tipp: STIMMT, hinweise: ['Beginne mit der ersten Zeile und vergleiche sie mit dem Bild.', 'Rechne jede Zeile selbst nach. Achte auf die Zeichen.'], danach: x.danach }
}
const PLUS_FALSCH = 'Bei einer Scheibe rechnest du Breite ⋅ Höhe, nicht Breite + Höhe.'
function einQuader(L: string, b: number, h: number, art: number): Rechnung {
  const s = art ? b * h : b + h
  return { k: quader(L, b, h), falsch: art ? 3 : 1, zeilen: [`Eine Scheibe ist ${b} breit und ${h} hoch.`, `Eine Scheibe hat ${b} ${art ? '⋅' : '+'} ${h} = ${s} Würfel.`, `Es sind ${L} Scheiben.`, `Zusammen sind es ${art ? teil(1, s, L) : teil(s, 0, L)} Würfel.`], danach: art ? 'Die Anzahl Scheiben rechnest du ⋅, nicht +.' : PLUS_FALSCH }
}
function ausZwei(L: string, p: number[], art: number): Rechnung {
  const [a, b, c, d] = p, B = art === 0 ? c + d : c * d, A = a * b, S = art === 1 ? A * B : A + B
  return { k: zweiQuader(L, { b: a, h: b }, { b: c, h: d }), falsch: [1, 2, 3][art], zeilen: [`Quader A, eine Scheibe: ${a} ⋅ ${b} = ${A}`, `Quader B, eine Scheibe: ${c} ${art === 0 ? '+' : '⋅'} ${d} = ${B}`, `Beide Scheiben zusammen: ${A} ${art === 1 ? '⋅' : '+'} ${B} = ${S}`, `Ganzer Körper: ${art === 2 ? teil(1, S, L) : teil(S, 0, L)}`], danach: [PLUS_FALSCH, 'Die beiden Scheiben zählst du zusammen.', 'Die Anzahl Scheiben rechnest du ⋅, nicht +.'][art] }
}
function mitLuecke(L: string, b: number, h: number, w: number, art: number): Rechnung {
  const s = b * h, W = art === 0 ? 3 * w : w ** 3
  return { k: quader(L, b, h, { weg: w }), falsch: art === 0 ? 2 : 3, zeilen: [`Ganzer Quader, eine Scheibe: ${b} ⋅ ${h} = ${s}`, `Ganzer Quader: ${s}${L}`, art === 0 ? `Fehlender Würfel: ${w} + ${w} + ${w} = ${W}` : `Fehlender Würfel: ${w} ⋅ ${w} ⋅ ${w} = ${W}`, `Übrig bleibt: ${teil(s, art === 0 ? -W : W, L)}`], danach: art === 0 ? 'Beim Würfel rechnest du Kante ⋅ Kante ⋅ Kante.' : 'Was fehlt, ziehst du ab.' }
}
function fehler(r: Zufall, niveau: Niveau): FigurStation {
  const [L, M] = buchstaben(r), [N1, N2] = r.mischen(NAMEN), art = r.int(0, 1)
  const richtigStellen = (x: Rechnung): FigurAufgabe => ganzer(x.k, { text: 'Rechne jetzt selbst. Wie heisst der richtige Term für den ganzen Rauminhalt?' })
  let eins: Rechnung, zweite: Rechnung
  if (niveau === 'leicht') {
    const [p, q] = r.mischen(kombis([[2, 5], [2, 5]], (x, y) => x !== y && x + y !== 4)), o = r.wahl(kombis([[3, 6], [3, 5]], (x, y) => x !== y && x * y !== p[0] * p[1] && x * y !== q[0] * q[1]))
    eins = einQuader(L, p[0], p[1], art); zweite = einQuader(M, o[0], o[1], 1 - art)
  } else if (niveau === 'mittel') { const [p, q] = r.mischen(PAARE); eins = ausZwei(L, p, art ? 0 : 2); zweite = ausZwei(M, q, 1) }
  else {
    const [p] = r.mischen(PAARE), [b, h, w] = r.wahl(kombis([[3, 5], [3, 5], [2, 2]], (x, y) => x !== y)); eins = ausZwei(L, p, art ? 0 : 2); zweite = mitLuecke(M, b, h, w, r.int(0, 1))
  }
  const aufgaben = [ersterFehler(eins, N1), richtigStellen(eins), ersterFehler(zweite, N2, niveau === 'schwer' ? `Bei diesem Quader fehlt an einer Ecke ein Würfel mit der Kante ${zweite.k.weg}.` : `Das ist ein neuer Körper. Seine Länge heisst ${M}.`), richtigStellen(zweite)]
  if (niveau === 'schwer') aufgaben.push(satz(zweite.k, `Welchen Tipp gibst du ${N2}, damit der Fehler nicht mehr passiert? Schreibe einen Satz.`, zweite.falsch === 2 ? 'Bei einem Würfel rechnest du Kante ⋅ Kante ⋅ Kante, denn er hat eine Länge, eine Breite und eine Höhe.' : 'Fehlt ein Stück, wird der Rauminhalt kleiner, darum ziehst du es ab.'))
  return { rede: `${N1} hat den Rauminhalt von diesem Körper ausgerechnet. Dabei ist ein Fehler passiert.`, bildText: 'Ein Körper mit angeschriebenen Massen', aufgaben, lob: 'Merke dir: Prüfe jede Zeile einzeln am Bild.' }
}

/* ═══════ Station 4: Kiste gesucht ═══════ */
/** Zu jeder dieser Zahlen gibt es mindestens zwei verschiedene Kisten */
export const ZWEI_KISTEN = [6, 8, 12, 16, 24]
function gesucht(r: Zufall, niveau: Niveau): FigurStation {
  const [L, M] = buchstaben(r), [c, c2] = r.mischen(niveau === 'leicht' ? [6, 8, 12, 16] : [8, 12, 16, 24])
  const kiste = (B: string, ziel: number, text: string, mehr: { rede?: string; andere?: boolean; fest?: QuaderMass } = {}): FigurAufgabe => ({ art: 'kiste', L: B, c: ziel, bild: kisteBild(B, { b: 2, h: 1 }, mehr.fest), text, tipp: '', danach: '', hinweise: mehr.fest ? ['Wie gross ist der Rauminhalt von Quader A?', 'Ziehe Quader A vom ganzen Rauminhalt ab. Der Rest gehört zu Quader B.'] : ['Wie viele Würfel hat eine Scheibe von dieser Kiste?', mehr.andere ? 'Die Scheibe hat gleich viele Würfel wie vorher. Suche zwei andere Zahlen.' : 'Welche zwei Zahlen ergeben mit ⋅ die Zahl vor dem Buchstaben?'], ...mehr })
  const n = r.int(4, 9), aufgaben: FigurAufgabe[] = [
    kiste(L, c, `Wähle Breite und Höhe so, dass der Rauminhalt ${teil(c, 0, L)} ist.`),
    kiste(L, c, `Finde noch eine andere Kiste mit dem Rauminhalt ${teil(c, 0, L)}.`, { andere: true }),
  ]
  if (niveau === 'leicht') { const d = r.wahl([10, 14, 15, 18, 20, 21]); aufgaben.push(kiste(M, d, `Wähle Breite und Höhe so, dass der Rauminhalt ${teil(d, 0, M)} ist.`, { rede: 'Jetzt kommt ein neuer Term.' })) }
  else {
    const [b, h] = r.wahl(kombis([[2, 4], [2, 3]], (x, y) => x !== y))
    aufgaben.push(kiste(M, c2, `Beide Quader zusammen sollen den Rauminhalt ${teil(b * h + c2, 0, M)} haben. Wähle Quader B.`, { rede: `Jetzt sind es zwei Quader. Quader A ist ${b} breit und ${h} hoch und bleibt so.`, fest: { b, h } }))
  }
  if (niveau === 'schwer') aufgaben.push(satz(quader(L, kisteLoesung(c, []).b, kisteLoesung(c, []).h), `Warum gibt es mehrere Kisten mit dem Rauminhalt ${teil(c, 0, L)}? Erkläre es in einem Satz.`, `Eine Scheibe braucht ${c} Würfel, und die Zahl ${c} entsteht aus verschiedenen Breiten und Höhen.`, 'Hier siehst du eine Kiste, die passt.'))
  else { const k = kisteLoesung(c, []); aufgaben.push(wertAufgabe(quader(L, k.b, k.h), n, { rede: 'Diese Kiste passt zum ersten Term.' })) }
  return { rede: `Jetzt baust du selbst eine Kiste. Ihre Länge heisst ${L}.`, bildText: 'Eine Kiste, deren Breite und Höhe man verändern kann', aufgaben, lob: 'Merke dir: Zu einem Rauminhalt gibt es oft mehrere Kisten.' }
}

export const STATIONEN_RAUM: { id: string; titel: string; bau: (r: Zufall, n: Niveau) => FigurStation }[] = [
  { id: 'ra1', titel: 'Scheibe um Scheibe', bau: scheiben },
  { id: 'ra2', titel: 'Zwei Quader', bau: zwei },
  { id: 'ra3', titel: 'Wo steckt der Fehler?', bau: fehler },
  { id: 'ra4', titel: 'Kiste gesucht', bau: gesucht },
]

/* ═══════ Lernkontrolle: leicht eine Aufgabe, mittel und schwer zwei ═══════ */
export function kontrolleRaum(niveau: Niveau, wurzel: string, samen: number, platz: number): KontrollAufgabe[] {
  const r = zufall(hash(`${wurzel}|mischenS2L4R|${samen}`)), nr = hash(`${wurzel}#kontrolleS2L4R#${samen}`) + platz, nimm = (l: number[][]) => r.mischen(l)[nr % l.length]
  const L = ['x', 'a', 'n'][nr % 3], M = ['a', 'n', 'x'][nr % 3]
  const eins = (B: string, b: number, h: number) => `Ein Quader ist ${B} lang, ${b} breit und ${h} hoch.`
  const paar = (B: string, p: number[]) => `Ein Körper besteht aus zwei Quadern. Beide sind ${B} lang. Der erste ist ${p[0]} breit und ${p[1]} hoch, der zweite ist ${p[2]} breit und ${p[3]} hoch.`
  const luecke = (B: string, b: number, h: number, w: number) => `${eins(B, b, h)} An einer Ecke fehlt ein Würfel mit der Kante ${w}.`
  const term = (frage: string, k: KoerperBild): AufgabeTeil => ({ frage: `${frage} Wie heisst der Term für den Rauminhalt?`, art: 'term', etikett: 'Term:', richtig: raumTerm(k), hinweise: ['Wie viele Würfel hat eine Scheibe?', k.weg ? 'Rechne den ganzen Quader und den Würfel einzeln. Ziehe dann ab.' : k.teile.length > 1 ? 'Rechne jeden Quader einzeln: Länge ⋅ Breite ⋅ Höhe. Zähle dann zusammen.' : 'Rechne Länge ⋅ Breite ⋅ Höhe.', `Beginne mit ${k.teile[0].b} ⋅ ${k.teile[0].h}.`], fehler: raumFallen(k).map(([antwort, text]) => ({ antwort, text: text.replace(' im Bild', '') })) })
  const wert = (frage: string, k: KoerperBild, n: number): AufgabeTeil => { const { a, z } = raumVon(k), v = a * n + z; return { frage: `${frage} Wie gross ist der Rauminhalt für ${k.L} = ${n}?`, art: 'zahl', etikett: 'Rauminhalt:', richtig: String(v), hinweise: ['Wie heisst der Term für den Rauminhalt?', `Setze die Zahl für ${k.L} ein. Rechne zuerst ⋅.`, `Beginne mit einer Scheibe: ${k.teile[0].b} ⋅ ${k.teile[0].h}.`], fehler: Object.entries(fallen(v, [[a + n + z, `Bei ${a}${k.L} rechnest du ⋅, nicht +.`], [a, 'So viele Würfel hat erst eine Scheibe.'], ...(z ? [[a * n, 'Das ist erst der ganze Quader.'], [a * n - z, 'Der Würfel fehlt. Wird der Rauminhalt grösser oder kleiner?']] as [number, string][] : []), [k.teile.reduce((s, q) => s + q.b + q.h, n), PLUS]])).map(([antwort, text]) => ({ antwort, text })) } }
  if (niveau === 'leicht') {
    const [b, h, c, d, n] = nimm(kombis([[2, 6], [2, 5], [2, 5], [2, 4], [4, 9]], (x, y, u, v) => x !== y && u !== v && x * y !== u * v))
    return [{ id: 'k3', station: 'ra1', lernziel: ZIEL_RAUM, titel: 'Rauminhalt', teile: [term(eins(L, b, h), quader(L, b, h)), wert(eins(M, c, d), quader(M, c, d), n)] }]
  }
  const p = nimm(PAARE.length >= 40 ? PAARE : kombis([[3, 6], [2, 5], [2, 5], [2, 4]], (a, b, c, d) => a > c && a !== b && c !== d && a * b !== c * d)), zq = (B: string, x: number[]) => zweiQuader(B, { b: x[0], h: x[1] }, { b: x[2], h: x[3] })
  if (niveau === 'mittel') {
    const [b, h] = nimm(kombis([[2, 8], [2, 8]], (x, y) => x !== y)), [e, g, n] = nimm(kombis([[2, 5], [2, 5], [4, 9]], (x, y, z) => verschieden(x, y, z) && x * y !== z)), [s, t, u, v, m] = nimm(kombis([[3, 5], [2, 3], [2, 3], [1, 4], [3, 9]], (x, y, z, w) => x > z && x !== y && z !== w && x * y !== z * w))
    return [
      { id: 'k5', station: 'ra2', lernziel: ZIEL_RAUM, titel: 'Rauminhalt als Term', teile: [term(eins(L, b, h), quader(L, b, h)), term(paar(M, p), zq(M, p))] },
      { id: 'k6', station: 'ra1', lernziel: ZIEL_RAUM, titel: 'Rauminhalt ausrechnen', teile: [wert(paar(L, [s, t, u, v]), zq(L, [s, t, u, v]), m), laenge(eins(M, e, g), M, e, g, n)] },
    ]
  }
  const [b, h, w] = nimm(kombis([[3, 9], [3, 9], [2, 3]], (x, y, z) => x !== y && x > z && y > z)), [e, g, v, n] = nimm(kombis([[3, 6], [3, 6], [1, 2], [5, 9]], (x, y) => x !== y)), [s, t, u, x] = nimm(kombis([[2, 5], [2, 5], [2, 6], [2, 6]], (i, j, k, l) => i !== j && k !== l && i * j !== k * l && i !== k && ![i, j, i * j].includes(l)))
  const S = s * t + u * x
  return [
    { id: 'k5', station: 'ra2', lernziel: ZIEL_RAUM, titel: 'Rauminhalt als Term', teile: [term(paar(L, p), zq(L, p)), term(luecke(M, b, h, w), quader(M, b, h, { weg: w }))] },
    { id: 'k6', station: 'ra4', lernziel: ZIEL_RAUM, titel: 'Rauminhalt und Höhe', teile: [
      wert(luecke(L, e, g, v), quader(L, e, g, { weg: v }), n),
      { frage: `Ein Körper besteht aus zwei Quadern. Beide sind ${M} lang. Der erste ist ${s} breit und ${t} hoch, der zweite ist ${u} breit. Der ganze Rauminhalt ist ${S}${M}. Wie hoch ist der zweite Quader?`, art: 'zahl', etikett: 'Höhe:', richtig: String(x), hinweise: ['Wie gross ist der erste Quader?', 'Zieh den ersten Quader vom ganzen Rauminhalt ab. Der Rest gehört zum zweiten Quader.', `Beginne mit dem ersten Quader: ${s} ⋅ ${t}.`], fehler: Object.entries(fallen(x, [[u * x, 'So viele Würfel hat eine Scheibe vom zweiten Quader. Wie hoch ist sie?'], [S - s * t - u, 'Zuletzt teilst du durch die Breite.'], [S, 'Das ist die Zahl aus dem ganzen Rauminhalt.'], [s * t, 'Das gehört zum ersten Quader.']])).map(([antwort, text]) => ({ antwort, text })) },
    ] },
  ]
}
function laenge(frage: string, B: string, b: number, h: number, n: number): AufgabeTeil {
  const v = b * h * n
  return { frage: `${frage} Der Rauminhalt ist ${v}. Wie lang ist ${B}?`, art: 'zahl', etikett: `${B} =`, richtig: String(n), hinweise: ['Wie viele Würfel hat eine Scheibe?', 'Teile den Rauminhalt durch die Würfel einer Scheibe.', `Beginne mit einer Scheibe: ${b} ⋅ ${h}.`], fehler: Object.entries(fallen(n, [[b * h, 'So viele Würfel hat eine Scheibe. Wie viele Scheiben sind es?'], [h * n, 'Du hast nur durch die Breite geteilt.'], [b * n, 'Du hast nur durch die Höhe geteilt.'], [v - b * h, 'Hier musst du teilen, nicht abziehen.']])).map(([antwort, text]) => ({ antwort, text })) }
}
