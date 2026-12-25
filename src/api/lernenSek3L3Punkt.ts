/* 3. Sek, Lektion 3 «Formeln umstellen», Schritt 3: Mal und Durch umkehren.
   Eine Velotour hat t gleich lange Stunden-Stücke: s = vt. Teilt man beide Balken durch t, bleibt ein Stück v übrig. */
import type { KontrollAufgabe } from './lernenL1'
import { fallen, NAMEN, type Niveau, type Zufall } from './lernenSek2Basis'
import { mische } from './lernenSek3L2'
import { alsFehler, formel, formelTeil, FUER_GETEILT, satzL3, zeilen, type BalkenBild, type MehrL3, type PlanL3, type UmstellAufgabe, type UmstellStation } from './lernenSek3L3'
import { pruefe } from './lernenSek3L3Strich'
import { hash, zufall } from './plaettchen'

export const ZIEL_PUNKT = 'tv-7-6-maldurch'
export const MERKSATZ_PUNKT = 'Rechne auf beiden Seiten dasselbe. «:» macht «⋅» rückgängig, und «⋅» macht «:» rückgängig.'
/** Geschichte der Theorie: wer fährt, t Stunden, v Kilometer in jeder Stunde, dazu Franken für n Kinder */
export interface VeloDaten { wer: string; t: number; v: number; kinder: number }

/* ---------- Bilder ---------- */
const stuecke = (text: string, n: number, f: 'ganz' | 'a') => Array.from({ length: n }, () => ({ text, b: 10 / n, f }))
/** R = n v: Der ganze Balken besteht aus n gleichen Stücken. geteilt: auch der erste Balken ist in n Stücke geteilt */
export const malBild = (R: string, v: string, n: number, geteilt = false, titel?: string): BalkenBild => ({ art: 'balken', ...(titel ? { titel } : {}), platz: 10, ganz: geteilt ? stuecke(`${R}:${n}`, n, 'ganz') : [{ text: R, b: 10, f: 'ganz' }], teile: stuecke(v, n, 'a') })
/** R = v:n: R ist nur ein Stück vom ganzen v. alle: n solche Stücke geben wieder v */
export const durchBild = (R: string, v: string, n: number, alle = false, titel?: string): BalkenBild => ({ art: 'balken', ...(titel ? { titel } : {}), platz: 10, ganz: [{ text: v, b: 10, f: 'ganz' }], teile: alle ? stuecke(R, n, 'a') : stuecke(R, n, 'a').slice(0, 1) })

/* ---------- Aufgaben ---------- */
/** R = c v (durch: R = v:c). c ist eine Zahl oder ein Buchstabe. text: so steht das Produkt da */
interface Punkt { R: string; v: string; c: string; durch: boolean; text: string }
const loesung = (s: Punkt) => (s.durch ? `${s.c}${s.R}` : `${s.R}:${s.c}`)
const opVon = (s: Punkt) => `${s.durch ? '⋅' : ':'} ${s.c}`
const steckt = (s: Punkt) => `${s.durch ? ':' : '⋅'} ${s.c}`
const weg = (s: Punkt) => `Auf beiden Seiten ${opVon(s)}: ${s.v} = ${loesung(s)}.`
const HILFE = (v: string) => [`Was wird in der Formel mit ${v} gerechnet: ⋅ oder : ?`, 'Mach genau das rückgängig, und zwar auf beiden Seiten.']
const bild = (s: Punkt, fertig = false) => (s.durch ? durchBild : malBild)(s.R, s.v, Number(s.c), fertig)
const beide = (s: Punkt, mitBild: boolean, mehr: MehrL3 = {}): UmstellAufgabe => ({ art: 'beide', links: s.R, rechts: s.text, ziel: s.v, groessen: [s.c, s.v], folgen: [[{ op: opVon(s), links: loesung(s), rechts: s.v, ...(mitBild ? { bild: bild(s, true) } : {}) }]], bild: mitBild ? bild(s) : zeilen(`${s.R} = ${s.text}`), geloest: mitBild ? bild(s, true) : zeilen(`${s.R} = ${s.text}`, `${s.v} = ${loesung(s)}`),
  text: `${s.v} soll allein stehen. Was rechnest du auf beiden Seiten?`, tipp: '', hinweise: HILFE(s.v), danach: weg(s), ...mehr })
