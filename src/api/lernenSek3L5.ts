/* 3. Sek, Lektion 5 «Begründen mit Termen». Schritt 1: Zahlen als Term (gerade 2n, ungerade 2n+1, Nachbarn, Reihen).
   Schritt 2 «Gerade und ungerade» steht in lernenSek3L5Summe.ts, Schritt 3 «Ziffern tauschen» in lernenSek3L5Ziffern.ts, Schritt 4 «Quadratzahlen vergleichen» in lernenSek3L5Quadrat.ts.
   Die Stationen laufen in RaumStation.vue (gleiche Aufgabenarten wie «Flächen und Körper»). Alle Zahlen und Buchstaben hängen vom Kind ab. */
import { klassenKind, PLATZ_MAX, type KontrollAufgabe, type Schritt, type Seeds, type Station } from './lernenL1'
import { fallen, NAMEN, type Niveau, type Zufall } from './lernenSek2Basis'
import { mische } from './lernenSek3L2'
import { alsFehler, planZeilen, satzL4, term, termTeil, type PlanL4, type RaumAufgabe, type RaumBilder, type RaumStation } from './lernenSek3L4'
import { feldBild, feldOrt, paarBild, reihenBild, vielePaare } from './lernenSek3L5Bilder'
import { kontrolleQuadrat5, STATIONEN_QUADRAT5, ZIEL_QUADRAT5 } from './lernenSek3L5Quadrat'
import { kontrolleSumme5, STATIONEN_SUMME5, ZIEL_SUMME5 } from './lernenSek3L5Summe'
import { kontrolleZiffern5, STATIONEN_ZIFFERN5, ZIEL_ZIFFERN5 } from './lernenSek3L5Ziffern'
import { hash, zufall } from './plaettchen'
import type { AufgabeTeil } from './types'

/** Eigener Satz zu einer Begründung */
export const satz5 = (bild: RaumBilder, text: string, muster: string, rede?: string): RaumAufgabe => ({ ...satzL4(bild, text, muster, rede), hinweise: ['Beginne deinen Satz mit dem, was du im Bild oder im Term siehst.', 'Benutze Wörter wie «weil», «immer» oder «bleibt übrig».'] })
/** Zahlen für eine Lernkontrolle: jeder Platz in der Klasse bekommt andere */
export function zieher(name: string, wurzel: string, samen: number, platz: number) {
  const r = zufall(hash(`${wurzel}|mischen${name}|${samen}`)), nr = hash(`${wurzel}#kontrolle${name}#${samen}`) + platz
  return { r, nimm: <T>(l: T[]) => { const m = r.mischen(l); return m[nr % m.length] } }
}
export const zahlTeil = (frage: string, etikett: string, richtig: number, falsch: [number, string][], hinweise: string[]): AufgabeTeil => ({ frage, art: 'zahl', etikett, richtig: String(richtig), hinweise, fehler: alsFehler(fallen(richtig, falsch)) })
/** Auswahl in der Lernkontrolle: Der Eintrag ohne Text ist richtig */
export function wahlTeil(r: Zufall, frage: string, antworten: [string, string][], hinweise: string[]): AufgabeTeil {
  const l = r.mischen(antworten)
  return { frage, art: 'wahl', antworten: l.map(([t]) => t), richtig: String(l.findIndex(([, t]) => !t)), hinweise, fehler: l.flatMap(([, text], i) => (text ? [{ antwort: String(i), text }] : [])) }
}
const LEER = planZeilen('')
/** Term für die Lernkontrolle: braucht kein Bild */
export const nurTerm = (ziel: string, richtig: string, falsch: [string, string][], tipp: string, hinweise: string[]) => term(ziel, richtig, falsch, { bild: LEER, text: '', tipp, hinweise, danach: '' })

/* ═══════ Schritt 1: Zahlen als Term ═══════ */
export interface PaarDaten { L: string; /** gerade Zahl aus der Theorie: g Paare */ g: number }
const BUCHSTABEN = ['n', 'k', 'x', 'a']
const falschUngerade = (L: string): [string, string][] => [[`2${L}`, `Das sind nur die Paare. Ein Plättchen fehlt noch.`], [`${L}+1`, `Ein Paar hat zwei Plättchen. Wie viele Plättchen sind ${L} Paare?`], [`2${L}+2`, 'Es ist nur ein einzelnes Plättchen, kein ganzes Paar.'], [`3${L}`, `Das einzelne Plättchen gibt es nur einmal, nicht in jedem Paar.`], [`2${L}−1`, 'Das einzelne Plättchen kommt dazu. Es fehlt nicht.']]

