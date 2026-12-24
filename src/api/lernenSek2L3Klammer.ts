/* 2. Sek, Lektion 3, Schritt 4 (mittel und schwer): Klammern mit zwei Buchstaben. Die Zahl vor der Klammer gilt für jeden Teil, ein Minus davor dreht jedes Zeichen.
   Bilder dazu: Packungen mit Stäben der Länge a und b, und Geld mit Preis und Rabatt. Alle Zahlen hängen vom Kind ab. */
import type { KontrollAufgabe } from './lernenL1'
import type { AufgabeTeil } from './types'
import { kombis, NAMEN, verschieden, type Niveau, type Zufall } from './lernenSek2Basis'
import { langer, ohnePlus, schreibe, summe, teilText, VERSCHIEDEN, wertVonTerm, type Abc, type Stab, type Teile } from './lernenSek2L3Fassen'
import { hash, zufall } from './plaettchen'
import { leseZweiBuchstaben } from './termEingabe'
import type { TermAufgabe, TermStation } from './lernenSek2L3'

/** Packungen mit Stäben. zu: geschlossen, mit Aufschrift. aus: Alles ist ausgepackt und nach Sorten gelegt. lose: Stäbe daneben. geld: statt der Packungen drei Schilder (Geld, Preis, Rabatt) */
export interface PackungBild { art: 'packungen'; anzahl: number; innen: Stab[]; term?: string; wert?: string; zu?: boolean; aus?: boolean; lose?: Stab[]; geld?: GeldSchilder }
export type GeldSchilder = [string, string][]
/** Zwischen den Teilen steht je ein Zeichen zum Einstellen. zeichen: fertig eingestellt */
export interface DreherBild { art: 'dreher'; term: string; teile: string[]; zeichen?: string[]; wert?: string; geld?: GeldSchilder }
/** Terme mit Klammer und je ein Platz für den passenden Term ohne Klammer */
export interface PaareBild { art: 'paare'; schritte: string[]; terme?: string[]; wert?: undefined }

/** Ein Stück eines Terms: k ⋅ (Inhalt), oder ohne Klammer */
export interface Block { k: number; z: Abc; kl: boolean }
const lose = (a: number, b = 0, c = 0): Block => ({ k: 1, z: [a, b, c], kl: false })
const kl = (k: number, a: number, b: number): Block => ({ k, z: [a, b, 0], kl: true })
const teile = (l: Block[]): Teile => l.flatMap((b) => b.z.map((x, i): [number, 0 | 1 | 2] => [x * b.k, i as 0 | 1 | 2]).filter(([x]) => x))
/** «2(2a+b)−(a−b)» */
export const klammerTerm = (l: Block[]) => ohnePlus(l.map((b) => (b.kl ? `${b.k < 0 ? '−' : '+'}${Math.abs(b.k) === 1 ? '' : Math.abs(b.k)}(${schreibe(b.z)})` : b.z.map((x, i) => (x ? teilText(x, ['a', 'b', ''][i]) : '')).join(''))).join(''))
/** Ohne Klammern, noch nicht zusammengefasst */
export const aufgeloest = (l: Block[]) => langer(teile(l))
export const kurzTerm = (l: Block[]) => schreibe(summe(teile(l)))

