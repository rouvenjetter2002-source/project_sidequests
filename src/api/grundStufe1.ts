/*
  Grundoperationen, Stufe 1 «Sicher rechnen bis 100» (Neubau, siehe docs/GRUNDOPERATIONEN-STUFE-1.md).
  Vier Aufgabentypen: Zahlenmauer, Triff das Ziel, Rechteck aufziehen, Mal-Gitter. Je 40 Aufgaben pro Schwierigkeit.
  Alles, was die Aufgabenseite zum Prüfen braucht, steht hier. Der Baustein GrundSpiel.vue zeichnet nur.
*/
import type { Aufgabe, GrundSpiel1 as GrundSpiel, Schwierigkeit } from './types'

export const GRUND1_VORLAGEN = ['grund1-mauer', 'grund1-ziel', 'grund1-rechteck', 'grund1-gitter'] as const
export type Grund1Vorlage = (typeof GRUND1_VORLAGEN)[number]
const ANZAHL = 40
/** So viele Punkte hat das Feld in jeder Richtung */
export const PUNKTEFELD = 10

export type SpielMarke = '' | 'richtig' | 'fast' | 'loesung'
export interface SpielPruefung { richtig: boolean; rueck: string; marken: SpielMarke[] }

/* ---------- Zahlenmauer: Steine 0 oben, 1 und 2 in der Mitte, 3 bis 5 unten ---------- */

/** Oberer Stein, die zwei Steine darunter */
const VERBINDUNGEN = [[0, 1, 2], [1, 3, 4], [2, 4, 5]] as const
interface MauerSchritt { stein: number; art: 'plus' | 'minus' | 'mitte'; rechnung: string; ueber: number; neben: number }

/** In dieser Reihenfolge kann man die Steine ausrechnen */
export function mauerSchritte(werte: number[], gegeben: boolean[]): MauerSchritt[] {
  const da = [...gegeben]
  const schritte: MauerSchritt[] = []
  while (da.includes(false)) {
    let gefunden = false
    for (const [o, l, r] of VERBINDUNGEN) {
      const fehlt = [o, l, r].filter((i) => !da[i])
      if (fehlt.length !== 1) continue
      const stein = fehlt[0]
      const neben = stein === l ? r : l
      schritte.push(stein === o
        ? { stein, art: 'plus', rechnung: `${werte[l]} + ${werte[r]}`, ueber: 0, neben: 0 }
        : { stein, art: 'minus', rechnung: `${werte[o]} − ${werte[neben]}`, ueber: werte[o], neben: werte[neben] })
      da[stein] = true
      gefunden = true
    }
    if (gefunden) continue
    /* Nur oben und die zwei äusseren Steine unten sind da: Der mittlere Stein zählt doppelt */
    schritte.push({ stein: 4, art: 'mitte', rechnung: `${werte[0]} − ${werte[3]} − ${werte[5]}`, ueber: werte[0], neben: 0 })
    da[4] = true
  }
  return schritte
}

/* ---------- Mal-Gitter: 0 und 1 oben, 2 und 3 links, 4 bis 7 in der Mitte ---------- */

export const mitteVon = (k: number) => ({ oben: (k - 4) % 2, links: 2 + Math.floor((k - 4) / 2) })
export function gitterReihenfolge(gegeben: boolean[]): number[] {
  const da = [...gegeben]
  const folge: number[] = []
  while (da.includes(false)) {
    const vorher = folge.length
    for (let k = 4; k < 8; k++) {
      const { oben, links } = mitteVon(k)
      const fehlt = [oben, links, k].filter((i) => !da[i])
      if (fehlt.length === 1) { folge.push(fehlt[0]); da[fehlt[0]] = true }
    }
    if (folge.length === vorher) { folge.push(2); da[2] = true }
  }
  return folge
}

/* ---------- Lösung, Text und Prüfung ---------- */

