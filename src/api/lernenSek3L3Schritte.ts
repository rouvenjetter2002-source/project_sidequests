/* 3. Sek, Lektion 3 «Formeln umstellen», Schritt 4: In mehreren Schritten (nicht auf leicht).
   Hinweg k ⋅ 3 + 4 = P, Rückweg P − 4 : 3 = k: Der letzte Rechenschritt wird zuerst rückgängig gemacht. Was schon dasteht, kommt beim Teilen in eine Klammer. */
import type { KontrollAufgabe } from './lernenL1'
import { fallen, NAMEN, type Niveau, type Zufall } from './lernenSek2Basis'
import { mische } from './lernenSek3L2'
import { alsFehler, formel, formelTeil, FUER_GETEILT, preisFormel, satzL3, zeilen, type BeideSchritt, type MehrL3, type PlanL3, type UmstellAufgabe, type UmstellStation, type WegKette } from './lernenSek3L3'
import { hash, zufall } from './plaettchen'

export const ZIEL_SCHRITTE = 'tv-7-6-schritte'
export const MERKSATZ_SCHRITTE = 'Mach die Rechenschritte rückwärts rückgängig, den letzten zuerst. Teilst du am Schluss, kommt alles davor in eine Klammer.'
/** Geschichte der Theorie: Taxi mit Grundpreis s, j Franken pro Kilometer, k Kilometer */
export interface KettenDaten { s: number; j: number; k: number; wer: string }

