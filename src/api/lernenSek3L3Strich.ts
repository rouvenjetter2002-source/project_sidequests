/* 3. Sek, Lektion 3 «Formeln umstellen», Schritt 2: Plus und Minus umkehren.
   Ein Korb mit Äpfeln wiegt G = x+3 Kilogramm. Von beiden Balken fällt gleich viel weg, dann steht x allein: G−3 = x. */
import { formelStimmt } from './formelUmstellen'
import type { KontrollAufgabe } from './lernenL1'
import { fallen, NAMEN, type Niveau, type Zufall } from './lernenSek2Basis'
import { mische } from './lernenSek3L2'
import { alsFehler, formel, formelTeil, satzL3, zeilen, type BalkenBild, type BeideSchritt, type MehrL3, type PlanL3, type UmstellAufgabe, type UmstellStation } from './lernenSek3L3'
import { hash, zufall } from './plaettchen'

export const ZIEL_STRICH = 'tv-7-6-plusminus'
export const MERKSATZ_STRICH = 'Rechne auf beiden Seiten dasselbe, bis der gesuchte Buchstabe allein steht. «−» macht «+» rückgängig, und «+» macht «−» rückgängig.'
/** Geschichte der Theorie: Korb (leer kg, ganz kg) und eine Ware mit Rabatt */
export interface KorbDaten { ding: string; dat: string; inhalt: string; leer: number; ganz: number; ware: string; rabatt: number }

/* ---------- Bilder ---------- */
/** R = v+c: gleich lange Balken. weg: c ist auf beiden Seiten weggenommen */
export const plusBild = (R: string, v: string, c: number | string, weg = false, titel?: string): BalkenBild => ({ art: 'balken', ...(titel ? { titel } : {}), platz: 10, ganz: weg ? [{ text: `${R}−${c}`, b: 7, f: 'ganz' }, { text: String(c), b: 3, f: 'ganz', weg: true }] : [{ text: R, b: 10, f: 'ganz' }], teile: [{ text: v, b: 7, f: 'a' }, { text: String(c), b: 3, f: 'b', ...(weg ? { weg: true } : {}) }] })
/** R = v−c: Vom ganzen v fehlt c. dazu: c ist auf beiden Seiten wieder dabei */
export const minusBild = (R: string, v: string, c: number | string, dazu = false, titel?: string): BalkenBild => ({ art: 'balken', ...(titel ? { titel } : {}), platz: 10, ganz: dazu ? [{ text: v, b: 10, f: 'ganz' }] : [{ text: `${v}−${c}`, b: 7, f: 'ganz' }, { text: String(c), b: 3, f: 'ganz', weg: true }], teile: dazu ? [{ text: R, b: 7, f: 'a' }, { text: String(c), b: 3, f: 'b' }] : [{ text: R, b: 7, f: 'a' }] })

/* ---------- Aufgaben ---------- */
export const BUCHSTABEN: [string, string][] = [['u', 'x'], ['s', 'm'], ['k', 't'], ['h', 'a'], ['w', 'n'], ['y', 'x'], ['p', 'b'], ['r', 'a']]
const HILFE = (v: string) => [`Was wird in der Formel zu ${v} dazugezählt oder davon abgezogen?`, 'Mach genau das rückgängig, und zwar auf beiden Seiten.']
interface Strich { R: string; v: string; minus: boolean; c: number }
const term = (s: Strich) => `${s.v}${s.minus ? '−' : '+'}${s.c}`
const loesung = (s: Strich) => `${s.R}${s.minus ? '+' : '−'}${s.c}`
const opVon = (s: Strich) => `${s.minus ? '+' : '−'} ${s.c}`
const weg = (s: Strich) => `Auf beiden Seiten ${opVon(s)}: ${s.v} = ${loesung(s)}.`
const bild = (s: Strich, fertig = false) => (s.minus ? minusBild : plusBild)(s.R, s.v, s.c, fertig)
const beide = (s: Strich, mitBild: boolean, mehr: MehrL3 = {}): UmstellAufgabe => ({ art: 'beide', links: s.R, rechts: term(s), ziel: s.v, groessen: [String(s.c), s.v], folgen: [[{ op: opVon(s), links: loesung(s), rechts: s.v, ...(mitBild ? { bild: bild(s, true) } : {}) }]], bild: mitBild ? bild(s) : zeilen(`${s.R} = ${term(s)}`), geloest: mitBild ? bild(s, true) : zeilen(`${s.R} = ${term(s)}`, `${s.v} = ${loesung(s)}`),
  text: `${s.v} soll allein stehen. Was rechnest du auf beiden Seiten?`, tipp: '', hinweise: HILFE(s.v), danach: weg(s), ...mehr })