/* ---------- Station 1: Paare legen (gleiche Plättchen wie die Theorie) ---------- */
function paare(r: Zufall, niveau: Niveau): RaumStation {
  const L = r.wahl(BUCHSTABEN), bei = r.wahl([[1, 3, 6], [2, 4, 5], [2, 3, 6], [1, 4, 6], [3, 5, 6], [2, 5, 6]]), n = r.wahl(niveau === 'leicht' ? [7, 8, 9, 10, 12] : [13, 14, 16, 18, 23, 27]), W = 2 * n + 1
  const regler: RaumAufgabe = { art: 'regler', name: 'Paare', von: 1, bild: paarBild(1, 0, { platz: 6 }), bilder: [1, 2, 3, 4, 5, 6].map((k) => paarBild(k, 0, { platz: 6 })), geloest: vielePaare(L, 0, { titel: `${L} Paare: 2${L} Plättchen` }), tabelle: { kopf: L, zeile: 'Plättchen', bei, werte: bei.map((x) => 2 * x), tipp: 'Jedes Paar hat zwei Plättchen.' },
    text: `${L} ist die Anzahl Paare. Stelle sie ein und trage ein, wie viele Plättchen es sind.`, tipp: '', hinweise: ['Wie viele Plättchen hat ein einziges Paar?', 'Es sind immer doppelt so viele Plättchen wie Paare.'], danach: `${L} Paare haben 2${L} Plättchen. Diese Zahl ist immer gerade.` }
  const ungerade = term('Plättchen', `2${L}+1`, falschUngerade(L), { bild: vielePaare(L, 1), geloest: vielePaare(L, 1, { titel: `2${L}+1` }), rede: 'Jetzt kommt ein einzelnes Plättchen dazu.', text: `Es sind ${L} Paare und ein einzelnes Plättchen. Wie viele Plättchen sind es? Schreibe einen Term.`, tipp: 'Schreibe zuerst, wie viele Plättchen in den Paaren sind. Was kommt noch dazu?', hinweise: [`Wie viele Plättchen haben ${L} Paare?`, 'Schreibe die Plättchen der Paare. Zähle dann das einzelne dazu.'], danach: `${L} Paare und eines dazu: 2${L}+1. Diese Zahl ist immer ungerade.` })
  const zahl: RaumAufgabe = { art: 'zahl', bild: vielePaare(L, 1, { titel: `2${L}+1` }), geloest: vielePaare(L, 1, { titel: `2 ⋅ ${n} + 1 = ${W}` }), rede: 'Jetzt mit einer Zahl.', text: `Setze ${L} = ${n} ein. Welche ungerade Zahl entsteht?`, vor: '', nach: '', richtig: W, fallen: fallen(W, [[2 * n, 'Das einzelne Plättchen fehlt noch.'], [n + 1, `2${L} bedeutet 2 ⋅ ${L}.`], [2 * n + 2, 'Es kommt nur ein Plättchen dazu.'], [2 * (n + 1), `Rechne zuerst 2 ⋅ ${n}.`]]), tipp: `Rechne zuerst 2 ⋅ ${n}. Was kommt dazu?`, hinweise: [`An welcher Stelle steht ${L}?`, `Rechne zuerst 2 ⋅ ${n}.`], danach: `2 ⋅ ${n} + 1 = ${W}` }
  const immer: RaumAufgabe = { art: 'wahl', bild: vielePaare(L), geloest: vielePaare(L, 1, { titel: `2${L}+1` }), rede: 'Jetzt entscheidest du.', text: `Für ${L} darfst du jede ganze Zahl ab 1 einsetzen. Welcher Term gibt immer eine ungerade Zahl?`, tipp: '', hinweise: ['Bei welchem Term bleibt immer genau ein Plättchen ohne Partner?', `Setze in jeden Term zuerst ${L} = 1 und dann ${L} = 2 ein.`], danach: `2${L} ist immer gerade. Mit einem mehr ist 2${L}+1 immer ungerade.`,
    ...mische(r, [{ text: `2${L}+1`, tipp: '' }, { text: `${L}+1`, tipp: `Setze ${L} = 1 ein. Ist das Ergebnis ungerade?` }, { text: `2${L}+2`, tipp: 'Zwei einzelne Plättchen bilden wieder ein Paar.' }, { text: `3${L}`, tipp: `Setze ${L} = 2 ein. Ist das Ergebnis ungerade?` }]) }
  return { paar: { L, g: r.wahl([4, 5, 6, 7, 8]) }, rede: 'Hier liegen Plättchen immer zu zweit.', bildText: 'Plättchen, die in Paaren liegen', lob: `Merke dir: 2${L} ist immer gerade, 2${L}+1 immer ungerade.`,
    aufgaben: niveau === 'leicht' ? [regler, ungerade, zahl] : niveau === 'mittel' ? [regler, ungerade, immer, zahl]
      : [regler, ungerade, immer, satz5(vielePaare(L, 1, { titel: `2${L}+1` }), `Warum ist 2${L}+1 immer ungerade, egal welche Zahl du für ${L} einsetzt? Erkläre es in einem Satz.`, `2${L} sind lauter Paare, und ein Plättchen bleibt immer übrig.`)] }
}