/** Klammern auflösen. stufe «auf»: nur auflösen, «kurz»: auch zusammenfassen */
export interface KlammerFrage { richtig: string; klammer: Block[]; stufe: 'auf' | 'kurz'; packung?: boolean }
const JEDER = 'Die Zahl vor der Klammer gilt für jeden Teil in der Klammer, auch für den zweiten.'
const ZWEITES = 'Das Minus steht vor der ganzen Klammer. Was passiert mit dem zweiten Zeichen?'
const DAVOR = 'Vor der Klammer steht ein Minus. Kommt der Inhalt dazu, oder geht er weg?'
/** Typische Fehler: Was kommt heraus, wenn eine Klammer falsch aufgelöst wird? */
export function klammerFehler(l: Block[], packung = false): { summe: Abc; text: string }[] {
  const mit = (i: number, z: Abc) => summe(teile(l.map((b, k) => (k === i ? { k: 1, z, kl: false } : b))))
  return l.flatMap((b, i) => {
    if (!b.kl) return []
    const [a, c] = b.z, v = Math.sign(b.k)
    return [
      ...(Math.abs(b.k) > 1 ? [{ summe: mit(i, [b.k * a, v * c, 0]), text: packung ? 'In jeder Packung liegen auch Stäbe der Länge b. Wie viele Packungen sind es?' : JEDER }] : []),
      ...(b.k < 0 ? [{ summe: mit(i, [b.k * a, -b.k * c, 0]), text: ZWEITES }, { summe: mit(i, [-b.k * a, -b.k * c, 0]), text: DAVOR }] : []),
    ]
  })
}
const gleich = (x: Abc, y: Abc) => x.every((v, i) => v === y[i])
/** Rückmeldung zum Term ohne Klammern. null: richtig. kurz: Der Wert stimmt schon (kein Fehler) */
export function klammerTipp(f: KlammerFrage, eingabe: string): { text: string; kurz?: boolean } | null {
  const t = eingabe.replace(/\s/g, ''), e = leseZweiBuchstaben(eingabe), r = summe(teile(f.klammer))
  if (/(ab|ba|aa|bb)/i.test(t)) return { text: VERSCHIEDEN }
  if (!e) return { text: 'Schreibe einen Term mit a und b, zum Beispiel a+b.' }
  const z: Abc = [e.a, e.b, e.c]
  if (gleich(z, r)) {
    if (t.includes('(')) return { text: 'Schreibe den Term ohne Klammer.', kurz: true }
    const n = (x: string) => (x.replace(/[-–—‐]/g, '−').match(/[+−]?[^+−]+/g) ?? []).length
    return f.stufe === 'auf' || n(t) === n(f.richtig) ? null : { text: 'Das stimmt. Schreibe es noch kürzer.', kurz: true }
  }
  const typisch = klammerFehler(f.klammer, f.packung).find((x) => gleich(x.summe, z))
  if (typisch) return { text: typisch.text }
  if (z[2] !== r[2]) return { text: r[2] ? 'Schau dir die Zahl ohne Buchstaben noch einmal an.' : 'Hier kommt keine Zahl ohne Buchstaben vor.' }
  return { text: `Schau dir alle Teile mit ${z[0] !== r[0] ? 'a' : 'b'} noch einmal an. ${f.klammer.length > 1 ? 'Löse jede Klammer einzeln auf.' : 'Was steht vor der Klammer?'}` }
}

const BLEIBT = 'Vor dieser Klammer steht kein Minus. Darum bleiben die Zeichen in der Klammer.'
const MAL = 'Die Zahl vor der Klammer gilt für jeden Teil.', DREHT = 'Steht ein Minus vor der Klammer, dreht jedes Zeichen in der Klammer.'
export const MERKSATZ_KLAMMER = `${MAL} ${DREHT}`
const loese = (l: Block[], stufe: 'auf' | 'kurz', mehr: Pick<TermAufgabe, 'bild'> & Partial<Pick<TermAufgabe, 'rede' | 'geloest' | 'text' | 'hinweise'>>, packung = false): TermAufgabe => {
  const richtig = stufe === 'auf' ? aufgeloest(l) : kurzTerm(l), minus = l.some((b) => b.kl && b.k < 0), zahl = l.some((b) => b.kl && Math.abs(b.k) > 1)
  return { art: 'term', frage: { richtig, klammer: l, stufe, packung }, text: 'Schreibe den Term ohne Klammer.', tipp: '', hinweise: ['Was steht direkt vor der Klammer?', [zahl ? MAL : '', minus ? DREHT : ''].filter(Boolean).join(' ') || 'Steht nur ein + vor der Klammer, bleiben die Zeichen gleich.'], danach: `${klammerTerm(l)} = ${richtig}`, ...mehr }
}
const zeilen = (term: string, z: string[] = [], wert = '', falsch?: number): TermAufgabe['bild'] => ({ art: 'zeilen', term, wert, zeilen: z, falsch })