const tippe = (s: Punkt, mehr: MehrL3 = {}): UmstellAufgabe => formel(s.v, loesung(s), [
  ...(s.durch ? [[`${s.R}:${s.c}`, `Durch ${s.c} wird in der Formel schon geteilt. Du brauchst das Gegenteil.`], [`${s.c}:${s.R}`, `Durch ${s.c} wird in der Formel schon geteilt. Du brauchst das Gegenteil.`]] : [[`${s.c}${s.R}`, `In ${s.text} steckt schon «⋅ ${s.c}». Du brauchst das Gegenteil.`], [`${s.c}:${s.R}`, `Was teilst du? Beginne mit ${s.R}.`]]) as [string, string][],
  [`${s.R}−${s.c}`, `In der Formel steht kein +. Was wird mit ${s.v} wirklich gerechnet?`], [`${s.R}+${s.c}`, `In der Formel steht kein −. Was wird mit ${s.v} wirklich gerechnet?`]], {
  bild: zeilen(`${s.R} = ${s.text}`), geloest: zeilen(`${s.R} = ${s.text}`, `${s.v} = ${loesung(s)}`), text: `Stelle die Formel nach ${s.v} um.${s.durch ? '' : ` ${FUER_GETEILT}`}`, tipp: `In ${s.text} steckt «${steckt(s)}». Was macht das rückgängig?`, hinweise: [`Was wird mit ${s.v} gerechnet? Zwischen zwei Zeichen ohne Lücke steckt ein ⋅.`, `Rechne auf beiden Seiten das Gegenteil von «${steckt(s)}».`], danach: weg(s), ...mehr })
/** Produkte aus zwei Buchstaben mit ihrer Bedeutung */
const PRODUKTE: { R: string; l: [string, string]; was: string }[] = [
  { R: 'A', l: ['a', 'b'], was: 'Fläche eines Rechtecks' }, { R: 's', l: ['v', 't'], was: 'Strecke' }, { R: 'P', l: ['m', 'e'], was: 'Preis für m Stück' }, { R: 'F', l: ['g', 'h'], was: 'Fläche eines Parallelogramms' }, { R: 'W', l: ['d', 'z'], was: 'Weg bei d Runden' }, { R: 'K', l: ['x', 'y'], was: 'Kosten' },
]
const produkt = (p: (typeof PRODUKTE)[number], ziel: 0 | 1): Punkt => ({ R: p.R, v: p.l[ziel], c: p.l[1 - ziel], durch: false, text: p.l.join('') })
const mitZahl = (R: string, v: string, c: number): Punkt => ({ R, v, c: String(c), durch: false, text: `${c}${v}` })
const geteilt = (R: string, v: string, c: number): Punkt => ({ R, v, c: String(c), durch: true, text: `${v}:${c}` })
const VIELE = (n: Niveau) => ({ leicht: [2, 3, 4, 5, 6], mittel: [3, 4, 5, 6, 7, 8, 9], schwer: [4, 6, 7, 8, 9, 11, 12, 15] })[n]
const BUCHSTABEN: [string, string][] = [['u', 'x'], ['w', 'n'], ['k', 'm'], ['y', 'x'], ['r', 'a'], ['h', 'b']]

