/* Der Weg zur Antwort für die Aufgaben der Lektion «Terme umformen» (tv-4-1 bis tv-4-3 und tv-5-1).
   Fünf Bilder: Latte (lange und kurze Bretter), zwei Balken (n verändern), Sortieren (n zu n, Zahl zu Zahl), Pakete (Klammer mal), Wegnehmen (Minus vor der Klammer).
   Am Schluss steht immer die Aufgabe selbst (erklaerungAufgabe.ts). */
import { zahlKarte, type ErkBild, type ErkKarte } from './erklaerungKarte'
import type { ANB, Aufgabe, UmformSpiel } from './types'
import { LINIEN, quadratSumme, umTerm, UMFORM_VORLAGEN } from './umformSpiel'

export const UMFORM_ERKLAERT: string[] = [...UMFORM_VORLAGEN, 'strecke-ganze', 'strecke-fehlt', 'strecke-wert', 'terme-gleiche-stelle', 'zusammen-eingabe', 'klammer-mal', 'klammer-minus', 'klammer-zusammen']

export interface Balken { text: string; a: number; b: number }
export type UmformBild =
  /** luecke: Dieses Brett ist gesucht. n, z: So viele n und so viele Zentimeter sind es zusammen */
  | { art: 'latte'; v: string; teile: ANB[]; luecke?: number; /** Zuerst zeigt das Brett nur seine n (1), dann auch die Zahl (2) */ schritt?: 1 | 2; ganz?: string; n?: string; z?: string; gesucht?: 'n' | 'z' }
  | { art: 'sortieren'; v: string; teile: ANB[]; n: string; z: string; gesucht: 'n' | 'z' }
  /** verteilen: Bekannt ist, was es zusammen ist. Gesucht ist der Inhalt eines Pakets */
  | { art: 'pakete'; v: string; k: number; innen: ANB; gesucht: 'n' | 'z' | 'beide' | 'k'; verteilen?: boolean; /** Der andere Teil ist noch offen */ rest?: boolean }
  /** schritt 1: nur n weg. schritt 2: auch die Zahl. verdeckt: Die weggenommene Zahl ist gesucht */
  | { art: 'weg'; v: string; start: ANB; weg: ANB; schritt: 1 | 2; verdeckt?: boolean }
  | { art: 'paar'; v: string; l: Balken; r: Balken; n: number; bis: number; /** n bleibt stehen */ fest?: boolean; gesucht?: 'l' | 'r' }

const bild = (u: UmformBild): ErkBild => ({ art: 'umform', u })
const N = (a: number): ANB => ({ a, b: 0 })
const Z = (b: number): ANB => ({ a: 0, b })
const plus = (l: ANB[]): ANB => l.reduce((x, y) => ({ a: x.a + y.a, b: x.b + y.b }), { a: 0, b: 0 })
/** «3n+4», bei Minus vor dem n steht die Zahl vorne: «15−n» */
export function kurz(t: ANB, v = 'n'): string {
  const s = t.a < 0 && t.b > 0 ? `${t.b}${umTerm(N(t.a))}` : umTerm(t)
  return s.replace(/n/g, v)
}
const reihe = (l: ANB[], v: string) => l.map((t, i) => { const s = kurz(t, v); return i && !s.startsWith('−') ? `+${s}` : s }).join('')

/* ═══════ Terme lesen ═══════ */
interface Stueck { k: number; innen?: ANB[]; teil?: ANB }
/** «14−(n+3)+4n» → Stücke mit Vorzeichen, Klammern mit ihrem Faktor */
export function zerlege(text: string, v: string): Stueck[] {
  const t = text.replace(/\s/g, '').replace(/-/g, '−')
  const muster = new RegExp(`([+−]?)(\\d*)(?:\\(([^)]*)\\)|(${v}))?`, 'g')
  const l: Stueck[] = []
  for (const m of t.matchAll(muster)) {
    if (!m[0]) continue
    const k = (m[1] === '−' ? -1 : 1) * (m[2] ? Number(m[2]) : 1)
    l.push(m[3] !== undefined ? { k, innen: zerlege(m[3], v).map((x) => x.teil!) } : { k: 1, teil: m[4] ? N(k) : Z(k) })
  }
  return l
}
export const netto = (text: string, v = 'n'): ANB => plus(zerlege(text, v).map((s) => { const x = s.innen ? plus(s.innen) : s.teil!; return { a: s.k * x.a, b: s.k * x.b } }))
export const buchstabe = (text: string) => /(?<![a-zäöüA-ZÄÖÜ])[abnx](?![a-zäöüA-ZÄÖÜ])/.exec(text)?.[0] ?? 'n'

const termKarte = (titel: string, auftrag: string, t: ANB, v: string, tipp: string, weg: string, b: ErkBild | null): ErkKarte =>
  t.a === 0 ? zahlKarte(titel, auftrag, 'Übrig:', t.b, tipp, weg, b) : { titel, auftrag, bild: b, label: 'Term:', art: 'term', richtig: kurz(t, v), tipp, loesung: weg, lob: weg }