/* ═══════ Station 1: Packungen öffnen (gleiche Packungen wie die Theorie) ═══════ */
const staebe = (p: number, q: number): Stab[] => [...Array<Stab>(p).fill('a'), ...Array<Stab>(q).fill('b')]
export const packungBild = (k: number, p: number, q: number, mehr: Partial<PackungBild> = {}): PackungBild => ({ art: 'packungen', anzahl: k, innen: staebe(p, q), term: klammerTerm([kl(k, p, q)]), ...mehr })
function packungen(r: Zufall, niveau: Niveau): TermStation {
  const alle = kombis([[2, 4], [2, 4], [1, 3]], (k, p, q) => p !== q && k * p <= 9 && p + q <= 5)
  const [k, p, q] = r.wahl(alle), [l, s, t] = r.wahl(alle.filter((x) => x[0] !== k && !(x[1] === p && x[2] === q)))
  const eins = [kl(k, p, q)], zwei = [kl(l, s, t)], fertig = (n: number, x: number, y: number) => `${n}(${schreibe([x, y, 0])}) = ${n * x}a+${n * y}b`
  const [m, u, v] = r.wahl(kombis([[2, 5], [2, 5], [1, 5]], (x, y, z) => verschieden(x, y, z))), minus = [kl(m, u, -v)]
  const aufgaben: TermAufgabe[] = [
    { art: 'seiten', seiten: ['Länge a', 'Länge b'], zaehlen: true, richtig: [k * p, k * q], bild: packungBild(k, p, q, { zu: true }), geloest: packungBild(k, p, q, { aus: true }), text: 'Tippe die Packungen an, damit sie aufgehen. Wie viele Stäbe sind es von jeder Sorte?', tipp: 'Zähle in allen Packungen.', hinweise: ['Was liegt in einer Packung?', 'In jeder Packung liegt gleich viel. Wie viele Packungen sind es?'], danach: `Zusammen sind es ${k * p} Stäbe der Länge a und ${k * q} Stäbe der Länge b.` },
    loese(eins, 'auf', { bild: packungBild(k, p, q, { aus: true }), geloest: packungBild(k, p, q, { aus: true, term: fertig(k, p, q) }), text: 'Wie heisst der Term ohne Klammer?' }, true),
    loese(zwei, 'auf', { rede: 'Das sind andere Packungen. Auf jeder steht, was drin ist.', bild: packungBild(l, s, t, { zu: true }), geloest: packungBild(l, s, t, { aus: true, term: fertig(l, s, t) }) }, true),
  ]
  if (niveau === 'mittel') aufgaben.push(loese(minus, 'auf', { rede: 'Jetzt steht in der Klammer ein −. Die Regel bleibt gleich.', bild: zeilen(klammerTerm(minus)), geloest: zeilen(klammerTerm(minus), [`= ${aufgeloest(minus)}`]) }))
  else {
    const [g, h, i, j, x, y] = r.wahl(kombis([[2, 4], [1, 3], [1, 4], [2, 4], [1, 3], [1, 3]], (aa, bb, cc, dd, ee, ff) => aa !== dd && !(bb === ee && cc === ff) && aa * cc - dd * ff !== 0)), beide = [kl(g, h, i), kl(j, x, -y)]
    aufgaben.push(
      loese(beide, 'kurz', { rede: 'Jetzt stehen zwei Klammern in einem Term. Löse zuerst beide auf.', bild: zeilen(klammerTerm(beide)), geloest: zeilen(klammerTerm(beide), [`= ${aufgeloest(beide)}`, `= ${kurzTerm(beide)}`]), text: 'Löse beide Klammern auf und fasse zusammen.' }),
      { art: 'satz', rede: 'Das sind noch einmal die ersten Packungen.', bild: packungBild(k, p, q), text: `Warum ist ${k}(${schreibe([p, q, 0])}) nicht gleich viel wie ${schreibe([k * p, q, 0])}? Erkläre es mit den Packungen.`, tipp: '', hinweise: [], danach: '', muster: `In jeder der ${k} Packungen liegen auch Stäbe der Länge b, darum zählt die ${k} auch für das b.` })
  }
  return { rede: 'Das sind die Packungen aus der Theorie. Jetzt sind sie zu, und auf jeder steht, was drin ist.', bildText: 'Packungen mit Stäben der Länge a und b', aufgaben, lob: `Merke dir: ${MAL}` }
}