/** Ergebnis der Rechnung mit eingesetzten Zeichen */
export const zeichenErgebnis = (zahlen: number[], zeichen: string[]) => zahlen.slice(1).reduce((s, z, i) => (zeichen[i] === '+' ? s + z : s - z), zahlen[0])
/** Rechtecke mit so vielen Punkten, die ins Feld passen (Reihen höchstens so viele wie Punkte pro Reihe) */
export function rechtecke(gesamt: number): [number, number][] {
  const liste: [number, number][] = []
  for (let r = 2; r * r <= gesamt; r++) if (gesamt % r === 0 && gesamt / r <= PUNKTEFELD) liste.push([r, gesamt / r])
  return liste
}
const alleZeichen = (n: number): string[][] => Array.from({ length: 2 ** n }, (_, k) => Array.from({ length: n }, (_, i) => ((k >> i) & 1 ? '−' : '+')))
const auswahlen = (n: number, k: number): number[][] => {
  const aus: number[][] = []
  const rek = (ab: number, bisher: number[]) => {
    if (bisher.length === k) { aus.push(bisher); return }
    for (let i = ab; i < n; i++) rek(i + 1, [...bisher, i])
  }
  rek(0, [])
  return aus
}
const summe = (z: number[]) => z.reduce((a, b) => a + b, 0)

/** Am Anfang steht nur, was gegeben ist */
export function spielStart(s: GrundSpiel): string[] {
  if (s.art === 'mauer' || s.art === 'gitter') return s.werte.map((w, i) => (s.gegeben[i] ? String(w) : ''))
  if (s.art === 'ziel') return s.karten.map(() => '')
  if (s.art === 'zeichen') return s.zahlen.slice(1).map(() => '')
  return s.form === 'zwei' ? ['', '', '', ''] : s.form === 'reihen' ? ['', '', ''] : ['', '']
}

/** Eine richtige Lösung */
export function spielLoesung(s: GrundSpiel): string[] {
  if (s.art === 'mauer' || s.art === 'gitter') return s.werte.map(String)
  if (s.art === 'ziel') {
    const w = auswahlen(s.karten.length, s.anzahl).find((a) => summe(a.map((i) => s.karten[i])) === s.ziel) ?? []
    return s.karten.map((_, i) => (w.includes(i) ? '1' : ''))
  }
  if (s.art === 'zeichen') return alleZeichen(s.zahlen.length - 1).find((z) => zeichenErgebnis(s.zahlen, z) === s.ziel) ?? []
  if (s.form === 'reihen') return [s.reihen, s.punkte, s.reihen * s.punkte].map(String)
  if (s.form === 'anzahl') return [s.reihen, s.gesamt / s.reihen].map(String)
  if (s.form === 'zwei') return rechtecke(s.gesamt).slice(0, 2).flat().map(String)
  return (rechtecke(s.gesamt).find(([r, p]) => p - r === s.mehr) ?? []).map(String)
}

export function spielBereit(s: GrundSpiel, ein: string[]): boolean {
  if (s.art === 'ziel') return ein.filter(Boolean).length === s.anzahl
  return ein.length > 0 && ein.every((t) => t !== '')
}

/** «ist 1 Punkt» oder «sind 3 Punkte» */
export const mehrPunkte = (n: number) => (n === 1 ? 'ist 1 Punkt' : `sind ${n} Punkte`)
const rechteckText = (r: string, p: string) => `${r || '?'} ${r === '1' ? 'Reihe' : 'Reihen'} mit je ${p || '?'} ${p === '1' ? 'Punkt' : 'Punkten'}`
/** Die Eingabe als Text (für «Aufgaben anschauen» der Lehrperson) */
export function spielText(s: GrundSpiel, ein: string[]): string {
  const f = (i: number) => ein[i] || '?'
  if (s.art === 'mauer') return `oben ${f(0)}, Mitte ${f(1)} und ${f(2)}, unten ${f(3)}, ${f(4)} und ${f(5)}`
  if (s.art === 'gitter') return `oben ${f(0)} und ${f(1)}, links ${f(2)} und ${f(3)}, Mitte ${f(4)}, ${f(5)}, ${f(6)} und ${f(7)}`
  if (s.art === 'ziel') return s.karten.filter((_, i) => ein[i]).join(' + ')
  if (s.art === 'zeichen') return s.zahlen.map((z, i) => (i ? `${ein[i - 1] || '□'} ${z}` : String(z))).join(' ')
  const erstes = rechteckText(ein[0] ?? '', ein[1] ?? '')
  if (s.form === 'zwei') return `${erstes} und ${rechteckText(ein[2] ?? '', ein[3] ?? '')}`
  return s.form === 'reihen' ? `${erstes}, zusammen ${f(2)} Punkte` : erstes
}

