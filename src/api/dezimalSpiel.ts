/*
  Spielregeln zu «Dezimalzahlen»: Start, Lösung, Text und Prüfung der Handlungen
  (Zahl eintippen, Schokolade legen, Plättchen in der Stellentafel schieben oder verteilen).
  Gerechnet wird immer mit ganzen Tausendsteln (1.34 ist 1340), damit keine Rechenfehler des Computers entstehen.
  Die Eingaben sind immer eine Liste von Texten («ein»). Gezeichnet wird in DezimalSpiel.vue, die Aufgaben stehen in dezimalStufe1.ts.
*/
import type { SpielPruefung } from './grundStufe1'

/** «wert» in Tausendsteln */
export interface DFehler { wert: number; text: string }
/** Schokolade: Tafeln (1), Reihen (0.1), Stückchen (0.01) */
export interface DSchoko { t: number; r: number; s: number }
/** Zeiger auf einer Skala mit zwei Abschnitten. «von»: erste angeschriebene Zahl. «gross»: so viel ist ein Abschnitt. «teile»: gleiche Teile pro Abschnitt. Alles in Tausendsteln */
export interface DSkala { art: 'waage' | 'becher' | 'band'; von: number; gross: number; teile: number; wert: number }
export type DezimalSpiel =
  /** Eine Dezimalzahl eintippen. «ziffer»: grosse Zahl, die Ziffer an dieser Stelle des Textes ist farbig. «funk»: Funkgerät und Stellentafel, die mitschreibt */
  | { art: 'dZahl'; wert: number; einheit: string; fehler: DFehler[]; tipp: string; /** So viele Ziffern nach dem Punkt zeigt die Lösung mindestens (8.0) */ stellen?: number; /** Kugel auf dem Hügel zwischen a und b, am Schluss rollt sie zur Lösung */ huegel?: { a: number; b: number; x: number }; schoko?: DSchoko; ziffer?: { text: string; stelle: number }; skala?: DSkala; funk?: true }
  /** Schokolade für diese Zahl legen. Eingaben: Tafeln, Reihen, Stückchen */
  | { art: 'dLegen'; wert: number }
  /** Plättchen in der Stellentafel verschieben und die neue Zahl eintippen. Eingaben: Einer, Zehntel, Hundertstel, Zahl */
  | { art: 'dSchieben'; stellen: number[]; von: number; zu: number; k: number; fehler: DFehler[]; tipp: string }
  /** Alle k Plättchen verteilen: die kleinste Zahl über der Grenze oder die grösste darunter. Eingaben: Einer, Zehntel, Hundertstel */
  | { art: 'dVerteilen'; k: number; ziel: 'kleinste' | 'groesste'; grenze: number }
  /** Zahlen von der kleinsten zur grössten legen */
  | { art: 'dOrdnen'; zahlen: number[]; /** Gleiche Reihenfolge: So stehen sie auf den Karten, zum Beispiel {5|8} oder 58% */ texte?: string[] }
  /** Resultatblatt: Auf Platz 2 ist die Zehntelziffer verschmiert (vor + □ + nach). Alle möglichen Ziffern antippen. Eingaben: pro Ziffer 0 bis 9 «1» oder leer */
  | { art: 'dFleck'; oben: number; unten: number; vor: string; nach: string }
  /** Ziffernkarten auf □.□□ legen: grösste, kleinste oder die Zahl, die am nächsten bei «ziel» liegt */
  | { art: 'dKarten'; ziffern: number[]; ziel: number | 'groesste' | 'kleinste' }
  /** Irgendeine Zahl zwischen a und b eintippen */
  | { art: 'dZwischen'; a: number; b: number }
  /** Zähler: die nächsten Zahlen eintippen. «fehler»: zur ersten fehlenden Zahl. «rollt»: Der Zähler ist im Bild zu sehen */
  | { art: 'dFolge'; da: number[]; fehlt: number[]; fehler: DFehler[]; tipp: string; rollt?: true }
  /** Alle passenden Karten antippen. «rueck»: Tipp zu jeder Karte, die nicht passt, sonst leer. Eingaben: pro Karte «1» oder leer */
  | { art: 'dWaehle'; karten: string[]; rueck: string[]; fehlt: string }
  /** n Kästchen im Hunderterfeld färben. Mit «teile» (z von n) kommt die Dezimalzahl dazu. Eingaben: 100 Zeichen 0 oder 1 (leer: nichts gefärbt), Zahl */
  | { art: 'dFeld'; n: number; teile?: { z: number; n: number } }
  /** Dezimalzahl und Prozent eintippen */
  | { art: 'dProzent'; wert: number; fehler: DFehler[]; tipp: string }