const tippe = (s: Strich, mehr: MehrL3 = {}): UmstellAufgabe => formel(s.v, loesung(s), [[term(s).replace(s.v, s.R), `Zu ${s.v} gehört in der Formel «${s.minus ? '−' : '+'} ${s.c}». Du brauchst das Gegenteil.`], [`${s.c}−${s.R}`, `Beginne mit ${s.R}. Davon rechnest du weiter.`], [`${s.R}:${s.c}`, 'In der Formel steht kein ⋅. Welches Zeichen macht den Rest rückgängig?'], [`${s.c}${s.R}`, 'In der Formel steht kein : für geteilt. Welches Zeichen macht den Rest rückgängig?']], {
  bild: zeilen(`${s.R} = ${term(s)}`), geloest: zeilen(`${s.R} = ${term(s)}`, `${s.v} = ${loesung(s)}`), text: `Stelle die Formel nach ${s.v} um.`, tipp: `Schreibe ${s.R} und dahinter das Gegenteil von «${s.minus ? '−' : '+'} ${s.c}».`, hinweise: [`Was steht ausser ${s.v} noch auf derselben Seite?`, 'Rechne auf beiden Seiten das Gegenteil davon.'], danach: weg(s), ...mehr })
const paare = (r: Zufall, niveau: Niveau, n: number): Strich[] => { const B = r.mischen(BUCHSTABEN).filter(([R], i, l) => l.findIndex((x) => x[0] === R) === i), c = r.mischen({ leicht: [2, 3, 4, 5, 6, 7, 8, 9], mittel: [3, 4, 5, 6, 7, 8, 9, 11, 12, 15], schwer: [6, 7, 8, 9, 11, 12, 13, 14, 15, 18, 25] }[niveau]); return Array.from({ length: n }, (_, i) => ({ R: B[i][0], v: B[i][1], c: c[i], minus: i % 2 === 1 })) }

/* ---------- Geschichten ---------- */
const KOERBE: Pick<KorbDaten, 'ding' | 'dat' | 'inhalt'>[] = [{ ding: 'Ein Korb', dat: 'im Korb', inhalt: 'Äpfel' }, { ding: 'Eine Kiste', dat: 'in der Kiste', inhalt: 'Bücher' }, { ding: 'Ein Koffer', dat: 'im Koffer', inhalt: 'Kleider' }, { ding: 'Ein Eimer', dat: 'im Eimer', inhalt: 'Sand' }]
const WAREN = ['Ein Pullover', 'Ein Helm', 'Ein Rucksack', 'Ein Spiel']