/* ---------- Station 2: Vor und zurück ---------- */
function zurueck(r: Zufall, niveau: Niveau): RaumStation {
  const L = r.wahl(BUCHSTABEN), n = r.wahl(niveau === 'leicht' ? [7, 8, 9, 11, 12, 14, 16] : [17, 18, 21, 22, 24, 26, 29, 32, 34, 37]), U = 2 * n + 1, G = 2 * r.wahl([15, 16, 19, 20, 22, 23, 25, 27, 28].filter((x) => x !== n))
  const finde: RaumAufgabe = { art: 'zahl', bild: planZeilen(`${U} = 2${L}+1`), geloest: planZeilen(`${U} = 2 ⋅ ${n} + 1`), text: `Die Zahl ${U} ist ungerade. Welche Zahl steht hier für ${L}?`, vor: `${L} = `, nach: '', richtig: n, fallen: fallen(n, [[n + 1, 'Nimm zuerst 1 weg, bevor du halbierst.'], [2 * n, `Das ist 2${L}. Wie gross ist ${L}?`], [U - 2, `Nimm nur 1 weg. Teile dann durch 2.`]]), tipp: 'Nimm das einzelne Plättchen weg. Wie viele Paare bleiben?', hinweise: ['Stell dir so viele Plättchen vor. Wie viele Paare sind es?', 'Nimm zuerst 1 weg. Teile dann durch 2.'], danach: `${U} − 1 = ${2 * n} und ${2 * n} : 2 = ${n}` }
  const naechste = term('Zahl', `2${L}+3`, [[`2${L}+2`, `Diese Zahl ist gerade.`], [`3${L}+1`, 'Es kommt eine feste Zahl dazu, kein Buchstabe.'], [`4${L}+1`, 'Es kommt eine feste Zahl dazu, kein Buchstabe.'], [`2${L}+1`, 'Das ist die Zahl, von der du ausgehst.'], [`2${L}+4`, 'Diese Zahl ist gerade.']], { bild: feldBild([`2${L}+1`, '?'], { bogen: ['+2'] }), geloest: feldBild([`2${L}+1`, `2${L}+3`], { bogen: ['+2'] }), rede: 'Von ungerade zu ungerade.', text: `2${L}+1 ist eine ungerade Zahl. Wie heisst die nächste ungerade Zahl? Schreibe einen Term.`, tipp: 'Von einer ungeraden Zahl zur nächsten sind es 2.', hinweise: ['Welche ungerade Zahl kommt nach 7? Wie viel ist dazugekommen?', 'Zähle zum Term noch 2 dazu und fasse zusammen.'], danach: `2${L}+1 + 2 = 2${L}+3` })
  const geht: RaumAufgabe = { art: 'wahl', bild: planZeilen(`2${L}`, `2${L}+1`), rede: 'Jetzt drehst du es um.', text: `Mit welchem Term kannst du die Zahl ${G} schreiben, wenn ${L} eine ganze Zahl ist?`, tipp: '', hinweise: [`Ist ${G} gerade oder ungerade?`, `Welcher Term gibt immer gerade Zahlen?`], danach: `${G} ist gerade: 2 ⋅ ${G / 2} = ${G}.`,
    ...mische(r, [{ text: `nur mit 2${L}`, tipp: '' }, { text: `nur mit 2${L}+1`, tipp: `Dieser Term gibt immer ungerade Zahlen. Ist ${G} ungerade?` }, { text: 'mit beiden Termen', tipp: 'Keine Zahl ist gerade und ungerade zugleich.' }, { text: 'mit keinem der beiden', tipp: 'Jede ganze Zahl ist entweder gerade oder ungerade.' }]) }
  const gerade = term('Zahl', `2${L}+2`, [[`2${L}+1`, 'Das ist die nächste Zahl. Sie ist ungerade.'], [`3${L}`, 'Es kommt eine feste Zahl dazu, kein Buchstabe.'], [`4${L}`, 'Es kommt nur eine 2 dazu.'], [`2${L}+4`, 'Du bist eine gerade Zahl zu weit.']], { bild: feldBild([`2${L}`, '?'], { bogen: ['+2'] }), geloest: feldBild([`2${L}`, `2${L}+2`], { bogen: ['+2'] }), rede: 'Dasselbe mit geraden Zahlen.', text: `2${L} ist eine gerade Zahl. Wie heisst die nächste gerade Zahl? Schreibe einen Term.`, tipp: 'Von einer geraden Zahl zur nächsten sind es 2.', hinweise: ['Welche gerade Zahl kommt nach 6? Wie viel ist dazugekommen?', 'Schreibe den Term ab und zähle die feste Zahl dazu.'], danach: `Die nächste gerade Zahl heisst 2${L}+2.` })
  return { rede: 'Jede ungerade Zahl lässt sich mit demselben Term schreiben.', bildText: 'Eine Zahl und der Term dazu', lob: 'Merke dir: Zur nächsten geraden oder ungeraden Zahl sind es immer 2.',
    aufgaben: niveau === 'leicht' ? [finde, geht, gerade] : niveau === 'mittel' ? [finde, geht, gerade, naechste]
      : [finde, gerade, naechste, satz5(planZeilen(`2${L}`), `Warum kannst du ${U} nicht mit dem Term 2${L} schreiben, wenn ${L} eine ganze Zahl ist? Erkläre es in einem Satz.`, `${U} ist ungerade, aber 2${L} besteht nur aus Paaren und ist darum immer gerade.`)] }
}