/* ═══════ 1. Die Latte ═══════ */
const latte = (v: string, teile: ANB[], x: Partial<Extract<UmformBild, { art: 'latte' }>> = {}): ErkBild => bild({ art: 'latte', v, teile, ...x })
/** Zuerst die Stücke mit n zählen, dann die Zentimeter */
function zaehlen(teile: ANB[], v: string): ErkKarte[] {
  const g = plus(teile)
  const zahlen = teile.filter((t) => t.b).map((t) => t.b)
  const l = [zahlKarte(`Zuerst die ${v}`, `Die langen Stücke sind alle gleich lang, nämlich ${v}. Wie viele ${v} sind es zusammen?`, `Anzahl ${v}:`, g.a, `Zähle nur die blauen Stücke.`, `Zusammen sind es ${kurz(N(g.a), v)}.`, latte(v, teile, { n: kurz(N(g.a), v), z: String(g.b), gesucht: 'n' }))]
  l.push(zahlKarte('Dann die Zahlen', `Jetzt die kurzen Stücke. Wie lang sind sie zusammen?`, 'Zahl:', g.b, zahlen.length > 1 ? `Zähle nur die grauen Stücke zusammen.` : `Es gibt nur ein graues Stück.`, `${zahlen.length > 1 ? `${zahlen.join(' + ')} = ${g.b}. ` : ''}Die ${g.b} bleibt eine Zahl. Sie gehört nicht zu den ${v}.`, latte(v, teile, { n: kurz(N(g.a), v), z: String(g.b), gesucht: 'z' })))
  return l
}
/** Ein Stück fehlt: zuerst die n ergänzen, dann die Zentimeter */
function ergaenzen(ganz: ANB, da: ANB[], v: string, wo: string, liegt = da): ErkKarte[] {
  const g = plus(da)
  const [fa, fb] = [ganz.a - g.a, ganz.b - g.b]
  const text = liegt.map((t) => kurz(t, v)).join(' und ')
  return [
    zahlKarte(`Zuerst die ${v}`, `${wo} ist ${kurz(ganz, v)} lang. ${liegt.length > 1 ? 'Schon da sind' : 'Schon da ist'} ${text}. Wie viele ${v} fehlen noch?`, `Es fehlen ${v}:`, fa, `Es braucht ${kurz(N(ganz.a), v)}. ${g.a ? `Schon da ${g.a === 1 ? 'ist' : 'sind'} ${kurz(N(g.a), v)}.` : `Davon ist noch nichts da.`}`, fa ? `Es ${fa === 1 ? `fehlt noch ein ${v}` : `fehlen noch ${kurz(N(fa), v)}`}.` : `Die ${v} stimmen schon.`, latte(v, [...da, { a: fa, b: fb }], { luecke: da.length, schritt: 1, ganz: kurz(ganz, v) })),
    zahlKarte('Dann die Zahl', `Jetzt die Zahlen. Es braucht ${ganz.b}. Wie viel fehlt noch?`, 'Es fehlt:', fb, g.b ? `Schon da ist ${g.b}. Ergänze bis ${ganz.b}.` : `Von den Zahlen ist noch nichts da.`, g.b ? `${ganz.b} − ${g.b} = ${fb}` : `Es fehlt noch die ganze ${ganz.b}.`, latte(v, [...da, { a: fa, b: fb }], { luecke: da.length, schritt: 2, ganz: kurz(ganz, v) })),
  ]
}
/** Die Stücke einer Strecke in ihrer Reihenfolge */
export function streckenStuecke(a: Aufgabe): { v: string; teile: ANB[] } | null {
  const m = /^strecke-(ganze|fehlt|wert)-([123])-\d+-([a-z])-(.+)$/.exec(a.id)
  if (!m) return null
  const [, was, st, v, rest] = m
  if (was === 'ganze' && st !== '3') return { v, teile: [...rest.matchAll(/L|\d+/g)].map((x) => (x[0] === 'L' ? N(1) : Z(Number(x[0])))) }
  if (was === 'ganze') return { v, teile: [...a.frage.matchAll(/(\d+) (?:weiteren )?Stücken? zu je|Stück von (\d+)/g)].flatMap((x) => (x[1] ? Array.from({ length: Number(x[1]) }, () => N(1)) : [Z(Number(x[2]))])) }
  if (was === 'wert') { const z = rest.split('-').map(Number); return { v, teile: st === '1' ? [N(1), Z(z[0])] : [...Array.from({ length: z[0] }, () => N(1)), Z(z[1])] } }
  return null
}
function streckeWeg(a: Aufgabe): ErkKarte[] {
  if (a.vorlage === 'strecke-fehlt') {
    const v = buchstabe(a.frage)
    const ganz = netto(/Strecke ist (\S+) lang/.exec(a.frage)![1], v)
    const m = /Stücke? (?:ist|sind) (\S+?)(?: und (\S+))? lang/.exec(a.frage)!
    return ergaenzen(ganz, [m[1], m[2]].filter(Boolean).map((t) => netto(t, v)), v, 'Die ganze Strecke')
  }
  if (a.vorlage === 'strecke-wert' && a.schwierigkeit === 3) {
    const [, x, y] = /Strecke A ist (\S+) cm lang, Strecke B ist (\S+) cm lang/.exec(a.frage)!
    const v = buchstabe(x)
    const n = /Bei [a-z] = (\d+)/.exec(a.frage)
    return beideRechnen(x, y, v, n ? Number(n[1]) : a.zahl!.wert === 1 ? 2 : 1, ['Strecke A', 'Strecke B'])
  }
  const s = streckenStuecke(a)!
  if (a.vorlage === 'strecke-ganze') return zaehlen(s.teile, s.v)
  const g = plus(s.teile)
  const n = (a.zahl!.wert - g.b) / g.a
  const einheit = /in (cm|m)\b/.exec(a.zahl!.etikett ?? '')?.[1] ?? 'cm'
  return g.a > 1 ? [zahlKarte(`Setze ${n} ein`, `Es sind ${g.a} Stücke, jedes ist ${s.v} lang. ${s.v} ist ${n} ${einheit}. Wie lang sind diese ${g.a} Stücke zusammen?`, `Länge in ${einheit}:`, g.a * n, `Das Stück mit ${n} ${einheit} kommt ${g.a}-mal vor.`, `${g.a} ⋅ ${n} = ${g.a * n}. Die ${g.b} ${einheit} fehlen noch.`, latte(s.v, s.teile, { n: `${g.a} ⋅ ${n} = ${g.a * n}`, z: String(g.b), gesucht: 'n' }))] : []
}