const falsch = (ein: string[], rueck: string, stelle: number): SpielPruefung => ({ richtig: false, rueck, marken: ein.map((_, i) => (i === stelle ? 'fast' : '')) })

function pruefeMauer(s: Extract<GrundSpiel, { art: 'mauer' }>, ein: string[]): SpielPruefung {
  const w = s.werte
  for (const x of mauerSchritte(w, s.gegeben)) {
    const v = Number(ein[x.stein])
    if (v === w[x.stein]) continue
    if (x.art === 'mitte') return falsch(ein, v === w[0] - w[3] - w[5]
      ? 'Der mittlere Stein hilft beiden Steinen darüber. Er zählt also zweimal.'
      : 'Rechne mit deiner Zahl die Mauer hoch. Dann siehst du, ob sie zu gross oder zu klein ist.', x.stein)
    if (x.art === 'minus') return falsch(ein, v >= x.ueber
      ? `Dieser Stein liegt unter der ${x.ueber}. Er muss kleiner sein als ${x.ueber}.`
      : 'Der orange Stein passt noch nicht. Schau auf den Stein darüber und auf den Stein daneben.', x.stein)
    return falsch(ein, x.stein === 0 && v === w[3] + w[4] + w[5]
      ? 'Für den obersten Stein zählen nur die zwei Steine direkt darunter.'
      : 'Der orange Stein passt noch nicht. Schau auf die zwei Steine darunter.', x.stein)
  }
  return { richtig: true, rueck: '', marken: s.gegeben.map((g) => (g ? '' : 'richtig')) }
}

function pruefeGitter(s: Extract<GrundSpiel, { art: 'gitter' }>, ein: string[]): SpielPruefung {
  const w = s.werte
  for (const k of gitterReihenfolge(s.gegeben)) {
    const v = Number(ein[k])
    if (v === w[k]) continue
    if (k >= 4) {
      const { oben, links } = mitteVon(k)
      const [a, b] = [w[links], w[oben]]
      if (v === a + b) return falsch(ein, 'Hier wird malgerechnet, nicht zusammengezählt.', k)
      if ([a * (b + 1), a * (b - 1), (a + 1) * b, (a - 1) * b].includes(v)) return falsch(ein, 'Knapp daneben. Du bist in der Reihe um einen Schritt verrutscht.', k)
      return falsch(ein, 'Das orange Feld passt noch nicht. Rechne links mal oben.', k)
    }
    if (s.gegeben.slice(0, 4).some(Boolean)) return falsch(ein, 'Das orange Feld passt noch nicht. Prüfe: links mal oben.', k)
    const felder = k < 2 ? [w[4 + k], w[6 + k]] : [w[4 + 2 * (k - 2)], w[5 + 2 * (k - 2)]]
    const passt = v > 0 ? felder.filter((f) => f % v === 0).length : 0
    return falsch(ein, passt === 1 ? 'Diese Zahl passt zum einen Feld, aber nicht zum anderen.'
      : passt === 2 ? `Diese Zahl passt zu ihrer ${k < 2 ? 'Spalte' : 'Zeile'}, aber noch nicht zu den anderen Zahlen am Rand.`
      : `Diese Zahl passt zu keinem Feld in ihrer ${k < 2 ? 'Spalte' : 'Zeile'}.`, k)
  }
  return { richtig: true, rueck: '', marken: s.gegeben.map((g) => (g ? '' : 'richtig')) }
}