/* ---------- Station 3: Nachbarn und Reihen ---------- */
function nachbarn(r: Zufall, niveau: Niveau): RaumStation {
  const L = r.wahl(BUCHSTABEN), k = r.wahl(niveau === 'leicht' ? [3, 4, 5] : [3, 4, 5, 6]), rest = r.wahl([1, 2, 3].filter((x) => x < k)), L2 = r.wahl(BUCHSTABEN.filter((x) => x !== L)), n = r.wahl([6, 7, 8, 9, 11])
  const legen: RaumAufgabe = { art: 'legen', bild: feldBild([L, '', ''], { bogen: ['+1', '+1'] }), geloest: feldBild([L, `${L}+1`, `${L}+2`], { bogen: ['+1', '+1'] }), text: `Drei Zahlen folgen direkt aufeinander. Die erste heisst ${L}. Lege die Terme für die beiden anderen. Zwei Karten bleiben übrig.`, tipp: '', orte: [feldOrt(1, true), feldOrt(2, true)], richtig: [`${L}+1`, `${L}+2`], karten: r.mischen([`${L}+1`, `${L}+2`, `2${L}`, `3${L}`]), tipps: [`Setze zur Probe ${L} = 5 ein. Kommt hier 6 heraus?`, `Setze zur Probe ${L} = 5 ein. Kommt hier 7 heraus?`], hinweise: ['Welche Zahlen folgen auf 5?', 'Von einer Zahl zur nächsten kommt immer 1 dazu.'], danach: `Die Zahlen heissen ${L}, ${L}+1 und ${L}+2.` }
  const vorher = term('Zahl', `${L}−1`, [[`${L}+1`, 'Das ist die Zahl danach.'], [`2${L}`, `Setze ${L} = 5 ein. Kommt 4 heraus?`], [`${L}−2`, 'Du bist eine Zahl zu weit zurück.']], { bild: feldBild(['?', L, `${L}+1`], { bogen: ['+1', '+1'] }), geloest: feldBild([`${L}−1`, L, `${L}+1`], { bogen: ['+1', '+1'] }), rede: 'Jetzt einen Schritt zurück.', text: `Wie heisst die Zahl direkt vor ${L}? Schreibe einen Term.`, tipp: `Setze zur Probe ${L} = 5 ein. Welche Zahl kommt vor 5?`, hinweise: ['Welche Zahl kommt vor 5?', 'Einen Schritt zurück ziehst du 1 ab.'], danach: `Die Zahl vor ${L} heisst ${L}−1.` })
  const reihe = term('Zahl', `${k}${L2}`, [[`${L2}+${k}`, `Es sind ${L2} ganze Reihen mit je ${k} Plättchen.`], [`${k}+${L2}`, `Es sind ${L2} ganze Reihen mit je ${k} Plättchen.`], [`2${L2}`, `In jeder Reihe liegen ${k} Plättchen.`], [`${k}${L2}+${k}`, 'Das ist eine Reihe zu viel.']], { bild: reihenBild(k, 0, L2), geloest: reihenBild(k, 0, L2, { titel: `${k}${L2}` }), rede: `Jetzt liegen in jeder Reihe ${k} Plättchen.`, text: `Diese Zahl ist durch ${k} teilbar. Schreibe sie als Term.`, tipp: 'Rechne die Plättchen in einer Reihe ⋅ die Anzahl Reihen.', hinweise: ['Wie viele Reihen sind es? Schau auf den Buchstaben.', 'Schreibe die Plättchen in einer Reihe vor den Buchstaben.'], danach: `${L2} Reihen mit je ${k} Plättchen: ${k}${L2}.` })
  const mitRest = term('Zahl', `${k}${L2}+${rest}`, [[`${k}${L2}`, 'Die einzelnen Plättchen fehlen noch.'], [`${k + rest}${L2}`, `Die ${rest === 1 ? 'einzelne kommt' : 'einzelnen kommen'} nur einmal vor, nicht in jeder Reihe.`], [`${k}${L2}−${rest}`, 'Die einzelnen Plättchen kommen dazu.'], [`${L2}+${rest}`, `In jeder Reihe liegen ${k} Plättchen.`]], { bild: reihenBild(k, rest, L2), geloest: reihenBild(k, rest, L2, { titel: `${k}${L2}+${rest}` }), rede: 'Jetzt geht es nicht mehr auf.', text: `Teilst du diese Zahl durch ${k}, bleibt der Rest ${rest}. Schreibe sie als Term.`, tipp: 'Schreibe zuerst die ganzen Reihen. Was kommt noch dazu?', hinweise: ['Welche Plättchen liegen in ganzen Reihen, welche nicht?', 'Schreibe zuerst die ganzen Reihen und zähle dann den Rest dazu.'], danach: `Ganze Reihen und der Rest: ${k}${L2}+${rest}.` })
  const probe: RaumAufgabe = { art: 'zahl', bild: planZeilen(`${k}${L2}+${rest}`), geloest: planZeilen(`${k} ⋅ ${n} + ${rest} = ${k * n + rest}`), rede: 'Jetzt mit einer Zahl.', text: `Setze ${L2} = ${n} ein. Welche Zahl entsteht?`, vor: '', nach: '', richtig: k * n + rest, fallen: fallen(k * n + rest, [[k * n, 'Der Rest fehlt noch.'], [(k + rest) * n, `Nur die ${k} wird ⋅ ${n} gerechnet.`], [k + n + rest, `${k}${L2} bedeutet ${k} ⋅ ${L2}.`]]), tipp: `Rechne zuerst ${k} ⋅ ${n}. Zähle dann den Rest dazu.`, hinweise: [`Was bedeutet ${k}${L2}?`, `Rechne zuerst ${k} ⋅ ${n}.`], danach: `${k} ⋅ ${n} + ${rest} = ${k * n + rest}` }
  return { rede: 'Auch Nachbarzahlen kannst du als Term schreiben.', bildText: 'Zahlen in Feldern und Plättchen in Reihen', lob: 'Merke dir: Der Term zeigt, wie eine Zahl gebaut ist.',
    aufgaben: niveau === 'leicht' ? [legen, reihe, mitRest] : niveau === 'mittel' ? [legen, vorher, reihe, mitRest] : [vorher, mitRest, probe, satz5(reihenBild(k, 0, L2, { titel: `${k}${L2}` }), `Warum ist ${k}${L2} immer durch ${k} teilbar? Erkläre es in einem Satz.`, `${k}${L2} besteht aus lauter Reihen mit ${k} Plättchen, und es bleibt nichts übrig.`)] }
}