export const STELLEN = ['Einer', 'Zehntel', 'Hundertstel', 'Tausendstel']
/** Wert der Stellen in Tausendsteln */
export const STELLENWERT = [1000, 100, 10, 1]
export const LEGEN_MAX = [3, 12, 12]
export const PLAETTCHEN_MAX = 9

/** 1340 → «1.34» */
export const dez = (t: number): string => String(t / 1000)
/** Eingabe mit Punkt oder Komma in Tausendsteln: «1,34» → 1340. Eine Null am Schluss schadet nicht */
export const liesT = (x = ''): number => { const t = x.trim().replace(',', '.'); return /^(\d+\.?\d*|\.\d+)$/.test(t) ? Math.round(Number(t) * 1e9) / 1e6 : NaN }
/** Nur Ziffern und ein Punkt oder Komma bleiben stehen */
export const nurDezimal = (x: string): string => { const [ganz, ...rest] = x.replace(/[^\d.,]/g, '').split(/(?=[.,])/); return ((ganz ?? '') + (rest.length ? rest[0] + rest.slice(1).join('').replace(/\D/g, '') : '')).slice(0, 7) }
export const stellenWert = (l: number[]): number => l.reduce((a, n, i) => a + n * STELLENWERT[i], 0)
const zahlen = (ein: string[]) => ein.map((x) => Number(x || 0))
/** Nach dem Schieben liegt so viel in jeder Spalte */
export const geschoben = (s: Extract<DezimalSpiel, { art: 'dSchieben' }>): number[] => s.stellen.map((n, i) => n - (i === s.von ? s.k : 0) + (i === s.zu ? s.k : 0))
/** Alle Möglichkeiten, k Plättchen auf drei Spalten zu verteilen */
export const verteilungen = (k: number): number[][] => Array.from({ length: k + 1 }, (_, a) => Array.from({ length: k - a + 1 }, (_, b) => [a, b, k - a - b])).flat().filter((l) => l.every((n) => n <= PLAETTCHEN_MAX))
export function besteVerteilung(s: { k: number; ziel: 'kleinste' | 'groesste'; grenze: number }): number[] | null {
  const l = verteilungen(s.k).filter((x) => (s.ziel === 'kleinste' ? stellenWert(x) > s.grenze : stellenWert(x) < s.grenze)).sort((a, b) => stellenWert(a) - stellenWert(b))
  return (s.ziel === 'kleinste' ? l[0] : l[l.length - 1]) ?? null
}
/** 2.07 mit drei Ziffern nach dem Punkt ist «2.070» */
export const dezMit = (t: number, stellen: number): string => (t / 1000).toFixed(stellen)
/** So viele Ziffern stehen nach dem Punkt */
export const nachPunkt = (t: number): number => (dez(t).split('.')[1] ?? '').length
/** Wert der gelegten Ziffernkarten in Tausendsteln */
export const kartenWert = (l: (string | number)[]): number => l.reduce<number>((a, z, i) => a + Number(z) * STELLENWERT[i], 0)
/** Alle Zahlen aus diesen Karten, die beste zuerst */
export function kartenZahlen(s: { ziffern: number[]; ziel: number | 'groesste' | 'kleinste' }): number[] {
  const alle = (l: number[]): number[][] => (l.length ? l.flatMap((x, i) => alle(l.filter((_, k) => k !== i)).map((r) => [x, ...r])) : [[]])
  const gut = (w: number) => (s.ziel === 'groesste' ? -w : s.ziel === 'kleinste' ? w : Math.abs(w - s.ziel))
  return alle(s.ziffern).map(kartenWert).sort((a, b) => gut(a) - gut(b))
}
/** Mindestens so viele Ziffern nach dem Punkt: 8 → «8.0» */
export const dezMind = (t: number, stellen = 0): string => (nachPunkt(t) >= stellen ? dez(t) : dezMit(t, stellen))
export const gefaerbt = (x: string): number => x.split('1').length - 1
/** Karten mit einem Bruch zum Vorlesen: {5|8} → «5 durch 8» */
export const vorlesen = (x: string): string => x.replace(/\{(\d+)\|(\d+)\}/g, '$1 durch $2')
const kartenText = (s: { zahlen: number[]; texte?: string[] }, w: number): string => s.texte?.[s.zahlen.indexOf(w)] ?? dez(w)
export const fleckWert = (s: { vor: string; nach: string }, z: number): number => liesT(`${s.vor}${z}${s.nach}`)
const fleckPasst = (s: { oben: number; unten: number; vor: string; nach: string }, z: number) => fleckWert(s, z) < s.oben && fleckWert(s, z) > s.unten
const ZIFFERN = Array.from({ length: 10 }, (_, i) => i)
export const undListe = (l: (string | number)[]): string => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} und ${l[l.length - 1]}`)
const schoko = (n: number, ein: string, viele: string) => (n ? [`${n} ${n === 1 ? ein : viele}`] : [])
export const schokoText = ({ t, r, s }: DSchoko): string => { const l = [...schoko(t, 'Tafel', 'Tafeln'), ...schoko(r, 'Reihe', 'Reihen'), ...schoko(s, 'Stückchen', 'Stückchen')]; return l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} und ${l[l.length - 1]}` }