function pruefeRechteck(s: Extract<GrundSpiel, { art: 'rechteck' }>, ein: string[]): SpielPruefung {
  const [r, p, z, q] = ein.map(Number)
  const gut: SpielPruefung = { richtig: true, rueck: '', marken: ein.map(() => 'richtig') }
  const nein = (rueck: string, stelle = 0) => falsch(ein, rueck, stelle)
  const gedreht = 'Reihen gehen von links nach rechts. Zähle sie von oben nach unten.'
  if (s.form === 'reihen') {
    if (r === s.punkte && p === s.reihen && r !== p) return nein(gedreht)
    if (r !== s.reihen) return nein(r === s.reihen + 1 && p === s.punkte ? 'Dein Rechteck hat genau eine Reihe zu viel.' : r === s.reihen - 1 && p === s.punkte ? 'Deinem Rechteck fehlt noch genau eine Reihe.' : 'Zähle bei deinem Rechteck die Reihen.')
    if (p !== s.punkte) return nein('Die Zahl der Reihen stimmt. Zähle jetzt die Punkte in einer Reihe.')
    const n = r * p
    if (z === n) return gut
    if (z === r + p) return nein(`Du hast ${r} und ${p} zusammengezählt. Es sind aber ${r} Reihen mit je ${p} Punkten.`, 2)
    if (z === n + p) return nein('Das Rechteck stimmt. Beim Rechnen ist genau eine Reihe zu viel dabei.', 2)
    if (z === n - p) return nein('Das Rechteck stimmt. Beim Rechnen fehlt noch genau eine Reihe.', 2)
    return nein('Das Rechteck stimmt. Rechne die Zahl der Punkte noch einmal aus.', 2)
  }
  if (s.form === 'anzahl') {
    if (r !== s.reihen) return nein(r * p === s.gesamt && p === s.reihen ? gedreht : 'Die Zahl der Reihen stimmt noch nicht. Zähle sie von oben nach unten.')
    if (r * p === s.gesamt) return gut
    return nein(r * p > s.gesamt ? 'Die Zahl der Reihen stimmt. Es sind aber zu viele Punkte. Mache die Reihen kürzer.' : 'Die Zahl der Reihen stimmt. Es sind aber zu wenige Punkte. Mache die Reihen länger.')
  }
  if (s.form === 'zwei') {
    for (const [nr, a, b] of [[1, r, p], [2, z, q]]) {
      const stelle = nr === 1 ? 0 : 2
      if (a < 2 || b < 2) return nein(`Rechteck ${nr} braucht mindestens 2 Reihen und 2 Punkte pro Reihe.`, stelle)
      if (a * b !== s.gesamt) return nein(`Rechteck ${nr} hat zu ${a * b > s.gesamt ? 'viele' : 'wenige'} Punkte.`, stelle)
    }
    if (r === z) return nein('Das ist zweimal dasselbe Rechteck. Suche ein anderes.', 2)
    if (r === q) return nein('Das ist dasselbe Rechteck, nur gedreht. Suche ein anderes.', 2)
    return gut
  }
  if (r * p === s.gesamt) {
    if (p - r === s.mehr) return gut
    return nein(r - p === s.mehr ? 'In jeder Reihe müssen mehr Punkte sein, als es Reihen gibt. Bei dir ist es umgekehrt.' : 'Die Zahl der Punkte stimmt. Vergleiche jetzt Reihen und Punkte pro Reihe.')
  }
  const menge = r * p > s.gesamt ? 'viele' : 'wenige'
  return nein(p - r === s.mehr ? `Der Unterschied stimmt. Es sind aber zu ${menge} Punkte.` : `Dein Rechteck hat zu ${menge} Punkte.`)
}

/** Stimmt die Eingabe? Wenn nicht: ein Tipp zum Fehler, der die Lösung nicht verrät. */
export function pruefeSpiel(s: GrundSpiel, ein: string[]): SpielPruefung {
  if (s.art === 'mauer') return pruefeMauer(s, ein)
  if (s.art === 'gitter') return pruefeGitter(s, ein)
  if (s.art === 'rechteck') return pruefeRechteck(s, ein)
  const ist = s.art === 'ziel' ? summe(s.karten.filter((_, i) => ein[i])) : zeichenErgebnis(s.zahlen, ein)
  const alle = (m: SpielMarke) => ein.map((t): SpielMarke => (t ? m : ''))
  if (ist === s.ziel) return { richtig: true, rueck: '', marken: alle('richtig') }
  const zuViel = ist > s.ziel
  return {
    richtig: false,
    rueck: s.art === 'ziel'
      ? zuViel ? 'Das ist zusammen zu viel. Tausche eine Karte gegen eine kleinere.' : 'Das ist zusammen zu wenig. Tausche eine Karte gegen eine grössere.'
      : zuViel ? 'Dein Ergebnis ist zu gross. Du musst mehr wegnehmen.' : 'Dein Ergebnis ist zu klein. Du musst weniger wegnehmen.',
    marken: alle('fast'),
  }
}