/* ---------- Station 4: Stimmt das? ---------- */
function stimmtZahl(r: Zufall, niveau: Niveau): RaumStation {
  const L = r.wahl(BUCHSTABEN), [wer, w2] = r.mischen(NAMEN), art = r.wahl(['plus1', 'drei', 'plus2'] as const), t = { plus1: `${L}+1`, drei: `3${L}`, plus2: `2${L}+2` }[art], f = (x: number) => ({ plus1: x + 1, drei: 3 * x, plus2: 2 * x + 2 })[art]
  const x1 = r.wahl(art === 'plus1' ? [4, 6, 8, 10] : art === 'drei' ? [3, 5, 7, 9] : [4, 6, 7, 9]), x2 = r.wahl(art === 'plus1' ? [3, 5, 7, 9] : art === 'drei' ? [2, 4, 6, 8] : [3, 5, 8, 10]), b = planZeilen(`${wer}: «${t} ist immer ungerade.»`)
  const probe: RaumAufgabe = { art: 'werte', bild: b, text: `Setze in ${t} zuerst ${L} = ${x1} und dann ${L} = ${x2} ein.`, tipp: '', hinweise: [`Schreibe statt ${L} die Zahl.`, 'Rechne jede Zahl einzeln aus.'], danach: `${f(x1)} und ${f(x2)}: ${art === 'plus2' ? 'Beide sind gerade.' : `${f(x2)} ist gerade.`}`,
    karten: [x1, x2].map((x) => ({ text: `${L} = ${x}`, richtig: f(x), fallen: fallen(f(x), art === 'plus1' ? [[x - 1, 'Die 1 kommt dazu.']] : art === 'drei' ? [[x + 3, `3${L} bedeutet 3 ⋅ ${L}.`]] : [[2 * x, 'Die 2 am Schluss fehlt noch.'], [x + 4, `2${L} bedeutet 2 ⋅ ${L}.`]]) })) }
  const urteil: RaumAufgabe = { art: 'wahl', bild: b, text: `Was sagst du zu ${wer}?`, tipp: '', hinweise: ['Schau deine beiden Ergebnisse an. Sind sie ungerade?', 'Für «immer» darf es keine einzige Ausnahme geben.'], danach: `Es stimmt nicht: Für ${L} = ${x2} ist ${f(x2)} gerade. Ein Gegenbeispiel genügt.`,
    ...mische(r, [{ text: 'Es stimmt nicht. Ein Gegenbeispiel genügt.', tipp: '' }, { text: 'Es stimmt, der Term gibt immer ungerade Zahlen.', tipp: `Schau noch einmal, was für ${L} = ${x2} herauskommt.` }, { text: 'Es braucht mindestens zehn Beispiele.', tipp: 'Wie viele Ausnahmen braucht es, damit «immer» falsch ist?' }, { text: 'Das kann man nicht entscheiden.', tipp: `Setze ${L} = ${x2} ein und schau, was herauskommt.` }]) }
  const besser = term('Term', `2${L}+1`, [[`2${L}`, 'Dieser Term gibt immer gerade Zahlen.'], [`${L}+1`, `Setze ${L} = 1 ein. Ist das Ergebnis ungerade?`], [`3${L}`, `Setze ${L} = 2 ein. Ist das Ergebnis ungerade?`], [`2${L}+2`, 'Zwei einzelne Plättchen bilden wieder ein Paar.'], [`3${L}+1`, `Setze ${L} = 1 ein. Ist das Ergebnis ungerade?`]], { bild: vielePaare(L, 1), geloest: vielePaare(L, 1, { titel: `2${L}+1` }), rede: 'Mach es besser.', text: `${L} Paare und ein einzelnes Plättchen: Schreibe den Term, der immer eine ungerade Zahl gibt.`, tipp: 'Beginne mit einer Zahl, die immer gerade ist. Ein Plättchen muss übrig bleiben.', hinweise: ['Welcher Term gibt immer gerade Zahlen?', 'Zähle zu den Paaren das einzelne Plättchen dazu.'], danach: `2${L}+1 ist immer ungerade.` })
  const drei: RaumAufgabe = { art: 'wahl', rede: `${w2} hat eine andere Behauptung.`, bild: planZeilen(`${w2}: «4${L} ist immer gerade.»`), text: `Hat ${w2} recht?`, tipp: '', hinweise: ['Kannst du die 4 Plättchen in Paare legen?', `Schreibe 4${L} als 2 ⋅ etwas.`], danach: `4${L} = 2 ⋅ 2${L}. Das sind lauter Paare.`,
    ...mische(r, [{ text: `Ja, 4${L} besteht aus lauter Paaren.`, tipp: '' }, { text: `Ja, denn für ${L} = 3 kommt 12 heraus.`, tipp: 'Ein Beispiel zeigt noch nicht, dass es immer so ist.' }, { text: `Nein, bei ungeradem ${L} ist es ungerade.`, tipp: `Setze ${L} = 1 und ${L} = 3 ein.` }, { text: `Nein, nur 2${L} ist gerade.`, tipp: 'Auch andere Terme können immer gerade Zahlen geben.' }]) }
  return { rede: `${wer} stellt eine Behauptung auf.`, bildText: 'Eine Behauptung über einen Term', lob: 'Merke dir: Ein einziges Gegenbeispiel zeigt, dass etwas nicht immer stimmt.',
    aufgaben: niveau === 'leicht' ? [probe, urteil, besser] : niveau === 'mittel' ? [probe, urteil, besser, drei]
      : [probe, urteil, drei, satz5(planZeilen(`${w2}: «6${L} ist immer gerade.»`), `Hat ${w2} recht? Begründe es in einem Satz.`, `Ja, weil sich 6 Plättchen in drei Paare legen lassen, besteht 6${L} aus lauter Paaren.`)] }
}