/* ═══════ 2. Zwei Balken ═══════ */
const balken = (text: string, v: string): Balken => ({ text, ...netto(text, v) })
const wert = (x: ANB, n: number) => x.a * n + x.b
/** Für welches n sind die beiden gleich? null: nie (oder keine ganze Zahl), 'immer' */
export function gleichBei(x: ANB, y: ANB): number | 'immer' | null {
  if (x.a === y.a) return x.b === y.b ? 'immer' : null
  const n = (y.b - x.b) / (x.a - y.a)
  return n > 0 && Number.isInteger(n) ? n : null
}
function paar(l: string, r: string, v: string, x: Partial<Extract<UmformBild, { art: 'paar' }>> = {}): ErkBild {
  const [p, q] = [balken(l, v), balken(r, v)]
  const g = gleichBei(p, q)
  return bild({ art: 'paar', v, l: p, r: q, n: 1, bis: Math.max(6, typeof g === 'number' ? g + 2 : 0, x.n ?? 0), ...x })
}
function einsetzenText(t: string, v: string, n: number): string {
  const g = netto(t, v)
  return `${t.replace(new RegExp(`(\\d*)${v}`, 'g'), (_, z) => (z ? `${z} ⋅ ${n}` : String(n))).replace(/([+−])/g, ' $1 ')} = ${wert(g, n)}`
}
function beideRechnen(l: string, r: string, v: string, n: number, namen: [string, string] | null): ErkKarte[] {
  return ([['l', l], ['r', r]] as const).map(([seite, t], i) => zahlKarte(namen ? namen[i] : i ? 'Der andere Term' : `Probiere ${v} = ${n}`, `${namen ? `${namen[i]} ist ${t} cm lang. ` : ''}Setze für ${v} die Zahl ${n} ein. Wie viel ergibt ${t}?`, 'Ergebnis:', wert(netto(t, v), n), `Schreibe ${n} für jedes ${v}. Rechne Mal vor Plus und Minus.`, einsetzenText(t, v, n), paar(l, r, v, { n, fest: true, gesucht: seite })))
}
const WANN = ['immer', 'manchmal', 'nie']
function wannKarte(titel: string, l: string, r: string, vorher: string, danach = ''): ErkKarte {
  const [p, q] = [netto(l), netto(r)]
  const g = gleichBei(p, q)
  const richtig = g === 'immer' ? 'immer' : g === null ? 'nie' : 'manchmal'
  const weg = g === 'immer' ? `Zusammengefasst sind beide ${kurz(p)}. Darum sind sie für jede Zahl gleich.` : g === null ? `Zusammengefasst sind es ${kurz(p)} und ${kurz(q)}. Der Unterschied ist immer ${Math.abs(p.b - q.b)}.` : `Nur bei n = ${g} ergeben beide ${wert(p, g)}. Bei jeder anderen Zahl sind sie verschieden.`
  return { titel, auftrag: `${vorher} Verändere n mit Plus und Minus. Wann sind die Balken gleich lang?`, bild: paar(l, r, 'n'), label: '', art: 'wahl', wahl: WANN, richtig, tipp: `Probiere noch mehr Zahlen für n aus. Schau, ob sich der Unterschied ändert.`, loesung: weg + danach, lob: weg + danach }
}
function gleichWeg(s: UmformSpiel): ErkKarte[] {
  if (s.art === 'uKoerbe') {
    /* Von jeder Sorte eine Karte */
    const l = s.aussagen.filter((x, i) => s.aussagen.findIndex((y) => y.korb === x.korb) === i).slice(0, 3)
    return l.map((x, i) => wannKarte(['Ein Beispiel', 'Ein zweites Beispiel', 'Ein drittes Beispiel'][i], x.l, x.r, `Vergleiche ${x.l} und ${x.r}.`))
  }
  if (s.art === 'uDomino') {
    const erster = s.steine[s.loesung[0]]
    const falsch = s.steine.find((x, i) => i !== s.loesung[1] && i !== s.loesung[0] && gleichBei(netto(x.oben), netto(erster.unten)) !== 'immer')
    const l = [wannKarte('Passt der Stein?', s.start, erster.oben, `Am Start steht ${s.start}. Auf einem Stein steht oben ${erster.oben}.`, ' Der Stein passt.')]
    if (falsch) l.push(wannKarte('Der nächste Stein', erster.unten, falsch.oben, `Unten steht jetzt ${erster.unten}. Auf einem anderen Stein steht oben ${falsch.oben}.`, ' Dieser Stein passt hier nicht.'))
    return l
  }
  if (s.art === 'uTarnen') {
    const { a, b } = s.ziel
    const ziel = kurz(s.ziel)
    if (s.regel === 'minus') {
      const neu = `${kurz({ a: a + 1, b })}−n`
      return [zahlKarte('Ein n zu viel', `Aus ${kurz(N(a))} machst du ${a + 1}n. Wie viele n musst du wieder wegnehmen, damit es ${kurz(N(a))} bleiben?`, 'Wegnehmen:', 1, `Vergleiche ${a + 1} und ${a}.`, `${a + 1}n−n = ${kurz(N(a))}`, latte('n', [N(a), N(1)], { luecke: 1, ganz: `${a + 1}n` })),
        wannKarte('Kontrolle', ziel, neu, `So sieht der Term jetzt aus: ${neu}.`, ' Die Tarnung stimmt.')]
    }
    const teileN = a > 1
    const x = teileN ? a - 1 : b - 1
    const neu = teileN ? `${reihe([N(x), Z(b), N(1)], 'n')}` : reihe([Z(1), N(a), Z(x)], 'n')
    return [zahlKarte('Ein Stück zerlegen', teileN ? `Zerlege ${a}n in zwei Stücke. Ein Stück ist n. Wie viele n hat das andere?` : `Zerlege ${b} in zwei Stücke. Ein Stück ist 1. Wie gross ist das andere?`, teileN ? 'Anzahl n:' : 'Zahl:', x, `Beide Stücke zusammen ergeben ${teileN ? `${a}n` : b}.`, teileN ? `${kurz(N(x))}+n = ${a}n` : `1 + ${x} = ${b}`, latte('n', teileN ? [N(1), N(x)] : [Z(1), Z(x)], { luecke: 1, ganz: teileN ? `${a}n` : String(b) })),
      wannKarte('Kontrolle', ziel, neu, `Schreibe die Stücke in anderer Reihenfolge: ${neu}.`, ' Die Tarnung stimmt.')]
  }
  return []
}