/* ═══════ Station 1: Gleich grosse Stücke (gleiche Geschichte wie die Theorie) ═══════ */
function gleicheStuecke(r: Zufall, niveau: Niveau): UmstellStation {
  const [wer, w2] = r.mischen(NAMEN), t = r.wahl([3, 4]), velo: VeloDaten = { wer, t, v: r.wahl([12, 14, 15, 16, 18]), kinder: r.wahl([3, 4, 5]) }, c = r.wahl([2, 3, 4, 5].filter((x) => x !== t)), n = r.wahl([3, 4, 5, 6].filter((x) => x !== velo.kinder)), B = r.mischen(BUCHSTABEN), z = r.mischen(VIELE(niveau))
  const S = mitZahl('s', 'v', c), T = geteilt('y', 'x', n), ohneBild = r.next() < 0.5 ? mitZahl(B[0][0], B[0][1], z[0]) : geteilt(B[0][0], B[0][1], z[0])
  const eins = beide(S, true, { text: `${w2} fährt ${c} Stunden, in jeder Stunde v Kilometer. Zusammen sind es s = ${c}v. v soll allein stehen. Was rechnest du auf beiden Seiten?` })
  const zwei = beide(T, true, { rede: 'Jetzt wird etwas verteilt.', text: `${n} Kinder teilen sich x Franken. Jedes bekommt y = x:${n}. x soll allein stehen. Was rechnest du auf beiden Seiten?` })
  const warum: UmstellAufgabe = { art: 'wahl', bild: bild(S), geloest: bild(S, true), text: `Warum rechnest du bei s = ${c}v nicht «− ${c}»?`, tipp: '', hinweise: ['Schau auf den Balken. Aus wie vielen gleichen Stücken besteht er?', 'Welches Zeichen steckt zwischen der Zahl und dem Buchstaben?'], danach: `${c}v bedeutet ${c} ⋅ v. Das Gegenteil von ⋅ ist :.`,
    ...mische(r, [{ text: `Weil ${c}v bedeutet: ${c} ⋅ v.`, tipp: '' }, { text: `Weil ${c}v bedeutet: ${c} + v.`, tipp: 'Zwischen Zahl und Buchstabe ohne Zeichen steckt kein +.' }, { text: `Weil s kleiner als ${c} ist.`, tipp: 'Wie gross s ist, spielt hier keine Rolle.' }, { text: 'Weil man in Formeln nie abziehen darf.', tipp: 'Bei x+3 ziehst du auf beiden Seiten ab. Was ist hier anders?' }]) }
  const aufgaben = niveau === 'leicht' ? [eins, warum, zwei] : niveau === 'mittel' ? [eins, warum, zwei, beide(ohneBild, false, { rede: 'Jetzt ohne Balken.' })]
    : [eins, zwei, beide(ohneBild, false, { rede: 'Jetzt ohne Balken.' }), satzL3(zeilen(`u = x+${z[1]}`, `w = ${z[1]}x`), 'Beide Formeln stellst du nach x um. Warum brauchst du verschiedene Rechenschritte? Schreibe einen Satz.', `Bei der ersten Formel wird ${z[1]} dazugezählt, also ziehe ich ab, und bei der zweiten steckt ein ⋅ darin, also teile ich.`)]
  return { velo, rede: 'Hier besteht der ganze Balken aus gleich grossen Stücken.', bildText: 'Zwei gleich lange Balken, einer davon aus gleich grossen Stücken', aufgaben, lob: 'Merke dir: «:» macht «⋅» rückgängig.' }
}

/* ═══════ Station 2: Formel umstellen ═══════ */
function dreiProdukt(r: Zufall): UmstellAufgabe {
  const l = r.wahl([['a', 'b', 'c'], ['l', 'b', 'h'], ['x', 'y', 'z']]), i = r.wahl([0, 1, 2]), v = l[i], [p, q] = l.filter((_, k) => k !== i), f = `V = ${l.join('')}`, richtig = `V:(${p}${q})`
  return formel(v, richtig, [[`V:${p}`, `Auch ${q} muss noch weg.`], [`V:${q}`, `Auch ${p} muss noch weg.`], [`V−${p}−${q}`, 'Zwischen den Buchstaben steckt ein ⋅, kein +.'], [`V:(${p}+${q})`, `${p} und ${q} werden mit ⋅ verbunden, nicht mit +.`], [`${p}${q}:V`, 'Was teilst du? Beginne mit V.']], { rede: 'Jetzt mit drei Buchstaben.', bild: { ...zeilen(f), klein: 'Rauminhalt eines Quaders' }, geloest: { ...zeilen(f, `${v} = ${richtig}`), klein: 'Rauminhalt eines Quaders' }, text: `Stelle die Formel nach ${v} um. ${FUER_GETEILT}`, tipp: `Welche zwei Buchstaben stehen neben ${v}? Teile durch beide.`, hinweise: [`Womit wird ${v} multipliziert?`, `Teile durch alles, was neben ${v} steht. Setze es in eine Klammer.`], danach: `${v} = ${richtig}. Auch V:${p}:${q} ist richtig.` })
}
function umstellStation(r: Zufall, niveau: Niveau): UmstellStation {
  const B = r.mischen(BUCHSTABEN), z = r.mischen(VIELE(niveau)), P = r.mischen(PRODUKTE), k = [r.wahl([0, 1]), r.wahl([0, 1])] as (0 | 1)[], M = mitZahl(B[0][0], B[0][1], z[0]), D = geteilt(B[1][0], B[1][1], z[1]), X = produkt(P[0], k[0]), Y = produkt(P[1], k[1])
  const mitWas = (p: (typeof PRODUKTE)[number], s: Punkt, rede?: string) => { const a = tippe(s, rede ? { rede } : {}); return { ...a, bild: { ...zeilen(`${s.R} = ${s.text}`), klein: p.was }, geloest: { ...zeilen(`${s.R} = ${s.text}`, `${s.v} = ${loesung(s)}`), klein: p.was } } as UmstellAufgabe }
  const aufgaben = niveau === 'leicht' ? [tippe(M), tippe(D, { rede: 'Achte auf das Zeichen.' }), mitWas(P[0], X, 'Jetzt mit zwei Buchstaben.')] : niveau === 'mittel' ? [tippe(M), tippe(D, { rede: 'Achte auf das Zeichen.' }), mitWas(P[0], X, 'Jetzt mit zwei Buchstaben.'), mitWas(P[1], Y)]
    : [tippe(D), mitWas(P[0], X, 'Jetzt mit zwei Buchstaben.'), dreiProdukt(r), satzL3(zeilen(`${Y.R} = ${Y.text}`, `${Y.v} = ${loesung(Y)}`), `Was bedeutet die umgestellte Formel in Worten? Schreibe einen Satz.`, `Ich bekomme ${Y.v}, wenn ich ${Y.R} durch ${Y.c} teile.`, 'Diese Formel ist schon umgestellt.')]
  return { rede: 'Jetzt schreibst du die umgestellte Formel selbst auf.', bildText: 'Eine Formel', aufgaben, lob: 'Merke dir: Der gesuchte Buchstabe steht am Schluss allein.' }
}