/* ---------- Niveau ---------- */
const STATIONEN_ZAHL: PlanL4[] = [
  { id: 'bg1', titel: 'Paare legen', bau: paare },
  { id: 'bg2', titel: 'Vor und zurück', bau: zurueck },
  { id: 'bg3', titel: 'Nachbarn und Reihen', bau: nachbarn },
  { id: 'bg4', titel: 'Stimmt das immer?', bau: stimmtZahl },
]
export const ZIEL_ZAHL5 = 'tv-7-1-zahlen'
export const MERKSATZ_ZAHL5 = '2n ist immer gerade, denn es sind lauter Paare. 2n+1 ist immer ungerade, denn eines bleibt übrig.'
export function begruendenNiveau(niveau: Niveau, kind: string, seeds: Seeds = {}): Schritt[] {
  const stationen = (plan: PlanL4[], lernziel: string): Station[] => plan.map((s) => ({ id: s.id, titel: s.titel, lernziel, raum: s.bau(zufall(hash(`${kind}|s3l5-${s.id}-${niveau}|${seeds[s.id] ?? 1}`)), niveau) }))
  return [
    { id: 'schritt-1', lernziel: ZIEL_ZAHL5, titel: 'Zahlen als Term', stationen: stationen(STATIONEN_ZAHL, ZIEL_ZAHL5), zusammenfassung: ['Gerade Zahlen schreibst du als 2n, ungerade als 2n+1.', 'Ein einziges Gegenbeispiel zeigt, dass etwas nicht immer stimmt.'] },
    { id: 'schritt-2', lernziel: ZIEL_SUMME5, titel: 'Gerade und ungerade', stationen: stationen(STATIONEN_SUMME5, ZIEL_SUMME5), zusammenfassung: ['Schreibe beide Zahlen als Term und fasse zusammen.', 'Lässt sich alles in Paare legen, ist das Ergebnis immer gerade.'] },
    { id: 'schritt-3', lernziel: ZIEL_ZIFFERN5, titel: 'Ziffern tauschen', stationen: stationen(STATIONEN_ZIFFERN5, ZIEL_ZIFFERN5), zusammenfassung: ['Eine Zahl mit den Ziffern a und b heisst 10a+b.', 'Mit getauschten Ziffern ist die Summe immer durch 11 teilbar.'] },
    ...(niveau === 'leicht' ? [] : [{ id: 'schritt-4', lernziel: ZIEL_QUADRAT5, titel: 'Quadratzahlen vergleichen', stationen: stationen(STATIONEN_QUADRAT5, ZIEL_QUADRAT5), zusammenfassung: ['Von n² zur nächsten Quadratzahl kommt 2n+1 dazu.', 'Zwei Streifen und eine Ecke zeigen, warum das immer stimmt.'] }]),
  ]
}

