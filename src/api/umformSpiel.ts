/*
  Handlungs-Aufgaben zu «Terme umformen» (Lernziele tv-4-1 bis tv-4-3 und tv-5-1).
  Zehn Typen: Lücke füllen, Rechteck bauen, Immer/manchmal/nie, Term-Domino, Term tarnen, Weg durchs Feld, Zauberquadrat,
  Klammer bauen, Verkleckste Klammer, Heft korrigieren. Bis 40 Aufgaben pro Schwierigkeit.
  Die Eingaben sind immer eine Liste von Texten («ein»). Gezeichnet wird in UmformSpiel.vue.
*/
import { mische, sammle, von, type SpielMarke, type SpielPruefung } from './grundStufe1'
import { istKurzerTerm, termGleich, termWert } from './termPruefen'
import type { ANB, Aufgabe, Schwierigkeit, Stufe, UmformSpiel } from './types'

export const UMFORM_VORLAGEN = ['umform-luecke', 'umform-rechteck', 'umform-koerbe', 'umform-domino', 'umform-tarnen', 'umform-weg', 'umform-quadrat', 'umform-bauen', 'umform-kleckse', 'umform-heft'] as const
/** Klammern kommen im Level 5 dran, alles andere im Level 4 */
export const umformStufe = (v: UmformVorlage): Stufe => (['umform-bauen', 'umform-kleckse', 'umform-heft'].includes(v) ? 5 : 4)
export type UmformVorlage = (typeof UMFORM_VORLAGEN)[number]
type Zufall = Parameters<typeof von>[0]
const wahl = <T,>(z: Zufall, l: readonly T[]): T => l[von(z, 0, l.length - 1)]

/** «3n+4», «n−2», «5» */
export function umTerm({ a, b }: ANB): string {
  const n = a === 0 ? '' : `${a === 1 ? '' : a === -1 ? '−' : a < 0 ? `−${-a}` : a}n`
  return n === '' ? String(b).replace('-', '−') : `${n}${b > 0 ? `+${b}` : b < 0 ? `−${-b}` : ''}`
}
const plus = (l: ANB[]): ANB => l.reduce((x, y) => ({ a: x.a + y.a, b: x.b + y.b }), { a: 0, b: 0 })
const mal = (k: number, t: ANB): ANB => ({ a: k * t.a, b: k * t.b })
const gleich = (x: ANB, y: ANB) => x.a === y.a && x.b === y.b
/** Teile hintereinander schreiben: 2n, 3, −n → «2n+3−n» */
export const umSumme = (l: ANB[]) => l.map((t, i) => { const s = umTerm(t); return i && !s.startsWith('−') ? `+${s}` : s }).join('')

/** Die Linien im Zauberquadrat: waagrecht, senkrecht, schräg */
export const LINIEN = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]] as const
/** In dieser Reihenfolge kann man die leeren Felder ausrechnen: Feld und die Linie, die sonst voll ist */
export function quadratWeg(weg: number[]): { feld: number; linie: readonly number[] }[] {
  const leer = new Set(weg)
  const l: { feld: number; linie: readonly number[] }[] = []
  for (;;) {
    const linie = LINIEN.find((x) => x.filter((f) => leer.has(f)).length === 1)
    if (!linie) return l
    const feld = linie.find((f) => leer.has(f))!
    leer.delete(feld)
    l.push({ feld, linie })
  }
}
export const quadratSumme = (f: ANB[]) => plus([f[0], f[1], f[2]])
export const nachbarn = (x: number, y: number, spalten: number) => Math.abs((x % spalten) - (y % spalten)) + Math.abs(Math.floor(x / spalten) - Math.floor(y / spalten)) === 1
export const wegFelder = (t: string) => (t ? t.split(',').map(Number) : [])
/** Lücken in «Klammer bauen»: Zeile und Stelle (0 = vor der Klammer, 1 = vor n, 2 = am Schluss) */
export const bauLuecken = (s: Extract<UmformSpiel, { art: 'uBauen' }>) => s.zeilen.flatMap((z, zeile) => z.flatMap((x, stelle) => (x === null ? [{ zeile, stelle }] : [])))
function bauZeilen(s: Extract<UmformSpiel, { art: 'uBauen' }>, ein: string[]): number[][] {
  const zeilen = s.zeilen.map((z) => z.map((x) => x ?? 0))
  bauLuecken(s).forEach((k, i) => { zeilen[k.zeile][k.stelle] = s.karten[Number(ein[i])] })
  return zeilen
}
const klammer = ([v, x, y]: number[]) => `${v}(${umTerm({ a: x, b: y })})`
const zahlKleckse = (s: Extract<UmformSpiel, { art: 'uKleckse' }>, ein: string[]) => { let i = 0; return s.text.replace(/■/g, () => ein[i++] || '■') }
/** Teile eines Terms ausserhalb von Klammern zählen */
function teileZaehlen(t: string): number {
  let tiefe = 0, n = 1
  const s = t.replace(/\s/g, '')
  ;[...s].forEach((c, i) => { if (c === '(') tiefe++; else if (c === ')') tiefe--; else if (i && !tiefe && /[+\-−–]/.test(c)) n++ })
  return n
}

