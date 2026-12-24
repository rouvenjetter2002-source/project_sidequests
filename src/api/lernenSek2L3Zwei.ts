/* 2. Sek, Lektion 3, Schritt 2: Zwei Buchstaben. Zwei Waren haben einen Preis, der noch nicht bekannt ist: a und b.
   Ein Buchstabe steht immer für den Preis (eine Zahl), nie für die Ware selbst. Alle Zahlen hängen vom Kind ab. */
import type { KontrollAufgabe, WareArt } from './lernenL1'
import type { AufgabeTeil } from './types'
import { fallen, kombis, verschieden, type Niveau, type Zufall } from './lernenSek2Basis'
import { ohneMarken, rechenZeilen, rechne, type RechenZeile } from './rechenZeilen'
import { hash, zufall } from './plaettchen'
import { leseZweiBuchstaben, termStimmt } from './termEingabe'
import type { TermAufgabe, TermStation } from './lernenSek2L3'

/** ein: «ein Heft», einen: «einen Stift», einem: «mit einem Stift», dativ: «mit 3 Heften» */
export interface KorbWare { bild: WareArt; ein: string; einen: string; einem: string; eins: string; viele: string; dativ: string }
export type Waren = [KorbWare, KorbWare]
/** Zwei Preisschilder und ein Korb. preise: was auf den Schildern steht. zusatz: Rabatt oder das Geld, mit dem man zahlt */
export interface KorbBild { art: 'korb'; waren: Waren; korb: [number, number]; preise?: [number | '?', number | '?']; term?: string; wert?: string; zusatz?: string; /** nur Schilder und Term */ ohneKorb?: boolean }
/** Sätze mit einem Platz für den passenden Term */
export interface SaetzeBild { art: 'saetze'; waren: Waren; schritte: string[]; terme?: string[] }

const W = (bild: WareArt, geschlecht: 'm' | 'n' | 'f', eins: string, viele: string, dativ = viele): KorbWare => ({ bild, eins, viele, dativ, einem: `${geschlecht === 'f' ? 'einer' : 'einem'} ${eins}`, ein: `${geschlecht === 'f' ? 'eine' : 'ein'} ${eins}`, einen: `${{ m: 'einen', n: 'ein', f: 'eine' }[geschlecht]} ${eins}` })
/** Die Waren der Theorie und der ersten Station */
export const HEFT_STIFT: Waren = [W('heft', 'n', 'Heft', 'Hefte', 'Heften'), W('stift', 'm', 'Stift', 'Stifte', 'Stiften')]
const GETRAENK = W('getraenk', 'n', 'Getränk', 'Getränke', 'Getränken')
const PAARE: Waren[] = [
  [W('kerze', 'f', 'Kerze', 'Kerzen'), W('poster', 'n', 'Poster', 'Poster', 'Postern')],
  [W('pizza', 'f', 'Pizza', 'Pizzas'), GETRAENK],
  [W('sandwich', 'n', 'Sandwich', 'Sandwiches'), GETRAENK],
  [W('ticket', 'n', 'Ticket', 'Tickets'), W('muetze', 'f', 'Mütze', 'Mützen')],
]
/** So viele Stück einer Sorte liegen höchstens im Korb und im Regal */
export const REGAL = 6
const gross = (t: string) => t[0].toUpperCase() + t.slice(1)
const stueck = (w: KorbWare, n: number) => (n === 1 ? w.einen : `${n} ${w.viele}`)
const beide = (w: Waren, p: number, q: number) => `${stueck(w[0], p)} und ${stueck(w[1], q)}`
const preisSatz = (w: Waren) => `${gross(w[0].ein)} kostet a Franken, ${w[1].ein} kostet b Franken.`
const mit = (k: number, x: string) => (k === 1 ? x : `${k}${x}`)
/** «3a+b». Liegt von einer Sorte nichts da, fällt ihr Teil weg */
export const korbTerm = (p: number, q: number) => [p ? mit(p, 'a') : '', q ? mit(q, 'b') : ''].filter(Boolean).join('+')
const korb = (waren: Waren, p: number, q: number, mehr: Partial<KorbBild> = {}): KorbBild => ({ art: 'korb', waren, korb: [p, q], ...mehr })
export const korbBild = korb