/* ═══════ Lernkontrolle: leicht eine Aufgabe pro Schritt, mittel und schwer zwei ═══════ */
export function kontrolleBegruenden(niveau: Niveau, kind: string, samen = 1, platz?: number, klasse?: string): KontrollAufgabe[] {
  const wurzel = platz !== undefined && klasse ? `klasse-${klasse}` : kind, p = platz ?? 0
  return [...kontrolleZahl(niveau, wurzel, samen, p), ...kontrolleSumme5(niveau, wurzel, samen, p), ...kontrolleZiffern5(niveau, wurzel, samen, p), ...(niveau === 'leicht' ? [] : kontrolleQuadrat5(niveau, wurzel, samen, p))]
}
function kontrolleZahl(niveau: Niveau, wurzel: string, samen: number, platz: number): KontrollAufgabe[] {
  const { nimm } = zieher('S3L5', wurzel, samen, platz), L = nimm(BUCHSTABEN), n = nimm(niveau === 'leicht' ? [11, 13, 14, 16, 17, 19] : [23, 26, 28, 31, 34, 37]), U = 2 * n + 1, k = nimm([3, 4, 5, 6, 7, 8]), rest = nimm([1, 2])
  const erste: KontrollAufgabe = { id: 'k1', station: 'bg1', lernziel: ZIEL_ZAHL5, titel: 'Gerade und ungerade', teile: [
    termTeil(`2${L} ist eine gerade Zahl. Schreibe die ungerade Zahl, die direkt danach kommt, als Term.`, nurTerm('Zahl', `2${L}+1`, [[`2${L}+2`, 'Diese Zahl ist wieder gerade.'], [`3${L}`, 'Es kommt eine feste Zahl dazu, kein Buchstabe.'], [`${L}+1`, `Gehe von 2${L} aus.`], [`2${L}−1`, 'Das ist die Zahl davor.']], 'Wie viel kommt bis zur nächsten Zahl dazu?', ['Welche Zahl kommt direkt nach 6?', 'Zähle zur geraden Zahl eins dazu.']), `Beginne mit 2${L}.`),
    zahlTeil(`Die Zahl ${U} ist ungerade, also gilt ${U} = 2${L}+1. Wie gross ist ${L}?`, `${L}:`, n, [[n + 1, 'Nimm zuerst 1 weg, bevor du halbierst.'], [2 * n, `Das ist 2${L}. Teile noch durch 2.`], [U - 2, 'Nimm nur 1 weg. Teile dann durch 2.']], ['Wie viele Paare kannst du aus so vielen Plättchen legen?', 'Nimm zuerst 1 weg. Teile dann durch 2.', `Rechne zuerst ${U} − 1.`]),
  ] }
  if (niveau === 'leicht') return [erste]
  return [erste, { id: 'k2', station: 'bg3', lernziel: ZIEL_ZAHL5, titel: 'Nachbarn und Reihen', teile: [
    termTeil(`Drei ungerade Zahlen folgen aufeinander. Die erste heisst 2${L}+1. Schreibe die dritte als Term.`, nurTerm('Zahl', `2${L}+5`, [[`2${L}+3`, 'Das ist erst die zweite Zahl.'], [`2${L}+4`, 'Diese Zahl ist gerade.'], [`6${L}+1`, 'Es kommt eine feste Zahl dazu, kein Buchstabe.'], [`2${L}+7`, 'Das ist eine zu weit.']], 'Von einer ungeraden Zahl zur nächsten sind es 2.', ['Schreibe zuerst drei ungerade Zahlen auf, zum Beispiel ab 7.', 'Von der ersten zur dritten gehst du zweimal um 2 weiter.']), 'Schreibe zuerst die zweite Zahl.'),
    termTeil(`Teilst du eine Zahl durch ${k}, bekommst du ${L} und den Rest ${rest}. Schreibe diese Zahl als Term.`, nurTerm('Zahl', `${k}${L}+${rest}`, [[`${k}${L}`, 'Der Rest fehlt noch.'], [`${k + rest}${L}`, 'Der Rest kommt nur einmal dazu.'], [`${L}+${k + rest}`, `Es sind ${L} ganze Reihen mit je ${k} Plättchen.`], [`${k}${L}−${rest}`, 'Der Rest kommt dazu.']], 'Schreibe zuerst die ganzen Reihen. Was kommt noch dazu?', ['Stell dir Reihen mit gleich vielen Plättchen vor.', 'Schreibe zuerst die ganzen Reihen und zähle dann den Rest dazu.']), `Beginne mit ${k} ⋅ ${L}.`),
  ] }]
}