/* ═══════ Station 3: Unterwegs ═══════ */
function unterwegs(r: Zufall, niveau: Niveau): UmstellStation {
  const [n1, n2] = r.mischen(NAMEN), v = r.wahl(niveau === 'leicht' ? [10, 12, 15, 20] : [12, 14, 15, 16, 18]), t = r.wahl([2, 3, 4, 5]), v2 = r.wahl([60, 70, 80, 90, 110]), t2 = r.wahl([2, 3, 4, 5].filter((x) => x !== t)), s = v * t, s2 = v2 * t2, F = { ...zeilen('s = vt'), klein: 'Strecke = Kilometer in jeder Stunde ⋅ Stunden' }, S = produkt(PRODUKTE[1], 1)
  const wahl: UmstellAufgabe = { art: 'wahl', bild: F, geloest: { ...F, zeilen: ['s = vt', 't = s:v'] }, text: 'Du kennst s und v. Wie berechnest du die Zeit t?', tipp: '', hinweise: ['Was wird in der Formel mit t gerechnet?', 'Probiere es mit einfachen Zahlen: 10 Kilometer in jeder Stunde, 20 Kilometer weit.'], danach: weg(S),
    ...mische(r, [{ text: 't = s:v', tipp: '' }, { text: 't = v:s', tipp: 'Welche Zahl ist die ganze Strecke? Diese wird geteilt.' }, { text: 't = sv', tipp: 'Dann wäre die Zeit bei schneller Fahrt länger. Kann das sein?' }, { text: 't = s−v', tipp: 'In vt steckt ein ⋅, kein +.' }]) }
  const zahl = (text: string, x: string, richtig: number, S0: number, durch: number, einheit: string, rede?: string): UmstellAufgabe => ({ art: 'zahl', ...(rede ? { rede } : {}), bild: F, geloest: { ...F, zeilen: [`${x} = s:${x === 't' ? 'v' : 't'}`, `${x} = ${S0} : ${durch} = ${richtig}`] }, text, vor: `${x} = `, nach: ` ${einheit}`, richtig, fallen: fallen(richtig, [[S0 * durch, 'Das wäre viel zu gross. Brauchst du ⋅ oder das Gegenteil?'], [S0 - durch, 'In vt steckt ein ⋅. Was ist das Gegenteil davon?'], [S0, 'Das ist die ganze Strecke s.'], [durch, 'Diese Zahl kennst du schon aus der Aufgabe.']]), tipp: `Stelle die Formel zuerst nach ${x} um. Setze dann die Zahlen ein.`, hinweise: ['Welcher Buchstabe ist gesucht? Welche zwei Zahlen kennst du?', `Teile die Strecke durch den Buchstaben, der neben ${x} steht.`], danach: `${S0} : ${durch} = ${richtig}.` })
  const zeit = zahl(`${n1} fährt Velo, ${v} Kilometer in jeder Stunde. Die Tour ist ${s} Kilometer lang. Wie viele Stunden dauert sie?`, 't', t, s, v, 'Stunden'), tempo = zahl(`Ein Zug fährt ${s2} Kilometer in ${t2} Stunden, immer gleich schnell. Wie viele Kilometer fährt er in jeder Stunde?`, 'v', v2, s2, t2, 'Kilometer', 'Jetzt ist ein anderer Buchstabe gesucht.')
  const [a, b] = r.mischen([6, 7, 8, 9, 11, 12]), G: UmstellAufgabe = { art: 'zahl', rede: 'Das geht mit jeder Formel gleich.', bild: { ...zeilen('A = ab'), klein: 'Fläche eines Rechtecks' }, geloest: { ...zeilen('b = A:a', `b = ${a * b} : ${a} = ${b}`), klein: 'Fläche eines Rechtecks' }, text: `Ein Zimmer ist a = ${a} Meter lang und hat eine Fläche von ${a * b} Quadratmetern. Wie breit ist es?`, vor: 'b = ', nach: ' Meter', richtig: b, fallen: fallen(b, [[a * b - a, 'In ab steckt ein ⋅. Was ist das Gegenteil davon?'], [a, 'Das ist die Länge. Gesucht ist die Breite b.'], [a * b * a, 'Das wäre viel zu gross. Brauchst du ⋅ oder das Gegenteil?']]), tipp: 'Stelle die Formel zuerst nach b um. Setze dann die Zahlen ein.', hinweise: ['Welcher Buchstabe ist gesucht? Welche zwei Zahlen kennst du?', 'Teile die Fläche durch die bekannte Seite.'], danach: `${a * b} : ${a} = ${b}.` }
  const aufgaben = niveau === 'leicht' ? [wahl, zeit, tempo] : niveau === 'mittel' ? [wahl, zeit, tempo, G] : [zeit, tempo, G, satzL3({ ...F, zeilen: ['t = s:v'] }, `${n2} fährt doppelt so schnell wie sonst, aber gleich weit. Was passiert mit der Zeit t, und warum? Schreibe einen Satz.`, 'Die Zeit wird halb so lang, weil die Strecke durch eine doppelt so grosse Zahl geteilt wird.')]
  return { rede: 'Mit umgestellten Formeln rechnest du im Alltag aus, was dir fehlt.', bildText: 'Die Formel für die Strecke', aufgaben, lob: 'Merke dir: Zuerst umstellen, dann die Zahlen einsetzen.' }
}

