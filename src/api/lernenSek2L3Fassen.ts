/* 2. Sek, Lektion 3, Schritt 3: Zusammenfassen. Nur gleiche Buchstaben lassen sich zusammenzählen, und das Zeichen vor einem Teil gehört zu ihm.
   Bild dazu: türkise Stäbe der Länge a und orange Stäbe der Länge b. Alle Zahlen hängen vom Kind ab. */
import type { KontrollAufgabe } from './lernenL1'
import type { AufgabeTeil } from './types'
import { kombis, NAMEN, verschieden, type Niveau, type Zufall } from './lernenSek2Basis'
import { einsetzenZwei } from './lernenSek2L3Zwei'
import { ohneMarken, rechne } from './rechenZeilen'
import { hash, zufall } from './plaettchen'
import { leseZweiBuchstaben } from './termEingabe'
import type { TermAufgabe, TermStation } from './lernenSek2L3'

export type Stab = 'a' | 'b'
/** Stäbe hintereinander. weg: Nummern der Stäbe, die weggenommen werden */
export interface StabBild { art: 'staebe'; staebe: Stab[]; term?: string; wert?: string; weg?: number[] }
/** Felder für die Teile eines Terms. gelegt: Was in jedem Feld liegt */
export interface FelderBild { art: 'felder'; term: string; wert?: string; felder: string[]; gelegt?: string[][] }
/** Zahlenmauer, Reihen von unten nach oben. fehlt: Steine zum Ausfüllen als [Reihe, Platz] */
export interface MauerBild { art: 'mauer'; reihen: string[][]; fehlt: [number, number][]; term?: string; wert?: string }
/** Einen langen Term kurz schreiben */
export interface FasseFrage { richtig: string; lang: string }

/** Wie viele a, wie viele b und welche Zahl */
export type Abc = [number, number, number]
const TEIL = ['a', 'b', '']
/** Ein Teil mit Zeichen: «+4a», «−b», «+2» */
export const teilText = (k: number, v: string) => `${k < 0 ? '−' : '+'}${Math.abs(k) === 1 && v ? '' : Math.abs(k)}${v}`
export const ohnePlus = (t: string) => t.replace(/^\+/, '')
/** «3a−b+2» */
export const schreibe = (z: Abc) => ohnePlus(z.map((k, i) => (k ? teilText(k, TEIL[i]) : '')).join('')) || '0'
export type Teile = [number, 0 | 1 | 2][]
export const langer = (t: Teile) => ohnePlus(t.map(([k, i]) => teilText(k, TEIL[i])).join(''))
export const summe = (t: Teile): Abc => t.reduce<Abc>((s, [k, i]) => { const n: Abc = [...s]; n[i] += k; return n }, [0, 0, 0])
const abc = (term: string): Abc | null => { const z = leseZweiBuchstaben(term); return z && [z.a, z.b, z.c] }
const teileVon = (term: string) => term.toLowerCase().replace(/\s+/g, '').replace(/[-–—‐]/g, '−').match(/[+−]?[^+−]+/g) ?? []