/* ═══════ 3. Sortieren ═══════ */
function sortieren(teile: ANB[], v: string, vorher: string): ErkKarte[] {
  const g = plus(teile)
  const ns = teile.filter((t) => t.a)
  const zs = teile.filter((t) => t.b)
  const rechnung = (l: number[], e: number) => `${l.map((x, i) => (i ? ` ${x < 0 ? '−' : '+'} ${Math.abs(x)}` : String(x).replace('-', '−'))).join('')} = ${String(e).replace('-', '−')}`
  const b = (gesucht: 'n' | 'z') => bild({ art: 'sortieren', v, teile, n: g.a ? kurz(N(g.a), v) : '0', z: String(g.b).replace('-', '−'), gesucht })
  const minus = (l: number[]) => (l.some((x) => x < 0) ? ' Achte auf das Minus.' : '')
  const l: ErkKarte[] = []
  if (ns.length) l.push(zahlKarte(`${v} gehört zu ${v}`, `${vorher} Lege alle Teile mit ${v} auf die linke Seite. Wie viele ${v} sind es zusammen?`, `Anzahl ${v}:`, g.a, `Das Zeichen vor einem Teil gehört dazu.${minus(ns.map((t) => t.a))}`, `${ns.length > 1 ? `${reihe(ns, v)} = ` : ''}${kurz(N(g.a), v)}`, b('n')))
  /* Eine einzelne Zahl bleibt, wie sie ist */
  if (zs.length > 1) l.push(zahlKarte('Zahl gehört zu Zahl', `Jetzt die Zahlen. Wie viel ergeben sie zusammen?`, 'Zahl:', g.b, `Das Zeichen vor einer Zahl gehört dazu.${minus(zs.map((t) => t.b))}`, rechnung(zs.map((t) => t.b), g.b), b('z')))
  return l
}
function fassenWeg(s: UmformSpiel): ErkKarte[] {
  if (s.art === 'uWeg') return sortieren(s.loesung.map((f) => s.felder[f]), 'n', `Ein Weg sammelt ${reihe(s.loesung.map((f) => s.felder[f]), 'n')}.`)
  if (s.art === 'uQuadrat') {
    const summe = quadratSumme(s.felder)
    const passt = LINIEN.map((l) => ({ l, leer: l.filter((f) => s.weg.includes(f)) })).filter((x) => x.leer.length === 1).map((x) => ({ fehlt: s.felder[x.leer[0]], da: x.l.filter((f) => f !== x.leer[0]).map((f) => s.felder[f]) }))
    const { fehlt, da } = passt.find((x) => x.fehlt.a > 0 && x.fehlt.b > 0) ?? passt[0]
    const g = plus(da)
    const teile = da.flatMap((t) => [N(t.a), Z(t.b)]).filter((t) => t.a || t.b)
    const auf = `In einer Reihe stehen ${da.map((t) => kurz(t)).join(' und ')}.`
    const l = sortieren(teile, 'n', auf)
    l.push({ ...termKarte('Was fehlt?', `Zusammen sind es schon ${kurz(g)}. Die ganze Reihe ergibt ${kurz(summe)}. Was fehlt im leeren Feld?`, fehlt, 'n', `Ergänze zuerst die n von ${g.a} auf ${summe.a}. Ergänze dann die Zahl von ${g.b} auf ${summe.b}.`.replace(/-/g, '−'), `Zusammen ergibt die Reihe jetzt ${kurz(summe)}.`, latte('n', [g, fehlt], { luecke: 1, ganz: kurz(summe) })) })
    return l
  }
  return []
}