/* ---------- Regeln ---------- */
export function spielStartU(s: UmformSpiel): string[] {
  if (s.art === 'uRechteck') return [s.fest ? '0' : '', '']
  if (s.art === 'uWeg') return [String(s.start)]
  return spielLoesungU(s).map(() => '')
}
export function spielLoesungU(s: UmformSpiel): string[] {
  switch (s.art) {
    case 'uLuecke': return s.stuecke.map((_, i) => (s.loesung.includes(i) ? '1' : ''))
    case 'uRechteck': return s.loesung.map(String)
    case 'uKoerbe': return s.aussagen.map((x) => x.korb)
    case 'uDomino': return s.loesung.map(String)
    case 'uTarnen': return [s.regel === 'minus' ? umSumme([{ a: s.ziel.a + 1, b: 0 }, { a: 0, b: s.ziel.b }, { a: -1, b: 0 }]) : umSumme([{ a: s.ziel.a - 1, b: 0 }, { a: 0, b: s.ziel.b }, { a: 1, b: 0 }])]
    case 'uWeg': return [s.loesung.join(',')]
    case 'uQuadrat': return s.weg.map((f) => umTerm(s.felder[f]))
    case 'uBauen': case 'uKleckse': return s.loesung.map(String)
    case 'uHeft': return [String(s.falsch), s.richtig]
  }
}
export function spielBereitU(s: UmformSpiel, ein: string[]): boolean {
  if (s.art === 'uLuecke') return ein.some(Boolean)
  if (s.art === 'uWeg') return wegFelder(ein[0]).length > 1
  return ein.every((x) => x.trim() !== '')
}
export function spielTextU(s: UmformSpiel, ein: string[]): string {
  switch (s.art) {
    case 'uLuecke': return s.stuecke.filter((_, i) => ein[i]).map(umTerm).join(' und ') || '–'
    case 'uRechteck': return ein.map((x) => (x ? umTerm(s.karten[Number(x)]) : '?')).join(' und ')
    case 'uKoerbe': return s.aussagen.map((x, i) => `${x.l} = ${x.r}: ${{ i: 'immer', m: 'manchmal', n: 'nie' }[ein[i]] ?? '?'}`).join('; ')
    case 'uDomino': return ein.map((x) => (x ? `${s.steine[Number(x)].oben} | ${s.steine[Number(x)].unten}` : '?')).join(' → ')
    case 'uTarnen': return ein[0]
    case 'uWeg': return wegFelder(ein[0]).map((f) => umTerm(s.felder[f])).join(' → ')
    case 'uQuadrat': return ein.map((x) => x || '?').join(', ')
    case 'uBauen': return ein.every(Boolean) ? bauZeilen(s, ein).map(klammer).join(' und ') : '?'
    case 'uKleckse': return zahlKleckse(s, ein)
    case 'uHeft': return ein[0] ? `Zeile ${ein[0]}: ${ein[1] || '?'}` : '?'
  }
}

const ja = (ein: string[]): SpielPruefung => ({ richtig: true, rueck: '', marken: ein.map((): SpielMarke => 'richtig') })
const nein = (ein: string[], rueck: string, falsch: number[]): SpielPruefung => ({ richtig: false, rueck, marken: ein.map((_, i): SpielMarke => (falsch.includes(i) ? 'fast' : '')) })