/* ---------- Aufgaben ---------- */

export function zufallVon(samen: number) {
  let a = samen >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = Math.imul(a ^ (a >>> 15), a | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
type Zufall = () => number
export const von = (z: Zufall, a: number, b: number) => a + Math.floor(z() * (b - a + 1))
export function mische<T>(z: Zufall, liste: T[]): T[] {
  const l = [...liste]
  for (let i = l.length - 1; i > 0; i--) { const j = von(z, 0, i); [l[i], l[j]] = [l[j], l[i]] }
  return l
}
/** Würfelt, bis genug verschiedene Aufgaben da sind */
export function sammle<T = GrundSpiel>(samen: number, wurf: (z: Zufall, i: number) => T | null, versuche = 50000): T[] {
  const z = zufallVon(samen)
  const gesehen = new Set<string>()
  const liste: T[] = []
  for (let i = 0; liste.length < ANZAHL && i < versuche; i++) {
    const s = wurf(z, liste.length)
    const k = JSON.stringify(s)
    if (s && !gesehen.has(k)) { gesehen.add(k); liste.push(s) }
  }
  return liste
}

const nurGegeben = (n: number, da: number[]) => Array.from({ length: n }, (_, i) => da.includes(i))
const verschieden = (z: number[]) => new Set(z).size === z.length

function mauern(s: Schwierigkeit): GrundSpiel[] {
  const muster = s === 1 ? [[3, 4, 5]] : s === 2 ? [[1, 3, 5], [2, 3, 5], [1, 4, 5], [2, 3, 4], [0, 1, 5], [0, 2, 3]] : [[0, 3, 5]]
  return sammle(100 + s, (z, i) => {
    const [a, b, c] = s === 1 ? [von(z, 3, 22), von(z, 4, 18), von(z, 3, 22)] : [von(z, 7, 34), von(z, 8, 26), von(z, 7, 34)]
    const oben = a + 2 * b + c
    if (!verschieden([a, b, c]) || oben > 100 || (s === 1 ? oben < 30 : oben < 50)) return null
    return { art: 'mauer', werte: [oben, a + b, b + c, a, b, c], gegeben: nurGegeben(6, muster[i % muster.length]) }
  })
}

function ziele(s: Schwierigkeit): GrundSpiel[] {
  return sammle(200 + s, (z) => {
    if (s === 3) {
      const zahlen = [von(z, 20, 55), von(z, 8, 35), von(z, 6, 30), von(z, 3, 18)]
      const zeichen = [0, 1, 2].map(() => (z() < 0.5 ? '+' : '−'))
      const ziel = zeichenErgebnis(zahlen, zeichen)
      if (!verschieden(zahlen) || summe(zahlen) > 100 || ziel < 5 || !zeichen.includes('−') || !zeichen.includes('+')) return null
      /* Nie unter null, auch nicht unterwegs */
      if ([1, 2, 3].some((n) => zeichenErgebnis(zahlen.slice(0, n + 1), zeichen) < 1)) return null
      return alleZeichen(3).filter((x) => zeichenErgebnis(zahlen, x) === ziel).length === 1 ? { art: 'zeichen', zahlen, ziel } : null
    }
    const anzahl = s + 1
    const karten = Array.from({ length: anzahl + 2 }, () => von(z, s === 1 ? 11 : 13, s === 1 ? 58 : 46))
    const ziel = summe(karten.slice(0, anzahl))
    if (!verschieden(karten) || ziel > 100 || ziel < 40 || karten.some((k) => k % 10 === 0)) return null
    const alle = auswahlen(karten.length, anzahl).map((w) => summe(w.map((i) => karten[i])))
    /* Genau eine Lösung, und mindestens eine falsche Wahl liegt nahe beim Ziel */
    if (alle.filter((x) => x === ziel).length !== 1 || !alle.some((x) => x !== ziel && Math.abs(x - ziel) <= 10)) return null
    return { art: 'ziel', ziel, karten: mische(z, karten), anzahl }
  })
}

function rechteckSpiele(s: Schwierigkeit): GrundSpiel[] {
  const z = zufallVon(300 + s)
  const paare = (rv: number, rb: number, pv: number, pb: number) => {
    const l: [number, number][] = []
    for (let r = rv; r <= rb; r++) for (let p = pv; p <= pb; p++) l.push([r, p])
    return l
  }
  if (s === 1) return mische(z, paare(2, 9, 3, 10).filter(([r, p]) => r !== p && r * p >= 12 && r * p <= 50)).slice(0, ANZAHL).map(([reihen, punkte]) => ({ art: 'rechteck', form: 'reihen', reihen, punkte }))
  if (s === 2) return mische(z, paare(3, 9, 4, 10).filter(([r, p]) => r !== p)).slice(0, ANZAHL).map(([reihen, p]) => ({ art: 'rechteck', form: 'anzahl', reihen, gesamt: reihen * p }))
  const zwei: GrundSpiel[] = Array.from({ length: PUNKTEFELD * PUNKTEFELD }, (_, n) => n).filter((n) => rechtecke(n).length >= 2).map((gesamt) => ({ art: 'rechteck', form: 'zwei', gesamt }))
  const mehr: GrundSpiel[] = mische(z, paare(2, 9, 3, 10).filter(([r, p]) => p > r && r * p >= 12)).slice(0, ANZAHL - zwei.length).map(([r, p]) => ({ art: 'rechteck', form: 'mehr', gesamt: r * p, mehr: p - r }))
  return mische(z, [...zwei, ...mehr])
}

/** Wie viele Ränder (Zahlen 2 bis 10) passen zu diesen vier Feldern? */
export function gitterLoesungen(m: number[]): number {
  let n = 0
  for (let r = 2; r <= 10; r++) {
    const [a, b] = [m[0] / r, m[1] / r]
    const t = m[2] / a
    if ([a, b, t].every((x) => Number.isInteger(x) && x >= 2 && x <= 10) && t * b === m[3]) n++
  }
  return n
}

function gitter(s: Schwierigkeit): GrundSpiel[] {
  /* mittel: eine Randzahl und die drei Felder, mit denen man alles ausrechnen kann */
  const muster = s === 1 ? [[0, 1, 2, 3]] : s === 2 ? [[2, 4, 5, 6], [2, 4, 5, 7], [3, 6, 7, 4], [3, 6, 7, 5], [0, 4, 6, 5], [0, 4, 6, 7], [1, 5, 7, 4], [1, 5, 7, 6]] : [[4, 5, 6, 7]]
  return sammle(400 + s, (z, i) => {
    const [o1, o2, l1, l2] = Array.from({ length: 4 }, () => von(z, s === 1 ? 2 : 3, s === 1 ? 9 : 10))
    if (o1 === o2 || l1 === l2) return null
    if (s === 1 && [o1, o2, l1, l2].filter((x) => x === 2).length > 1) return null
    const mitte = [l1 * o1, l1 * o2, l2 * o1, l2 * o2]
    if (s === 1 && Math.max(...mitte) > 50) return null
    if (s === 3 && gitterLoesungen(mitte) !== 1) return null
    return { art: 'gitter', werte: [o1, o2, l1, l2, ...mitte], gegeben: nurGegeben(8, muster[i % muster.length]) }
  })
}

function texte(s: GrundSpiel): { frage: string; weg: string; hinweise: string[] } {
  const loesung = spielLoesung(s)
  if (s.art === 'mauer') {
    const schritte = mauerSchritte(s.werte, s.gegeben)
    const schwer = schritte[0].art === 'mitte'
    return {
      frage: 'Jeder Stein ist so gross wie die zwei Steine darunter zusammen. Welche Zahlen fehlen?',
      weg: (schwer ? `${schritte[0].rechnung} = ${2 * s.werte[4]}. Das ist der mittlere Stein zweimal. Er ist also ${s.werte[4]}. Darüber stehen: ` : '')
        + schritte.filter((x) => x.art !== 'mitte').map((x) => `${x.rechnung} = ${s.werte[x.stein]}`).join(', ') + '.',
      hinweise: schwer
        ? ['Welcher Stein unten hilft bei zwei Steinen darüber?', 'Nimm von der obersten Zahl die beiden äusseren Steine unten weg. Der Rest ist der mittlere Stein zweimal.', `Beginne mit ${schritte[0].rechnung}.`]
        : ['Bei welchem Stein kennst du schon genug andere Steine?', 'Fehlt der obere Stein, rechnest du plus. Fehlt ein Stein darunter, rechnest du minus.', `Beginne mit ${schritte[0].rechnung}.`],
    }
  }
  if (s.art === 'ziel') {
    const karten = s.karten.filter((_, i) => loesung[i])
    return {
      frage: `Welche ${s.anzahl === 2 ? 'zwei' : 'drei'} Karten geben zusammen ${s.ziel}?`,
      weg: `${karten.join(' + ')} = ${s.ziel}.`,
      hinweise: ['Schau zuerst nur auf die Einer.', 'Zähle die Einer der Karten zusammen. Am Schluss muss der Einer der Zielzahl herauskommen.', ...(s.anzahl === 3 ? [`Die ${Math.max(...karten)} gehört dazu.`] : [])],
    }
  }
  if (s.art === 'zeichen') {
    const alles = summe(s.zahlen)
    return {
      frage: `Setze + oder − ein, damit ${s.ziel} herauskommt.`,
      weg: `${spielText(s, loesung)} = ${s.ziel}.`,
      hinweise: ['Wie gross wird das Ergebnis, wenn du überall + setzt?', 'Setzt du bei einer Zahl − statt +, wird das Ergebnis um das Doppelte dieser Zahl kleiner.', `Mit lauter + bekommst du ${alles}. Das ist um ${alles - s.ziel} zu viel.`],
    }
  }
  if (s.art === 'gitter') {
    const w = s.werte
    const schwer = !s.gegeben.slice(0, 4).some(Boolean)
    const erstes = gitterReihenfolge(s.gegeben)[0]
    const feld = [4, 5, 6, 7].find((k) => { const m = mitteVon(k); return s.gegeben[k] && (m.oben === erstes || m.links === erstes) && s.gegeben[m.oben === erstes ? m.links : m.oben] })
    const beginn = erstes >= 4 ? `${w[mitteVon(erstes).links]} · ${w[mitteVon(erstes).oben]}` : feld === undefined ? '' : `${w[feld]} : ${w[feld] / w[erstes]}`
    return {
      frage: `In jedem Feld steht: Zahl links mal Zahl oben. Welche Zahlen fehlen?${schwer ? ' Am Rand stehen nur Zahlen von 2 bis 10.' : ''}`,
      weg: [4, 5, 6, 7].map((k) => `${w[mitteVon(k).links]} · ${w[mitteVon(k).oben]} = ${w[k]}`).join(', ') + '.',
      hinweise: schwer
        ? ['Welche Einmaleins-Reihe enthält beide Zahlen einer Zeile?', 'Die gesuchte Zahl muss zu beiden Feldern der Zeile passen. Prüfe danach die Spalten.', `${w[4]} und ${w[5]} kommen beide in der ${w[2]}er-Reihe vor. Prüfe, ob das auch zu den Spalten passt.`]
        : ['Bei welchem Feld kennst du schon genug Zahlen?', s.gegeben[0] && s.gegeben[1] && s.gegeben[2] ? 'Rechne für jedes Feld: links mal oben.' : 'Fehlt eine Zahl in der Mitte, rechnest du mal. Fehlt eine Zahl am Rand, kannst du teilen.', `Beginne mit ${beginn}.`],
    }
  }
  const reihenMal = (r: number | string, p: number | string) => `${rechteckText(String(r), String(p))}: ${r} · ${p} = ${Number(r) * Number(p)}.`
  if (s.form === 'reihen') return {
    frage: `Ziehe ein Rechteck mit ${s.reihen} Reihen und je ${s.punkte} Punkten. Wie viele Punkte sind das?`,
    weg: reihenMal(s.reihen, s.punkte),
    hinweise: ['Wie viele Punkte hat eine Reihe? Wie viele Reihen gibt es?', 'Rechne: Reihen mal Punkte pro Reihe.', s.reihen > 2 ? `2 Reihen mit je ${s.punkte} Punkten sind ${2 * s.punkte} Punkte.` : `Eine Reihe hat ${s.punkte} Punkte. Dazu kommt noch eine gleiche Reihe.`],
  }
  if (s.form === 'anzahl') return {
    frage: `Ziehe ein Rechteck mit ${s.gesamt} Punkten. Es hat ${s.reihen} Reihen.`,
    weg: `${s.gesamt} : ${s.reihen} = ${loesung[1]}. Es sind ${rechteckText(loesung[0], loesung[1])}.`,
    hinweise: ['Wie viele Punkte gehören in eine Reihe?', 'Verteile die Punkte gleichmässig auf die Reihen.', `${s.reihen} Reihen mit je 2 Punkten sind ${2 * s.reihen} Punkte. Das reicht noch nicht.`],
  }
  if (s.form === 'zwei') return {
    frage: `Finde zwei verschiedene Rechtecke mit ${s.gesamt} Punkten. Jedes hat mindestens 2 Reihen und 2 Punkte pro Reihe.`,
    weg: `Zum Beispiel ${loesung[0]} · ${loesung[1]} = ${s.gesamt} und ${loesung[2]} · ${loesung[3]} = ${s.gesamt}.`,
    hinweise: ['Welche Malrechnungen geben diese Zahl?', 'Probiere der Reihe nach: 2 Reihen, 3 Reihen, 4 Reihen und so weiter.', `Probiere 3 Reihen: Kannst du ${s.gesamt} ohne Rest durch 3 teilen?`],
  }
  return {
    frage: `Ein Rechteck hat ${s.gesamt} Punkte. In jeder Reihe ${mehrPunkte(s.mehr)} mehr, als es Reihen gibt. Ziehe es.`,
    weg: `${reihenMal(loesung[0], loesung[1])} In jeder Reihe ${mehrPunkte(s.mehr)} mehr, als es Reihen gibt.`,
    hinweise: ['Welche Malrechnungen geben diese Zahl?', 'Probiere der Reihe nach: 2 Reihen, 3 Reihen, 4 Reihen und so weiter.', `Bei 2 Reihen wären es ${2 + s.mehr} Punkte pro Reihe, zusammen ${2 * (2 + s.mehr)}. Das ist zu wenig.`],
  }
}

const ERZEUGER: Record<Grund1Vorlage, (s: Schwierigkeit) => GrundSpiel[]> = { 'grund1-mauer': mauern, 'grund1-ziel': ziele, 'grund1-rechteck': rechteckSpiele, 'grund1-gitter': gitter }

export function grundStufe1(vorlage: Grund1Vorlage): Aufgabe[] {
  return ([1, 2, 3] as Schwierigkeit[]).flatMap((schwierigkeit) => ERZEUGER[vorlage](schwierigkeit).map((spiel, i): Aufgabe => {
    const { frage, weg: rechenweg, hinweise } = texte(spiel)
    /* Geschützte Leerzeichen: Eine Rechnung bricht nicht mitten in «5 · 8» um */
    const weg = rechenweg.replace(/ ([·:+−=]) /g, '\u00a0$1\u00a0')
    return {
      id: `${vorlage}-${schwierigkeit}-${i}`, vorlage, themaId: 'm1', stufe: 1, schwierigkeit,
      frage, bild: null, antworten: [{ text: spielText(spiel, spielLoesung(spiel)), feedback: weg }], richtig: 0, mischen: false, hinweise, spiel,
      erklaerung: { schritte: [{ titel: 'So geht es', text: weg, bild: null }], merke: hinweise[1], merkeBild: null, kontrolle: weg },
    }
  }))
}
