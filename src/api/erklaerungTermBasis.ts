/* Bausteine für die Wege zu «Terme und Variablen»: Zahlen einsetzen, zusammenfassen, Klammern auflösen, Terme vergleichen. */
import type { Aufgabe } from './types'
import type { ErkKarte } from './erklaerungKarte'
import { aufgabenSvg, frage, wahl, zahl, zeile, type HeftBild } from './erklaerungHeft'
import { bausteine, buchstaben, fasseZusammen, rechenschritte, rechnung, schreibeTerm, stuecke, wertVon, type Baustein, type Rechenschritt, type Werte } from './termRechner'

export type Weg = (a: Aufgabe) => ErkKarte[]
export type Zeilen = (string | [string, string])[]
/** Rechenzeilen: [vorher mit «?», nachher] oder ein fester Text */
export const L = (...z: Zeilen): HeftBild => ({ zeilen: z.map((x) => (typeof x === 'string' ? zeile(x) : zeile(x[0], x[1]))) })
/** Das Bild der Aufgabe mit Rechenzeilen darunter */
export const B = (a: Aufgabe, ...z: Zeilen): HeftBild => ({ ...aufgabenSvg(a), bilder: undefined, ...(z.length ? L(...z) : {}) })
/** Auswahl-Karte: Die erste Antwort ist richtig (gezeigt werden sie gemischt) */
export const w = (titel: string, auftrag: string, antworten: string[], tipp: string, weg: string, h: HeftBild | null = null): ErkKarte => wahl(titel, auftrag, [...new Set(antworten)].slice(0, 4), antworten[0], tipp, /^(zuerst|dann|mal|plus|minus|geteilt|dazu|weg)\b/.test(weg) ? weg[0].toUpperCase() + weg.slice(1) : weg, h)
export const z = zahl
/** Die Frage der Aufgabe am Schluss. weg: ersetzt die Rückmeldung der Aufgabe */
export function ende(a: Aufgabe, tipp: string, h: HeftBild | null = null, weg?: string): ErkKarte {
  const k = frage(a, tipp, { ...aufgabenSvg(a), ...(h ?? {}) })
  return weg ? { ...k, lob: weg, loesung: weg } : k
}
/** Die Zahlen am Ende der Kennung */
export const idZahlen = (a: Aufgabe) => (a.id.match(/\d+/g) ?? []).map(Number)
export const teileDerId = (a: Aufgabe) => a.id.slice((a.vorlage ?? '').length + 1).split('-')
export const und = (l: string[]) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} und ${l[l.length - 1]}`)
export const person = (a: Aufgabe) => /(Lena|Ben|Mia|Noah|Tim|Sara)/.exec(a.frage)?.[1] ?? 'der Person'
/** Der Name im Genitiv: «Mias Ergebnis» */
export const personS = (a: Aufgabe) => { const p = person(a); return `${p}s` }

/* ---------- Kleine Rechnungen ---------- */
export function rechenTipp(op: string, a: number, b: number): string {
  if (op === '⋅') { const [k, g] = a <= b ? [a, b] : [b, a]; return k === 0 ? 'Mal 0: Überlege, was von keinem einzigen übrig bleibt.' : k === 1 ? 'Mal 1 ändert eine Zahl nicht.' : k === 2 ? `Das ist das Doppelte von ${g}.` : a % 10 === 0 && b % 10 === 0 ? `Rechne ${a / 10} ⋅ ${b / 10} und hänge zwei Nullen an.` : k > 10 && k < 20 ? `Rechne zuerst 10 ⋅ ${g}, dann ${k - 10} ⋅ ${g}. Zähle beides zusammen.` : k > 20 ? `Rechne zuerst ${Math.floor(k / 10) * 10} ⋅ ${g}, dann ${k % 10} ⋅ ${g}. Zähle beides zusammen.` : `Rechne zuerst ${k - 1} ⋅ ${g} und zähle dann noch einmal ${g} dazu.` }
  if (op === ':') return `Wie oft passt ${b} in ${a}?`
  return op === '+' ? `Zähle ${b} zu ${a} dazu.` : `Ziehe ${b} von ${a} ab.`
}
/** Die Reihenfolge, aber nur mit dem, was in der Rechnung vorkommt */
const regelFuer = (r: string) => {
  const l = [...(r.includes('(') ? ['die Klammer'] : []), ...(/[²³]/.test(r) ? ['die Hochzahl'] : []), ...(/[⋅:]/.test(r) ? ['Mal'] : []), ...(/[+−]/.test(r.replace(/\([^)]*\)/g, '')) ? ['Plus und Minus'] : [])]
  return l.length < 2 ? '' : ` Reihenfolge: zuerst ${l.join(', dann ')}.`
}

/* ---------- Einsetzen ---------- */
export const werteText = (e: Werte) => und(Object.entries(e).map(([k, v]) => `${k} = ${v}`))
/** Karte: Wie sieht die Rechnung mit der Zahl aus? */
export function einsetzWahl(term: string, e: Werte): ErkKarte | null {
  const richtig = rechnung(term, e)
  const roh = term.match(/\d+|[a-z]|[^\s]/gi) ?? []
  const ist = (t: string | undefined) => !!t && /^[a-zA-Z]$/.test(t) && t in e
  const mit = (zwischen: string, nur1: boolean) => {
    let da = false
    return roh.map((t, i) => {
      const v = ist(t) ? String(e[t]) : /[+−:]/.test(t) ? ` ${t} ` : t
      const vor = roh[i - 1]
      const mal = i > 0 && /[\da-zA-Z)²³⁴⁵⁶]$/.test(vor) && (/^[a-zA-Z(]/.test(t))
      if (!mal) return v
      if (nur1 && da) return ` ⋅ ${v}`
      da = true
      return (t === '(' && zwischen === '' ? ' ⋅ ' : zwischen) + v
    }).join('')
  }
  const falsch = [mit('', false), mit(' + ', true), richtig.replace(/[()]/g, ''), ...(/[²³]/.test(term) ? [richtig.replace(/²/g, ' ⋅ 2').replace(/³/g, ' ⋅ 3')] : [])].filter((x, i, l) => x !== richtig && l.indexOf(x) === i)
  if (!falsch.length) return null
  const malDa = /\d[a-zA-Z(]|[a-zA-Z][a-zA-Z(]/.test(term)
  return w('Zahl einsetzen', `Setze ${werteText(e)} in ${term} ein. Welche Rechnung ist es?`, [richtig, ...falsch], malDa ? 'Zwischen einer Zahl und einem Buchstaben steht ein Mal, das man nicht schreibt.' : 'Ersetze nur den Buchstaben. Alles andere bleibt stehen.', `${richtig}`, L(`${term} mit ${werteText(e)}`))
}
const TITEL: Record<Rechenschritt['art'], string> = { klammer: 'Zuerst die Klammer', hoch: 'Die Hochzahl', punkt: 'Mal und Geteilt', strich: 'Plus und Minus' }
export function schrittKarte(s: Rechenschritt, davor: string[] = []): ErkKarte {
  const mehr = / [+−] /.test(s.vorher) && s.art === 'punkt'
  const auf = s.art === 'hoch' ? `Wie viel ist ${s.text}?` : s.art === 'klammer' ? `Die Klammer kommt zuerst. Rechne ${s.text}.` : mehr ? `Mal und Geteilt kommen vor Plus und Minus. Rechne ${s.text}.` : `Rechne ${s.text}.`
  const tipp = s.art === 'hoch' ? (() => { const h = s.r === s.a ** 2 ? 2 : 3; return `${s.text} heisst ${Array(h).fill(s.a).join(' ⋅ ')}, nicht ${s.a} ⋅ ${h}.` })() : rechenTipp(s.op, s.a, s.b)
  return z(TITEL[s.art], auf, 'Ergebnis:', s.r, tipp, `${s.text} = ${s.r}`, L(...davor, [`${s.vorher} = ?`, `${s.vorher} = ${s.nachher}`]))
}
/** Der ganze Weg vom Term zum Wert. alles: Auch der letzte Schritt ist eine Karte (für Fehler-Aufgaben) */
export function einsetzWeg(a: Aufgabe, term: string, e: Werte, alles = false, tippEnde?: string): ErkKarte[] {
  const s = rechenschritte(term, e)
  const davor = [`${term} mit ${werteText(e)}`]
  const karten = (alles ? s : s.slice(0, -1)).map((x) => schrittKarte(x, davor))
  const erste = einsetzWahl(term, e)
  const l = s[s.length - 1]
  const weg = `${rechnung(term, e)} = ${wertVon(term, e)}`
  const schluss = alles ? ende(a, tippEnde ?? `Vergleiche dein Ergebnis mit dem von ${person(a)}.`, L(weg), `Richtig gerechnet: ${weg}`) : ende(a, l.art === 'hoch' ? schrittKarte(l).tipp : rechenTipp(l.op, l.a, l.b), L(...davor, [`${l.vorher} = ?`, `${l.vorher} = ${l.nachher}`]), weg)
  return [...(erste && karten.length < 4 ? [erste] : []), ...karten.slice(0, 4), schluss]
}
/** Ein Term auf einmal ausgerechnet */
export function wertKarte(term: string, e: Werte, titel = 'Einsetzen', davor: string[] = [], name = ''): ErkKarte {
  const r = rechnung(term, e), v = wertVon(term, e)
  const einfach = (stuecke(term) ?? []).filter((t) => /[+−⋅:²³]/.test(t)).length < 2
  return z(titel, `${name ? `${name}: ` : ''}Wie viel ist ${term} bei ${werteText(e)}?`, 'Ergebnis:', v, einfach ? `Setze die Zahl ein: ${r}.` : `Setze die Zahl ein: ${r}.${regelFuer(r)}`, `${r} = ${v}`, L(...davor, [`${r} = ?`, `${r} = ${v}`]))
}

/* ---------- Zusammenfassen ---------- */
const mitAbstand = (l: { text: string }[]) => l.map((b, i) => (i === 0 ? b.text : b.text.startsWith('−') ? `− ${b.text.slice(1)}` : `+ ${b.text}`)).join(' ')
export const abstand = (term: string) => mitAbstand(bausteine(term))
const zahlen = (l: Baustein[]) => mitAbstand(l.map((b) => ({ text: String(b.k).replace('-', '−') })))
export function gruppen(term: string) {
  const l = bausteine(term)
  return [...new Set(l.map((b) => b.v))].sort((x, y) => (x === '' ? 1 : 0) - (y === '' ? 1 : 0)).map((v) => ({ v, l: l.filter((b) => b.v === v), k: l.filter((b) => b.v === v).reduce((s, b) => s + b.k, 0) }))
}
export function welcheKarte(term: string): ErkKarte {
  const g = gruppen(term)
  const v = g[0].v
  const namen = (l: Baustein[]) => und(l.map((b) => b.text))
  const rest = bausteine(term).filter((b) => b.v !== v)
  return w('Was gehört zusammen?', `Welche Bausteine haben ein ${v}?`, [namen(g[0].l), ...(rest.length ? [namen([g[0].l[0], rest[0]]), namen(rest), namen(bausteine(term))] : [])], `Suche den Buchstaben ${v}. Alles andere gehört nicht dazu.`, `${namen(g[0].l)} ${g[0].l.length > 1 ? 'haben' : 'hat'} ein ${v}.`, L(abstand(term)))
}
/** Eine Karte pro Sorte: die Zahlen vor dem Buchstaben, dann die Zahlen allein */
export function gruppenKarten(term: string): ErkKarte[] {
  return gruppen(term).filter((g) => g.l.length > 1).map((g) => {
    const r = zahlen(g.l), text = mitAbstand(g.l), k = String(g.k).replace('-', '−')
    if (g.v === '') return z('Die Zahlen ohne Buchstaben', `Rechne ${r}.`, 'Ergebnis:', g.k, g.k < 0 ? 'Es wird mehr weggenommen, als da ist. Das Ergebnis ist kleiner als 0.' : 'Rechne von links nach rechts. Achte auf das Zeichen vor jeder Zahl.', `${r} = ${k}`, L(abstand(term), [`${r} = ?`, `${r} = ${k}`]))
    const eins = g.l.some((b) => Math.abs(b.k) === 1)
    const erg = g.k === 1 ? `1${g.v}, kurz ${g.v}` : g.k === 0 ? '0' : `${k}${g.v}`
    return z(`Alle ${g.v} zusammen`, `Rechne ${text}. Wie viele ${g.v} sind es?`, `Anzahl ${g.v}:`, g.k, `${eins ? `${g.v} allein bedeutet 1${g.v}. ` : ''}Rechne mit den Zahlen vor dem ${g.v}: ${r}.`, `${text} = ${erg}`, L(abstand(term), [`${text} = ?${g.v}`, `${text} = ${erg}`]))
  })
}
/** Alle Karten zum Zusammenfassen */
export function zusammenKarten(term: string): ErkKarte[] {
  const g = gruppenKarten(term)
  return gruppen(term).length > 1 && g.length < 3 ? [welcheKarte(term), ...g] : g
}
export const istFertig = (term: string) => bausteine(term).every((b, i, l) => !b.v.includes('(') && l.findIndex((c) => c.v === b.v) === i)
export const zusammenWegText = (term: string) => `${term} = ${fasseZusammen(term)}`
/** Einen Term auf einmal zusammenfassen (Auswahl) */
export function fasseKarte(term: string, titel: string): ErkKarte {
  const g = gruppen(term), k = (v: string) => g.find((x) => x.v === v)?.k ?? 0
  const v = g[0].v, a = k(v), b = k('')
  const ohne = gruppen(term).find((x) => x.v === v)!.l
  const t = (x: number, y: number) => schreibeTerm([[x, v], [y, '']])
  const falsch = [t(ohne.reduce((s, c) => s + (Math.abs(c.k) === 1 ? 0 : c.k), 0), b), t(a + b, 0), t(a + 1, b), t(a, b + 1)].filter((x) => x !== t(a, b) && x !== '0')
  return w(titel, `Fasse ${term} zusammen.`, [t(a, b), ...falsch], `Zähle zuerst alle ${v}, dann die Zahlen ohne ${v}. ${v} allein bedeutet 1${v}.`, `${term} = ${t(a, b)}`, L([`${term} = ?`, `${term} = ${t(a, b)}`]))
}
/** Bei welchem n sind zwei Terme gleich? Karten bis kurz vor die Frage; tipp: für die Frage */
export function gleichKarten(t1: string, t2: string): { karten: ErkKarte[]; tipp: string; zeilen: string[]; n: number; v: string } {
  const f1 = fasseZusammen(t1), f2 = fasseZusammen(t2)
  const v = buchstaben(t1 + t2)[0]
  const k = (t: string, x: string) => gruppen(t).find((g) => g.v === x)?.k ?? 0
  const dn = Math.abs(k(f1, v) - k(f2, v)), dc = Math.abs(k(f1, '') - k(f2, ''))
  const zeilen = [`${f1}   und   ${f2}`]
  const vor = (x: string) => und([k(f1, x), k(f2, x)].map(String))
  const karten = [
    ...(istFertig(t1) ? [] : [fasseKarte(t1, 'Der erste Term')]), ...(istFertig(t2) ? [] : [fasseKarte(t2, 'Der zweite Term')]),
    z('Die Zahlen ohne Buchstaben', `Vergleiche ${f1} und ${f2}. Um wie viel unterscheiden sich die Zahlen ohne ${v}?`, 'Unterschied:', dc, `Vergleiche nur diese zwei Zahlen: ${vor('')}. Steht keine da, ist es 0.`, `${Math.max(k(f1, ''), k(f2, ''))} − ${Math.min(k(f1, ''), k(f2, ''))} = ${dc}`, L(...zeilen)),
    z(`Die Zahlen vor dem ${v}`, `Um wie viel unterscheiden sich die Zahlen vor dem ${v}?`, 'Unterschied:', dn, `Vergleiche ${vor(v)}. ${v} allein bedeutet 1${v}.`, `${Math.max(k(f1, v), k(f2, v))} − ${Math.min(k(f1, v), k(f2, v))} = ${dn}`, L(...zeilen)),
  ]
  return { karten: karten.slice(-4), tipp: dn === 1 ? `Der eine Term hat ein ${v} mehr, dafür ist die andere Zahl um ${dc} grösser. Wie gross muss ${v} sein, damit sich das ausgleicht?` : `${dn}${v} müssen den Unterschied ${dc} ausgleichen. Rechne ${dc} : ${dn}.`, zeilen, n: dc / dn, v }
}

/* ---------- Klammern ---------- */
export interface Klammer { k: number; innen: string; text: string }
export const klammern = (term: string): Klammer[] => bausteine(term).filter((b) => b.v.includes('(')).map((b) => ({ k: b.k, innen: b.v.slice(1, -1), text: b.text }))
export const loese = (k: Klammer) => schreibeTerm(bausteine(k.innen).map((b) => [k.k * b.k, b.v]))
/** Der Term ohne Klammern, noch nicht zusammengefasst */
export const ohneKlammern = (term: string) => schreibeTerm(bausteine(term).flatMap((b): [number, string][] => (b.v.includes('(') ? bausteine(b.v.slice(1, -1)).map((c) => [b.k * c.k, c.v]) : [[b.k, b.v]])))
/** Eine Klammer auflösen (Auswahl aus typischen Fehlern) */
export function klammerKarte(k: Klammer, titel = 'Die Klammer auflösen'): ErkKarte {
  const [p, q] = bausteine(k.innen)
  const r = loese(k)
  const t = (x: number, y: number) => schreibeTerm([[x, p.v], [y, q.v]])
  const vorn = Math.abs(k.k)
  const falsch = [t(k.k * p.k, q.k), t(k.k * p.k, -k.k * q.k), t(p.k, k.k * q.k), t(k.k * p.k, Math.sign(q.k) * (vorn + Math.abs(q.k)))].filter((x) => x !== r)
  const minus = k.k < 0
  return w(titel, `Was ergibt ${k.text} ohne Klammer?`, [r, ...falsch], minus ? `Das Minus vor der Klammer gilt für beide Teile. Bei beiden dreht sich das Zeichen um${vorn > 1 ? `, und beide werden mit ${vorn} malgenommen` : ''}.` : vorn > 1 ? `Die ${vorn} steht vor der ganzen Klammer. Nimm beide Teile mit ${vorn} mal.` : 'Vor der Klammer steht ein Plus. Dann ändert sich nichts.', `${k.text} = ${r}`, L([`${k.text} = ?`, `${k.text} = ${r}`]))
}
export function klammerWeg(term: string): ErkKarte[] {
  const l = klammern(term)
  const k = l.map((x, i) => klammerKarte(x, l.length > 1 ? (i ? 'Die zweite Klammer' : 'Die erste Klammer') : undefined))
  const o = ohneKlammern(term)
  return [...k, ...(istFertig(o) ? [] : gruppenKarten(o))]
}

/** Zweimal genau dieselbe Karte hintereinander (zum Beispiel bei «n mal n») kommt nur einmal */
export const ohneDoppelte = (l: Record<string, Weg>): Record<string, Weg> => Object.fromEntries(Object.entries(l).map(([k, weg]) => [k, (a: Aufgabe) => weg(a).filter((c, i, f) => i === 0 || c.auftrag !== f[i - 1].auftrag || c.richtig !== f[i - 1].richtig)]))