/* ═══════ Station 1: Auf beiden Seiten (gleiche Geschichte wie die Theorie) ═══════ */
function beidSeitig(r: Zufall, niveau: Niveau): UmstellStation {
  const K = r.wahl(KOERBE), leer = r.wahl([2, 3, 4, 5]), korb: KorbDaten = { ...K, leer, ganz: leer + r.wahl([6, 7, 8, 9, 11, 12]), ware: r.wahl(WAREN), rabatt: r.wahl([5, 6, 8, 9, 10, 12, 15]) }
  const c = r.wahl([2, 3, 4, 5, 6].filter((x) => x !== leer)), d = r.wahl([4, 7, 11, 14, 20].filter((x) => x !== korb.rabatt)), W = r.wahl(WAREN.filter((x) => x !== korb.ware)), [p, q] = paare(r, niveau, 2)
  const G: Strich = { R: 'G', v: 'x', c, minus: false }, P: Strich = { R: 'P', v: 'x', c: d, minus: true }
  const eins = beide(G, true, { text: `${K.ding} wiegt leer ${c} Kilogramm, mit Inhalt G = x+${c} Kilogramm. x soll allein stehen. Was rechnest du auf beiden Seiten?`, rede: `Zuerst wieder: ${K.inhalt} ${K.dat}, zusammen x Kilogramm.` })
  const zwei = beide(P, true, { rede: 'Jetzt mit einem Rabatt.', text: `${W} kostet x Franken. Mit ${d} Franken Rabatt zahlst du P = x−${d}. x soll allein stehen. Was rechnest du auf beiden Seiten?` })
  const warum: UmstellAufgabe = { art: 'wahl', bild: bild(G), geloest: bild(G, true), text: 'Warum rechnest du auf beiden Seiten dasselbe?', tipp: '', hinweise: ['Was passiert mit den zwei Balken, wenn du nur einen kürzer machst?', 'Was sagt das Zeichen in der Mitte der Formel?'], danach: 'Die Balken bleiben gleich lang. Darum stimmt die Formel immer noch.',
    ...mische(r, [{ text: 'Damit beide Seiten gleich gross bleiben.', tipp: '' }, { text: 'Damit beide Seiten kleiner werden.', tipp: 'Bei einem Rabatt zählst du dazu. Dann werden beide Seiten grösser.' }, { text: 'Damit auf beiden Seiten x steht.', tipp: 'x soll nur auf einer Seite stehen, und zwar allein.' }, { text: 'Damit am Schluss 0 herauskommt.', tipp: 'Am Schluss steht auf einer Seite x und auf der anderen eine Rechnung.' }]) }
  const aufgaben = niveau === 'leicht' ? [eins, warum, zwei] : niveau === 'mittel' ? [eins, zwei, warum, beide(p, false, { rede: 'Jetzt ohne Balken.' })]
    : [eins, zwei, beide(q, false, { rede: 'Jetzt ohne Balken.' }), satzL3(zeilen(`${q.R} = ${term(q)}`), `Warum rechnest du bei dieser Formel «${opVon(q)}» und nicht «${q.minus ? '−' : '+'} ${q.c}»? Erkläre es in einem Satz.`, `In der Formel wird ${q.c} ${q.minus ? 'abgezogen' : 'dazugezählt'}, und «${opVon(q)}» macht das wieder rückgängig.`)]
  return { korb, rede: 'Hier wählst du, was du auf beiden Seiten rechnest.', bildText: 'Zwei gleich lange Balken für die beiden Seiten der Formel', aufgaben, lob: 'Merke dir: Was auf der einen Seite passiert, passiert auch auf der anderen.' }
}