/* ---------- Formeln mit zwei Rechenschritten ---------- */
/** R = m v ± c (durch: R = v:m ± c) */
export interface Zwei { R: string; v: string; m: number; c: number; minus: boolean; durch: boolean }
const kern = (z: Zwei) => (z.durch ? `${z.v}:${z.m}` : `${z.m}${z.v}`)
export const zText = (z: Zwei) => `${kern(z)}${z.minus ? '−' : '+'}${z.c}`
const strichWeg = (z: Zwei) => `${z.R}${z.minus ? '+' : '−'}${z.c}`
export const zLoesung = (z: Zwei) => (z.durch ? `${z.m}(${strichWeg(z)})` : `(${strichWeg(z)}):${z.m}`)
const hinVon = (z: Zwei) => [`${z.durch ? ':' : '⋅'} ${z.m}`, `${z.minus ? '−' : '+'} ${z.c}`]
const rueckVon = (z: Zwei) => [`${z.minus ? '+' : '−'} ${z.c}`, `${z.durch ? '⋅' : ':'} ${z.m}`]
const weg = (z: Zwei) => `Zuerst ${rueckVon(z)[0]}, dann ${rueckVon(z)[1]}: ${z.v} = ${zLoesung(z)}.`
export const kettenBild = (z: Zwei, fertig: 0 | 1 | 2, titel?: string): WegKette => ({ art: 'wegkette', titel: titel ?? `${z.R} = ${zText(z)}`, knoten: [z.v, kern(z), z.R], hin: hinVon(z), zurueck: rueckVon(z).slice(0, fertig), rueckKnoten: [strichWeg(z), z.v].slice(0, fertig) })
const HILFE = ['Was wird in der Formel zuletzt gerechnet?', 'Mach den letzten Schritt zuerst rückgängig. Dann kommt der andere dran.']
const kette = (r: Zufall, z: Zwei, mehr: MehrL3 = {}): UmstellAufgabe => ({ art: 'kette', knoten: [z.v, kern(z), z.R], hin: hinVon(z), rueck: rueckVon(z), karten: r.mischen([...rueckVon(z), ...hinVon(z)]), bild: kettenBild(z, 0), geloest: kettenBild(z, 2, `${z.v} = ${zLoesung(z)}`), text: `Wie kommst du von ${z.R} zurück zu ${z.v}? Lege zwei Karten auf den Rückweg.`, tipp: '', hinweise: ['Der Rückweg beginnt dort, wo der Hinweg aufhört.', 'Zu jedem Schritt vom Hinweg gehört das Gegenteil.'], danach: weg(z), ...mehr })
const beide = (z: Zwei, mehr: MehrL3 = {}): UmstellAufgabe => {
  const [a, b] = rueckVon(z), l: BeideSchritt[] = [{ op: a, links: strichWeg(z), rechts: kern(z) }, { op: b, links: zLoesung(z), rechts: z.v }], f = `${z.R} = ${zText(z)}`
  return { art: 'beide', links: z.R, rechts: zText(z), ziel: z.v, groessen: [String(z.m), String(z.c)], folgen: [l], bild: zeilen(f), geloest: zeilen(f, `${z.v} = ${zLoesung(z)}`), text: `${z.v} soll allein stehen. Mach einen Schritt nach dem anderen.`, tipp: '', hinweise: HILFE, danach: weg(z), ...mehr }
}
const tippe = (z: Zwei, mehr: MehrL3 = {}): UmstellAufgabe => {
  const s = z.minus ? '+' : '−', g = z.minus ? '−' : '+', f = `${z.R} = ${zText(z)}`
  const falsch: [string, string][] = z.durch ? [[`${z.m}${z.R}${s}${z.c}`, 'Alles, was schon dasteht, wird multipliziert. Dafür brauchst du eine Klammer.'], [`${z.m}(${z.R}${g}${z.c})`, `Neben ${kern(z)} steht «${g} ${z.c}». Was ist das Gegenteil?`], [`(${strichWeg(z)}):${z.m}`, `Durch ${z.m} wird in der Formel schon geteilt. Was ist das Gegenteil?`], [strichWeg(z), `Das ist erst ${kern(z)}. Ein Schritt fehlt noch.`]]
    : [[`${z.R}${s}${z.c}:${z.m}`, 'So teilst du nur die Zahl, die direkt vor dem : steht. Was fehlt, damit alles geteilt wird?'], [`${z.R}:${z.m}${s}${z.c}`, 'Die Reihenfolge stimmt nicht. Was wird in der Formel zuletzt gerechnet?'], [`(${z.R}${g}${z.c}):${z.m}`, `Neben ${kern(z)} steht «${g} ${z.c}». Was ist das Gegenteil?`], [strichWeg(z), `Das ist erst ${kern(z)}. Ein Schritt fehlt noch.`], [`${z.m}(${strichWeg(z)})`, `In ${kern(z)} steckt ein ⋅. Was ist das Gegenteil?`]]
  return formel(z.v, zLoesung(z), falsch, { bild: zeilen(f), geloest: zeilen(f, `${z.v} = ${zLoesung(z)}`), text: `Stelle die Formel nach ${z.v} um.${z.durch ? '' : ` ${FUER_GETEILT}`}`, tipp: `Mach zuerst «${hinVon(z)[1]}» rückgängig, dann «${hinVon(z)[0]}».`, hinweise: HILFE, danach: weg(z), ...mehr })
}
const BUCHSTABEN: [string, string][] = [['y', 'x'], ['u', 'n'], ['w', 'a'], ['k', 'm'], ['h', 't'], ['r', 'b']]
function zwei(r: Zufall, niveau: Niveau, arten: [boolean, boolean][]): Zwei[] {
  const B = r.mischen(BUCHSTABEN), m = r.mischen(niveau === 'schwer' ? [3, 4, 5, 6, 7, 8, 9] : [2, 3, 4, 5, 6]), c = r.mischen(niveau === 'schwer' ? [5, 7, 8, 9, 11, 12, 13] : [1, 4, 5, 7, 8, 9, 10])
  return arten.map(([minus, durch], i) => ({ R: B[i][0], v: B[i][1], m: m[i], c: c[i] === m[i] ? c[i] + 6 : c[i], minus, durch }))
}