/* ═══════ 4. Pakete öffnen und wegnehmen ═══════ */
type Pakete = Extract<UmformBild, { art: 'pakete' }>
const pakete = (v: string, k: number, innen: ANB, gesucht: Pakete['gesucht'], x: Partial<Pakete> = {}): ErkBild => bild({ art: 'pakete', v, k, innen, gesucht, ...x })
const alle = (k: number) => (k === 2 ? 'beiden Paketen' : `allen ${k} Paketen`)
const inJedem = (t: ANB, v: string) => (t.b < 0 ? `In jedem ist ${kurz(N(t.a), v)}, aber es fehlen ${-t.b}.` : `In jedem liegen ${kurz(N(t.a), v)} und ${t.b}.`)
/** 3(n+4): zuerst alle n, dann alle Zahlen */
function oeffnen(k: number, innen: ANB, v: string): ErkKarte[] {
  const m = Math.abs(innen.b)
  const text = `${k}(${kurz(innen, v)})`
  return [
    zahlKarte(`Zuerst die ${v}`, `${text} sind ${k} gleiche Pakete. ${inJedem(innen, v)} Wie viele ${v} sind es in allen Paketen zusammen?`, `Anzahl ${v}:`, k * innen.a, `Es sind ${k} Pakete mit je ${kurz(N(innen.a), v)}.`, `${k} ⋅ ${kurz(N(innen.a), v)} = ${kurz(N(k * innen.a), v)}`, pakete(v, k, innen, 'n', { rest: true })),
    innen.b < 0
      ? zahlKarte('Dann die Zahl', `In jedem Paket fehlen ${m}. Wie viel fehlt in ${alle(k)} zusammen?`, 'Es fehlen:', k * m, `Es fehlt nicht nur einmal ${m}.`, `${k} ⋅ ${m} = ${k * m}. Das kommt mit einem Minus dazu: −${k * m}.`, pakete(v, k, innen, 'z'))
      : zahlKarte('Dann die Zahl', `In jedem Paket liegt auch eine ${m}. Wie viel ist das in ${alle(k)} zusammen?`, 'Zahl:', k * m, `Die ${m} liegt nicht nur in einem Paket.`, `${k} ⋅ ${m} = ${k * m}`, pakete(v, k, innen, 'z')),
  ]
}
/** Eine Klammer mit Faktor auf einer Karte, wenn mehrere vorkommen */
const oeffnenKurz = (k: number, innen: ANB, v: string, erste: boolean): ErkKarte =>
  termKarte('Die Pakete öffnen', `Öffne ${erste ? 'zuerst' : 'jetzt'} ${k}(${kurz(innen, v)}). Was liegt in ${alle(k)} zusammen?`, { a: k * innen.a, b: k * innen.b }, v, `Nimm beide Teile im Paket ${k}-mal.`, `${k}(${kurz(innen, v)}) = ${kurz({ a: k * innen.a, b: k * innen.b }, v)}`, pakete(v, k, innen, 'beide'))