/* ═══════ Station 2: Formel umstellen ═══════ */
function umstellStation(r: Zufall, niveau: Niveau): UmstellStation {
  const [a, b, c, d] = paare(r, niveau, 4), x = r.wahl([12, 14, 15, 16, 20, 21, 23, 25]), wert = c.minus ? x - c.c : x + c.c
  const vorne = (s: Strich, mehr: MehrL3 = {}): UmstellAufgabe => { const t = `${s.c}+${s.v}`; return { ...tippe({ ...s, minus: false }, mehr), bild: zeilen(`${s.R} = ${t}`), geloest: zeilen(`${s.R} = ${t}`, `${s.v} = ${s.R}−${s.c}`) } as UmstellAufgabe }
  const probe: UmstellAufgabe = { art: 'zahl', rede: 'Jetzt mit einer Zahl.', bild: zeilen(`${c.R} = ${term(c)}`, `${c.R} = ${wert}`), geloest: zeilen(`${c.v} = ${loesung(c)}`, `${c.v} = ${wert} ${opVon(c)} = ${x}`), text: `Wie gross ist ${c.v}, wenn ${c.R} = ${wert} ist?`, vor: `${c.v} = `, nach: '', richtig: x, fallen: fallen(x, [[c.minus ? wert - c.c : wert + c.c, 'Hast du das Gegenteil gerechnet? Setze deine Zahl zur Probe in die Formel ein.'], [wert, `Das ist ${c.R}. Gesucht ist ${c.v}.`]]), tipp: `Stelle zuerst nach ${c.v} um. Setze dann die Zahl ein.`, hinweise: [`Wie heisst die Formel, wenn ${c.v} allein steht?`, `Setze dort ${wert} für ${c.R} ein.`], danach: `${wert} ${opVon(c)} = ${x}.` }
  const aufgaben = niveau === 'leicht' ? [tippe(a), tippe(b, { rede: 'Achte auf das Zeichen.' }), probe] : niveau === 'mittel' ? [tippe(a), tippe(b, { rede: 'Achte auf das Zeichen.' }), vorne(d, { rede: 'Hier steht die Zahl vorne.' }), probe]
    : [tippe(b), vorne(a, { rede: 'Hier steht die Zahl vorne.' }), probe, satzL3(zeilen(`${d.R} = ${term(d)}`, `${d.v} = ${loesung(d)}`), `Wie prüfst du mit einer Zahl, ob diese Umstellung stimmt? Schreibe einen Satz.`, `Ich wähle eine Zahl für ${d.v}, rechne ${d.R} aus und schaue, ob die umgestellte Formel wieder meine Zahl ergibt.`, 'Diese Formel ist schon umgestellt.')]
  return { rede: 'Jetzt schreibst du die umgestellte Formel selbst auf.', bildText: 'Eine Formel mit einem Buchstaben und einer Zahl', aufgaben, lob: 'Merke dir: Der gesuchte Buchstabe steht am Schluss allein.' }
}