/* ═══════ Station 2: Zeichen drehen ═══════ */
export const geldSchilder = (g: number, a = 'a', b = 'b'): GeldSchilder => [['Du hast', `${g} Franken`], ['Preis', `${a} Franken`], ['Rabatt', `${b} Franken`]]
function drehen(r: Zufall, niveau: Niveau): TermStation {
  const dreher = (l: Block[], mehr: Partial<Pick<TermAufgabe, 'rede' | 'text'>> = {}, geld?: GeldSchilder): TermAufgabe => {
    const t = teile(l), term = klammerTerm(l), stuecke = t.map(([k, i]) => ohnePlus(teilText(Math.abs(k), ['a', 'b', ''][i]))), zeichen = t.slice(1).map(([k]) => (k < 0 ? '−' : '+'))
    /* Zu jedem Zeichen: aus welcher Klammer kommt der Teil, und ist er darin der erste? */
    const her = l.flatMap((b) => b.z.filter(Boolean).map((_, i) => ({ b, i }))).slice(1)
    return {
      art: 'dreher', richtig: zeichen, bild: { art: 'dreher', term, teile: stuecke, geld }, geloest: { art: 'dreher', term, teile: stuecke, zeichen, geld },
      text: 'Tippe auf die Felder und stelle jedes Zeichen richtig ein.', tipps: her.map(({ b, i }) => (!b.kl ? 'Dieser Teil steht nicht in der Klammer. Sein Zeichen bleibt.' : b.k > 0 ? 'Vor der Klammer steht ein +. Ändert sich dann ein Zeichen?' : i ? ZWEITES : 'Vor der Klammer steht ein Minus. Was passiert mit dem ersten Teil in der Klammer?')), tipp: '',
      hinweise: ['Welches Zeichen steht vor der Klammer?', l.some((b) => b.kl && b.k > 0) ? 'Nur ein Minus vor der Klammer dreht die Zeichen.' : DREHT], danach: `${term} = ${aufgeloest(l)}`, ...mehr,
    }
  }
  const [g, a, b] = r.wahl(kombis([[20, 60], [6, 19], [2, 5]], (x, y, z) => x % 5 === 0 && x > y && y - z > 1)), eins = [lose(0, 0, g), kl(-1, 1, -1)], t1 = klammerTerm(eins), t2 = aufgeloest(eins)
  const [m, p, q] = r.wahl(kombis([[4, 9], [1, 5], [2, 6]], (x, y, z) => x > y + 1 && verschieden(x, y, z))), [n, s, t] = r.wahl(kombis([[2, 6], [2, 6], [2, 6]], (x, y, z) => verschieden(x, y, z) && !(y === p && z === q)))
  const summeKauf = [lose(0, 0, g), kl(-1, 1, 1)]
  const aufgaben: TermAufgabe[] = [
    dreher(eins, {}, geldSchilder(g)),
    { art: 'seiten', seiten: [t1, t2], richtig: [wertVonTerm(t1, a, b), wertVonTerm(t2, a, b)], bild: zeilen(`${t1} = ${t2}`, [], `a = ${a} und b = ${b}`), geloest: zeilen(`${t1} = ${t2}`, [`${t1} gibt ${g - a + b}`, `${t2} gibt ${g - a + b}`], `a = ${a} und b = ${b}`), text: 'Prüfe mit Zahlen: Rechne beide Terme aus.', tipp: 'Setze für jeden Buchstaben seine Zahl ein. Rechne zuerst die Klammer aus.', hinweise: ['Welche Zahl gehört zu a, welche zu b?', 'Mit Klammer: Rechne zuerst die Klammer aus. Ohne Klammer: Rechne der Reihe nach.'], danach: `Beide Terme geben ${g - a + b}.` },
    dreher(summeKauf, { rede: `Du hast wieder ${g} Franken. Jetzt kaufst du zwei Sachen: Eine kostet a Franken, die andere b Franken.` }, [['Du hast', `${g} Franken`], ['Preis', 'a Franken'], ['Preis', 'b Franken']]),
  ]
  if (niveau === 'mittel') aufgaben.push(dreher([lose(m), kl(-1, p, -q)], { rede: 'Jetzt steht auch vor der Klammer ein Teil mit a.' }), dreher([lose(n), kl(1, s, -t)], { rede: 'Achtung, schau genau hin: Was steht hier vor der Klammer?' }))
  else {
    const [x, y, z, u, v] = r.wahl(kombis([[6, 9], [1, 3], [2, 5], [1, 3], [2, 5]], (aa, bb, cc, dd, ee) => aa > bb + dd && bb !== dd && cc !== ee))
    aufgaben.push(dreher([lose(x), kl(-1, y, -z), kl(r.wahl([1, -1]), u, v)], { rede: 'Jetzt stehen zwei Klammern in einem Term. Schau bei jeder, was davor steht.' }), dreher([lose(n), kl(1, s, -t), kl(-1, 1, -q)], { rede: 'Das ist noch ein Term mit zwei Klammern.' }),
      { art: 'satz', rede: `Du hast ${g} Franken. Etwas kostet a Franken, und du bekommst b Franken Rabatt.`, bild: { art: 'dreher', term: t1, teile: [String(g), 'a', 'b'], zeichen: ['−', '+'], geld: geldSchilder(g) }, text: 'Warum steht ohne Klammer ein + vor dem b? Erkläre es mit dem Rabatt.', tipp: '', hinweise: [], danach: '', muster: 'Den Rabatt muss ich nicht bezahlen, darum bleibt mir b mehr übrig.' })
  }
  return { rede: `Du hast ${g} Franken. Etwas kostet a Franken, und du bekommst b Franken Rabatt.`, bildText: 'Ein Term mit Klammer und darunter der gleiche Term ohne Klammer, die Zeichen fehlen', aufgaben, lob: `Merke dir: ${DREHT}` }
}