export function spielStartD(s: DezimalSpiel): string[] {
  switch (s.art) {
    case 'dZahl': return ['']
    case 'dLegen': case 'dVerteilen': return ['', '', '']
    case 'dSchieben': return [...s.stellen.map((n) => String(n || '')), '']
    case 'dOrdnen': return s.zahlen.map(() => '')
    case 'dFleck': return ZIFFERN.map(() => '')
    case 'dKarten': return s.ziffern.map(() => '')
    case 'dZwischen': return ['']
    case 'dFolge': return s.fehlt.map(() => '')
    case 'dWaehle': return s.karten.map(() => '')
    case 'dFeld': return s.teile ? ['', ''] : ['']
    case 'dProzent': return ['', '']
  }
}
export function spielLoesungD(s: DezimalSpiel): string[] {
  const text = (l: number[]) => l.map((n) => String(n || ''))
  switch (s.art) {
    case 'dZahl': return [dezMind(s.wert, s.stellen)]
    case 'dLegen': return text([Math.floor(s.wert / 1000), Math.floor(s.wert / 100) % 10, Math.floor(s.wert / 10) % 10])
    case 'dSchieben': return [...text(geschoben(s)), dez(stellenWert(geschoben(s)))]
    case 'dVerteilen': return text(besteVerteilung(s) ?? [])
    case 'dOrdnen': return [...s.zahlen].sort((a, b) => a - b).map((w) => kartenText(s, w))
    case 'dFleck': return ZIFFERN.map((z) => (fleckPasst(s, z) ? '1' : ''))
    case 'dKarten': return dezMit(kartenZahlen(s)[0], s.ziffern.length - 1).replace('.', '').split('')
    case 'dZwischen': return [dez((s.a + s.b) / 2)]
    case 'dFolge': return s.fehlt.map(dez)
    case 'dWaehle': return s.rueck.map((r) => (r ? '' : '1'))
    case 'dFeld': return ['1'.repeat(s.n).padEnd(100, '0'), ...(s.teile ? [dez(s.n * 10)] : [])]
    case 'dProzent': return [dez(s.wert), dez(s.wert * 100)]
  }
}
export function spielBereitD(s: DezimalSpiel, ein: string[]): boolean {
  if (s.art === 'dZahl') return !Number.isNaN(liesT(ein[0]))
  if (s.art === 'dSchieben') return !Number.isNaN(liesT(ein[3]))
  if (s.art === 'dZwischen' || s.art === 'dFolge' || s.art === 'dProzent') return ein.every((x) => !Number.isNaN(liesT(x)))
  if (s.art === 'dOrdnen' || s.art === 'dKarten') return ein.every(Boolean)
  if (s.art === 'dFeld') return gefaerbt(ein[0]) > 0 && (!s.teile || !Number.isNaN(liesT(ein[1])))
  return ein.some(Boolean)
}
export function spielTextD(s: DezimalSpiel, ein: string[]): string {
  switch (s.art) {
    case 'dZahl': return `${ein[0]}${s.einheit ? ` ${s.einheit}` : ''}`
    case 'dLegen': { const [t, r, st] = zahlen(ein); return schokoText({ t, r, s: st }) }
    case 'dSchieben': return ein[3]
    case 'dVerteilen': return dez(stellenWert(zahlen(ein)))
    case 'dOrdnen': return ein.join(', ')
    case 'dFleck': return undListe(ZIFFERN.filter((z) => ein[z]))
    case 'dKarten': return `${ein[0]}.${ein.slice(1).join('')}`
    case 'dZwischen': return ein[0]
    case 'dFolge': return undListe(ein)
    case 'dWaehle': return undListe(s.karten.filter((_, i) => ein[i]))
    case 'dFeld': return `${gefaerbt(ein[0])} Kästchen${s.teile ? `, ${ein[1]}` : ''}`
    case 'dProzent': return `${ein[0]} und ${ein[1]}%`
  }
}