/* ═══════ Station 3: Mehrere Teile ═══════ */
const DREI: [string, string, string, string][] = [['u', 'a', 'b', 'c'], ['s', 'x', 'y', 'z'], ['k', 'd', 'e', 'f'], ['w', 'p', 'q', 'r'], ['h', 'm', 'n', 't']]
/** R = v+a+b (oder −b): alles ausser v kommt auf die andere Seite, in beliebiger Reihenfolge */
function dreiBeide(R: string, v: string, a: string, b: string, minus: boolean, mehr: MehrL3 = {}): UmstellAufgabe {
  const zb = minus ? '−' : '+', gb = minus ? '+' : '−', eins: BeideSchritt[] = [{ op: `− ${a}`, links: `${R}−${a}`, rechts: `${v}${zb}${b}` }, { op: `${gb} ${b}`, links: `${R}−${a}${gb}${b}`, rechts: v }], zwei: BeideSchritt[] = [{ op: `${gb} ${b}`, links: `${R}${gb}${b}`, rechts: `${v}+${a}` }, { op: `− ${a}`, links: `${R}${gb}${b}−${a}`, rechts: v }], f = `${R} = ${v}+${a}${zb}${b}`
  return { art: 'beide', links: R, rechts: `${v}+${a}${zb}${b}`, ziel: v, groessen: [a, b, v], folgen: [eins, zwei], bild: zeilen(f), geloest: zeilen(f, `${v} = ${eins[1].links}`), text: `${v} soll allein stehen. Mach einen Schritt nach dem anderen.`, tipp: '', hinweise: [`Welche Teile stören neben ${v}?`, 'Nimm zuerst nur einen Teil weg, auf beiden Seiten. Danach kommt der andere dran.'], danach: `Beide Teile kommen auf die andere Seite: ${v} = ${eins[1].links}.`, ...mehr }
}
function dreiTippe(R: string, l: string[], ziel: number, mehr: MehrL3 = {}): UmstellAufgabe {
  const v = l[ziel], [a, b] = l.filter((_, i) => i !== ziel), f = `${R} = ${l.join('+')}`, richtig = `${R}−${a}−${b}`
  return formel(v, richtig, [[`${R}+${a}+${b}`, 'Die anderen Teile werden in der Formel dazugezählt. Du brauchst das Gegenteil.'], [`${R}−${a}+${b}`, `Auch ${b} muss auf beiden Seiten weg.`], [`${R}+${a}−${b}`, `Auch ${a} muss auf beiden Seiten weg.`], [`${R}−${a}`, `${b} fehlt noch.`], [`${R}−${b}`, `${a} fehlt noch.`], [`${a}+${b}−${R}`, `Beginne mit ${R}.`]], { bild: zeilen(f), geloest: zeilen(f, `${v} = ${richtig}`), text: `Stelle die Formel nach ${v} um.`, tipp: `Beginne mit ${R}. Nimm dann alles weg, was neben ${v} steht.`, hinweise: [`Welche Teile stehen neben ${v}?`, `Beide Teile müssen weg. Rechne für jeden das Gegenteil.`], danach: `${v} = ${richtig}.`, ...mehr })
}
function mehrereTeile(r: Zufall, niveau: Niveau): UmstellStation {
  const [A, B, C] = r.mischen(DREI), ziel = r.wahl([1, 2]), [s1, s2, ganz] = r.wahl([[7, 9, 24], [8, 5, 21], [6, 9, 27], [12, 8, 34], [11, 7, 30], [9, 13, 36]])
  const einfach = (D: typeof A): UmstellAufgabe => { const [R, v, a] = D; return { art: 'beide', links: R, rechts: `${v}+${a}`, ziel: v, groessen: [a, v], folgen: [[{ op: `− ${a}`, links: `${R}−${a}`, rechts: v }]], bild: zeilen(`${R} = ${v}+${a}`), geloest: zeilen(`${R} = ${v}+${a}`, `${v} = ${R}−${a}`), text: `${v} soll allein stehen. Was rechnest du auf beiden Seiten?`, tipp: '', hinweise: [`Welcher Buchstabe stört neben ${v}?`, 'Mach das + rückgängig, auf beiden Seiten.'], danach: `${v} = ${R}−${a}.` } }
  const weg3: UmstellAufgabe = { art: 'zahl', rede: 'Jetzt mit Zahlen.', bild: { ...zeilen('u = a+b+c'), klein: 'Umfang eines Dreiecks' }, geloest: { ...zeilen('c = u−a−b', `c = ${ganz} − ${s1} − ${s2} = ${ganz - s1 - s2}`), klein: 'Umfang eines Dreiecks' }, text: `Es ist u = ${ganz}, a = ${s1} und b = ${s2}. Wie lang ist die Seite c?`, vor: 'c = ', nach: '', richtig: ganz - s1 - s2, fallen: fallen(ganz - s1 - s2, [[ganz - s1, `Auch b muss noch weg.`], [ganz - s2, 'Auch a muss noch weg.'], [ganz + s1 + s2, 'Der ganze Umfang ist länger als die Seite c.'], [s1 + s2, 'So lang sind a und b zusammen.']]), tipp: 'Nimm vom ganzen Umfang beide bekannten Seiten weg.', hinweise: ['Wie heisst die Formel, wenn c allein steht?', `Beginne mit ${ganz} − ${s1}.`], danach: `${ganz} − ${s1} − ${s2} = ${ganz - s1 - s2}.` }
  const aufgaben = niveau === 'leicht' ? [einfach(A), { ...weg3, rede: 'Jetzt mit drei Seiten und mit Zahlen.' } as UmstellAufgabe, dreiTippe(B[0], B.slice(1), 0, { rede: 'Zum Schluss mit drei Buchstaben.' })] : niveau === 'mittel' ? [dreiBeide(A[0], A[1], A[2], A[3], false), dreiTippe(B[0], B.slice(1), ziel), weg3]
    : [dreiBeide(A[0], A[1], A[2], A[3], true), dreiTippe(B[0], B.slice(1), ziel), weg3, satzL3(zeilen(`${C[0]} = ${C[1]}+${C[2]}+${C[3]}`), `Spielt es eine Rolle, ob du zuerst ${C[2]} oder zuerst ${C[3]} wegnimmst? Erkläre es in einem Satz.`, `Nein, denn am Schluss sind beide weg, und es kommt gleich viel heraus.`)]
  return { rede: 'Statt einer Zahl steht neben dem gesuchten Buchstaben jetzt ein anderer Buchstabe.', bildText: 'Eine Formel mit mehreren Buchstaben', aufgaben, lob: 'Merke dir: Mit Buchstaben geht es genau gleich wie mit Zahlen.' }
}