/* ═══════ Station 1: Hin und zurück (gleiche Geschichte wie die Theorie) ═══════ */
function hinZurueck(r: Zufall, niveau: Niveau): UmstellStation {
  const taxi: KettenDaten = { j: r.wahl([2, 3, 4]), s: r.wahl([5, 7, 9]), k: r.wahl([5, 6, 7, 8]), wer: r.wahl(NAMEN) }
  const [a, b, c] = zwei(r, niveau, [[false, false], [true, false], [r.next() < 0.5, true]]), x = r.wahl([4, 6, 7, 8, 9, 10]), w = a.m * x + a.c
  const rechne: UmstellAufgabe = { art: 'zahl', rede: 'Jetzt mit einer Zahl.', bild: kettenBild(a, 2), geloest: { ...kettenBild(a, 2), knoten: [String(x), String(a.m * x), String(w)], rueckKnoten: [String(w - a.c), String(x)] }, text: `Wie gross ist ${a.v}, wenn ${a.R} = ${w} ist?`, vor: `${a.v} = `, nach: '', richtig: x, fallen: fallen(x, [[w - a.c, `Das ist erst ${a.m}${a.v}. Ein Schritt fehlt noch.`], [a.m * w + a.c, 'Das ist der Hinweg. Du brauchst den Rückweg.'], ...(w % a.m === 0 ? [[w / a.m - a.c, 'Die Reihenfolge stimmt nicht. Schau auf den Rückweg.'] as [number, string]] : [])]), tipp: `Beginne bei ${a.R} und gehe den Rückweg.`, hinweise: ['Auf welcher Seite der Kette beginnst du?', `Rechne zuerst ${w} − ${a.c}.`], danach: `${w} − ${a.c} = ${w - a.c}, ${w - a.c} : ${a.m} = ${x}.` }
  const schwer = niveau === 'schwer', aufgaben = [kette(r, a), rechne, kette(r, b, { rede: 'Jetzt mit einem anderen Zeichen.' }), ...(schwer ? [kette(r, c, { rede: 'Hier wird zuerst geteilt.' }), satzL3(zeilen('Socken an, Schuhe an'), 'Was haben Socken und Schuhe mit dem Umstellen zu tun? Schreibe einen Satz.', 'Was ich zuletzt angezogen habe, ziehe ich zuerst wieder aus, und genauso mache ich den letzten Rechenschritt zuerst rückgängig.')] : [])]
  return { kette: taxi, rede: 'Jede Formel hat einen Hinweg. Hier suchst du den Rückweg.', bildText: 'Eine Kette mit dem Hinweg und dem Rückweg', aufgaben, lob: 'Merke dir: Der letzte Schritt vom Hinweg ist der erste vom Rückweg.' }
}

/* ═══════ Station 2: Schritt für Schritt ═══════ */
function schrittweise(r: Zufall, niveau: Niveau): UmstellStation {
  const [a, b, c, d] = zwei(r, niveau, [[false, false], [true, false], [false, true], [false, false]])
  const wahl: UmstellAufgabe = { art: 'wahl', rede: 'Jetzt geht es um die Klammer.', bild: zeilen(`${d.R} = ${zText(d)}`), geloest: zeilen(`${d.v} = ${zLoesung(d)}`), text: `Welche Umstellung nach ${d.v} ist richtig?`, tipp: '', hinweise: ['Was machst du zuerst rückgängig?', `Mach die Probe: Wähle eine Zahl für ${d.v} und rechne ${d.R} aus.`], danach: 'Du teilst alles, was nach dem ersten Schritt dasteht. Darum steht es in einer Klammer.',
    ...mische(r, [{ text: `(${d.R}−${d.c}):${d.m}`, tipp: '' }, { text: `${d.R}−${d.c}:${d.m}`, tipp: `Ohne Klammer wird nur die ${d.c} geteilt.` }, { text: `${d.R}:${d.m}−${d.c}`, tipp: 'Hier wurde zuerst geteilt. Was wird in der Formel zuletzt gerechnet?' }, { text: `(${d.R}+${d.c}):${d.m}`, tipp: `In der Formel steht «+ ${d.c}». Was ist das Gegenteil?` }]) }
  const aufgaben = niveau === 'mittel' ? [beide(a), beide(b), wahl] : [beide(b), beide(c), wahl, satzL3(zeilen(`${d.v} = ${zLoesung(d)}`), 'Warum braucht diese Formel eine Klammer? Erkläre es in einem Satz.', `Ohne Klammer würde nur die ${d.c} durch ${d.m} geteilt, aber es muss alles geteilt werden.`, 'Schau dir die richtige Umstellung noch einmal an.')]
  return { rede: 'Du rechnest wieder auf beiden Seiten, diesmal in zwei Schritten.', bildText: 'Eine Formel mit zwei Rechenschritten', aufgaben, lob: 'Merke dir: Beim Teilen kommt alles, was schon dasteht, in eine Klammer.' }
}