/* ═══════ Station 3: Paare finden ═══════ */
function paare(r: Zufall, niveau: Niveau): TermStation {
  const [k, p, q, m, s, t] = r.wahl(kombis([[2, 4], [1, 4], [1, 4], [4, 9], [1, 4], [1, 5]], (a, b, c, d, e, f) => b !== c && d > e + 1 && d - e !== a * b && verschieden(c, e, f) && a * b <= 9))
  const l: { b: Block[]; tipp: string }[] = [
    { b: [kl(k, p, q)], tipp: 'Zu dieser Karte gehört eine Klammer mit einer Zahl davor. Die Zahl gilt für jeden Teil.' },
    { b: [lose(m), kl(-1, s, -t)], tipp: 'Vor dem b steht ein +. Welches Zeichen stand dann in der Klammer nach dem Minus?' },
    { b: [lose(m), kl(-1, s, t)], tipp: 'Vor dem b steht ein −. Welches Zeichen stand dann in der Klammer nach dem Minus?' },
  ]
  if (niveau === 'schwer') {
    const schon = [...l.map((x) => kurzTerm(x.b)), schreibe([k * p, q, 0])]
    const [a, b, c, d, e] = r.wahl(kombis([[2, 3], [2, 4], [1, 3], [1, 3], [1, 4]], (g, h, i, j, n) => g * h - j > 0 && i !== n && !schon.includes(kurzTerm([kl(g, h, i), kl(-1, j, -n)]))))
    l.push({ b: [kl(a, b, c), kl(-1, d, -e)], tipp: 'Löse beide Klammern auf und fasse dann zusammen. Vergleiche mit der Karte.' })
  }
  const reihe = r.mischen(l), ueber = schreibe([k * p, q, 0]), karten = r.mischen([...l.map((x) => ({ t: kurzTerm(x.b), tipp: x.tipp })), { t: ueber, tipp: JEDER }]), terme = reihe.map((x) => kurzTerm(x.b)), schritte = reihe.map((x) => klammerTerm(x.b))
  /* Die übrige Karte: Welcher Term mit Klammer gehört zu ihr? */
  const x = k * p, w = r.mischen<[string, string]>([[klammerTerm([lose(x + 1), kl(-1, 1, -q)]), ''], [klammerTerm([kl(k, p, q)]), JEDER], [klammerTerm([lose(x + 1), kl(-1, 1, q)]), ZWEITES], [klammerTerm([kl(x === k ? x + 1 : x, 1, q)]), 'Die Zahl vor der Klammer gilt auch für das b. Wie viele b sind es dann?']])
  const [n, u, v, y] = r.wahl(kombis([[5, 9], [2, 6], [1, 4], [1, 5]], (a, b, c, d) => a > c + 1 && b !== d && !(a === m && c === s))), neu = [lose(n, u), kl(-1, v, -y)]
  const aufgaben: TermAufgabe[] = [
    { art: 'ordnen', karten: karten.map((c) => c.t), richtig: terme.map((c) => karten.findIndex((z) => z.t === c)), tipps: karten.map((c) => c.tipp), bild: { art: 'paare', schritte }, geloest: { art: 'paare', schritte, terme }, text: 'Ziehe zu jedem Term den passenden Term ohne Klammer. Eine Karte bleibt übrig.', tipp: '', hinweise: ['Was steht vor jeder Klammer, eine Zahl oder ein Minus?', 'Löse jede Klammer für dich auf und fasse zusammen. Suche dann die Karte.'], danach: 'Jetzt steht zu jedem Term der gleiche Term ohne Klammer.' },
    { art: 'wahl', rede: `Übrig bleibt die Karte ${ueber}. Auch zu ihr gibt es einen Term mit Klammer.`, bild: zeilen(ueber, [], 'übrige Karte'), geloest: zeilen(`${w.find((z) => !z[1])![0]} = ${ueber}`), text: `Welcher Term ist gleich viel wie ${ueber}?`, antworten: w.map((z) => z[0]), richtig: w.findIndex((z) => !z[1]), tipps: w.map((z) => z[1]), tipp: '', hinweise: ['Löse bei jeder Antwort die Klammer auf.', 'Achte auf den Teil mit b: Wie viele sind es, und welches Zeichen steht davor?'], danach: `${w.find((z) => !z[1])![0]} = ${ueber}` },
    loese(neu, 'kurz', { rede: 'Das ist ein neuer Term. Hier gibt es keine Karten.', bild: zeilen(klammerTerm(neu)), geloest: zeilen(klammerTerm(neu), [`= ${aufgeloest(neu)}`, `= ${kurzTerm(neu)}`]), text: 'Löse die Klammer auf und fasse zusammen.' }),
  ]
  if (niveau === 'schwer') {
    const f = klammerTerm([lose(m), kl(-1, s, t)])
    aufgaben.push({ art: 'satz', rede: `${r.wahl(NAMEN)} sagt: In der Klammer steht ein +, also bleibt es ein +.`, bild: zeilen(f), text: `Stimmt das bei ${f}? Erkläre es in einem Satz.`, tipp: '', hinweise: [], danach: '', muster: 'Nein, das Minus steht vor der ganzen Klammer, darum wird auch der zweite Teil weggenommen.' })
  }
  return { rede: 'Jeder Term mit Klammer hat einen gleichen Term ohne Klammer. Er ist schon zusammengefasst.', bildText: 'Terme mit Klammer, daneben je ein leerer Platz', aufgaben, lob: 'Merke dir: Zuerst die Klammer auflösen, dann zusammenfassen.' }
}