/* ═══════ Station 4: Stimmt das? ═══════ */
const JA = 'Ja, das stimmt.', ZEICHEN = 'Nein, das Zeichen ist falsch.', TAUSCH = 'Nein, die Reihenfolge ist vertauscht.', ANDERE = 'Nein, hier wurde geteilt.'
/** Eine Behauptung prüfen: Zahl wählen, beides ausrechnen, urteilen, verbessern */
export function pruefe(r: Zufall, name: string, formelText: string, v: string, richtig: string, beh: string, urteil: string, urteile: string[], probe: { x: number; R: string; w: number; f: number }, neu: UmstellAufgabe): UmstellAufgabe[] {
  const bild = zeilen(formelText, `${v} = ${beh}`), ok = formelStimmt(beh, richtig), { x, R, w, f } = probe
  const werte: UmstellAufgabe = { art: 'werte', rede: `${name} hat umgestellt und behauptet: ${v} = ${beh}`, bild, geloest: bild, text: `Mach die Probe mit ${v} = ${x}: Rechne zuerst ${R} aus. Setze dieses ${R} dann in die Behauptung ein.`, tipp: '', hinweise: [`Setze ${x} für ${v} in die erste Formel ein.`, `Mit deinem ${R} rechnest du ${beh} aus.`], danach: ok ? `Es kommt wieder ${x} heraus.` : `Es kommt nicht ${x} heraus, sondern ${f}.`,
    karten: [{ text: `${R}`, richtig: w, fallen: {} }, { text: beh, richtig: f, fallen: ok ? {} : fallen(f, [[x, `Rechne wirklich mit der Behauptung von ${name}, auch wenn sie falsch ist.`]]) }] }
  const stimmt: UmstellAufgabe = { art: 'wahl', bild, text: `Stimmt die Umstellung von ${name}?`, tipp: '', hinweise: [`Kam bei der Probe wieder ${x} heraus?`, `Was steht in der ersten Formel neben ${v}? Was ist das Gegenteil davon?`], danach: ok ? `${v} = ${beh} ist richtig.` : `${v} = ${beh} ist falsch.`, ...mische(r, [urteil, ...urteile.filter((u) => u !== urteil)].map((text) => ({ text, tipp: text === urteil ? '' : text === urteile[0] ? `Bei der Probe kam nicht ${x} heraus.` : ok ? `Bei der Probe kam wieder ${x} heraus.` : 'Ein Fehler ist da, aber ein anderer. Vergleiche mit der ersten Formel.' }))) }
  return ok ? [werte, stimmt] : [werte, stimmt, neu]
}
function stimmtDas(r: Zufall, niveau: Niveau): UmstellStation {
  const [n1, n2] = r.mischen(NAMEN), l = paare(r, niveau, 4), gross = (s: Strich) => s.c + r.wahl([3, 4, 5, 6, 8, 10])
  const seite = (s: Strich, name: string, art: 0 | 1): UmstellAufgabe[] => { const x = gross(s), w = s.minus ? x - s.c : x + s.c, beh = art === 0 ? loesung(s) : `${s.R}${s.minus ? '−' : '+'}${s.c}`, xs = art === 1 && s.minus ? s.c * 2 + r.wahl([2, 3, 4, 6]) : x, ws = s.minus ? xs - s.c : w, f = art === 0 ? xs : s.minus ? ws - s.c : ws + s.c; return pruefe(r, name, `${s.R} = ${term(s)}`, s.v, loesung(s), beh, [JA, ZEICHEN][art], [JA, ZEICHEN, TAUSCH, ANDERE], { x: xs, R: s.R, w: ws, f }, tippe(s, { text: `Verbessere: Stelle richtig nach ${s.v} um.` })) }
  const falsch = seite(l[r.wahl([0, 1])], n1, 1), wahr = seite(l[r.wahl([2, 3])], n2, 0)
  const aufgaben = niveau === 'leicht' ? falsch : r.wahl([[...falsch, ...wahr], [...wahr, ...falsch]])
  if (niveau === 'schwer') aufgaben.push(satzL3(zeilen('y = x+5', 'x = y−5'), 'Jemand sagt: «Beim Umstellen wechselt eine Zahl einfach die Seite.» Was passiert dabei wirklich? Schreibe einen Satz.', 'Man rechnet auf beiden Seiten dasselbe, darum fällt die Zahl auf der einen Seite weg und steht auf der anderen mit dem Gegenteil.'))
  return { rede: 'Andere Kinder haben auch umgestellt. Prüfe mit einer Zahl, ob es stimmt.', bildText: 'Eine Formel und ihre Umstellung', aufgaben, lob: 'Merke dir: Mit einer Zahl kannst du jede Umstellung prüfen.' }
}