/* ═══════ Station 4: Stimmt das? ═══════ */
const JA = 'Ja, das stimmt.', ABGEZOGEN = 'Nein, hier wurde abgezogen.', TAUSCH = 'Nein, die Reihenfolge ist vertauscht.', GLEICH = 'Nein, das Zeichen wurde nicht umgekehrt.'
function stimmtDas(r: Zufall, niveau: Niveau): UmstellStation {
  const [n1, n2] = r.mischen(NAMEN), B = r.mischen(BUCHSTABEN), z = r.mischen(VIELE(niveau))
  /** art 0: richtig, 1: abgezogen, 2: Zeichen nicht umgekehrt */
  const seite = (s: Punkt, name: string, art: 0 | 1 | 2): UmstellAufgabe[] => {
    const c = Number(s.c), x = s.durch ? c * r.wahl(art === 2 ? [c, 2 * c] : [3, 5, 7, 10].filter((y) => y > c || art !== 1).concat(art === 1 ? [c + 2] : [])) : r.wahl([3, 5, 6, 8, 10].filter((y) => y !== c)), w = s.durch ? x / c : x * c
    const beh = art === 0 ? loesung(s) : art === 1 ? `${s.R}−${c}` : s.durch ? `${s.R}:${c}` : `${c}${s.R}`, f = art === 0 ? x : art === 1 ? w - c : s.durch ? w / c : w * c
    return pruefe(r, name, `${s.R} = ${s.text}`, s.v, loesung(s), beh, [JA, ABGEZOGEN, GLEICH][art], [JA, ABGEZOGEN, GLEICH, TAUSCH], { x, R: s.R, w, f }, tippe(s, { text: `Verbessere: Stelle richtig nach ${s.v} um.${s.durch ? '' : ` ${FUER_GETEILT}`}` }))
  }
  const art = r.wahl([1, 2] as const), falsch = seite(art === 2 && r.next() < 0.5 ? geteilt(B[0][0], B[0][1], r.wahl([2, 3, 4])) : mitZahl(B[0][0], B[0][1], art === 2 ? r.wahl([2, 3, 4, 5, 6]) : z[0]), n1, art), wahr = seite(r.next() < 0.5 ? geteilt(B[1][0], B[1][1], z[1]) : mitZahl(B[1][0], B[1][1], z[1]), n2, 0)
  const aufgaben = niveau === 'leicht' ? falsch : r.wahl([[...falsch, ...wahr], [...wahr, ...falsch]])
  if (niveau === 'schwer') aufgaben.push(satzL3(zeilen('A = ab', 'b = A−a'), 'Diese Umstellung ist falsch. Wie erklärst du das einem Kind, das den Fehler gemacht hat? Schreibe einen Satz.', 'Zwischen a und b steckt ein ⋅, darum musst du durch a teilen und nicht a abziehen.'))
  return { rede: 'Andere Kinder haben auch umgestellt. Prüfe mit einer Zahl, ob es stimmt.', bildText: 'Eine Formel und ihre Umstellung', aufgaben, lob: 'Merke dir: Kommt bei der Probe deine Zahl wieder heraus, stimmt die Umstellung.' }
}