/** Stimmt die Eingabe? Wenn nicht: ein Tipp zum Fehler, der die Lösung nicht verrät */
export function pruefeSpielU(s: UmformSpiel, ein: string[]): SpielPruefung {
  switch (s.art) {
    case 'uLuecke': {
      const liegt = s.stuecke.filter((_, i) => ein[i])
      const x = plus(liegt)
      if (gleich(x, s.ziel)) return s.anzahl && liegt.length !== s.anzahl ? nein(ein, `Die Länge stimmt. Es sollen aber genau ${s.anzahl} Bretter sein, du hast ${liegt.length}.`, []) : ja(ein)
      if (x.a !== s.ziel.a) return nein(ein, `Schau zuerst nur auf die Bretter mit n. Es sind ${x.a < s.ziel.a ? 'zu wenige' : 'zu viele'} n in der Lücke.`, [])
      return nein(ein, x.b < s.ziel.b ? 'Die n stimmen. Es fehlen noch Zentimeter.' : 'Die n stimmen. Es sind zu viele Zentimeter.', [])
    }
    case 'uRechteck': {
      const [x, y] = ein.map((k) => s.karten[Number(k)])
      const um = mal(2, plus([x, y]))
      if (gleich(um, s.ziel)) return ja(ein)
      const falsch = s.fest ? [1] : [0, 1]
      if (gleich(plus([x, y]), s.ziel)) return nein(ein, 'Du hast erst zwei Seiten gezählt. Jede Länge kommt beim Rechteck zweimal vor.', falsch)
      return nein(ein, `Dein Rechteck hat den Umfang ${umTerm(um)}. ${um.a !== s.ziel.a ? 'Vergleiche zuerst die n.' : 'Die n stimmen schon, die Zahl noch nicht.'}`, falsch)
    }
    case 'uKoerbe': {
      const i = s.aussagen.findIndex((x, k) => x.korb !== ein[k])
      if (i < 0) return ja(ein)
      const x = `${s.aussagen[i].l} = ${s.aussagen[i].r}`
      return nein(ein, ein[i] !== 'm' ? `Probiere bei ${x} mehr als eine Zahl aus.` : s.aussagen[i].korb === 'i' ? `Findest du eine Zahl, bei der ${x} nicht stimmt?` : `Findest du eine Zahl, bei der ${x} stimmt?`, [i])
    }
    case 'uDomino': {
      let vor = s.start
      for (let i = 0; i < ein.length; i++) {
        const st = s.steine[Number(ein[i])]
        if (!termGleich(vor, st.oben)) return nein(ein, `Hier berühren sich ${vor} und ${st.oben}. Das ist nicht gleich viel.`, [i])
        vor = st.unten
      }
      return termGleich(vor, s.ende) ? ja(ein) : nein(ein, `Hier berühren sich ${vor} und ${s.ende}. Das ist nicht gleich viel.`, [ein.length - 1])
    }
    case 'uTarnen': {
      const t = ein[0].trim(), ziel = umTerm(s.ziel)
      const w = termWert(t, 2)
      if (w === null) return nein(ein, 'Das ist noch kein fertiger Term. Schau nach, ob ein Zeichen fehlt oder zu viel ist.', [0])
      if (!termGleich(t, ziel)) return nein(ein, w === termWert(ziel, 2) ? 'Setze n = 1 in beide Terme ein. Dein Term ergibt dort etwas anderes.' : `Setze n = 2 ein: ${ziel} ergibt ${termWert(ziel, 2)}, dein Term ergibt ${w}.`.replace('-', '−'), [0])
      if (t.replace(/\s/g, '').toLowerCase() === ziel) return nein(ein, 'Das ist noch derselbe Term. Schreibe ihn anders.', [0])
      if (s.regel === 'drei' && teileZaehlen(t) !== 3) return nein(ein, `Dein Term ist gleich viel wert, hat aber ${teileZaehlen(t) === 1 ? '1 Teil' : `${teileZaehlen(t)} Teile`} statt 3.`, [0])
      if (s.regel === 'minus' && !/[-−–]/.test(t)) return nein(ein, 'Dein Term ist gleich viel wert. Es fehlt noch ein Minus.', [0])
      return ja(ein)
    }
    case 'uWeg': {
      const x = plus(wegFelder(ein[0]).map((f) => s.felder[f]))
      return gleich(x, s.ziel) ? ja(ein) : nein(ein, `Du hast ${umTerm(x)} gesammelt. Vergleiche: Fehlen dir n oder Zahlen, oder hast du zu viel?`, [0])
    }
    case 'uQuadrat': {
      const falsch = ein.map((x, i) => (termGleich(x, umTerm(s.felder[s.weg[i]])) ? -1 : i)).filter((i) => i >= 0)
      if (!falsch.length) return ja(ein)
      /* Zuerst das Feld, das man zuerst ausrechnen kann */
      const erstes = quadratWeg(s.weg).find((w) => falsch.includes(s.weg.indexOf(w.feld)))!
      const da = plus(erstes.linie.filter((f) => f !== erstes.feld).map((f) => s.felder[f]))
      return nein(ein, `In der Reihe stehen schon zusammen ${umTerm(da)}. Wie viel fehlt bis ${umTerm(quadratSumme(s.felder))}?`, [s.weg.indexOf(erstes.feld)])
    }
    case 'uBauen': {
      const zeilen = bauZeilen(s, ein), stellen = bauLuecken(s)
      const i = zeilen.findIndex(([v, x, y]) => v * x !== s.ziel.a || v * y !== s.ziel.b)
      if (i >= 0) {
        const [v, x, y] = zeilen[i]
        const falsch = stellen.map((k, j) => (k.zeile === i ? j : -1)).filter((j) => j >= 0)
        if (v * x === s.ziel.a && y === s.ziel.b) return nein(ein, 'Die Zahl vor der Klammer gilt auch für den zweiten Teil.', falsch)
        return nein(ein, `${klammer(zeilen[i])} ergibt ${umTerm({ a: v * x, b: v * y })}. Gesucht ist ${umTerm(s.ziel)}.`, falsch)
      }
      return zeilen.length > 1 && zeilen[0][0] === zeilen[1][0] ? nein(ein, 'Beide Klammern stimmen, sind aber gleich. Finde noch eine andere.', stellen.map((k, j) => (k.zeile === 1 ? j : -1))) : ja(ein)
    }
    case 'uKleckse': {
      const falsch = ein.map((x, i) => (Number(x) === s.loesung[i] ? -1 : i)).filter((i) => i >= 0)
      if (!falsch.length) return ja(ein)
      const rechts = Number(/(\d+)(?:−\d*n)?$/.exec(s.text)![1])
      const e = Number(ein[falsch[0]])
      if (s.form === 'minus') return nein(ein, e === rechts ? 'Das ist, was am Schluss übrig bleibt. Gesucht ist, was weggenommen wurde.' : 'Das Minus vor der Klammer gilt auch für die Zahl unter dem Klecks. Wie viel wurde weggenommen?', falsch)
      if (falsch[0] === 0 && s.form !== 'vorne' && e === rechts) return nein(ein, 'So viel ist es in allen Klammern zusammen. Gesucht ist die Zahl in einer Klammer.', falsch)
      if (falsch[0] === 1 && s.form === 'dazu') return nein(ein, 'Die Klammer stimmt. Zähle, wie viele n aus der Klammer kommen. Wie viele fehlen noch?', falsch)
      return nein(ein, 'Setze deine Zahl ein und löse die Klammer auf. Vergleiche dann mit der rechten Seite.', falsch)
    }
    case 'uHeft': {
      const zeile = Number(ein[0])
      if (zeile !== s.falsch) return nein(ein, zeile < s.falsch ? 'Diese Zeile stimmt. Schau weiter.' : 'Weiter oben steckt schon ein Fehler. Suche die erste falsche Zeile.', [0])
      const t = ein[1]
      if (!termGleich(t, s.zeilen[0])) return nein(ein, `Die Zeile hast du gefunden. ${s.fehler === 'teil' ? 'Was vor der Klammer steht, gilt für jeden Teil darin.' : s.fehler === 'zeichen' ? 'Das Minus vor der Klammer gilt für jeden Teil darin.' : 'Zähle nur die n zusammen und nur die Zahlen zusammen.'}`, [1])
      if (t.includes('(')) return nein(ein, 'Der Term stimmt, aber die Klammer soll weg.', [1])
      if (istKurzerTerm(s.richtig) && !istKurzerTerm(t)) return nein(ein, 'Der Term stimmt, aber es geht noch kürzer.', [1])
      return ja(ein)
    }
  }
}