/* Jeder Platz in der Klasse bekommt pro Station eine eigene Aufgabe (wie in den anderen Lektionen) */
const CACHE = new Map<string, Record<string, number[]>>()
export function seedsFuerPlatzBegruenden(niveau: Niveau, klasse: string, platz: number): Seeds {
  const ck = `${niveau}|${klasse}`
  let liste = CACHE.get(ck)
  if (!liste) {
    liste = {}
    const anfang = hash(`platzS3L5|${klasse}|${niveau}`) % 100000, kind = klassenKind(klasse), gesehen: Record<string, Set<string>> = {}
    const ids = begruendenNiveau(niveau, kind).flatMap((s) => s.stationen.map((st) => st.id))
    for (let i = 0; i < 900 && ids.some((id) => (liste![id]?.length ?? 0) < PLATZ_MAX); i++) {
      const samen = anfang + i + 1
      for (const s of begruendenNiveau(niveau, kind, Object.fromEntries(ids.map((id) => [id, samen])))) for (const st of s.stationen) {
        const g = (gesehen[st.id] ??= new Set()), l = (liste[st.id] ??= []), schluessel = JSON.stringify(st)
        if (l.length >= PLATZ_MAX || g.has(schluessel)) continue
        g.add(schluessel); l.push(samen)
      }
    }
    CACHE.set(ck, liste)
  }
  return Object.fromEntries(Object.entries(liste).map(([id, l]) => [id, l[platz % l.length]]))
}