/* ═══════ Station 4: Schritt für Schritt ═══════ */
function schritte(r: Zufall, niveau: Niveau): TermStation {
  const schwer = niveau === 'schwer'
  const passt = (l: Block[]) => { const [a, b] = summe(teile(l)); return a > 0 && b !== 0 && aufgeloest(l).length <= 13 && new Set(klammerFehler(l).map((x) => String(x.summe))).size === klammerFehler(l).length }
  const suche = (bau: () => Block[]) => { let l: Block[]; do l = bau(); while (!passt(l)); return l }
  const z = (von: number, bis: number) => r.int(von, bis)
  const A = suche(() => (schwer ? [kl(z(2, 4), z(2, 4), z(1, 4)), kl(-1, z(1, 4), -z(1, 5))] : [lose(z(5, 9), z(2, 6)), kl(-1, z(1, 4), -z(1, 5))]))
  const B = suche(() => (schwer ? [kl(z(2, 4), z(2, 4), z(1, 4)), kl(-z(2, 3), 1, r.wahl([1, -1]) * z(2, 3))] : [kl(z(2, 5), z(2, 4), z(2, 5)), lose(-z(1, 4), z(1, 4))]))
  const F = suche(() => [lose(z(5, 9), z(2, 6)), kl(-1, z(2, 4), -z(1, 5))])
  const zwei = (l: Block[], rede?: string): TermAufgabe[] => {
    const t = klammerTerm(l), e = aufgeloest(l), k = kurzTerm(l), mz = l.filter((b) => b.kl).length > 1
    return [
      loese(l, 'auf', { rede, bild: zeilen(t), geloest: zeilen(t, [`= ${e}`]), text: `Erste Zeile: Löse ${mz ? 'beide Klammern' : 'die Klammer'} auf.` }),
      loese(l, 'kurz', { bild: zeilen(t, [`= ${e}`]), geloest: zeilen(t, [`= ${e}`, `= ${k}`]), text: 'Zweite Zeile: Fasse zusammen.', hinweise: ['Welche Teile haben den gleichen Buchstaben?', 'Das Zeichen vor einem Teil gehört dazu. Rechne zuerst alle a zusammen, dann alle b.'] }),
    ]
  }
  /* Eine fremde Rechnung: Der Fehler steckt beim Auflösen oder beim Zusammenfassen */
  const [fa, fb] = [F[0].z, F[1].z], beimLoesen = r.wahl([true, false]), t = klammerTerm(F)
  const falschAuf = langer([[fa[0], 0], [fa[1], 1], [-fb[0], 0], [fb[1], 1]]), fs: Abc = beimLoesen ? [fa[0] - fb[0], fa[1] + fb[1], 0] : [fa[0] + fb[0], fa[1] - fb[1], 0]
  const rechnung = [t, `= ${beimLoesen ? falschAuf : aufgeloest(F)}`, `= ${schreibe(fs)}`], wer = r.wahl(NAMEN)
  const aufgaben: TermAufgabe[] = [
    ...zwei(A),
    { art: 'finde', rede: `${wer} hat diesen Term umgeformt. In einer Zeile steckt ein Fehler.`, falsch: beimLoesen ? 1 : 2, bild: zeilen('Wo ist der Fehler?', rechnung), geloest: zeilen('Hier ist der Fehler', rechnung, '', beimLoesen ? 1 : 2), text: 'Tippe die erste falsche Zeile an.', tipp: 'Diese Zeile stimmt noch. Prüfe die nächste Zeile.', hinweise: ['Vergleiche jede Zeile mit der Zeile davor.', beimLoesen ? DREHT : 'Prüfe zuerst alle Teile mit a, dann alle Teile mit b.'], danach: beimLoesen ? 'Beim Auflösen wurde das zweite Zeichen nicht gedreht.' : 'Beim Zusammenfassen wurde das Minus vor dem a übersehen.' },
    loese(F, 'kurz', { bild: zeilen(t, [], 'verbessern'), geloest: zeilen(t, [`= ${aufgeloest(F)}`, `= ${kurzTerm(F)}`]), text: 'Verbessere den Fehler: Wie heisst der kurze Term richtig?' }),
    ...zwei(B, 'Das ist ein neuer Term. Löse ihn wieder in zwei Zeilen.'),
  ]
  return { rede: `Diesen Term löst du in zwei Zeilen. Zuerst ${schwer ? 'verschwinden die Klammern' : 'verschwindet die Klammer'}, dann fasst du zusammen.`, bildText: 'Ein Term, der Zeile für Zeile umgeformt wird', aufgaben, lob: 'Merke dir: Zuerst jede Klammer auflösen, dann gleiche Buchstaben zusammenfassen.' }
}