export function pruefeSpielD(s: DezimalSpiel, ein: string[]): SpielPruefung {
  const antwort = (gut: boolean, rueck: string, marken: SpielPruefung['marken']): SpielPruefung => ({ richtig: gut, rueck: gut ? '' : rueck, marken })
  if (s.art === 'dZahl') { const w = liesT(ein[0]), gut = w === s.wert; return antwort(gut, s.fehler.find((f) => f.wert === w)?.text ?? s.tipp, [gut ? 'richtig' : 'fast']) }
  if (s.art === 'dSchieben') {
    const w = liesT(ein[3]), gut = w === stellenWert(geschoben(s))
    return antwort(gut, s.fehler.find((f) => f.wert === w)?.text ?? s.tipp, ['', '', '', gut ? 'richtig' : 'fast'])
  }
  if (s.art === 'dOrdnen') {
    const soll = spielLoesungD(s), w = ein.map((x) => (s.texte ? s.zahlen[s.texte.indexOf(x)] : liesT(x))), marken = ein.map((x, i) => (x === soll[i] ? 'richtig' as const : 'fast' as const)), i = w.findIndex((x, k) => k > 0 && w[k - 1] > x)
    if (i < 0) return antwort(true, '', marken)
    if (s.texte) return antwort(false, `${ein[i - 1]} liegt vor ${ein[i]}, ist aber grösser. Schreibe beide als Dezimalzahl.`, marken)
    const [a, b] = [w[i - 1], w[i]], gleich = (n: number) => Math.floor(a / n) === Math.floor(b / n)
    return antwort(false, `${dez(a)} liegt vor ${dez(b)}, ist aber grösser. ${!gleich(100) ? 'Vergleiche die Zehntel.' : nachPunkt(a) !== nachPunkt(b) ? `Schreibe beide mit ${Math.max(nachPunkt(a), nachPunkt(b)) === 3 ? 'drei' : 'zwei'} Ziffern nach dem Punkt.` : 'Vergleiche die Hundertstel.'}`, marken)
  }
  if (s.art === 'dWaehle') {
    const marken = ein.map((x, i) => (x ? (s.rueck[i] ? 'fast' as const : 'richtig' as const) : '' as const)), falsch = marken.indexOf('fast')
    return antwort(falsch < 0 && s.rueck.every((r, i) => !!ein[i] === !r), falsch < 0 ? s.fehlt : s.rueck[falsch], marken)
  }
  if (s.art === 'dFeld') {
    const k = gefaerbt(ein[0]), feld = k === s.n, zahl = !s.teile || liesT(ein[1]) === s.n * 10, t = s.teile
    return antwort(feld && zahl, feld ? 'Das Feld stimmt. Zähle die Kästchen: Wie viele Hundertstel sind es?' : t && k === t.z ? `${k} Kästchen sind ${k} von 100. Gesucht sind ${k} von ${t.n}.` : `Du hast ${k} Kästchen gefärbt. Das ${k === 1 ? 'ist' : 'sind'} ${k < s.n ? 'erst' : 'schon'} ${dez(k * 10)}.`,
      [feld ? 'richtig' : 'fast', ...(t ? [zahl ? 'richtig' as const : 'fast' as const] : [])])
  }
  if (s.art === 'dProzent') {
    const w = liesT(ein[0]), a = w === s.wert, b = liesT(ein[1]) === s.wert * 100
    return antwort(a && b, a ? 'Die Dezimalzahl stimmt. Prozent heisst: Wie viele von 100?' : b ? 'Die Prozentzahl stimmt. Wie viele Hundertstel sind das?' : s.fehler.find((f) => f.wert === w)?.text ?? s.tipp, [a ? 'richtig' : 'fast', b ? 'richtig' : 'fast'])
  }
  if (s.art === 'dFleck') {
    const marken = ein.map((x, z) => (x ? (fleckPasst(s, z) ? 'richtig' as const : 'fast' as const) : '' as const)), falsch = marken.indexOf('fast')
    if (falsch >= 0) return antwort(false, `${dez(fleckWert(s, falsch))} m wäre ${fleckWert(s, falsch) > s.oben ? 'weiter als Platz 1' : 'weniger weit als Platz 3'}.`, marken)
    return antwort(ZIFFERN.every((z) => !!ein[z] === fleckPasst(s, z)), 'Das stimmt, aber es gibt noch eine andere Ziffer.', marken)
  }
  if (s.art === 'dKarten') {
    const w = kartenWert(ein), [beste, ...rest] = kartenZahlen(s), gut = w === beste, soll = spielLoesungD(s)
    const marken = ein.map((x, i) => (gut || x === soll[i] ? 'richtig' as const : 'fast' as const))
    if (typeof s.ziel !== 'number') {
      const gross = s.ziel === 'groesste'
      return antwort(gut, w === rest[rest.length - 1] ? `Das ist die ${gross ? 'kleinste' : 'grösste'} Zahl. Gesucht ist die ${gross ? 'grösste' : 'kleinste'}.` : ein[0] === soll[0] ? 'Die Einer stimmen. Vergleiche die Karten für die Zehntel.' : 'Vergleiche zuerst die Karten für die Einer.', marken)
    }
    const seite = w > s.ziel && beste < s.ziel ? `Schau auch unter ${dez(s.ziel)}.` : w < s.ziel && beste > s.ziel ? `Schau auch über ${dez(s.ziel)}.` : 'Es geht noch näher.'
    return antwort(gut, `Deine Zahl ist ${dez(Math.abs(w - s.ziel))} von ${dez(s.ziel)} entfernt. ${seite}`, marken)
  }
  if (s.art === 'dZwischen') {
    const w = liesT(ein[0]), gut = w > s.a && w < s.b
    return antwort(gut, w === s.a || w === s.b ? 'Das ist die Grenze selbst. Gesucht ist eine Zahl dazwischen.' : w > s.b ? `Deine Zahl ist grösser als ${dez(s.b)}.` : `Deine Zahl ist kleiner als ${dez(s.a)}.`, [gut ? 'richtig' : 'fast'])
  }
  if (s.art === 'dFolge') {
    const w = ein.map(liesT), marken = w.map((x, i) => (x === s.fehlt[i] ? 'richtig' as const : 'fast' as const)), i = marken.indexOf('fast')
    return antwort(i < 0, i > 0 ? 'Die erste Zahl stimmt. Springe von dort noch einmal gleich weit.' : s.fehler.find((f) => f.wert === w[0])?.text ?? s.tipp, marken)
  }
  const l = zahlen(ein), w = stellenWert(l)
  if (s.art === 'dLegen') {
    const gut = w === s.wert, soll = zahlen(spielLoesungD(s))
    const rueck = l[1] === soll[2] && l[2] === soll[1] && l[0] === soll[0] ? 'Eine Reihe ist 0.1, ein Stückchen ist 0.01.' : w > s.wert ? 'Das ist zu viel.' : 'Das ist noch zu wenig.'
    return antwort(gut, `Du hast ${dez(w)} gelegt. ${rueck}`, l.map((n) => (gut ? (n ? 'richtig' : '') : n ? 'fast' : '')))
  }
  const da = l.reduce((a, b) => a + b, 0), klein = s.ziel === 'kleinste', gut = da === s.k && w === stellenWert(besteVerteilung(s) ?? [])
  const rueck = da !== s.k ? `Du musst alle ${s.k} Plättchen brauchen. In der Tafel liegen erst ${da}.`
    : w === s.grenze ? `Deine Zahl ist genau ${dez(w)}. Sie muss ${klein ? 'grösser' : 'kleiner'} sein.`
      : klein ? (w < s.grenze ? `Deine Zahl ist kleiner als ${dez(s.grenze)}.` : `Deine Zahl ist grösser als ${dez(s.grenze)}. Es gibt aber eine kleinere.`)
        : (w > s.grenze ? `Deine Zahl ist grösser als ${dez(s.grenze)}.` : `Deine Zahl ist kleiner als ${dez(s.grenze)}. Es gibt aber eine grössere.`)
  return antwort(gut, rueck, l.map((n) => (n ? (gut ? 'richtig' : 'fast') : '')))
}