export const VERSCHIEDEN = 'a und b sind verschiedene Zahlen. Zähle die a und die b einzeln.'
/** Rückmeldung zum kurzen Term. null: richtig. kurz: Der Wert stimmt, es geht aber kürzer (kein Fehler) */
export function fasseTipp(f: FasseFrage, eingabe: string): { text: string; kurz?: boolean } | null {
  const e = abc(eingabe), r = abc(f.richtig)!
  if (/(ab|ba|aa|bb)/i.test(eingabe.replace(/\s/g, ''))) return { text: VERSCHIEDEN }
  if (!e) return { text: 'Schreibe einen Term mit a und b, zum Beispiel a+b.' }
  if (e.every((x, i) => x === r[i])) return teileVon(eingabe).length === teileVon(f.richtig).length && !/\(/.test(eingabe) ? null : { text: 'Das stimmt. Schreibe es noch kürzer.', kurz: true }
  const i = r.findIndex((x, k) => x !== e[k]), was = ['a', 'b', 'die Zahl'][i]
  const alle = teileVon(f.lang).map((t) => abc(t)?.[i] ?? 0).filter(Boolean)
  if (alle.some((k) => k < 0)) {
    if (i === 2) return { text: 'Vor einer der Zahlen ohne Buchstaben steht ein Minus. Kommt sie dazu, oder geht sie weg?' }
    return { text: `Vor einem Teil mit ${was} steht ein Minus. Kommt er dazu, oder geht er weg?` }
  }
  if (i === 2) return { text: alle.length ? 'Zähle auch die Zahlen ohne Buchstaben zusammen.' : 'Hier kommt keine Zahl ohne Buchstaben vor.' }
  return { text: `Zähle die ${was} noch einmal. ${alle.some((k) => k === 1) ? `Ein ${was} ohne Zahl davor zählt auch.` : 'Lies jeden Teil einzeln.'}` }
}
const GLEICHE = 'Fasse nur gleiche Buchstaben zusammen.'
const fassen = (lang: string, richtig: string, mehr: Pick<TermAufgabe, 'bild'> & Partial<Pick<TermAufgabe, 'rede' | 'geloest' | 'text' | 'hinweise'>>): TermAufgabe => ({ art: 'term', frage: { richtig, lang }, text: 'Schreibe den Term so kurz wie möglich.', tipp: '', hinweise: ['Welche Teile gehören zusammen?', lang.includes('−') ? 'Das Zeichen vor einem Teil gehört dazu. Rechne zuerst alle a zusammen, dann alle b.' : 'Zähle zuerst alle a, dann alle b. Ein Buchstabe ohne Zahl davor zählt einmal.'], danach: `${lang} = ${richtig}`, ...mehr })

/* ═══════ Station 1: Stäbe ordnen (gleiche Stäbe wie die Theorie) ═══════ */
/** Gleiche Stäbe liegen nebeneinander */
export const istGeordnet = (l: Stab[]) => l.filter((x, i) => i > 0 && x !== l[i - 1]).length <= 1
export const stabTerm = (l: Stab[]) => l.join('+')
const viele = (p: number, q: number): Stab[] => [...Array<Stab>(p).fill('a'), ...Array<Stab>(q).fill('b')]
export const stabBild = (staebe: Stab[], mehr: Partial<StabBild> = {}): StabBild => ({ art: 'staebe', staebe, term: stabTerm(staebe), ...mehr })
export const geordnet = (l: Stab[]) => viele(l.filter((x) => x === 'a').length, l.filter((x) => x === 'b').length)
function staebe(r: Zufall, niveau: Niveau): TermStation {
  const max = niveau === 'leicht' ? 4 : 5
  /* Mindestens drei Wechsel, damit es etwas zu ordnen gibt */
  const wild = (p: number, q: number): Stab[] => { let l: Stab[]; do l = r.mischen(viele(p, q)); while (l.filter((x, i) => i > 0 && x !== l[i - 1]).length < 3); return l }
  const [p, q] = r.wahl(kombis([[2, 4], [2, 4]], (x, y) => x !== y && x + y <= 7)), [s, t] = r.wahl(kombis([[2, max], [2, max]], (x, y) => x !== y && x + y <= 8 && !(x === p && y === q)))
  const erste = wild(p, q), zweite = wild(s, t)
  const ordne = (l: Stab[], rede?: string): TermAufgabe => ({ art: 'schieben', rede, bild: stabBild(l), geloest: stabBild(geordnet(l)), text: 'Schiebe gleich lange Stäbe zusammen. Ziehe sie oder tippe zwei Stäbe an.', tipp: 'Es liegt noch ein anderer Stab dazwischen. Gleiche Stäbe gehören nebeneinander.', hinweise: ['Welche Stäbe sind gleich lang?', 'Schiebe zuerst alle Stäbe der Länge a zusammen.'], danach: `Jetzt liegen gleiche Stäbe nebeneinander: ${stabTerm(geordnet(l))}` })
  const kurz = (l: Stab[], mehr: Partial<StabBild> = {}, rede?: string): TermAufgabe => { const g = geordnet(l), e = schreibe([g.filter((x) => x === 'a').length, g.filter((x) => x === 'b').length, 0]); return fassen(stabTerm(g), e, { rede, bild: stabBild(g, mehr), geloest: stabBild(g, { ...mehr, term: e }), text: 'Wie lang sind alle Stäbe zusammen? Schreibe den kurzen Term.', hinweise: ['Wie viele Stäbe von jeder Sorte sind es?', 'Schreibe die Anzahl direkt vor den Buchstaben. Verschiedene Buchstaben verbindest du mit +.'] }) }
  const aufgaben: TermAufgabe[] = [ordne(erste), kurz(erste)]
  if (niveau === 'leicht') aufgaben.push(ordne(zweite, 'Das sind neue Stäbe. Wieder ist a länger als b.'), kurz(zweite))
  else {
    aufgaben.push(fassen(stabTerm(zweite), schreibe([s, t, 0]), { rede: 'Das sind neue Stäbe. Diesmal liegen sie durcheinander.', bild: stabBild(zweite), geloest: stabBild(geordnet(zweite), { term: schreibe([s, t, 0]) }), text: 'Schreibe den kurzen Term, ohne die Stäbe zu schieben.' }))
    const [c, d, w] = r.wahl(kombis([[3, 5], [2, 3], [1, 2]], (x, y, z) => x > z && !(x - z === y))), beide = niveau === 'schwer', lang = beide ? langer([[c, 0], [d, 1], [-w, 0], [-1, 1]]) : langer([[c, 0], [d, 1], [-w, 0]]), kurzT = schreibe([c - w, d - (beide ? 1 : 0), 0])
    const weg = [...Array.from({ length: w }, (_, i) => c - 1 - i), ...(beide ? [c + d - 1] : [])]
    aufgaben.push(fassen(lang, kurzT, { rede: 'Die gestrichelten Stäbe werden weggenommen. Im Term steht dafür ein Minus.', bild: stabBild(viele(c, d), { term: lang, weg }), geloest: stabBild(viele(c - w, d - (beide ? 1 : 0)), { term: kurzT }), text: 'Welche Länge bleibt übrig? Schreibe den kurzen Term.' }))
  }
  if (niveau === 'schwer') aufgaben.push({ art: 'satz', bild: stabBild(viele(p, q), { term: schreibe([p, q, 0]) }), text: `Warum kann man ${p}a und ${q}b nicht zu einem einzigen Teil zusammenfassen? Erkläre es mit den Stäben.`, tipp: '', hinweise: [], danach: '', muster: 'Die Stäbe a und b sind verschieden lang, darum muss ich sie getrennt zählen.' })
  return { rede: 'Das sind die Stäbe aus der Theorie. Die türkisen sind a lang, die orangen sind b lang.', bildText: 'Stäbe der Länge a und der Länge b liegen hintereinander', aufgaben, lob: niveau === 'leicht' ? 'Merke dir: Zähle gleiche Stäbe zusammen. a und b bleiben getrennt.' : 'Merke dir: a und b bleiben getrennt. Bei − nimmst du Stäbe weg.' }
}

/* ═══════ Station 2: Teile sortieren ═══════ */
/** Teile mit gemischten Zeichen. Jede Summe ist grösser als 0, bei schwer sind auch Zahlen dabei. Das erste Teil hat immer ein + und ein a */
function teile(r: Zufall, niveau: Niveau): Teile {
  const eins = (minus: boolean): [number, number] => { const [x, y] = r.wahl(kombis([[2, 6], [1, 4]], (u, v) => u > v + (minus ? 0 : -9))); return [x, minus ? -y : y] }
  const wo = niveau === 'leicht' ? [false, false] : r.mischen([true, niveau === 'schwer']), A = eins(wo[0]), B = eins(wo[1])
  const rest: Teile = [[A[1], 0], ...B.map((k): [number, 1] => [k, 1]), ...(niveau === 'schwer' ? eins(true).map((k): [number, 2] => [k, 2]) : [])]
  let l: Teile
  do l = [[A[0], 0], ...r.mischen(rest)]; while (l.some(([, i], k) => k > 0 && l[k - 1][1] === i))
  return l
}
function sortieren(r: Zufall, niveau: Niveau): TermStation {
  const felder = ['nur a', 'nur b', ...(niveau === 'schwer' ? ['nur Zahlen'] : [])]
  const paar = (t: Teile, rede?: string): TermAufgabe[] => {
    const lang = langer(t), kurz = schreibe(summe(t)), karten = t.map(([k, i]) => teilText(k, TEIL[i])), gelegt = felder.map((_, q) => karten.filter((_, k) => t[k][1] === q)), voll: FelderBild = { art: 'felder', term: lang, felder, gelegt }
    return [
      { art: 'sortieren', rede, karten, soll: t.map((x) => x[1]), bild: { art: 'felder', term: lang, felder }, geloest: voll, text: 'Ziehe jeden Teil mit seinem Zeichen in das passende Feld.', tipp: 'Schau, welcher Buchstabe in jedem Teil steht. Falsche Karten sind wieder frei.', hinweise: ['Welcher Buchstabe steht auf der Karte?', 'Das Zeichen ändert nichts daran, in welches Feld die Karte gehört.'], danach: 'Gleiche Teile liegen jetzt im gleichen Feld.' },
      fassen(lang, kurz, { bild: voll, geloest: { ...voll, term: kurz }, text: 'Fasse jedes Feld zusammen. Wie heisst der kurze Term?', hinweise: ['Rechne jedes Feld für sich aus.', niveau === 'leicht' ? 'Ein Buchstabe ohne Zahl davor zählt einmal.' : 'Steht vor einem Teil ein −, geht er weg.'] }),
    ]
  }
  const eins = teile(r, niveau); let zwei: Teile; do zwei = teile(r, niveau); while (langer(zwei) === langer(eins))
  const aufgaben = [...paar(eins), ...paar(zwei, 'Das ist ein neuer Term. Sortiere zuerst wieder die Teile.')]
  if (niveau === 'schwer') aufgaben.push({ art: 'satz', bild: { art: 'zeilen', term: '5a+2b−3a', wert: 'Teile getauscht', zeilen: ['= 5a−3a+2b'] }, text: 'Warum steht vor dem 3a immer noch ein −, obwohl es jetzt an einem anderen Platz steht? Erkläre es in einem Satz.', tipp: '', hinweise: [], danach: '', muster: 'Das Zeichen vor einem Teil gehört zu ihm, darum nimmt er es beim Umstellen mit.' })
  return { rede: 'Hier steht ein langer Term. Jeder Teil hat ein eigenes Zeichen, auch der erste.', bildText: 'Ein langer Term und Felder für seine Teile', aufgaben, lob: niveau === 'leicht' ? 'Merke dir: Sortiere zuerst, dann zählst du jedes Feld zusammen.' : 'Merke dir: Das Zeichen vor einem Teil gehört dazu und wandert mit.' }
}

/* ═══════ Station 3: Stimmt das? ═══════ */
export const wertVonTerm = (term: string, a: number, b: number) => rechne(ohneMarken(einsetzenZwei(term.replace(/ab/, 'a⋅b'), a, b)).replace(/ {2,}/g, ' '))
function stimmt(r: Zufall, niveau: Niveau): TermStation {
  const namen = r.mischen([...NAMEN])
  const [p, q, a, b] = r.wahl(kombis([[2, 5], [2, 5], [1, 4], [2, 5]], (w, x, y, z) => w !== x && y !== z && w * y + x * z !== (w + x) * y * z && (w + x) * y * z <= 100)), l1 = `${p}a+${q}b`, r1 = `${p + q}ab`
  const zahlen = (x: number, y: number) => `a = ${x} und b = ${y}`, behauptet = (wer: string, x: string, y: string, u: number, v: number) => `${wer} behauptet: ${x} = ${y}. Prüfe es mit ${zahlen(u, v)}.`
  const seiten = (x: string, y: string, u: number, v: number, rede?: string): TermAufgabe => {
    const w: [number, number] = [wertVonTerm(x, u, v), wertVonTerm(y, u, v)]
    return { art: 'seiten', rede, seiten: [x, y], richtig: w, bild: { art: 'zeilen', term: `${x} = ${y}`, wert: zahlen(u, v), zeilen: [] }, geloest: { art: 'zeilen', term: `${x} = ${y}`, wert: zahlen(u, v), zeilen: [`${x} gibt ${w[0]}`, `${y} gibt ${w[1]}`] }, text: 'Rechne beide Seiten aus.', tipp: 'Setze für jeden Buchstaben seine Zahl ein. Rechne zuerst ⋅, danach den Rest.', hinweise: ['Welche Zahl gehört zu a, welche zu b?', y.includes('ab') ? `Bei ${y} werden alle drei Zahlen miteinander multipliziert: die ${y.slice(0, -2)}, a und b.` : 'Rechne zuerst jedes ⋅ aus. Danach gehst du der Reihe nach vor.'], danach: `Auf der einen Seite sind es ${w[0]}, auf der anderen ${w[1]}.` }
  }
  const antworten = r.mischen<[string, string]>([
    ['Sie ist falsch. Die zwei Seiten geben nicht gleich viel.', ''], ['Sie stimmt. Die Zahlen waren nur schlecht gewählt.', 'Zwei gleiche Terme geben bei jeder Zahl gleich viel. War das hier so?'],
    ['Man weiss es noch nicht. Man muss noch mehr Zahlen probieren.', 'Wenn es bei einem Zahlenpaar nicht klappt, sind die Terme schon verschieden.'], ['Sie stimmt, wenn man a und b vertauscht.', 'Eine Behauptung über Terme muss für alle Zahlen stimmen, nicht nur für besondere.'],
  ])
  /* Zweite Behauptung: ein anderer typischer Fehler, danach verbessern */
  const [c, d, e, f, x, y] = r.wahl(kombis([[3, 6], [2, 5], [2, 4], [2, 5], [1, 4], [2, 5]], (g, h, i, k, u, v) => g > i && u !== v && !(u === a && v === b) && verschieden(g, h, i) && (niveau === 'schwer' || k === 2)))
  const teil: Teile = niveau === 'leicht' ? [[c, 0], [d, 1], [1, 0]] : niveau === 'mittel' ? [[c, 0], [d, 1], [-e, 0]] : [[c, 0], [d, 1], [-e, 0], [f, 2]]
  const falsch = niveau === 'leicht' ? schreibe([c, d, 0]) : niveau === 'mittel' ? schreibe([c + e, d, 0]) : schreibe([c - e, d + f, 0])
  const l2 = langer(teil), gut = schreibe(summe(teil))
  const aufgaben: TermAufgabe[] = [
    seiten(l1, r1, a, b),
    { art: 'wahl', bild: { art: 'zeilen', term: `${l1} = ${r1}`, wert: zahlen(a, b), zeilen: [`${l1} gibt ${wertVonTerm(l1, a, b)}`, `${r1} gibt ${wertVonTerm(r1, a, b)}`] }, text: 'Was weisst du jetzt über die Behauptung?', antworten: antworten.map((z) => z[0]), richtig: antworten.findIndex((z) => !z[1]), tipps: antworten.map((z) => z[1]), tipp: '', hinweise: ['Vergleiche die zwei Ergebnisse.', 'Gleiche Terme geben für alle Zahlen gleich viel.'], danach: `${l1} und ${r1} sind nicht gleich. ${l1} lässt sich nicht kürzer schreiben.` },
    seiten(l2, falsch, x, y, behauptet(namen[1], l2, falsch, x, y)),
    fassen(l2, gut, { bild: { art: 'zeilen', term: `${l2} = ?`, wert: 'richtig kürzen', zeilen: [] }, geloest: { art: 'zeilen', term: `${l2} = ${gut}`, wert: 'richtig gekürzt', zeilen: [] }, text: `Auch das war falsch. Fasse ${l2} richtig zusammen.` }),
  ]
  if (niveau === 'schwer') aufgaben.push({ art: 'satz', rede: 'Das ist noch einmal die erste Behauptung.', bild: { art: 'zeilen', term: `${l1} = ${r1}`, wert: 'falsch', zeilen: [] }, text: 'Warum reicht ein einziges Zahlenpaar, um zu zeigen, dass diese Behauptung falsch ist? Erkläre es in einem Satz.', tipp: '', hinweise: [], danach: '', muster: 'Gleiche Terme müssen für alle Zahlen gleich viel ergeben, und hier klappt es schon bei einem Zahlenpaar nicht.' })
  return { rede: behauptet(namen[0], l1, r1, a, b), bildText: 'Eine Behauptung mit zwei Termen', aufgaben, lob: 'Merke dir: Bist du unsicher, setze Zahlen ein und vergleiche beide Seiten.' }
}

/* ═══════ Station 4: Zahlenmauer mit Termen ═══════ */
const plus = (x: Abc, y: Abc): Abc => [x[0] + y[0], x[1] + y[1], x[2] + y[2]]
/** Schön zu schreiben: a kommt vor und hat ein +, oder es gibt nur +b */
const schoen = ([a, b, c]: Abc) => (a > 0 && Math.abs(b) < 10 && Math.abs(c) < 10) || (a === 0 && b > 0 && c === 0)
function mauer(r: Zufall, niveau: Niveau): TermStation {
  const alle = (kombis([[0, 4], niveau === 'leicht' ? [0, 3] : [0, 6], niveau === 'schwer' ? [0, 6] : [3, 3]], () => true) as Abc[]).map(([a, b, c]): Abc => [a, niveau === 'leicht' ? b : b - 3, c - 3]).filter(schoen)
  const baue = (): Abc[][] => {
    for (;;) {
      const u = [r.wahl(alle), r.wahl(alle), r.wahl(alle)], m = [plus(u[0], u[1]), plus(u[1], u[2])], o = plus(m[0], m[1])
      const gemischt = u.filter((x) => x[0] && x[1]).length, zahl = u.filter((x) => x[2]).length, minus = u.filter((x) => x[1] < 0).length
      if ([...m, o].every((x) => schoen(x) && x[0] && x[1]) && new Set(u.map(String)).size === 3 && gemischt >= 1 && gemischt <= 2 && (niveau === 'leicht' || minus === 1) && (niveau !== 'schwer' || (zahl >= 1 && zahl <= 2))) return [u, m, [o]]
    }
  }
  const stein = (w: Abc[][], fehlt: [number, number][], mehr: Partial<TermAufgabe>): TermAufgabe => {
    const reihen = w.map((x) => x.map(schreibe)), bild: MauerBild = { art: 'mauer', reihen, fehlt }
    return { art: 'mauer', bild, geloest: { ...bild, fehlt: [] }, text: 'Fülle die leeren Steine aus. Schreibe jeden Term so kurz wie möglich.', tipp: '', hinweise: ['Welche zwei Steine liegen direkt unter dem leeren Stein?', 'Zähle a mit a zusammen und b mit b.'], danach: `Der oberste Stein heisst ${reihen[2][0]}.`, ...mehr } as TermAufgabe
  }
  const w1 = baue(); let w2: Abc[][]; do w2 = baue(); while (String(w2[2]) === String(w1[2]))
  const hoch: [number, number][] = [[1, 0], [1, 1], [2, 0]]
  const rueck: [number, number][] = r.wahl([[[0, 0], [1, 1], [2, 0]], [[0, 2], [1, 0], [2, 0]]])
  const aufgaben: TermAufgabe[] = [stein(w1, hoch, {}), niveau === 'leicht' ? stein(w2, hoch, { rede: 'Das ist eine neue Mauer. Die Regel bleibt gleich.' }) : stein(w2, rueck, { rede: 'Bei dieser Mauer fehlt auch ein Stein in der untersten Reihe.', hinweise: ['Bei welchem leeren Stein kennst du schon zwei passende Steine?', 'Kennst du den Stein darüber, dann nimm den Nachbarstein davon weg.'] })]
  if (niveau !== 'leicht') {
    const m = r.mischen<[string, string]>([['Er wird um 2a grösser.', ''], ['Er wird um a grösser.', 'Der mittlere Stein trägt zwei Steine. Beide werden grösser.'], ['Er wird um 3a grösser.', 'Zähle nach: Wie viele Steine in der mittleren Reihe werden grösser?'], ['Er bleibt gleich.', 'Jeder Stein ist die Summe der zwei Steine darunter. Ändert sich dort etwas?']])
    const w: MauerBild = { art: 'mauer', reihen: w1.map((x) => x.map(schreibe)), fehlt: [] }
    aufgaben.push({ art: 'wahl', rede: 'Das ist noch einmal die erste Mauer. Der mittlere Stein in der untersten Reihe wird um a grösser.', bild: w, text: 'Was passiert mit dem obersten Stein?', antworten: m.map((z) => z[0]), richtig: m.findIndex((z) => !z[1]), tipps: m.map((z) => z[1]), tipp: '', hinweise: ['Welche Steine liegen auf dem mittleren Stein?', 'Verfolge das zusätzliche a von Reihe zu Reihe.'], danach: 'Der mittlere Stein zählt zweimal, darum wird der oberste um 2a grösser.' })
  }
  return { rede: 'Zwei Steine nebeneinander ergeben zusammen den Stein darüber.', bildText: 'Eine Zahlenmauer mit Termen, drei Steine in der untersten Reihe', aufgaben, lob: `Merke dir: ${GLEICHE}` }
}
/** Rückmeldung zu einem falschen Stein */
export function mauerTipp(b: MauerBild, [y, x]: [number, number], eingabe: string): { text: string; kurz?: boolean } | null {
  const lang = y ? `${b.reihen[y - 1][x]}+${b.reihen[y - 1][x + 1]}`.replace('+−', '−') : b.reihen[0][x], t = fasseTipp({ richtig: b.reihen[y][x], lang }, eingabe)
  if (!t || t.kurz || y) return t
  return /a und b/.test(t.text) ? t : { text: 'Zähle den neuen Stein und seinen Nachbarn zusammen. Es muss der Stein darüber herauskommen.' }
}

export const STATIONEN_3 = [
  { id: 'zf1', titel: 'Stäbe ordnen', bau: staebe },
  { id: 'zf2', titel: 'Teile sortieren', bau: sortieren },
  { id: 'zf3', titel: 'Stimmt das?', bau: stimmt },
  { id: 'zf4', titel: 'Zahlenmauer mit Termen', bau: mauer },
]
export const ZIEL_FASSEN = 'tv-7-2-zusammen'
export const merksatzFassen = (niveau: string) => (niveau === 'leicht' ? GLEICHE : `${GLEICHE} Das Zeichen vor einem Teil gehört dazu.`)
export const MERKE_3 = (niveau: Niveau) => [merksatzFassen(niveau), 'Ein Buchstabe ohne Zahl davor zählt einmal.']

/* ═══════ Lernkontrolle ═══════ */
export function kontrolleFassen(niveau: Niveau, wurzel: string, samen: number, platz: number): KontrollAufgabe[] {
  const r = zufall(hash(`${wurzel}|mischenS2L3c|${samen}`)), nr = hash(`${wurzel}#kontrolleS2L3c#${samen}`) + platz, nimm = (l: number[][]) => r.mischen(l)[nr % l.length]
  const fasse = (t: Teile): AufgabeTeil => {
    const lang = langer(t), s = summe(t), richtig = schreibe(s), alleA = t.filter((x) => x[1] === 0), betrag = summe(t.map(([k, i]) => [Math.abs(k), i]))
    const fehler: [string, string][] = [[`${s[0] + s[1]}ab`, VERSCHIEDEN], [schreibe([betrag[0], s[1], s[2]]), 'Vor einem Teil mit a steht ein Minus. Kommt er dazu, oder geht er weg?'], [schreibe([s[0], betrag[1], s[2]]), 'Vor einem Teil mit b steht ein Minus. Kommt er dazu, oder geht er weg?']]
    if (alleA.some(([k]) => k === 1)) fehler.push([schreibe([s[0] - 1, s[1], s[2]]), 'Ein a ohne Zahl davor zählt auch.'])
    return { frage: `Fasse zusammen: ${lang}`, art: 'term', richtig, etikett: 'Term:', hinweise: ['Welche Teile gehören zusammen?', merksatzFassen(niveau), `Beginne mit den Teilen, in denen a steht: ${alleA.map(([k]) => ohnePlus(teilText(k, 'a'))).join(' und ')}.`], fehler: fehler.filter(([x], i) => x !== richtig && fehler.findIndex((y) => y[0] === x) === i).map(([antwort, text]) => ({ antwort, text })) }
  }
  const [a, b, c, d] = nimm(kombis([[3, 9], [2, 7], [1, 6], [1, 6]], (w, x, y, z) => w > y && x > z && verschieden(w, x, y, z)))
  if (niveau === 'leicht') return [{ id: 'k5', station: 'zf1', lernziel: ZIEL_FASSEN, titel: 'Zusammenfassen', teile: [fasse([[a, 0], [b, 1], [1, 0]]), fasse([[c, 0], [d, 1], [b, 0], [a, 1]])] }]
  const [e, f, g, h] = nimm(kombis([[2, 9], [3, 9], [2, 6], [2, 8]], (w, x, y, z) => x > y && verschieden(w, x, y, z)))
  const teile5 = niveau === 'mittel' ? [fasse([[a, 0], [b, 1], [-c, 0], [d, 1]]), fasse([[e, 0], [f, 1], [h, 0], [-g, 1]])] : [fasse([[a, 0], [-d, 1], [e, 2], [-c, 0], [b, 1], [-1, 2]]), fasse([[e, 0], [f, 1], [-h, 2], [1, 0], [-g, 1]])]
  const [p, q, x, y] = nimm(kombis([[2, 5], [2, 5], [1, 4], [2, 5]], (u, v, w, z) => u !== v && w !== z && u * w + v * z !== (u + v) * w * z && (u + v) * w * z <= 100))
  const wer = NAMEN[(nr + 5) % NAMEN.length], l = `${p}a+${q}b`, m = `${p + q}ab`, wl = p * x + q * y, wm = (p + q) * x * y
  const seite = (frage: string, richtig: number, h: string[], fehler: [number, string][]): AufgabeTeil => ({ frage, art: 'zahl', richtig: String(richtig), etikett: 'Ergebnis:', hinweise: h, fehler: fehler.filter(([z], i) => z !== richtig && fehler.findIndex((u) => u[0] === z) === i).map(([z, text]) => ({ antwort: String(z), text })) })
  return [
    { id: 'k5', station: 'zf2', lernziel: ZIEL_FASSEN, titel: 'Zusammenfassen', teile: teile5 },
    { id: 'k6', station: 'zf3', lernziel: ZIEL_FASSEN, titel: 'Eine Behauptung prüfen', teile: [
      seite(`${wer} behauptet: ${l} = ${m}. Prüfe es mit a = ${x} und b = ${y}. Wie viel ergibt ${l}?`, wl, ['Welche Zahl gehört zu a, welche zu b?', 'Setze beide Zahlen ein. Rechne zuerst ⋅, dann +.', `Beginne mit ${p} ⋅ ${x}.`], [[p * y + q * x, 'Schau nochmals nach: Welche Zahl gehört zu a, welche zu b?'], [wm, `Das ist das Ergebnis von ${m}.`]]),
      seite(`${wer} behauptet: ${l} = ${m}. Prüfe es mit a = ${x} und b = ${y}. Wie viel ergibt ${m}?`, wm, [`In ${m} stecken drei Zahlen. Welche?`, `Die ${p + q}, a und b werden miteinander multipliziert.`, `Beginne mit ${p + q} ⋅ ${x}.`], [[wl, `Das ist das Ergebnis von ${l}.`], [(p + q) * (x + y), 'Zwischen a und b steht kein +. Du musst sie multiplizieren.'], [(p + q) * x, 'Das b fehlt noch.']]),
    ] },
  ]
}