export const STATIONEN_4 = [
  { id: 'kp1', titel: 'Packungen öffnen', bau: packungen },
  { id: 'kp2', titel: 'Zeichen drehen', bau: drehen },
  { id: 'kp3', titel: 'Paare finden', bau: paare },
  { id: 'kp4', titel: 'Schritt für Schritt', bau: schritte },
]
export const ZIEL_KLAMMER = 'tv-7-2-klammer'
export const MERKE_4 = [MAL, DREHT]

/* ═══════ Lernkontrolle (nur mittel und schwer) ═══════ */
export function kontrolleKlammer(niveau: Niveau, wurzel: string, samen: number, platz: number): KontrollAufgabe[] {
  if (niveau === 'leicht') return []
  const r = zufall(hash(`${wurzel}|mischenS2L3d|${samen}`)), nr = hash(`${wurzel}#kontrolleS2L3d#${samen}`) + platz, nimm = (l: number[][]) => r.mischen(l)[nr % l.length]
  const teil = (l: Block[], auftrag: string): AufgabeTeil => {
    const richtig = kurzTerm(l), s = summe(teile(l)), minus = l.find((b) => b.kl && b.k < 0), mal = l.find((b) => b.kl && Math.abs(b.k) > 1)
    const fehler: [string, string][] = [...klammerFehler(l).map((x): [string, string] => [schreibe(x.summe), x.text]), ...(s[0] + s[1] > 1 ? [[`${s[0] + s[1]}ab`, VERSCHIEDEN] as [string, string]] : []),
      /* Ein Minus in der Klammer dreht ohne Minus davor nicht */
      ...l.flatMap((b, i): [string, string][] => (b.kl && b.k > 0 && b.z[1] < 0 ? [[schreibe(summe(teile(l.map((x, k) => (k === i ? { ...x, z: [x.z[0], -x.z[1], x.z[2]] as Abc } : x))))), BLEIBT]] : []))]
    return {
      frage: `${auftrag}: ${klammerTerm(l)}`, art: 'term', richtig, etikett: 'Term:',
      hinweise: ['Was steht direkt vor der Klammer?', minus && mal ? MERKSATZ_KLAMMER : minus ? DREHT : MAL, mal ? `Beginne mit ${Math.abs(mal.k)} ⋅ ${Math.abs(mal.z[0])}a.` : `Beginne mit dem ersten Teil in der Klammer: Vor ${ohnePlus(teilText(minus!.z[0], 'a'))} steht jetzt ein −.`],
      fehler: fehler.filter(([x], i) => x !== richtig && !x.startsWith('−') && !x.startsWith('0') && fehler.findIndex((y) => y[0] === x) === i).map(([antwort, text]) => ({ antwort, text })),
    }
  }
  const [a, b, c, d, e, f] = nimm(kombis([[2, 6], [2, 5], [2, 5], [2, 6], [2, 5], [2, 5]], (u, v, w, x, y, z) => verschieden(u, v, w) && verschieden(x, y, z) && u !== x && v !== y))
  const [g, h, i, j, k, m] = nimm(kombis([[5, 9], [2, 4], [2, 6], [6, 9], [3, 6], [2, 4]], (u, v, w, x, y, z) => u !== x && v !== w && y !== z && u - v !== x - z && y > 2))
  const [n, o, u, v] = nimm(kombis([[2, 5], [2, 4], [1, 4], [2, 6]], (w, x, y, z) => verschieden(w, x, z) && x !== y))
  const AUF = 'Löse die Klammer auf', ZUS = 'Löse die Klammer auf und fasse zusammen', ZWEI = 'Löse die Klammern auf und fasse zusammen'
  const [t1, t2] = niveau === 'mittel' ? [teil([kl(a, b, c)], AUF), teil([kl(d, e, -f)], AUF)] : [teil([kl(a, b, -c)], AUF), teil([kl(d, e, f), kl(1, 1, -c)], ZWEI)]
  const [t3, t4] = niveau === 'mittel' ? [teil([lose(g), kl(-1, h, -i)], ZUS), teil([lose(j, k), kl(-1, m, 1)], ZUS)] : [teil([kl(n, o, u), kl(-1, 1, -v)], ZWEI), teil([lose(j), kl(-1, m, -k), kl(-1, 1, 1)], ZWEI)]
  return [
    { id: 'k7', station: 'kp1', lernziel: ZIEL_KLAMMER, titel: 'Klammern auflösen', teile: [t1, t2] },
    { id: 'k8', station: 'kp4', lernziel: ZIEL_KLAMMER, titel: 'Minus vor der Klammer', teile: [t3, t4] },
  ]
}