export const STATIONEN_PUNKT: PlanL3[] = [
  { id: 'fm1', titel: 'Gleich grosse Stücke', bau: gleicheStuecke },
  { id: 'fm2', titel: 'Formel umstellen', bau: umstellStation },
  { id: 'fm3', titel: 'Unterwegs', bau: unterwegs },
  { id: 'fm4', titel: 'Stimmt das?', bau: stimmtDas },
]

/* ═══════ Lernkontrolle ═══════ */
export function kontrollePunkt(niveau: Niveau, wurzel: string, samen: number, platz: number): KontrollAufgabe[] {
  const r = zufall(hash(`${wurzel}|mischenS3L3M|${samen}`)), nr = hash(`${wurzel}#kontrolleS3L3M#${samen}`) + platz, nimm = <T>(l: T[]) => { const m = r.mischen(l); return m[nr % m.length] }
  const teil = (s: Punkt) => { const a = tippe(s) as UmstellAufgabe & { art: 'formel' }; return formelTeil(`${s.R} = ${s.text}. Stelle die Formel nach ${s.v} um.${s.durch ? '' : ` ${FUER_GETEILT}`}`, s.v, a.richtig, a.falsch.map((f) => [f.term, f.text]), a.tipp, [...a.hinweise, `Beginne mit ${s.R}.`]) }
  const p = nimm(PRODUKTE), [R, v] = nimm(BUCHSTABEN), c = nimm([2, 3, 4, 5, 6, 7, 8, 9]), erste: KontrollAufgabe = { id: 'k5', station: 'fm2', lernziel: ZIEL_PUNKT, titel: 'Mal und Durch umkehren', teile: [teil(produkt(p, (nr % 2) as 0 | 1)), teil(geteilt(R, v, c))] }
  if (niveau === 'leicht') return [erste]
  const t = nimm([2, 3, 4]), tempo = nimm([12, 14, 15, 16, 18]), s = t * tempo, d = dreiProdukt(r) as UmstellAufgabe & { art: 'formel' }, f = (d.bild as { zeilen: string[] }).zeilen[0]
  const zeit = { frage: `Für eine Velotour gilt s = vt: s ist die Strecke in Kilometern, v sind die Kilometer in jeder Stunde, t sind die Stunden. Die Tour ist ${s} Kilometer lang, v = ${tempo}. Wie viele Stunden dauert sie?`, art: 'zahl' as const, etikett: 'Stunden:', richtig: String(t), hinweise: ['Welcher Buchstabe ist gesucht?', 'Stelle zuerst nach t um. Setze dann die Zahlen ein.', 'Teile die ganze Strecke.'], fehler: alsFehler(fallen(t, [[s - tempo, 'In vt steckt ein ⋅. Was ist das Gegenteil davon?'], [s * tempo, 'Das wäre viel zu lang. Brauchst du ⋅ oder das Gegenteil?'], [tempo, 'Das ist v. Gesucht ist t.']])) }
  return [erste, { id: 'k6', station: 'fm3', lernziel: ZIEL_PUNKT, titel: 'Umstellen und rechnen', teile: [zeit, niveau === 'schwer' ? formelTeil(`${f} ist die Formel für den Rauminhalt eines Quaders. Stelle sie nach ${d.vor[0]} um. ${FUER_GETEILT}`, d.vor[0], d.richtig, d.falsch.map((x) => [x.term, x.text]), d.tipp, [...d.hinweise, 'Beginne mit V.']) : teil(mitZahl(...nimm(BUCHSTABEN.filter(([x]) => x !== R)), c + 1))] }]
}