/** start − (weg): zuerst das n, dann die Zahl */
function wegnehmen(start: ANB, w: ANB, v: string): ErkKarte[] {
  const ohneN = { a: start.a - w.a, b: start.b }
  const rest = { a: ohneN.a, b: ohneN.b - w.b }
  const b = (schritt: 1 | 2) => bild({ art: 'weg', v, start, weg: w, schritt })
  const zahl = Math.abs(w.b)
  /* 3x−(3x+3): Vom x bleibt nichts, die Zahl geht trotzdem noch weg */
  const leer = !ohneN.a && !ohneN.b
  return [
    termKarte(`Zuerst ${kurz(N(w.a), v)} weg`, `Von ${kurz(start, v)} sollst du ${kurz(w, v)} wegnehmen. Nimm zuerst nur ${kurz(N(w.a), v)} weg. Was bleibt?`, ohneN, v, start.a ? `Ziehe ${kurz(N(w.a), v)} von ${kurz(N(start.a), v)} ab.` : `Schreibe ${start.b}, dann Minus und was weggeht.`, `Es bleibt ${kurz(ohneN, v)}.`, b(1)),
    w.b < 0
      ? termKarte('Zu viel weggenommen', `${kurz(w, v)} ist um ${zahl} kleiner als ${kurz(N(w.a), v)}. Du hast also ${zahl} zu viel weggenommen. Gib sie zu ${kurz(ohneN, v)} zurück. Was hast du jetzt?`, rest, v, `Zurückgeben heisst: ${zahl} dazuzählen.`, `Aus Minus ${zahl} in der Klammer wird Plus ${zahl}: ${kurz(rest, v)}.`, b(2))
      : leer ? termKarte(`Dann ${zahl} weg`, `Von 0 geht auch noch die ${zahl} aus der Klammer weg. Was ist das Ergebnis?`, rest, v, `Das Ergebnis ist kleiner als 0.`, `0 − ${zahl} = −${zahl}`, null) : termKarte(`Dann ${zahl} weg`, `Auch die ${zahl} aus der Klammer soll noch weg. Was bleibt von ${kurz(ohneN, v)}?`, rest, v, `Ziehe ${zahl} von der Zahl ab, nicht vom ${v}.`, `Das Minus gilt für beide Teile: Es bleibt ${kurz(rest, v)}.`, b(2)),
  ]
}
export function klammerWeg(text: string): ErkKarte[] {
  const v = buchstabe(text)
  const st = zerlege(text, v)
  const mehrere = st.filter((s) => s.innen && Math.abs(s.k) > 1).length > 1
  const l: ErkKarte[] = []
  let da: ANB[] = []
  st.forEach((s) => {
    if (!s.innen) { da.push(s.teil!); return }
    const innen = plus(s.innen)
    const k = Math.abs(s.k)
    if (k > 1) l.push(...(mehrere || s.k < 0 ? [oeffnenKurz(k, innen, v, !l.length)] : oeffnen(k, innen, v)))
    const w = { a: k * innen.a, b: k * innen.b }
    if (s.k > 0) { da.push(N(w.a), Z(w.b)); return }
    const start = plus(da)
    l.push(...wegnehmen(start, w, v))
    const [nn, zz] = [N(start.a - w.a), Z(start.b - w.b)]
    da = (nn.a < 0 ? [zz, nn] : [nn, zz]).filter((t) => t.a || t.b)
  })
  da = da.filter((t) => t.a || t.b)
  const plusDavor = st.some((s) => s.innen && s.k === 1)
  if (da.filter((t) => t.a).length > 1 || da.filter((t) => t.b).length > 1) l.push(...sortieren(da, v, plusDavor ? `Vor der Klammer steht ein Plus. Alles darin kommt dazu: ${reihe(da, v)}.` : `Jetzt steht da ${reihe(da, v)}.`))
  return l
}
/** 6n+12 auf 3 Pakete verteilen */
function verteilen(k: number, innen: ANB, was: 'n' | 'z', rest: boolean): ErkKarte {
  const [ganz, eins] = was === 'n' ? [k * innen.a, innen.a] : [k * innen.b, innen.b]
  return zahlKarte(was === 'n' ? 'Die n verteilen' : 'Die Zahl verteilen', `${was === 'n' ? `${kurz(N(ganz))} sind` : `Die Zahl ${ganz} ist`} auf ${k} gleiche Pakete verteilt. ${was === 'n' ? 'Wie viele n sind' : 'Wie viel ist'} in jedem Paket?`, was === 'n' ? 'Anzahl n:' : 'Zahl:', eins, `Wie oft passt ${k} in ${ganz}?`, `${ganz} ÷ ${k} = ${eins}`, pakete('n', k, innen, was, { verteilen: true, rest }))
}
function klammerSpielWeg(s: UmformSpiel): ErkKarte[] {
  if (s.art === 'uHeft') return klammerWeg(s.zeilen[0])
  if (s.art === 'uBauen') {
    let i = 0
    const z = s.zeilen.map((r) => r.map((x) => x ?? s.karten[s.loesung[i++]]))
    return z.flatMap(([k, a, b], nr) => (nr ? [{ ...termKarte('Eine andere Klammer', `Verteile ${kurz(s.ziel)} jetzt auf ${k} Pakete. Was liegt in jedem Paket?`, { a, b }, 'n', `Teile beide Teile durch ${k}.`, `${s.ziel.a} ÷ ${k} = ${a} und ${s.ziel.b} ÷ ${k} = ${b}`, pakete('n', k, { a, b }, 'beide', { verteilen: true })) }] : [verteilen(k, { a, b }, 'n', true), verteilen(k, { a, b }, 'z', false)]))
  }
  if (s.art === 'uKleckse') {
    const zahlen = [...s.text.matchAll(/\d+/g)].map((m) => Number(m[0]))
    if (s.form === 'mal') return [verteilen(zahlen[0], { a: 1, b: s.loesung[0] }, 'z', false)]
    if (s.form === 'vorne') {
      const [y] = zahlen
      const k = s.loesung[0]
      return [zahlKarte('Pakete zählen', `In jedem Paket liegen n und ${y}. Zusammen sind es ${k}n. Wie viele Pakete sind es?`, 'Pakete:', k, `In jedem Paket ist genau ein n.`, `${k}n sind ${k} Pakete mit je einem n. Kontrolle: ${k} ⋅ ${y} = ${k * y}`, pakete('n', k, { a: 1, b: y }, 'k'))]
    }
    if (s.form === 'zwei') {
      const [k, x] = zahlen
      return [verteilen(k, { a: x, b: s.loesung[0] }, 'z', false), oeffnen(k, { a: x, b: s.loesung[0] }, 'n')[0]]
    }
    if (s.form === 'dazu') {
      const k = zahlen[0]
      const [y, x] = s.loesung
      return [verteilen(k, { a: 1, b: y }, 'z', false), zahlKarte('Die n vergleichen', `In den ${k} Paketen sind ${k}n. Rechts steht ${k + x}n. Wie viele n kommen noch dazu?`, 'Es fehlen n:', x, `Ergänze von ${k} auf ${k + x}.`, `${k}n+${kurz(N(x))} = ${k + x}n`, latte('n', [N(k), N(x)], { luecke: 1, ganz: `${k + x}n` }))]
    }
    const [links, rechts] = s.text.split('=')
    const start = Number(/^\d+/.exec(links)![0])
    const a = netto(/\((.*?)\+■/.exec(links)![1]).a
    const bleibt = Number(/\d+/.exec(rechts)![0])
    return [zahlKarte('Was ging weg?', `Links steht am Anfang ${start}. Rechts bleibt ${bleibt}, und ${kurz(N(a))} ${a === 1 ? 'ist' : 'sind'} weg. Wie viel wurde ausser ${kurz(N(a))} noch weggenommen?`, 'Weg:', s.loesung[0], `Vergleiche ${start} und ${bleibt}.`, `${start} − ${bleibt} = ${s.loesung[0]}`, bild({ art: 'weg', v: 'n', start: Z(start), weg: { a, b: s.loesung[0] }, schritt: 2, verdeckt: true }))]
  }
  return []
}

/* ═══════ Der Weg zu einer Aufgabe ═══════ */
export function umformWeg(a: Aufgabe): ErkKarte[] {
  const s = a.spiel as UmformSpiel | undefined
  const v = a.vorlage ?? ''
  if (s?.art === 'uLuecke') {
    const teile = s.loesung.map((i) => s.stuecke[i])
    const [ns, zs] = [teile.filter((t) => t.a), teile.filter((t) => t.b)]
    /* Je ein Brett liegt schon, wenn es mehrere gibt */
    const da = [...(ns.length > 1 ? [ns[0]] : []), ...(zs.length > 1 ? [zs[0]] : [])]
    return da.length ? ergaenzen(s.ziel, da, 'n', 'Die Lücke') : zaehlen(teile, 'n')
  }
  if (s?.art === 'uRechteck') {
    const [oben, rechts] = s.loesung.map((i) => s.karten[i])
    const halb = plus([oben, rechts])
    const l = [
      termKarte('Die Hälfte', `Gegenüberliegende Seiten sind gleich lang. Oben und rechts zusammen sind also der halbe Umfang. Wie lang ist die Hälfte von ${kurz(s.ziel)}?`, halb, 'n', `Teile die n durch 2. Teile auch die Zahl durch 2.`, `Die Hälfte von ${kurz(s.ziel)} ist ${kurz(halb)}.`, pakete('n', 2, halb, 'beide', { verteilen: true })),
      termKarte('Die andere Seite', `${s.fest ? 'Oben steht' : 'Leg zum Beispiel oben'} ${kurz(oben)}${s.fest ? '' : ' hin'}. Oben und rechts sind zusammen ${kurz(halb)}. Wie lang ist die Seite rechts?`, rechts, 'n', `Nimm ${kurz(oben)} von ${kurz(halb)} weg.`, `Oben ${kurz(oben)} und rechts ${kurz(rechts)} ergeben zusammen ${kurz(halb)}.`, latte('n', [oben, rechts], { luecke: 1, ganz: kurz(halb) })),
    ]
    if (rechts.a === 0) l[1].label = 'Länge:'
    return l
  }
  if (s && ['uKoerbe', 'uDomino', 'uTarnen'].includes(s.art)) return gleichWeg(s)
  if (s && ['uWeg', 'uQuadrat'].includes(s.art)) return fassenWeg(s)
  if (s) return klammerSpielWeg(s)
  if (v.startsWith('strecke-')) return streckeWeg(a)
  if (/^terme-gleiche-stelle-3-wert/.test(a.id)) {
    const [l, r] = gleicheTerme(a)
    const n = gleichBei(netto(l), netto(r)) as number
    return [zahlKarte('Wo sind sie gleich?', `Verändere n mit Plus und Minus. Bei welchem n sind die Balken gleich lang?`, 'n =', n, 'Vergleiche die beiden Zahlen am Ende der Balken.', `Bei n = ${n} sind beide gleich lang. Gefragt ist jetzt, welche Zahl sie dort ergeben.`, paar(l, r, 'n'))]
  }
  if (v === 'terme-gleiche-stelle') { const [l, r] = gleicheTerme(a); const n = / bei n = (\d+)/.exec(a.frage); return beideRechnen(l, r, 'n', n ? Number(n[1]) : a.zahl!.wert === 1 ? 2 : 1, null) }
  const term = frageTerm(a)
  if (v === 'zusammen-eingabe') {
    const l = sortieren(zerlege(term, 'n').map((x) => x.teil!), 'n', `${term} besteht aus Teilen mit n und aus Zahlen.`)
    const n = / bei n = (\d+)/.exec(a.frage)
    if (/vor dem n\?/.test(a.frage)) return [...l.slice(1), l[0]]
    if (n) { const g = netto(term); l.push(zahlKarte(`Setze ${n[1]} ein`, `Zusammengefasst ist es ${kurz(g)}. Wie viel ist ${kurz(N(g.a))} bei n = ${n[1]}?`, 'Ergebnis:', g.a * Number(n[1]), `${kurz(N(g.a))} heisst ${g.a} mal n.`, `${g.a} ⋅ ${n[1]} = ${g.a * Number(n[1])}. Jetzt fehlt nur noch die Zahl ${g.b}.`)) }
    return l
  }
  return klammerWeg(term)
}
/** «Fasse zusammen: 3n+4» oder «Fasse 3n+4 zusammen.» */
export const frageTerm = (a: Aufgabe) => a.frage.split(': ')[1] ?? /Fasse (\S+) zusammen/.exec(a.frage)?.[1] ?? ''
const gleicheTerme = (a: Aufgabe): [string, string] => { const m = /([\dn+−]*n[\dn+−]*) und ([\dn+−]+)/.exec(a.frage)!; return [m[1], m[2]] }
/** Bei «Wann sind beide gleich?» hilft das Bild auch bei der Frage selbst: Das Kind verändert n */
export function umformFrageBild(a: Aufgabe): ErkBild | null {
  if (a.vorlage === 'terme-gleiche-stelle') { const [l, r] = gleicheTerme(a); const n = / bei n = (\d+)/.exec(a.frage); return paar(l, r, 'n', n ? { n: Number(n[1]), fest: true } : {}) }
  if (a.vorlage === 'strecke-wert' && /gleich lang\?/.test(a.frage)) { const m = /Strecke A ist (\S+) cm lang, Strecke B ist (\S+) cm lang/.exec(a.frage)!; return paar(m[1], m[2], buchstabe(m[1])) }
  /* Bei leicht gehört das Bild zur Frage */
  const s = a.bild ? streckenStuecke(a) : null
  if (s) return latte(s.v, s.teile)
  if (a.bild && a.vorlage === 'strecke-fehlt') { const v = buchstabe(a.frage); const m = /Strecke ist (\S+) lang\. Ein Stück ist (\S+) lang/.exec(a.frage)!; const [g, t] = [netto(m[1], v), netto(m[2], v)]; return latte(v, [t, { a: g.a - t.a, b: g.b - t.b }], { luecke: 1, ganz: m[1] }) }
  return null
}
/** Aufgaben derselben Art: gleiche Vorlage, gleiche Schwierigkeit, gleiche Sorte Frage */
export function umformBauart(a: Aufgabe): string {
  const s = a.spiel as UmformSpiel | undefined
  const sorte = s ? (s.art === 'uKleckse' ? s.form : s.art === 'uTarnen' ? s.regel : s.art === 'uHeft' ? s.zeilen[0].replace(/\d+/g, '') : '') : /^strecke-wert/.test(a.id) ? /(gleich|diff|m lang)/.exec(a.id)?.[0] ?? '' : /^(terme|zusammen)/.test(a.id) ? /unterschied|wert|zahl/.exec(a.id)?.[0] ?? '' : /^klammer/.test(a.id) ? frageTerm(a).replace(/\d+/g, '').replace(/[abnx]/g, 'n') : ''
  return `${a.vorlage}|${a.schwierigkeit}|${a.zahl ? 'e' : 'w'}|${sorte}`
}