export const STATIONEN_STRICH: PlanL3[] = [
  { id: 'fp1', titel: 'Auf beiden Seiten', bau: beidSeitig },
  { id: 'fp2', titel: 'Formel umstellen', bau: umstellStation },
  { id: 'fp3', titel: 'Mehrere Buchstaben', bau: mehrereTeile },
  { id: 'fp4', titel: 'Stimmt das?', bau: stimmtDas },
]

/* ═══════ Lernkontrolle ═══════ */
export function kontrolleStrich(niveau: Niveau, wurzel: string, samen: number, platz: number): KontrollAufgabe[] {
  const r = zufall(hash(`${wurzel}|mischenS3L3P|${samen}`)), nr = hash(`${wurzel}#kontrolleS3L3P#${samen}`) + platz, nimm = <T>(l: T[]) => { const m = r.mischen(l); return m[nr % m.length] }
  const [R, v] = nimm(BUCHSTABEN), [R2, v2] = nimm(BUCHSTABEN.filter(([a]) => a !== R)), c = nimm([3, 4, 5, 6, 7, 8, 9, 11, 12]), d = nimm([2, 5, 6, 8, 9, 13, 14]), teil = (s: Strich) => { const a = tippe(s) as UmstellAufgabe & { art: 'formel' }; return formelTeil(`${s.R} = ${term(s)}. Stelle die Formel nach ${s.v} um.`, s.v, a.richtig, a.falsch.map((f) => [f.term, f.text]), a.tipp, [...a.hinweise, `Beginne mit ${s.R}.`]) }
  const erste: KontrollAufgabe = { id: 'k3', station: 'fp2', lernziel: ZIEL_STRICH, titel: 'Plus und Minus umkehren', teile: [teil({ R, v, c, minus: false }), teil({ R: R2, v: v2, c: d, minus: true })] }
  if (niveau === 'leicht') return [erste]
  const D = nimm(DREI), z = nr % 3, a = dreiTippe(D[0], D.slice(1), z) as UmstellAufgabe & { art: 'formel' }, x = nimm([9, 12, 14, 16, 18]), e = nimm([5, 7, 8, 10, 15]), ware = nimm(WAREN)
  return [erste, { id: 'k4', station: 'fp3', lernziel: ZIEL_STRICH, titel: 'Mehrere Buchstaben', teile: [
    formelTeil(`${D[0]} = ${D.slice(1).join('+')}. Stelle die Formel nach ${a.vor[0]} um.`, a.vor[0], a.richtig, a.falsch.map((f) => [f.term, f.text]), a.tipp, [...a.hinweise, `Beginne mit ${D[0]}.`]),
    { frage: `${ware} kostet x Franken. Mit Rabatt zahlst du P = x−${e} Franken. Du zahlst ${x + 20} Franken. Wie hoch ist der Preis ohne Rabatt?`, art: 'zahl', etikett: 'Franken:', richtig: String(x + 20 + e), hinweise: ['Ist der Preis ohne Rabatt grösser oder kleiner?', 'Stelle die Formel nach x um und setze dann die Zahl für P ein.', `Mach «− ${e}» rückgängig.`], fehler: alsFehler(fallen(x + 20 + e, [[x + 20 - e, 'Ohne Rabatt ist der Preis höher, nicht tiefer.'], [x + 20, 'So viel zahlst du mit Rabatt.']])) },
  ] }]
}