/* ---------- Die Aufgaben würfeln ---------- */
const N = (a: number): ANB => ({ a, b: 0 })
const Z = (b: number): ANB => ({ a: 0, b })
const PERSONEN = ['Lena', 'Noah', 'Mia', 'Luca', 'Elif', 'Ben', 'Sara', 'Tim', 'Nora', 'Leo']
const MAX = { 1: 10, 2: 15, 3: 25 } as const
/** Denselben Term anders schreiben */
function anders(z: Zufall, t: ANB, s: Schwierigkeit): string {
  const formen: string[] = []
  if (t.a >= 2) { const k = von(z, 1, t.a - 1); formen.push(umSumme([N(k), Z(t.b), N(t.a - k)]), umSumme([N(k), N(t.a - k), Z(t.b)])) }
  if (t.b >= 4) { const k = von(z, 1, t.b - 1); formen.push(umSumme([Z(k), N(t.a), Z(t.b - k)])) }
  if (s === 3) { const k = von(z, 1, 3); formen.push(umSumme([N(t.a + k), Z(t.b), N(-k)]), umSumme([N(t.a), Z(t.b + k), Z(-k)])) }
  return formen.length ? wahl(z, formen) : umSumme([Z(t.b), N(t.a)])
}
/** Karten sind gemischt: Dieselbe Aufgabe mit anderer Reihenfolge der Karten zählt nur einmal */
function nurEinmal(wurf: (z: Zufall, i: number) => UmformSpiel | null, kern: (s: UmformSpiel) => string) {
  const da = new Set<string>()
  return (z: Zufall, i: number) => { const s = wurf(z, i); if (!s) return null; const k = kern(s); if (da.has(k)) return null; da.add(k); return s }
}
const loesungsKern = (s: UmformSpiel) => `${spielTextU(s, spielLoesungU(s))}${s.art === 'uBauen' ? s.zeilen[0].indexOf(null) : ''}`
const ERZEUGER: Record<UmformVorlage, (s: Schwierigkeit) => UmformSpiel[]> = {
  'umform-luecke': (s) => sammle<UmformSpiel>(4310 + s, (z) => {
    const teileN = s === 1 ? wahl(z, [[1, 1], [2], [2, 1]]) : wahl(z, [[2, 1], [2, 1, 1], [2, 2], [3, 1]])
    const z1 = von(z, 2, s === 1 ? 6 : 8), z2 = von(z, 2, s === 1 ? 6 : 8)
    if (z1 === z2 || z1 + z2 > MAX[s]) return null
    const gut = [...teileN.map(N), ...(s === 1 && von(z, 0, 1) ? [Z(z1)] : [Z(z1), Z(z2)])]
    const extra = s === 1 ? [Z(von(z, 2, 7))] : [N(wahl(z, [1, 2])), Z(von(z, 2, 9)), Z(von(z, 2, 9))]
    const reihe = mische(z, [...gut.map((t) => ({ t, gut: true })), ...extra.map((t) => ({ t, gut: false }))])
    return { art: 'uLuecke', ziel: plus(gut), stuecke: reihe.map((x) => x.t), anzahl: s === 3 ? gut.length : 0, loesung: reihe.map((x, i) => (x.gut ? i : -1)).filter((i) => i >= 0) }
  }),
  'umform-rechteck': (s) => sammle<UmformSpiel>(4320 + s, nurEinmal((z) => {
    const x: ANB = s === 3 ? { a: von(z, 1, 3), b: von(z, 1, 6) } : N(von(z, 1, s === 1 ? 2 : 4))
    const y: ANB = s === 3 ? { a: von(z, 0, 2), b: von(z, 2, 7) } : Z(von(z, 2, MAX[s]))
    const ziel = mal(2, plus([x, y]))
    /* Falsche Karten: das Doppelte (zwei Seiten statt eine) und knapp daneben */
    const falsch = [mal(2, y), s === 3 ? mal(2, x) : N(2 * x.a), { a: y.a, b: y.b + 1 }, ...(s === 3 ? [{ a: x.a + 1, b: x.b }] : [])]
    const namen = new Set([umTerm(x), umTerm(y)])
    if (namen.size < 2) return null
    const rest = mische(z, falsch.filter((t) => { const k = umTerm(t); if (namen.has(k)) return false; namen.add(k); return true }))
    if (s === 1) { const k = [x, ...mische(z, [y, ...rest])]; return { art: 'uRechteck', ziel, karten: k, fest: true, loesung: [0, k.indexOf(y)] } }
    const k = mische(z, [x, y, ...rest])
    return { art: 'uRechteck', ziel, karten: k, fest: false, loesung: [k.indexOf(x), k.indexOf(y)] }
  }, loesungsKern)),
  'umform-koerbe': (s) => sammle<UmformSpiel>(4110 + s, (z) => {
    const eine = (korb: 'i' | 'm' | 'n') => {
      const t: ANB = { a: von(z, 1, s + 1), b: von(z, 1, s === 1 ? 5 : 9) }
      if (korb === 'i') return { l: anders(z, t, s), r: umTerm(t), korb, bei: 0 }
      if (korb === 'n') return { l: s === 1 ? umTerm(t) : anders(z, t, s), r: umTerm({ a: t.a, b: t.b + von(z, 1, 3) }), korb, bei: 0 }
      const d = von(z, 1, s === 1 ? 1 : 3), k = von(z, 2, s === 3 ? 7 : 5)
      if (d * k > MAX[s]) return null
      const [l, r] = [umTerm({ a: t.a, b: d * k }), umTerm(N(t.a + d))]
      return s > 1 && von(z, 0, 1) ? { l: r, r: l, korb, bei: k } : { l, r, korb, bei: k }
    }
    const arten = mische(z, [...(['i', 'm', 'n'] as const), ...mische(z, ['i', 'm', 'n'] as const as unknown as ('i' | 'm' | 'n')[]).slice(0, s - 1)])
    const aussagen = arten.map(eine)
    if (aussagen.some((x) => !x || x.l === x.r) || new Set(aussagen.map((x) => x!.l)).size < arten.length) return null
    return { art: 'uKoerbe', aussagen: aussagen as NonNullable<(typeof aussagen)[number]>[] }
  }),
  'umform-domino': (s) => sammle<UmformSpiel>(4120 + s, (z) => {
    const zahl = s + 2
    const b = von(z, 2, 7), a = von(z, 2, 4)
    /* Ähnliche Terme: gleiche Zahlen, anders verteilt */
    const alle: ANB[] = [{ a, b }, { a: a + 1, b }, { a, b: b + 1 }, { a: a + 1, b: b + 1 }, { a: a + 2, b }, { a, b: b + 2 }, { a: a + 1, b: b + 2 }]
    const kette = mische(z, alle).slice(0, zahl + 1)
    const schreib = (t: ANB, i: number) => ((i + kette[0].a) % 2 ? [umTerm(t), anders(z, t, s)] : [anders(z, t, s), umTerm(t)])
    const p = kette.map(schreib)
    if (p.some(([x, y]) => x === y)) return null
    const steine = Array.from({ length: zahl }, (_, i) => ({ oben: p[i][1], unten: p[i + 1][0], nr: i }))
    const m = mische(z, steine)
    if (m.every((x, i) => x.nr === i)) return null
    return { art: 'uDomino', start: p[0][0], ende: p[zahl][1], steine: m.map(({ oben, unten }) => ({ oben, unten })), loesung: steine.map((x) => m.findIndex((y) => y.nr === x.nr)) }
  }),
  'umform-tarnen': (s) => sammle<UmformSpiel>(4130 + s, (z) => ({ art: 'uTarnen', ziel: { a: von(z, 2, 3 + s), b: von(z, 2, MAX[s] - 1) }, regel: s === 1 ? 'frei' : s === 2 ? 'drei' : 'minus' })),
  'umform-weg': (s) => sammle<UmformSpiel>(4210 + s, (z) => {
    const spalten = s === 1 ? 3 : 4, zeilen = s === 1 ? 3 : s === 2 ? 3 : 4, laenge = s === 1 ? 4 : s === 2 ? 5 : 6
    const feld = (): ANB => { const k = von(z, 0, 1) ? N(von(z, 1, s === 1 ? 2 : 3)) : Z(von(z, 1, s === 1 ? 4 : 6)); return s === 3 && von(z, 0, 3) === 0 ? mal(-1, k) : k }
    const felder = Array.from({ length: spalten * zeilen }, feld)
    const start = spalten * von(z, 0, zeilen - 1)
    if (felder[start].a < 1) return null /* Der Weg beginnt immer mit n */
    const weg = [start]
    while (weg.length < laenge) {
      const frei = felder.map((_, i) => i).filter((i) => !weg.includes(i) && nachbarn(i, weg[weg.length - 1], spalten))
      if (!frei.length) return null
      weg.push(wahl(z, frei))
    }
    const ziel = plus(weg.map((f) => felder[f]))
    if (ziel.a < 3 || ziel.a <= felder[start].a || ziel.b < 2 || !weg.some((f, i) => i && felder[f].a) || (s === 3 && !weg.some((f) => felder[f].a < 0 || felder[f].b < 0))) return null
    return { art: 'uWeg', spalten, felder, start, ziel, loesung: weg }
  }),
  'umform-quadrat': (s) => sammle<UmformSpiel>(4220 + s, (z) => {
    /* Bauplan jedes Zauberquadrats: Mitte m und zwei Schritte p und q */
    const m: ANB = { a: s === 1 ? 2 : von(z, 2, 3), b: von(z, 3, s === 1 ? 4 : 5) }
    const p: ANB = { a: wahl(z, [1, -1]), b: von(z, 1, 3) }, q: ANB = { a: 0, b: von(z, 1, s === 3 ? 4 : 2) }
    const f = (x: number, y: number) => plus([m, mal(x, p), mal(y, q)])
    const felder = [f(0, -1), f(1, 1), f(-1, 0), f(-1, 1), m, f(1, -1), f(1, 0), f(-1, -1), f(0, 1)]
    if (new Set(felder.map(umTerm)).size < 9 || felder.some((t) => t.a < 1 || (s < 3 && t.b < 0)) || (s === 3 && !felder.some((t) => t.b < 0))) return null
    const weg = mische(z, [0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, s + 1).sort((x, y) => x - y)
    return quadratWeg(weg).length === weg.length ? { art: 'uQuadrat', felder, weg } : null
  }),
  'umform-bauen': (s) => sammle<UmformSpiel>(5110 + s, nurEinmal((z, i) => {
    const v = von(z, 2, s === 1 ? 4 : 6), x = von(z, 2, s === 1 ? 4 : 5), y = von(z, 2, s === 1 ? 6 : 7)
    if (s < 3) {
      if (new Set([v, x, y]).size < 3) return null
      const ziel = { a: v * x, b: v * y }
      if (s === 1) {
        const wo = i % 3, gut = [v, x, y][wo]
        const karten = mische(z, [...new Set([gut, wo === 2 ? ziel.b : wo === 1 ? ziel.a : v + 1, gut + 1, gut > 2 ? gut - 1 : gut + 2])])
        return { art: 'uBauen', ziel, zeilen: [[v, x, y].map((k, j) => (j === wo ? null : k))], karten, loesung: [karten.indexOf(gut)] }
      }
      const karten = mische(z, [v, x, y, ...[ziel.b, v * x === 8 ? 9 : v + x, y + 1].filter((k) => k !== v && k !== x && k !== y).slice(0, 2)])
      return { art: 'uBauen', ziel, zeilen: [[null, null, null]], karten, loesung: [v, x, y].map((k) => karten.indexOf(k)) }
    }
    /* Zwei verschiedene Klammern: a = v ⋅ w, b ist durch v und w teilbar */
    const w = von(z, 2, 6), g = von(z, 2, 4)
    if (v >= w || v * w * g > 60) return null
    const gut = [v, w, w * g, w, v, v * g]
    const extra = [v * w * g, v * g + 1].filter((k) => !gut.includes(k)).slice(0, 1)
    const reihe = mische(z, [...gut.map((k, nr) => ({ k, nr })), ...extra.map((k) => ({ k, nr: -1 }))])
    return { art: 'uBauen', ziel: { a: v * w, b: v * w * g }, zeilen: [[null, null, null], [null, null, null]], karten: reihe.map((r) => r.k), loesung: gut.map((_, nr) => reihe.findIndex((r) => r.nr === nr)) }
  }, loesungsKern)),
  'umform-kleckse': (s) => sammle<UmformSpiel>(5120 + s, (z, i) => {
    const v = von(z, 2, s === 1 ? 5 : 6), x = von(z, 2, 4), y = von(z, 2, s === 1 ? 6 : 8)
    if (s === 1) return i % 3 === 2 ? { art: 'uKleckse', form: 'vorne', text: `■(n+${y}) = ${v}n+${v * y}`, loesung: [v] } : { art: 'uKleckse', form: 'mal', text: `${v}(n+■) = ${v}n+${v * y}`, loesung: [y] }
    if (s === 2) return i % 2 ? { art: 'uKleckse', form: 'dazu', text: `${v}(n+■)+■n = ${v + x}n+${v * y}`, loesung: [y, x] } : { art: 'uKleckse', form: 'zwei', text: `${v}(${x}n+■) = ■n+${v * y}`, loesung: [y, v * x] }
    const g = von(z, 12, 25), k = von(z, 3, 9), a = von(z, 1, 3)
    if (g - k === k) return null
    return { art: 'uKleckse', form: 'minus', text: `${g}−(${umTerm(N(a))}+■) = ${g - k}−${umTerm(N(a))}`, loesung: [k] }
  }),
  'umform-heft': (s) => sammle<UmformSpiel>(5130 + s, (z, i) => {
    const wer = wahl(z, PERSONEN), v = von(z, 2, 5), y = von(z, 2, 6), w = von(z, 2, 4), u = von(z, 2, 6)
    const auf = i % 3 !== 2
    if (s === 3) {
      const g = von(z, 12, 25), c = v + 1
      if (g - y < 1) return null
      const kopf = `${g}−(n+${y})+${c}n`
      const [r1, r2] = [`${g}−n−${y}+${c}n`, umTerm({ a: c - 1, b: g - y })]
      return auf ? { art: 'uHeft', wer, zeilen: [kopf, `${g}−n+${y}+${c}n`, `${c}n−n+${g}+${y}`, umTerm({ a: c - 1, b: g + y })], falsch: 1, richtig: r1, fehler: 'zeichen' }
        : { art: 'uHeft', wer, zeilen: [kopf, r1, `${c}n−n+${g}−${y}`, umTerm({ a: c + 1, b: g - y })], falsch: 3, richtig: r2, fehler: 'summe' }
    }
    if (s === 1) {
      const kopf = `${v}(n+${y})+${w}n`, r1 = `${v}n+${v * y}+${w}n`, r2 = umTerm({ a: v + w, b: v * y })
      return auf ? { art: 'uHeft', wer, zeilen: [kopf, `${v}n+${y}+${w}n`, umTerm({ a: v + w, b: y })], falsch: 1, richtig: r1, fehler: 'teil' } : { art: 'uHeft', wer, zeilen: [kopf, r1, `${v + w + v * y}n`], falsch: 2, richtig: r2, fehler: 'summe' }
    }
    if (v === w) return null
    const kopf = `${v}(n+${y})+${w}(n+${u})`, r1 = `${v}n+${v * y}+${w}n+${w * u}`, r2 = `${v}n+${w}n+${v * y}+${w * u}`, r3 = umTerm({ a: v + w, b: v * y + w * u })
    return auf ? { art: 'uHeft', wer, zeilen: [kopf, `${v}n+${v * y}+${w}n+${u}`, `${v}n+${w}n+${v * y}+${u}`, umTerm({ a: v + w, b: v * y + u })], falsch: 1, richtig: r1, fehler: 'teil' }
      : { art: 'uHeft', wer, zeilen: [kopf, r1, r2, umTerm({ a: v * w, b: v * y + w * u })], falsch: 3, richtig: r3, fehler: 'summe' }
  }),
}

/** Frage, Rechenweg und drei Hinweise (der erste ohne Zahl, der dritte höchstens mit dem ersten Rechenschritt) */
function texte(s: UmformSpiel): { frage: string; weg: string; hinweise: string[] } {
  const l = spielLoesungU(s)
  switch (s.art) {
    case 'uLuecke': return {
      frage: `Die Lücke ist ${umTerm(s.ziel)} cm lang. Lege Bretter hinein, bis sie genau voll ist.${s.anzahl ? ` Nimm genau ${s.anzahl} Bretter.` : ''}`,
      weg: `Zum Beispiel: ${umSumme(s.loesung.map((i) => s.stuecke[i]))} = ${umTerm(s.ziel)}.`,
      hinweise: ['Welche Bretter haben ein n in der Länge? Welche nicht?', 'Lege zuerst die Bretter mit n, bis die Anzahl n stimmt. Fülle danach die Zentimeter auf.', `Die Bretter mit n müssen zusammen ${umTerm(N(s.ziel.a))} ergeben.`],
    }
    case 'uRechteck': {
      const [x, y] = s.loesung.map((i) => s.karten[i])
      return {
        frage: `Baue ein Rechteck mit dem Umfang ${umTerm(s.ziel)} cm. ${s.fest ? 'Eine Seite steht schon da. Lege die Länge für die andere Seite hin.' : 'Lege an jede Seite die passende Länge.'}`,
        weg: `${umTerm(x)} und ${umTerm(y)} kommen je zweimal vor: ${umTerm(mal(2, x))} und ${umTerm(mal(2, y))} sind zusammen ${umTerm(s.ziel)}.`,
        hinweise: ['Wie oft kommt jede Länge vor, wenn du rundherum gehst?', 'Zwei Seiten zusammen sind die Hälfte des Umfangs.', `Halbiere zuerst die n: ${umTerm(N(s.ziel.a))} ÷ 2.`],
      }
    }
    case 'uKoerbe': return {
      frage: 'Stimmen diese Behauptungen für jede Zahl n (immer), nur für eine Zahl (manchmal) oder für keine (nie)? Lege jede Karte in den passenden Korb.',
      weg: s.aussagen.map((x) => `${x.l} = ${x.r}: ${x.korb === 'i' ? 'immer' : x.korb === 'n' ? 'nie' : `nur bei n = ${x.bei}`}`).join('. ') + '.',
      hinweise: ['Reicht es, eine einzige Zahl auszuprobieren?', 'Fasse beide Seiten zusammen. Sind sie dann genau gleich, stimmt es immer. Sonst probierst du verschiedene Zahlen aus.', 'Beginne mit n = 1 und nimm dann grössere Zahlen. Kommen sich die beiden Seiten näher oder nicht?'],
    }
    case 'uDomino': return {
      frage: 'Lege die Steine vom Start bis zum Ziel. Wo sich zwei Steine berühren, müssen die Terme gleich viel ergeben.',
      weg: `${[s.start, ...s.loesung.map((i) => `${s.steine[i].oben} | ${s.steine[i].unten}`), s.ende].join(' → ')}.`,
      hinweise: ['Welcher Stein passt an den Start?', 'Fasse jeden Term zusammen. Dann siehst du, welche gleich sind.', `Beginne beim Start: ${s.start}. Wie viele n sind es, und welche Zahl kommt dazu?`],
    }
    case 'uTarnen': return {
      frage: `Tarne den Term ${umTerm(s.ziel)}: Schreibe ihn so um, dass er anders aussieht, aber für jede Zahl gleich viel ergibt.${s.regel === 'drei' ? ' Dein Term soll genau 3 Teile haben.' : s.regel === 'minus' ? ' In deinem Term soll ein Minus vorkommen.' : ''}`,
      weg: `Zum Beispiel: ${l[0]} = ${umTerm(s.ziel)}.`,
      hinweise: ['Was darfst du an einem Term ändern, ohne dass sich das Ergebnis ändert?', s.regel === 'minus' ? 'Du darfst zuerst zu viel nehmen und das Zuviel wieder wegnehmen.' : 'Du darfst einen Teil in zwei kleinere Teile zerlegen und die Reihenfolge ändern.', s.regel === 'minus' ? `Beginne mit ${umTerm(N(s.ziel.a + 1))}. Was musst du wieder wegnehmen?` : `Zerlege zuerst ${umTerm(N(s.ziel.a))} in zwei Teile.`],
    }
    case 'uWeg': return {
      frage: `Starte beim gelben Feld und wische einen Weg durchs Feld. Sammle dabei genau ${umTerm(s.ziel)}.`,
      weg: `Zum Beispiel: ${umSumme(s.loesung.map((f) => s.felder[f]))} = ${umTerm(s.ziel)}.`,
      hinweise: ['Was sammelst du schon beim gelben Feld ein?', 'Zähle unterwegs getrennt: Wie viele n hast du, und welche Zahl?', `Beim gelben Feld hast du ${umTerm(s.felder[s.start])}. Wie viele n fehlen dir noch bis ${umTerm(N(s.ziel.a))}?`],
    }
    case 'uQuadrat': {
      const erst = quadratWeg(s.weg)[0]
      const da = erst.linie.filter((f) => f !== erst.feld).map((f) => s.felder[f])
      return {
        frage: `Zauberquadrat: Jede Reihe ergibt zusammen ${umTerm(quadratSumme(s.felder))}, waagrecht, senkrecht und schräg. Welche Terme fehlen?`,
        weg: quadratWeg(s.weg).map(({ feld, linie }) => { const d = plus(linie.filter((f) => f !== feld).map((f) => s.felder[f])); return `${umTerm(quadratSumme(s.felder))} ohne ${umTerm(d)} ist ${umTerm(s.felder[feld])}` }).join('. ') + '.',
        hinweise: ['In welcher Reihe fehlt nur ein einziger Term?', 'Zähle zusammen, was in dieser Reihe schon steht. Schau dann, was bis zur Summe fehlt: zuerst bei den n, dann bei den Zahlen.', `Beginne mit der Reihe, in der ${umTerm(da[0])} und ${umTerm(da[1])} stehen.`],
      }
    }
    case 'uBauen': {
      const z = bauZeilen(s, l)
      return {
        frage: s.zeilen.length > 1 ? `Finde zwei verschiedene Klammern, die beide ${umTerm(s.ziel)} ergeben. Lege die Zahlen in die Lücken.` : `Lege ${s.zeilen[0].filter((x) => x === null).length === 1 ? 'die passende Zahl in die Lücke' : 'Zahlen in die Lücken'}, damit ${umTerm(s.ziel)} herauskommt.`,
        weg: z.map(([v, x, y]) => `${klammer([v, x, y])}: ${v} ⋅ ${umTerm(N(x))} = ${umTerm(N(v * x))} und ${v} ⋅ ${y} = ${v * y}`).join('. ') + '.',
        hinweise: ['Für welche Teile gilt die Zahl vor der Klammer?', 'Die Zahl vor der Klammer mal jeden Teil in der Klammer ergibt die beiden Teile vom Ergebnis.', s.zeilen[0][0] === null && s.zeilen[0][1] !== null ? `Schau nur auf das n: Die Lücke mal ${s.zeilen[0][1]} ist ${s.ziel.a}.` : s.zeilen[0][0] === null ? `Durch welche Zahl kannst du ${s.ziel.a} und ${s.ziel.b} teilen? Sie kann vor der Klammer stehen.` : s.zeilen[0][1] === null ? `Schau nur auf das n: Die Zahl vor der Klammer mal die Lücke ist ${s.ziel.a}.` : `Schau nur auf die Zahl ohne n: Die Zahl vor der Klammer mal die Lücke ist ${s.ziel.b}.`],
      }
    }
    case 'uKleckse': {
      const m = s.text.match(/\d+/g)!.map(Number)
      const rechts = s.form === 'minus' ? Number(/= (\d+)/.exec(s.text)![1]) : m[m.length - 1]
      return {
        frage: `Welche ${s.loesung.length > 1 ? 'Zahlen sind' : 'Zahl ist'} unter ${s.loesung.length > 1 ? 'den Klecksen' : 'dem Klecks'}?`,
        weg: `${s.form === 'minus' ? `Von ${m[0]} bleiben ${rechts} übrig, also wurden ${l[0]} weggenommen` : s.form === 'vorne' ? `Rechts stehen ${l[0]}n, und in einer Klammer ist 1 n. Es sind also ${l[0]} Klammern` : `${rechts} ÷ ${m[0]} = ${l[0]}${s.form === 'dazu' ? `. Aus der Klammer kommen ${m[0]}n, bis ${m[m.length - 2]}n fehlen ${umTerm(N(s.loesung[1]))}` : s.form === 'zwei' ? ` und ${m[0]} ⋅ ${m[1]}n = ${l[1]}n` : ''}`}. Die ganze Rechnung: ${zahlKleckse(s, l)}.`,
        hinweise: s.form === 'minus'
          ? ['Was wird hier alles weggenommen?', 'Das Minus gilt für jeden Teil in der Klammer. Vergleiche die Zahlen ohne n links und rechts.', `Von ${m[0]} bleiben ${rechts} übrig. Wie viel wurde weggenommen?`]
          : ['Welche Teile links und rechts gehören zusammen?', 'Die Zahl vor der Klammer gilt für jeden Teil in der Klammer. Vergleiche die n mit den n und die Zahlen mit den Zahlen.', s.form === 'vorne' ? `Wie viele n stehen rechts, und wie viele n sind in einer Klammer?` : `Rechne zuerst ${m[m.length - 1]} ÷ ${m[0]}.`],
      }
    }
    case 'uHeft': return {
      frage: `${s.wer} hat eine Klammer aufgelöst und dabei einen Fehler gemacht. Tippe die erste falsche Zeile an und schreibe sie richtig.`,
      weg: `Zeile ${s.falsch} heisst richtig: ${s.richtig}. ${s.fehler === 'teil' ? 'Die Zahl vor der Klammer gilt für beide Teile.' : s.fehler === 'zeichen' ? 'Das Minus gilt für beide Teile in der Klammer.' : 'n zählst du nur mit n zusammen, Zahlen nur mit Zahlen.'}`,
      hinweise: ['Vergleiche jede Zeile mit der Zeile darüber. Was hat sich verändert?', 'Setze in jeder Zeile n = 1 ein. In der ersten Zeile, die etwas anderes ergibt als die Aufgabe, steckt der Fehler.', 'Löse zuerst die Klammer in der Aufgabe selbst auf und vergleiche mit Zeile 1.'],
    }
  }
}

export function umformSpiele(vorlage: UmformVorlage, themaId: string, stufe: Stufe): Aufgabe[] {
  return ([1, 2, 3] as Schwierigkeit[]).flatMap((schwierigkeit) => ERZEUGER[vorlage](schwierigkeit).map((spiel, i): Aufgabe => {
    const { frage, weg, hinweise } = texte(spiel)
    return {
      id: `${vorlage}-${schwierigkeit}-${i}`, vorlage, themaId, stufe, schwierigkeit,
      frage, bild: null, antworten: [{ text: spielTextU(spiel, spielLoesungU(spiel)), feedback: weg }], richtig: 0, mischen: false, hinweise, spiel,
      erklaerung: { schritte: [{ titel: 'So geht es', text: weg, bild: null }], merke: hinweise[1], merkeBild: null, kontrolle: weg },
    }
  }))
}