/** «3a+2b» für a = 4 und b = 5: «3 ⋅ [4] + 2 ⋅ [5]» */
export const einsetzenZwei = (term: string, a: number, b: number) => term.replace(/(\d)([ab(])/g, '$1⋅$2').replace(/a/g, `[${a}]`).replace(/b/g, `[${b}]`).replace(/([+−⋅])/g, ' $1 ')
const wertZwei = (term: string, a: number, b: number) => rechne(ohneMarken(einsetzenZwei(term, a, b)))
const VERTAUSCHT = 'Schau nochmals nach: Welche Zahl gehört zu a, welche zu b?'
type KetteMehr = Pick<TermAufgabe, 'bild'> & Partial<Pick<TermAufgabe, 'rede' | 'text' | 'geloest'>>
function kette(term: string, a: number, b: number, mehr: KetteMehr): TermAufgabe {
  const erste = einsetzenZwei(term, a, b), rechnung = ohneMarken(erste)
  const zeilen: RechenZeile[] = [{ text: erste, stufe: 'einsetzen' }, ...rechenZeilen(rechnung)]
  return { art: 'kette', start: term, zeilen, text: 'Setze die Preise ein und rechne Zeile für Zeile.', tipp: '', hinweise: ['Auf den Preisschildern steht, welche Zahl zu a und welche zu b gehört.', term.includes('(') ? 'Setze für jeden Buchstaben seine Zahl ein. Rechne dann zuerst die Klammer aus.' : 'Setze für jeden Buchstaben seine Zahl ein. Rechne dann zuerst ⋅.'], danach: `${rechnung} = ${rechne(rechnung)}`, ...mehr }
}

/* ---------- Einen Term selbst schreiben ---------- */
export interface TermFrage { richtig: string; waren: Waren; /** Tipp, wenn nur der Teil ohne Buchstaben fehlt oder falsch ist */ rest?: string }
/** Rückmeldung zu einem falschen Term. kurz: Der Term stimmt, geht aber kürzer (das zählt nicht als Fehler) */
export function termTipp(f: TermFrage, eingabe: string): { text: string; kurz?: boolean } {
  const e = leseZweiBuchstaben(eingabe), r = leseZweiBuchstaben(f.richtig)!, p = Math.abs(r.a), q = Math.abs(r.b), [x, y] = f.waren
  if (/\d*(ab|ba)/i.test(eingabe.replace(/\s/g, ''))) return { text: `a und b sind verschiedene Zahlen. Kannst du ${beide(f.waren, p, q)} mit einem einzigen Preis rechnen?` }
  if (!e || (!e.a && !e.b)) return { text: 'Schreibe einen Term mit a und b, zum Beispiel a+b.' }
  if (e.a === r.a && e.b === r.b && e.c === r.c) return { text: 'Das stimmt. Schreibe es noch kürzer.', kurz: true }
  if (p !== q && Math.abs(e.a) === q && Math.abs(e.b) === p) return { text: `Schau auf die Preisschilder: Welcher Buchstabe gehört zu den ${x.dativ}?` }
  if (Math.abs(e.a) !== p) return { text: `Schau noch einmal, wie viele ${x.viele} es sind.` }
  if (Math.abs(e.b) !== q) return { text: `Schau noch einmal, wie viele ${y.viele} es sind.` }
  return { text: f.rest ?? 'Hier kommt keine Zahl ohne Buchstaben vor.' }
}
const schreiben = (waren: Waren, richtig: string, text: string, mehr: Pick<TermAufgabe, 'bild' | 'danach'> & { rede?: string; geloest?: TermAufgabe['geloest']; rest?: string; hinweis?: string }): TermAufgabe => {
  const { rest, hinweis, ...x } = mehr
  return { art: 'term', frage: { richtig, waren, rest }, text, tipp: '', hinweise: ['Wie viele Stück liegen von jeder Sorte im Korb?', hinweis ?? 'Schreibe zuerst den Preis der einen Sorte, dann + und den Preis der anderen Sorte.'], ...x }
}

/* ═══════ Station 1: Der Einkaufskorb (gleiche Waren wie die Theorie) ═══════ */
function einkaufskorb(r: Zufall, niveau: Niveau): TermStation {
  const w = HEFT_STIFT, bis = niveau === 'leicht' ? 5 : REGAL, ab = niveau === 'leicht' ? 2 : 1
  const paar = (meide: number[][]) => r.wahl(kombis([[ab, bis], [ab, bis]], (x, y) => x !== y && !meide.some((m) => (m[0] === x && m[1] === y) || (m[0] === y && m[1] === x))))
  const eins = r.wahl(kombis([[2, 5], [2, 5]], (x, y) => x !== y)), zwei = paar([eins]), drei = paar([eins, zwei]), vier = paar([eins, zwei, drei])
  const legen = (z: number[], mehr: { live: boolean; rede?: string; text: string; term?: string }): TermAufgabe => {
    const t = korbTerm(z[0], z[1])
    return { art: 'legen', live: mehr.live, ziel: [z[0], z[1]], rede: mehr.rede, text: mehr.text, bild: korb(w, 0, 0, { term: mehr.term }), geloest: korb(w, z[0], z[1], { term: t }), tipp: '', hinweise: ['Zähle, was schon im Korb liegt.', mehr.live ? 'Vergleiche jede Sorte einzeln mit dem Auftrag.' : 'Die Zahl vor dem Buchstaben sagt, wie viele Stück es sind.'], danach: `${gross(beide(w, z[0], z[1]))} kosten zusammen ${t} Franken.` }
  }
  const verkehrt = niveau === 'schwer', ziel = verkehrt ? `${mit(drei[1], 'b')}+${mit(drei[0], 'a')}` : korbTerm(drei[0], drei[1])
  const aufgaben: TermAufgabe[] = [
    legen(eins, { live: true, text: `Lege ${beide(w, eins[0], eins[1])} in den Korb. Ziehe sie hinein oder tippe sie an.` }),
    schreiben(w, korbTerm(zwei[0], zwei[1]), 'Schreibe den Term für den Preis.', { rede: 'Das ist ein neuer Korb. Die Preise heissen immer noch a und b.', bild: korb(w, zwei[0], zwei[1]), geloest: korb(w, zwei[0], zwei[1], { term: korbTerm(zwei[0], zwei[1]) }), danach: `Der Korb kostet ${korbTerm(zwei[0], zwei[1])} Franken.` }),
    legen(drei, { live: false, rede: 'Jetzt ist es umgekehrt: Der Term ist da, aber der Korb ist noch leer.', text: `Fülle den Korb so, dass er ${ziel} Franken kostet.`, term: ziel }),
  ]
  if (niveau !== 'leicht') {
    const [p, q] = vier, t = korbTerm(p, q), k = r.int(3, 9), geld = r.wahl([50, 60, 80, 100])
    const rueck = `${geld}−${mit(p, 'a')}−${mit(q, 'b')}`
    aufgaben.push(niveau === 'mittel'
      ? schreiben(w, `${t}−${k}`, 'Schreibe den Term für den Preis mit Rabatt.', { rede: `Du bekommst ${k} Franken Rabatt. So viel musst du weniger zahlen.`, bild: korb(w, p, q, { zusatz: `Rabatt: ${k} Franken` }), geloest: korb(w, p, q, { zusatz: `Rabatt: ${k} Franken`, term: `${t}−${k}` }), rest: 'Der Rabatt fehlt noch, oder sein Zeichen stimmt nicht. Zahlst du mehr oder weniger?', hinweis: 'Schreibe zuerst den Preis ohne Rabatt. Was macht der Rabatt mit dem Preis?', danach: `Du zahlst ${t}−${k} Franken.` })
      : schreiben(w, rueck, 'Schreibe den Term für das Rückgeld.', { rede: `Du zahlst mit ${geld} Franken und bekommst Rückgeld.`, bild: korb(w, p, q, { zusatz: `Du gibst ${geld} Franken` }), geloest: korb(w, p, q, { zusatz: `Du gibst ${geld} Franken`, term: rueck }), rest: `Du gibst ${geld} Franken. Der Preis für beide Sorten geht davon weg.`, hinweis: 'Beginne mit dem Geld, das du gibst. Beide Sorten gehen davon weg.', danach: `Du bekommst ${rueck} Franken zurück.` }))
  }
  if (niveau === 'schwer') aufgaben.push({ art: 'satz', bild: korb(w, eins[0], eins[1], { term: korbTerm(eins[0], eins[1]) }), text: 'Warum braucht es hier zwei verschiedene Buchstaben? Erkläre es in einem Satz.', tipp: '', hinweise: [], danach: '', muster: 'Ein Heft und ein Stift kosten vielleicht nicht gleich viel, darum braucht jeder Preis seinen eigenen Buchstaben.' })
  return { rede: `Das sind die Hefte und Stifte aus der Theorie. ${preisSatz(w)}`, bildText: 'Zwei Preisschilder und ein Einkaufskorb', aufgaben, lob: 'Merke dir: a ist der Preis für ein Heft. Es ist nicht das Heft selbst.' }
}

/* ═══════ Station 2: Was bedeutet der Term? ═══════ */
function bedeutung(r: Zufall, niveau: Niveau, w: Waren): TermStation {
  const [x, y] = w
  const [p, q, k] = r.wahl(kombis([[2, 5], [2, 5], [2, 7]], (a, b, c) => verschieden(a, b, c))), rabatt = r.wahl([4, 5, 6, 8, 9].filter((z) => z !== p && z !== q)), geld = r.wahl([50, 60, 80, 100])
  type Paar = [satz: string, term: string, tipp: string]
  const nurA: Paar = [`Preis für ${stueck(x, p)}`, `${p}a`, `In ${p}a kommt b nicht vor. Passt das zum Satz?`]
  const nurB: Paar = [`Preis für ${stueck(y, q)}`, `${q}b`, `In ${q}b kommt a nicht vor. Passt das zum Satz?`]
  const summe: Paar = [`Preis für ${beide(w, p, q)}`, `${p}a+${q}b`, 'Dieser Term zählt nur zwei Preise zusammen. Kommt im Satz noch etwas anderes vor?']
  const mitRabatt: Paar = [`Preis für ${beide(w, p, q)} mit ${rabatt} Franken Rabatt`, `${p}a+${q}b−${rabatt}`, `In diesem Term gehen am Schluss ${rabatt} Franken weg. Was kann das sein?`]
  const rueckgeld: Paar = [`Rückgeld auf ${geld} Franken für ${beide(w, p, q)}`, `${geld}−${p}a−${q}b`, `Dieser Term beginnt mit ${geld} Franken. Was passiert mit diesem Geld?`]
  const teurer: Paar = [`So viel teurer sind ${stueck(y, q)} als ${x.ein}`, `${q}b−a`, 'Dieser Term zieht einen Preis vom anderen ab. Welcher Satz vergleicht zwei Preise?']
  const saecke: Paar = [`Preis für ${p} Pakete mit je ${x.einem} und ${q} ${y.dativ}`, `${p}(a+${q}b)`, 'Die Zahl vor der Klammer sagt, wie oft alles in der Klammer vorkommt.']
  const paare = { leicht: [nurA, nurB, summe], mittel: r.mischen([nurB, summe, mitRabatt, rueckgeld]), schwer: r.mischen([mitRabatt, rueckgeld, teurer, saecke]) }[niveau]
  const uebrig: [string, string] = niveau === 'leicht' ? [`${q}a+${p}b`, `Zähle nach: Wie viele ${x.viele} und wie viele ${y.viele} sind es im Satz?`] : [`${geld}−${p}a+${q}b`, 'Schau auf die Zeichen. Kommt hier ein Preis dazu, oder geht er weg?']
  const karten = r.mischen([...paare.map((z) => [z[1], z[2]]), uebrig]), leer: SaetzeBild = { art: 'saetze', waren: w, schritte: paare.map((z) => z[0]) }
  const wahl = (term: string, l: [string, string][], hinweise: string[], rede?: string): TermAufgabe => { const m = r.mischen(l); return { art: 'wahl', rede, bild: korb(w, 0, 0, { term, ohneKorb: true }), text: `Was bedeutet der Term ${term}?`, antworten: m.map((z) => z[0]), richtig: m.findIndex((z) => !z[1]), tipps: m.map((z) => z[1]), tipp: '', hinweise, danach: `${term} bedeutet: ${l[0][0]}` } }
  const aufgaben: TermAufgabe[] = [
    { art: 'ordnen', bild: leer, geloest: { ...leer, terme: paare.map((z) => z[1]) }, karten: karten.map((z) => z[0]), richtig: paare.map((z) => karten.findIndex((c) => c[0] === z[1])), tipps: karten.map((z) => z[1]), text: 'Lege zu jedem Satz den passenden Term.', tipp: '', hinweise: ['Lies den Satz genau. Welche Sorten kommen darin vor?', 'Die Zahl vor dem Buchstaben sagt, wie viele Stück es sind. Was weggeht, hat ein − davor.'], danach: 'Jeder Satz hat jetzt seinen Term.' },
    wahl(`${k}b`, [
      [`Das ist der Preis für ${stueck(y, k)}.`, ''], [`Das sind ${stueck(y, k)}.`, 'Der Buchstabe steht für einen Preis, nicht für die Ware selbst.'],
      [`Das ist der Preis für ${y.einen}. Das Stück kostet ${k} Franken.`, 'Den Preis für ein Stück kennst du noch nicht. Er heisst b.'], [`Das ist der Preis für ${stueck(x, k)}.`, `Schau auf die Preisschilder. Welcher Buchstabe gehört zu den ${x.dativ}?`],
    ], ['Was steht auf den Preisschildern?', 'Ein Buchstabe steht immer für eine Zahl. Welche Zahl ist es hier?'], 'Zu diesem Term gibt es vier Antworten. Nur eine stimmt.'),
  ]
  if (niveau === 'leicht') aufgaben.push(wahl(`a+${k}b`, [
    [`Das ist der Preis für ${beide(w, 1, k)}.`, ''], [`Das ist der Preis für ${beide(w, k, 1)}.`, `Bei welchem Buchstaben steht die ${k}?`],
    [`Das ist der Preis für ${beide(w, k, k)}.`, `Die ${k} steht nur bei einem Buchstaben.`], [`Das ist der Preis für ${stueck(y, k)}.`, 'Da steht noch ein a. Was kostet a Franken?'],
  ], ['Vor dem a steht keine Zahl. Was heisst das?', 'Schau jeden Buchstaben einzeln an. Wie viele Stück sind es?']))
  if (niveau === 'mittel') aufgaben.push(wahl('a−b', [
    [`So viel teurer ist ${x.ein} als ${y.ein}.`, ''], [`So viel teurer ist ${y.ein} als ${x.ein}.`, 'Welcher Preis steht vorne? Von ihm geht der andere weg.'],
    [`So viel kosten ${beide(w, 1, 1)} zusammen.`, 'Zusammenzählen schreibt man mit einem anderen Zeichen.'], [`So viel Rückgeld gibt es, wenn man ${x.einen} kauft.`, 'Beim Rückgeld steht vorne das Geld, das man gibt. Was steht hier vorne?'],
  ], ['Setze zwei Preise ein, zum Beispiel 9 und 4 Franken. Was sagt das Ergebnis?', 'Wer zwei Preise voneinander abzieht, vergleicht sie.'], `Beim nächsten Term kostet ${x.ein} mehr als ${y.ein}.`))
  if (niveau === 'schwer') aufgaben.push({ art: 'satz', rede: 'Jetzt erfindest du eine eigene Geschichte. Sie darf von etwas ganz anderem handeln.', bild: { art: 'zeilen', term: `${q}a+${p}b`, wert: 'deine Geschichte', zeilen: [] }, text: `Erfinde eine Geschichte zum Term ${q}a+${p}b. Schreibe auch, was a und b bedeuten.`, tipp: '', hinweise: [], danach: '', muster: `Ein Kind zahlt im Zoo a Franken Eintritt, eine erwachsene Person zahlt b Franken. ${q} Kinder und ${p} Erwachsene zahlen zusammen ${q}a+${p}b Franken.` })
  return { rede: preisSatz(w), bildText: 'Sätze mit einem Platz für den passenden Term', aufgaben, lob: 'Merke dir: Ein Buchstabe steht für einen Preis, also für eine Zahl.' }
}

/* ═══════ Station 3: Preise einsetzen ═══════ */
function einsetzen(r: Zufall, niveau: Niveau, w: Waren): TermStation {
  const [x, y] = w, max = { leicht: 8, mittel: 9, schwer: 12 }[niveau]
  const [p, q, a, b] = r.wahl(kombis([[1, 5], [1, 5], [2, max], [2, max]], (c, d, e, f) => verschieden(c, d, e, f) && c + d > 3 && Math.abs(e - f) > 1)), t = korbTerm(p, q)
  const S = wertZwei(t, a, b), V = wertZwei(t, b, a)
  const aufgaben: TermAufgabe[] = [
    kette(t, a, b, { bild: korb(w, p, q, { term: t, preise: [a, b] }) }),
    { art: 'zahl', rede: `Jetzt sind die Preise vertauscht: a = ${b} und b = ${a}. Im Korb liegt noch dasselbe.`, bild: korb(w, p, q, { term: t, preise: [b, a] }), vor: 'Der Korb kostet ', nach: ' Franken.', richtig: V, fallen: fallen(V, [[S, 'So viel hat der Korb vorher gekostet. Schau auf die neuen Preise.'], [(p + q) * (a + b), 'Jede Sorte hat ihren eigenen Preis. Rechne die zwei Sorten einzeln.'], [a + b, `Das ist der Preis für ${beide(w, 1, 1)}.`]]), text: `Wie viel ist ${t} jetzt?`, tipp: VERTAUSCHT, hinweise: ['Lies auf den Schildern die neuen Preise ab.', 'Setze für jeden Buchstaben seine Zahl ein. Rechne dann zuerst ⋅.'], danach: `${ohneMarken(einsetzenZwei(t, b, a))} = ${V}. Vorher waren es ${S} Franken.` },
  ]
  if (niveau === 'leicht') {
    const [viel, wenig] = p > q ? [x, y] : [y, x]
    const l = r.mischen<[string, string]>([[`Es liegen mehr ${viel.viele} als ${wenig.viele} im Korb.`, ''], ['Im Korb liegt jetzt etwas anderes.', 'Vergleiche die Körbe. Hat sich im Korb etwas verändert?'], ['Die zwei Preise geben zusammen nicht mehr gleich viel.', `Prüfe es: ${a} + ${b} und ${b} + ${a}.`], ['Beim + kommt es auf die Reihenfolge an.', `Prüfe es: Gibt ${a} + ${b} etwas anderes als ${b} + ${a}?`]])
    aufgaben.push({ art: 'wahl', bild: korb(w, p, q, { term: t, preise: [b, a] }), text: `Vorher kostete der Korb ${S} Franken, jetzt sind es ${V}. Warum ist das nicht gleich viel?`, antworten: l.map((z) => z[0]), richtig: l.findIndex((z) => !z[1]), tipps: l.map((z) => z[1]), tipp: '', hinweise: ['Welcher Preis zählt öfter, a oder b?', 'Zähle, was im Korb liegt.'], danach: `Es liegen mehr ${viel.viele} im Korb. Darum zählt dieser Preis öfter.` })
  } else {
    const [g, h] = r.wahl(kombis([[2, 5], [2, 5]], (c, d) => c !== d)), PROBE = 'Setze für a und b zwei Zahlen ein und vertausche sie dann. Kommt gleich viel heraus?'
    const l = r.mischen<[string, string]>([[`${g}a+${g}b`, ''], [`${g}a+${h}b`, PROBE], [`${g}a−${g}b`, `${PROBE} Achte auf das Zeichen.`], [`a+${h}b`, PROBE]])
    aufgaben.push({ art: 'wahl', rede: 'Manchmal darf man die zwei Preise vertauschen, und der Betrag bleibt gleich.', bild: { art: 'zeilen', term: 'a und b vertauschen', wert: 'gleicher Betrag', zeilen: [] }, text: 'Bei welchem Term bleibt der Betrag immer gleich, wenn man a und b vertauscht?', antworten: l.map((z) => z[0]), richtig: l.findIndex((z) => !z[1]), tipps: l.map((z) => z[1]), tipp: '', hinweise: ['Warum war der Betrag vorher nicht gleich?', 'Wie oft muss jeder Preis vorkommen, damit es keine Rolle spielt?'], danach: `Bei ${g}a+${g}b kommen beide Preise gleich oft vor.` })
    const [c, d, e, f] = r.wahl(kombis([[2, 5], [2, 5], [3, max], [3, max]], (m, n, o, s) => verschieden(m, n, o, s) && m * o + n * s < 50 && !(o === a && s === b)))
    if (niveau === 'mittel') aufgaben.push(kette(`50−${c}a−${d}b`, e, f, { rede: `Du kaufst ${beide(w, c, d)} und zahlst mit 50 Franken. Der Term gibt das Rückgeld an.`, bild: korb(w, c, d, { term: `50−${c}a−${d}b`, preise: [e, f], zusatz: 'Du gibst 50 Franken' }) }))
    else {
      const [m, n, o, s] = r.wahl(kombis([[2, 4], [2, 4], [2, 9], [3, 9]], (g1, g2, g3, g4) => verschieden(g1, g2, g3, g4) && g1 * (g2 * g3 + g4) < 100)), k = `${m}(${n}a+b)`
      aufgaben.push(
        kette(`100−${c}a−${d}b`, e, f, { rede: `Du kaufst ${beide(w, c, d)} und zahlst mit 100 Franken. Der Term gibt das Rückgeld an.`, bild: korb(w, c, d, { term: `100−${c}a−${d}b`, preise: [e, f], zusatz: 'Du gibst 100 Franken' }) }),
        kette(k, o, s, { rede: `${gross(stueck(x, n))} und ${y.ein} sind in einem Paket. Du kaufst ${m} gleiche Pakete.`, bild: korb(w, n, 1, { term: k, preise: [o, s], zusatz: `${m} gleiche Pakete` }) }),
      )
    }
  }
  return { rede: 'Jetzt stehen die Preise auf den Schildern. Du kannst ausrechnen, wie viel der Korb kostet.', bildText: 'Zwei Preisschilder mit Preisen und ein Einkaufskorb', aufgaben, lob: 'Merke dir: Jeder Buchstabe steht für eine eigene Zahl. Vertauschst du sie, ändert sich meistens das Ergebnis.' }
}

/* ═══════ Station 4: Gleicher Betrag, andere Preise ═══════ */
/** Alle Preise in ganzen Franken (ab 1), mit denen der Korb den Betrag kostet */
export const preisLoesungen = (p: number, q: number, betrag: number): [number, number][] => kombis([[1, Math.floor(betrag / p)], [1, Math.floor(betrag / q)]], (a, b) => p * a + q * b === betrag) as [number, number][]
export const PREIS_MAX = 20
/** Rückmeldung mit der Rechnung zu den eingestellten Preisen */
export const preisTipp = (p: number, q: number, betrag: number, [a, b]: [number, number]) => { const s = p * a + q * b; return `So kostet alles ${s} Franken: ${p} ⋅ ${a} + ${q} ⋅ ${b} = ${s}. Das ist zu ${s > betrag ? 'viel' : 'wenig'}.` }
function andererPreis(r: Zufall, niveau: Niveau, w: Waren): TermStation {
  const [x, y] = w, viele = { leicht: [3, 4], mittel: [3, 5], schwer: [4, 6] }[niveau]
  const [p, q, S] = r.wahl(kombis([[2, 5], [2, 5], [12, { leicht: 30, mittel: 40, schwer: 60 }[niveau]]], (a, b, s) => ['2 3', '3 2', '2 5', '5 2', '3 4', '4 3', '3 5', '5 3'].includes(`${a} ${b}`) && preisLoesungen(a, b, s).length >= viele[0] && preisLoesungen(a, b, s).length <= viele[1] && preisLoesungen(a, b, s).every((v) => Math.max(...v) <= 15)))
  const l = preisLoesungen(p, q, S), [a, b] = r.wahl(l), t = korbTerm(p, q), bild = korb(w, p, q, { term: `${t} = ${S}` })
  const suche = { betrag: S, live: niveau === 'leicht', bild, tipp: '', hinweise: [`Nimm zuerst einen kleinen Preis für ${x.einen}. Wie viel Geld bleibt für die ${y.viele}?`, `Der Rest muss sich gleichmässig auf ${q} ${y.viele} verteilen lassen.`], danach: '' }
  const aufgaben: TermAufgabe[] = [
    { art: 'preise', ...suche, text: 'Stelle zwei Preise ein, die passen.' },
    { art: 'preise', ...suche, anders: true, rede: `Es gibt noch andere Preise. Wieder kosten ${beide(w, p, q)} zusammen ${S} Franken.`, text: 'Finde zwei andere Preise, die auch passen.' },
    { art: 'zahl', rede: `Alles zusammen kostet weiterhin ${S} Franken. Jetzt kennst du einen der zwei Preise.`, bild: { ...bild, preise: [a, '?'] }, geloest: { ...bild, preise: [a, b] }, vor: `${gross(y.ein)} kostet `, nach: ' Franken.', richtig: b, fallen: fallen(b, [[S - p * a, `So viel kosten alle ${y.viele} zusammen.`], [S - a, `Es sind ${p} ${x.viele}, nicht nur ${x.ein}.`]]), text: `${gross(x.ein)} kostet ${a} Franken. Wie viel kostet dann ${y.ein}?`, tipp: `Rechne zuerst aus, wie viel die ${x.viele} zusammen kosten.`, hinweise: [`Wie viel kosten die ${x.viele} zusammen?`, `Zieh das vom ganzen Betrag ab. Der Rest ist für die ${y.viele}.`], danach: `${p} ⋅ ${a} + ${q} ⋅ ${b} = ${S}. Das stimmt.` },
  ]
  if (niveau !== 'leicht') {
    const z = (n: number) => `${n} Franken`, m = r.mischen<[string, string]>([[`${gross(y.ein)} kostet ${z(p)} weniger.`, ''], [`${gross(y.ein)} kostet ${z(q)} weniger.`, `Rechne nach: Wie viel mehr kosten dann alle ${x.viele} zusammen?`], [`${gross(y.ein)} kostet ${z(p)} mehr.`, 'Dann würde beides teurer. Bleibt der Betrag so gleich?'], [`${gross(y.ein)} kostet gleich viel wie vorher.`, `Dann kosten nur die ${x.viele} mehr. Bleibt der Betrag so gleich?`]])
    aufgaben.push({ art: 'wahl', rede: `${gross(x.ein)} wird jetzt ${q} Franken teurer. Der ganze Betrag soll gleich bleiben.`, bild, text: `Was passiert mit dem Preis für ${y.einen}?`, antworten: m.map((v) => v[0]), richtig: m.findIndex((v) => !v[1]), tipps: m.map((v) => v[1]), tipp: '', hinweise: [`Wie viel mehr kosten alle ${x.viele} zusammen?`, `So viel müssen die ${y.viele} zusammen weniger kosten.`], danach: `${gross(y.ein)} kostet ${z(p)} weniger. ${p} ⋅ ${q} Franken kommen dazu, und ${q} ⋅ ${p} Franken gehen weg.` })
  }
  if (niveau === 'schwer') aufgaben.push(
    { art: 'zahl', bild, vor: 'Es gibt ', nach: ' Lösungen.', richtig: l.length, fallen: {}, rede: 'Alle Preise sind ganze Franken. Nichts ist gratis, jeder Preis ist also mindestens 1 Franken.', text: 'Wie viele verschiedene Lösungen gibt es im Ganzen?', tipp: 'Gehe der Reihe nach vor, damit du keine Lösung vergisst und keine doppelt zählst.', hinweise: ['Kannst du aus einer Lösung die nächste machen?', `Beginne mit dem kleinsten Preis für ${x.einen} und erhöhe ihn Schritt für Schritt.`], danach: `Es sind ${l.length} Lösungen: ${l.map((v) => v.join(' und ')).join(', ')}.` },
    { art: 'satz', bild, text: 'Warum passen hier mehrere Preise? Erkläre es in einem Satz.', tipp: '', hinweise: [], danach: '', muster: `Wenn ${x.ein} teurer wird, kann ${y.ein} billiger werden, und der Betrag bleibt gleich.` },
  )
  return { rede: `${gross(beide(w, p, q))} kosten zusammen ${S} Franken. Die einzelnen Preise kennst du nicht.`, bildText: 'Zwei Preisschilder zum Einstellen und ein Einkaufskorb', aufgaben, lob: 'Merke dir: Bei zwei Buchstaben kann es mehrere passende Zahlenpaare geben.' }
}

/** Jede Station hat andere Waren als die davor */
const mitWaren = (paare: number[], bau: (r: Zufall, n: Niveau, w: Waren) => TermStation) => (r: Zufall, n: Niveau) => bau(r, n, PAARE[r.wahl(paare)])
export const STATIONEN_2 = [
  { id: 'zb1', titel: 'Der Einkaufskorb', bau: einkaufskorb },
  { id: 'zb2', titel: 'Was bedeutet der Term?', bau: mitWaren([0, 3], bedeutung) },
  { id: 'zb3', titel: 'Preise einsetzen', bau: mitWaren([1], einsetzen) },
  { id: 'zb4', titel: 'Gleicher Betrag, andere Preise', bau: mitWaren([0, 2], andererPreis) },
]
export const ZIEL_ZWEI = 'tv-7-2-einsetzen'
export const MERKSATZ_ZWEI = 'Jeder Buchstabe steht für eine eigene Zahl. Setze für jeden Buchstaben seine Zahl ein.'
export const MERKE_2 = [MERKSATZ_ZWEI, 'Ein Buchstabe ist ein Preis, nicht die Ware selbst.']

/* ═══════ Lernkontrolle ═══════ */
export function kontrolleZwei(niveau: Niveau, wurzel: string, samen: number, platz: number): KontrollAufgabe[] {
  const r = zufall(hash(`${wurzel}|mischenS2L3b|${samen}`)), nr = hash(`${wurzel}#kontrolleS2L3b#${samen}`) + platz, nimm = (l: number[][]) => r.mischen(l)[nr % l.length]
  const w = [HEFT_STIFT, ...PAARE][nr % 5], [x, y] = w
  const term = (p: number, q: number, richtig: string, frage: string, fehler: [string, string][], h: string[]): AufgabeTeil => ({ frage, art: 'term', richtig, etikett: 'Term:', hinweise: h, fehler: [[`${p + q}ab`, `a und b sind verschiedene Zahlen. Kannst du ${beide(w, p, q)} mit einem einzigen Preis rechnen?`], ...fehler].filter(([t]) => !termStimmt(t, richtig)).map(([antwort, text]) => ({ antwort, text })) })
  const wert = (t: string, a: number, b: number, extra: [number, string][] = []): AufgabeTeil => {
    const z = wertZwei(t, a, b), l: [number, string][] = [[wertZwei(t, b, a), VERTAUSCHT], ...extra]
    return { frage: `Berechne ${t} für a = ${a} und b = ${b}.`, art: 'zahl', richtig: String(z), etikett: 'Ergebnis:', hinweise: ['Welche Zahl gehört zu a, welche zu b?', t.includes('(') ? 'Setze beide Zahlen ein. Rechne zuerst die Klammer, dann ⋅, dann + und −.' : 'Setze beide Zahlen ein. Rechne zuerst ⋅, dann + und −.', `Beginne mit ${ohneMarken(einsetzenZwei(t, a, b)).match(/\d+ ⋅ \d+/)![0]}.`], fehler: l.filter(([v], i) => v > 0 && v !== z && l.findIndex((u) => u[0] === v) === i).map(([v, text]) => ({ antwort: String(v), text })) }
  }
  const [p, q] = nimm(kombis([[2, niveau === 'leicht' ? 6 : 9], [2, niveau === 'leicht' ? 6 : 9]], (a, b) => a !== b)), WELCHER = `Welcher Buchstabe gehört zu den ${x.dativ}, welcher zu den ${y.dativ}?`
  const preis = term(p, q, `${p}a+${q}b`, `${preisSatz(w)} Du kaufst ${beide(w, p, q)}. Wie heisst der Term für den Preis?`, [[`${q}a+${p}b`, WELCHER], ['a+b', `Das ist der Preis für ${beide(w, 1, 1)}.`]], [WELCHER, 'Schreibe für jede Sorte die Anzahl vor ihren Buchstaben.', `Die ${x.viele} kosten zusammen ${p}a Franken.`])
  const max = { leicht: 7, mittel: 9, schwer: 12 }[niveau]
  const [c, d, a, b] = nimm(kombis([[2, 6], [2, 6], [2, max], [2, max]], (m, n, o, s) => verschieden(m, n, o, s))), t1 = `${c}a+${d}b`
  const rechnen = wert(t1, a, b, [[(c + d) * (a + b), 'Jeder Buchstabe hat seine eigene Zahl. Rechne die zwei Teile einzeln.'], [c * a, 'Das ist erst der erste Teil.'], [a + b, `Achte auf die Zahlen vor den Buchstaben: ${c}a und ${d}b.`]])
  if (niveau === 'leicht') return [{ id: 'k3', station: 'zb1', lernziel: ZIEL_ZWEI, titel: 'Zwei Buchstaben', teile: [preis, rechnen] }]
  const [e, f, g] = nimm(kombis([[2, 6], [2, 6], [3, 9]], (m, n, o) => verschieden(m, n, o) && !(m === p && n === q))), geld = [50, 60, 80, 100][nr % 4]
  const kauf = `${preisSatz(w)} Du kaufst ${beide(w, e, f)}`
  const anders = niveau === 'mittel'
    ? term(e, f, `${e}a+${f}b−${g}`, `${kauf} und bekommst ${g} Franken Rabatt. Wie heisst der Term für den Preis, den du zahlst?`, [[`${e}a+${f}b+${g}`, 'Mit Rabatt zahlst du nicht mehr. Prüfe das letzte Zeichen.'], [`${e}a+${f}b`, 'Der Rabatt fehlt noch.'], [`${f}a+${e}b−${g}`, WELCHER]], [WELCHER, 'Schreibe zuerst den Preis ohne Rabatt. Zieh dann den Rabatt ab.', `Die ${x.viele} kosten zusammen ${e}a Franken.`])
    : term(e, f, `${geld}−${e}a−${f}b`, `${kauf} und zahlst mit ${geld} Franken. Wie heisst der Term für das Rückgeld?`, [[`${geld}−${e}a+${f}b`, `Auch die ${y.viele} musst du zahlen. Prüfe das Zeichen davor.`], [`${e}a+${f}b`, 'Das ist der Preis. Gesucht ist das Rückgeld.'], [`${geld}−${f}a−${e}b`, WELCHER]], ['Womit beginnst du, wenn du Rückgeld ausrechnest?', 'Beginne mit dem Geld, das du gibst. Beide Sorten gehen davon weg.', `Die ${x.viele} kosten zusammen ${e}a Franken.`])
  const [m, n, o, s] = nimm(kombis([[2, 5], [2, 5], [2, 9], [2, 9]], (g1, g2, g3, g4) => verschieden(g1, g2, g3, g4) && (niveau === 'mittel' ? g1 * g3 > g2 * g4 && g1 * g4 > g2 * g3 : g1 * (g2 * g3 + g4) < 120)))
  const zweite = niveau === 'mittel' ? wert(`${m}a−${n}b`, o, s, [[m * o + n * s, 'Zwischen den zwei Teilen steht ein −.'], [m * o, 'Das ist erst der erste Teil.']]) : wert(`${m}(${n}a+b)`, o, s, [[m * n * o + s, 'Die Zahl vor der Klammer gilt für die ganze Klammer.'], [n * o + s, 'Das ist erst die Klammer.']])
  return [{ id: 'k3', station: 'zb1', lernziel: ZIEL_ZWEI, titel: 'Terme mit zwei Buchstaben schreiben', teile: [preis, anders] }, { id: 'k4', station: 'zb3', lernziel: ZIEL_ZWEI, titel: 'Zwei Zahlen einsetzen', teile: [rechnen, zweite] }]
}