/* ═══════ Station 3: Bekannte Formeln ═══════ */
const UMFANG: [string, string, string][] = [['U', 'a', 'b'], ['U', 'x', 'y'], ['U', 'l', 'b'], ['U', 'm', 'n']]
function umfangTippe([U, a, b]: [string, string, string], ziel: 0 | 1, mehr: MehrL3 = {}): UmstellAufgabe {
  const [v, o] = ziel ? [b, a] : [a, b], f = `${U} = 2${a}+2${b}`, richtig = `(${U}−2${o}):2`
  return formel(v, richtig, [[`${U}−2${o}:2`, 'Es wird alles geteilt, was schon dasteht. Was fehlt dafür?'], [`${U}:2−2${o}`, 'Die Reihenfolge stimmt nicht. Was machst du zuerst rückgängig?'], [`(${U}−${o}):2`, `${o} kommt im Umfang zweimal vor.`], [`${U}−2${o}`, `Das ist erst 2${v}. Ein Schritt fehlt noch.`], [`(${U}+2${o}):2`, `Im Umfang ist 2${o} dabei. Muss es weg oder dazu?`]], { bild: { ...zeilen(f), klein: 'Umfang eines Rechtecks' }, geloest: { ...zeilen(f, `${v} = ${richtig}`), klein: 'Umfang eines Rechtecks' }, text: `Stelle die Formel nach ${v} um. ${FUER_GETEILT}`, tipp: `Nimm zuerst 2${o} weg. Was steht dann noch da?`, hinweise: [`Welcher Teil stört neben 2${v}?`, `Nimm zuerst diesen ganzen Teil weg. Danach machst du aus 2${v} noch ${v}.`], danach: `Zuerst − 2${o}, dann : 2. ${v} = ${richtig}.`, ...mehr })
}
function dreieckTippe(l: [string, string, string], ziel: 0 | 1, mehr: MehrL3 = {}): UmstellAufgabe {
  const [A, g, h] = l, [v, o] = ziel ? [h, g] : [g, h], f = `${A} = ${g}${h}:2`, richtig = `2${A}:${o}`
  return formel(v, richtig, [[`${A}:${o}`, 'Auch «: 2» muss rückgängig gemacht werden.'], [`2${A}`, `Das ist erst ${g}${h}. Ein Schritt fehlt noch.`], [`${A}:2:${o}`, 'Durch 2 wird in der Formel schon geteilt. Was ist das Gegenteil?'], [`${A}:(2${o})`, 'Durch 2 wird in der Formel schon geteilt. Was ist das Gegenteil?'], [`2${A}−${o}`, `Zwischen ${g} und ${h} steckt ein ⋅. Was ist das Gegenteil?`], [`2${A}${o}`, `Zwischen ${g} und ${h} steckt ein ⋅. Was ist das Gegenteil?`]], { bild: { ...zeilen(f), klein: 'Fläche eines Dreiecks' }, geloest: { ...zeilen(f, `${v} = ${richtig}`), klein: 'Fläche eines Dreiecks' }, text: `Stelle die Formel nach ${v} um. ${FUER_GETEILT}`, tipp: `Mach zuerst «: 2» rückgängig. Was stört dann noch neben ${v}?`, hinweise: ['Was wird in der Formel zuletzt gerechnet?', `Zuerst machst du «: 2» rückgängig, danach «⋅ ${o}».`], danach: `Zuerst ⋅ 2, dann : ${o}. ${v} = ${richtig}.`, ...mehr })
}
const DREIECK: [string, string, string][] = [['A', 'g', 'h'], ['F', 'g', 'h'], ['A', 'c', 'h'], ['F', 'a', 'h']]
function bekannteFormeln(r: Zufall, niveau: Niveau): UmstellStation {
  const U = r.wahl(UMFANG), D = r.wahl(DREIECK), zu = r.wahl([0, 1] as const), zd = r.wahl([0, 1] as const), [a, b] = r.mischen([4, 5, 6, 7, 8, 9, 11, 12]), [z] = zwei(r, niveau, [[r.next() < 0.5, false]]), [z2] = zwei(r, niveau, [[r.next() < 0.5, true]]), u = 2 * (a + b)
  const [v, o] = zu ? [U[2], U[1]] : [U[1], U[2]]
  const rechne: UmstellAufgabe = { art: 'zahl', bild: { ...zeilen(`${v} = (U−2${o}):2`), klein: 'Deine umgestellte Formel' }, geloest: { ...zeilen(`${v} = (${u} − 2 ⋅ ${b}) : 2 = ${a}`), klein: 'Deine umgestellte Formel' }, text: `Benutze deine Formel: Wie gross ist ${v}, wenn U = ${u} und ${o} = ${b} ist?`, vor: `${v} = `, nach: '', richtig: a, fallen: fallen(a, [[u - 2 * b, 'Teile noch durch 2.'], [u - b, `${o} kommt zweimal vor. Danach teilst du noch durch 2.`], [(u - b) / 2, `${o} kommt im Umfang zweimal vor.`], [u / 2, `Die Seite ${o} muss noch weg.`]].filter(([y]) => Number.isInteger(y)) as [number, string][]), tipp: 'Rechne zuerst die Klammer aus, dann teile.', hinweise: ['Setze beide Zahlen in deine Formel ein.', `Beginne mit 2 ⋅ ${b}.`], danach: `2 ⋅ ${b} = ${2 * b}, ${u} − ${2 * b} = ${u - 2 * b}, ${u - 2 * b} : 2 = ${a}.` }
  const aufgaben = niveau === 'mittel' ? [tippe(z), umfangTippe(U, zu, { rede: 'Jetzt mit einer Formel, die du kennst.' }), rechne] : [tippe(z2), umfangTippe(U, zu, { rede: 'Jetzt mit einer Formel, die du kennst.' }), rechne, dreieckTippe(D, zd)]
  return { rede: 'Jetzt stellst du ganze Formeln selbst um.', bildText: 'Eine Formel mit zwei Rechenschritten', aufgaben, lob: 'Merke dir: Zuerst den letzten Schritt rückgängig machen, dann den davor.' }
}

/* ═══════ Station 4: Wie weit reicht das Geld? ═══════ */
const LAGEN: { v: string; satz: (s: number, j: number) => string; frage: (P: number) => string; einheit: string; mehr: string }[] = [
  { v: 'k', satz: (s, j) => `Ein Taxi kostet P = ${preisFormel(s, j, 'k')} Franken. k ist die Zahl der Kilometer.`, frage: (P) => `Wie viele Kilometer fährst du für ${P} Franken?`, einheit: 'Kilometer', mehr: 'noch 1 Kilometer' },
  { v: 'm', satz: (s, j) => `Ein Abo kostet P = ${preisFormel(s, j, 'm')} Franken. m ist die Zahl der Monate.`, frage: (P) => `Wie viele Monate bekommst du für ${P} Franken?`, einheit: 'Monate', mehr: 'noch 1 Monat' },
  { v: 'b', satz: (s, j) => `Eine Kletterhalle kostet P = ${preisFormel(s, j, 'b')} Franken. b ist die Zahl der Besuche.`, frage: (P) => `Wie viele Besuche bekommst du für ${P} Franken?`, einheit: 'Besuche', mehr: 'noch 1 Besuch' },
  { v: 'h', satz: (s, j) => `Ein Mietvelo kostet P = ${preisFormel(s, j, 'h')} Franken. h ist die Zahl der Stunden.`, frage: (P) => `Wie viele Stunden bekommst du für ${P} Franken?`, einheit: 'Stunden', mehr: 'noch 1 Stunde' },
]
const geldFallen = (s: number, j: number, P: number): [number, string][] => ([[P - s, `Teile noch durch ${j}.`], [P - s - j, 'Nach dem festen Preis wird geteilt, nicht noch einmal abgezogen.'], [(P + s) / j, `Der feste Preis ${s} geht zuerst weg.`], [P / j, `Der feste Preis ${s} muss zuerst noch weg.`], [P / j - s, `Zuerst geht der feste Preis ${s} weg, dann wird geteilt.`]] as [number, string][]).filter(([x]) => Number.isInteger(x) && x > 0)
/** Taxi-Formel nach k umstellen. Die Zahl steht hier vorne */
function geldTippe(s: number, j: number, v: string, text: string, mehr: MehrL3 = {}): UmstellAufgabe { const z: Zwei = { R: 'P', v, m: j, c: s, minus: false, durch: false }; return { ...tippe(z, { text, hinweise: ['Welcher Preis kommt nur einmal vor? Er geht zuerst weg.', HILFE[1]], ...mehr }), bild: zeilen(`P = ${preisFormel(s, j, v)}`), geloest: zeilen(`P = ${preisFormel(s, j, v)}`, `${v} = ${zLoesung(z)}`) } as UmstellAufgabe }
function wieWeit(r: Zufall, niveau: Niveau): UmstellStation {
  const L = r.wahl(LAGEN), j = r.wahl(niveau === 'schwer' ? [4, 6, 7, 8, 9] : [2, 3, 4, 5, 6]), s = r.wahl([5, 7, 8, 9, 11, 13].filter((x) => x % j)), [n1, n2, n3] = r.mischen([4, 5, 6, 7, 8, 9, 10, 12]), P = (n: number) => s + j * n, F = `${L.v} = (P−${s}):${j}`, wer = r.wahl(NAMEN)
  const umformen = geldTippe(s, j, L.v, `${L.satz(s, j)} Stelle die Formel nach ${L.v} um. ${FUER_GETEILT}`)
  const eins: UmstellAufgabe = { art: 'zahl', bild: zeilen(F), geloest: zeilen(F, `${L.v} = (${P(n1)} − ${s}) : ${j} = ${n1}`), text: `Benutze deine Formel. ${L.frage(P(n1))}`, vor: '', nach: ` ${L.einheit}`, richtig: n1, fallen: fallen(n1, geldFallen(s, j, P(n1))), tipp: 'Rechne zuerst die Klammer aus, dann teile.', hinweise: [`Welche Zahl setzt du für P ein?`, `Beginne mit ${P(n1)} − ${s}.`], danach: `${P(n1)} − ${s} = ${P(n1) - s}, ${P(n1) - s} : ${j} = ${n1}.` }
  const werte: UmstellAufgabe = { art: 'werte', bild: zeilen(F), geloest: zeilen(F), text: `Rechne ${L.v} für zwei andere Preise aus.`, tipp: '', hinweise: ['Setze jeden Preis für P in die umgestellte Formel ein.', 'Rechne zuerst die Klammer aus, dann teile.'], danach: `Aus ${P(n2)} wird ${n2}, aus ${P(n3)} wird ${n3}.`, karten: [n2, n3].map((n) => ({ text: `P = ${P(n)}`, richtig: n, fallen: fallen(n, geldFallen(s, j, P(n))) })) }
  const rest = P(n1) + r.wahl([1, 2, 3].filter((x) => x < j)), knapp: UmstellAufgabe = { art: 'wahl', rede: 'Nicht immer geht es genau auf.', bild: zeilen(F), geloest: zeilen(F, `(${rest} − ${s}) : ${j} ist mehr als ${n1}, aber weniger als ${n1 + 1}`), text: `${wer} hat ${rest} Franken. Für wie viele ${L.einheit} reicht das höchstens?`, tipp: '', hinweise: ['Rechne mit der umgestellten Formel. Was passiert mit dem Rest?', 'Mach die Probe: Setze deine Zahl in die erste Formel ein. Reicht das Geld?'], danach: `${n1} ${L.einheit} kosten ${P(n1)} Franken. Für ${L.mehr} reicht das Geld nicht.`,
    ...mische(r, [{ text: `${n1} ${L.einheit}`, tipp: '' }, { text: `${n1 + 1} ${L.einheit}`, tipp: `Das kostet ${P(n1 + 1)} Franken. So viel Geld ist nicht da.` }, { text: `${n1 - 1} ${L.einheit}`, tipp: `Das kostet ${P(n1 - 1)} Franken. Es bleibt noch genug Geld für mehr.` }, { text: `${n1 + 3} ${L.einheit}`, tipp: `Das kostet ${P(n1 + 3)} Franken. So viel Geld ist nicht da.` }]) }
  const aufgaben = niveau === 'mittel' ? [umformen, eins, werte] : [umformen, werte, knapp, satzL3(zeilen(`P = ${preisFormel(s, j, L.v)}`, F), 'Wann ist die umgestellte Formel praktischer als die erste? Schreibe einen Satz.', `Sie ist praktischer, wenn ich den Preis schon kenne und ${L.v} suche, vor allem bei mehreren Preisen nacheinander.`)]
  return { rede: 'Mit der umgestellten Formel findest du heraus, wie viel du für dein Geld bekommst.', bildText: 'Eine Formel für einen Preis', aufgaben, lob: 'Merke dir: Einmal umstellen, dann für jeden Preis einsetzen.' }
}

export const STATIONEN_SCHRITTE: PlanL3[] = [
  { id: 'fv1', titel: 'Hin und zurück', bau: hinZurueck },
  { id: 'fv2', titel: 'Schritt für Schritt', bau: schrittweise },
  { id: 'fv3', titel: 'Bekannte Formeln', bau: bekannteFormeln },
  { id: 'fv4', titel: 'Wie weit reicht das Geld?', bau: wieWeit },
]

/* ═══════ Lernkontrolle (nur mittel und schwer) ═══════ */
export function kontrolleSchritte(niveau: Niveau, wurzel: string, samen: number, platz: number): KontrollAufgabe[] {
  const r = zufall(hash(`${wurzel}|mischenS3L3S|${samen}`)), nr = hash(`${wurzel}#kontrolleS3L3S#${samen}`) + platz, nimm = <T>(l: T[]) => { const m = r.mischen(l); return m[nr % m.length] }, schwer = niveau === 'schwer'
  const teil = (a: UmstellAufgabe, vor: string, dritter: string) => { const x = a as UmstellAufgabe & { art: 'formel' }; return formelTeil(vor, x.vor[0], x.richtig, x.falsch.map((f) => [f.term, f.text]), x.tipp, [...x.hinweise, dritter]) }
  const [R, v] = nimm(BUCHSTABEN), m = nimm(schwer ? [4, 6, 7, 8, 9] : [2, 3, 4, 5]), z: Zwei = { R, v, m, c: nimm([1, 5, 7, 10, 11].filter((x) => x !== m)), minus: nr % 2 === 0, durch: schwer && nr % 3 === 0 }, U = nimm(UMFANG), D = nimm(DREIECK), zi = (Math.floor(nr / 2) % 2) as 0 | 1
  const uv = U[1 + zi], uo = U[2 - zi], dv = D[1 + zi], do_ = D[2 - zi]
  const L = nimm(LAGEN), j = nimm([3, 4, 5, 6]), s = nimm([5, 7, 8, 10, 11].filter((x) => x % j)), n = nimm([4, 5, 6, 7, 8, 9]), P = s + j * n
  return [
    { id: 'k7', station: 'fv3', lernziel: ZIEL_SCHRITTE, titel: 'In mehreren Schritten', teile: [
      teil(tippe(z), `${R} = ${zText(z)}. Stelle die Formel nach ${v} um.${z.durch ? '' : ` ${FUER_GETEILT}`}`, `Beginne mit ${R} ${rueckVon(z)[0]}.`),
      schwer ? teil(dreieckTippe(D, zi), `${D[0]} = ${D[1]}${D[2]}:2 ist die Formel für die Fläche eines Dreiecks. Stelle sie nach ${dv} um. ${FUER_GETEILT}`, `Rechne zuerst beide Seiten ⋅ 2. Dann steht ${D[1]}${D[2]} da. Was stört noch: ${do_}?`) : teil(umfangTippe(U, zi), `U = 2${U[1]}+2${U[2]} ist die Formel für den Umfang eines Rechtecks. Stelle sie nach ${uv} um. ${FUER_GETEILT}`, `Beginne mit U − 2${uo}.`),
    ] },
    { id: 'k8', station: 'fv4', lernziel: ZIEL_SCHRITTE, titel: 'Umstellen und rechnen', teile: [
      teil(geldTippe(s, j, L.v, ''), `${L.satz(s, j)} Stelle die Formel nach ${L.v} um. ${FUER_GETEILT}`, `Beginne mit P − ${s}.`),
      { frage: `${L.satz(s, j)} ${L.frage(P)}`, art: 'zahl', etikett: `${L.einheit}:`, richtig: String(n), hinweise: ['Welche Zahl setzt du für P ein?', 'Zuerst geht der feste Preis weg. Dann teilst du.', `Beginne mit ${P} − ${s}.`], fehler: alsFehler(fallen(n, geldFallen(s, j, P))) },
    ] },
  ]
}
