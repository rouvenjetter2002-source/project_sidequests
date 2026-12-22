/* Gemeinsame Helfer für die Aufgaben zu «Winkel und Konstruktionen» (winkelStufe1.ts bis winkelStufe7.ts). */
import { sammle as wuerfle, von } from './grundStufe1'
import { tausender } from './zahlAnzeige'
import type { ErkKarte } from './erklaerungKarte'
import type { Schwierigkeit } from './types'
import type { WinkelSpiel } from './winkelSpiel'
import { dorthin, punktSchrift, schriftOrt, type P, type WFigur } from './winkelFigur'

export type Zufall = Parameters<typeof von>[0]
/** Eine Aufgabe mit ihrem Rechenweg, drei Hinweisen und den Schritten der Mitmach-Erklärung */
export interface WRoh { spiel: WinkelSpiel; frage: string; weg: string; hinweise: [string, string, string]; schritte: () => ErkKarte[] }
export type WErzeuger = (s: Schwierigkeit) => WRoh[]

export const eins = <T,>(z: Zufall, l: readonly T[]): T => l[von(z, 0, l.length - 1)]
/** Zahl von a bis b in Schritten */
export const inSchritten = (z: Zufall, a: number, b: number, d: number) => a + d * von(z, 0, Math.floor((b - a) / d))
export const spielZahl = (l: number[]) => l.reduce((x, y) => x + y, 0)

/** Keine Schrift liegt auf einer anderen, und keine Linie geht mitten durch eine Zahl */
export function lesbar(f: WFigur): boolean {
  const kasten = [...(f.boegen ?? []).filter((b) => b.t && !b.recht).map((b) => ({ p: schriftOrt(b), t: b.t! })), ...(f.punkte ?? []).filter((p) => p.t).map((p) => ({ p: punktSchrift(p), t: p.t! }))].map(({ p, t }) => ({ p, w: t.replace('°', '').length * 5.5 + (t.includes('°') ? 3 : 0), h: 8 }))
  if (kasten.some((a, i) => kasten.some((b, j) => j > i && Math.abs(a.p[0] - b.p[0]) < a.w + b.w + 1 && Math.abs(a.p[1] - b.p[1]) < a.h + b.h))) return false
  return !kasten.some((k) => (f.linien ?? []).some((l) => Array.from({ length: 41 }, (_, i) => [l.a[0] + ((l.b[0] - l.a[0]) * i) / 40, l.a[1] + ((l.b[1] - l.a[1]) * i) / 40]).some((q) => Math.abs(q[0] - k.p[0]) < k.w * 0.95 && Math.abs(q[1] - k.p[1]) < k.h * 0.8)))
}
/** So sieht die Zeichnung in der Erklärung aus, wenn überall die Grösse steht */
const mitZahlen = (f: WFigur): WFigur => ({ ...f, boegen: f.boegen?.map((b) => (b.t === undefined ? b : { ...b, t: `${Math.round(b.bis - b.von)}°` })) })
/** Zahlen ab 1000 mit Apostroph */
const gross = (t: string) => t.replace(/\d{4,}/g, (n) => tausender(Number(n)))
/** Die Schritte werden nur einmal gebaut: Sonst würde bei jedem Aufruf neu gemischt */
const einmal = <T extends WRoh>(r: T): T => { let k: ErkKarte[] | null = null; const f = r.schritte; return { ...r, weg: gross(r.weg), schritte: () => (k ??= f().map((x) => ({ ...x, auftrag: gross(x.auftrag), tipp: gross(x.tipp), lob: gross(x.lob), loesung: gross(x.loesung) }))) } }
/** Würfelt Aufgaben; Zeichnungen, in denen sich Schrift überdeckt, kommen nicht vor */
export const sammle = <T extends WRoh>(samen: number, wurf: (z: Zufall, i: number) => T | null): T[] => wuerfle<T>(samen, (z, i) => { const r = wurf(z, i); return r && r.spiel.art === 'wZahlen' && !(lesbar(r.spiel.figur) && lesbar(mitZahlen(r.spiel.figur))) ? null : r && einmal(r) }, 3000)

const bild = (figur?: WFigur): ErkKarte['bild'] => (figur ? { art: 'heft', h: { winkel: figur } } : null)
/** Schritt der Erklärung: eine Zahl eintippen */
export const zk = (titel: string, auftrag: string, label: string, n: number, tipp: string, weg: string, figur?: WFigur): ErkKarte => ({ titel, auftrag, bild: bild(figur), label, art: 'zahl', richtig: String(n), tipp, loesung: weg, lob: weg })
/** Schritt der Erklärung: eine Antwort antippen */
export const wk = (titel: string, auftrag: string, wahl: string[], richtig: string, tipp: string, weg: string, figur?: WFigur): ErkKarte => ({ titel, auftrag, bild: bild(figur), label: '', art: 'wahl', wahl, richtig, tipp, loesung: weg, lob: weg })

/** Ein einzelner Winkel, passend eingemittet */
export function winkelBild(basis: number, grad: number, x: { b?: number; h?: number; len?: number; len2?: number; r?: number; t?: string; d?: string; alt?: string; recht?: boolean; dreh?: boolean; ohneSpitzen?: boolean } = {}): WFigur {
  const b = x.b ?? 300, h = x.h ?? 190, len = x.len ?? 84, len2 = x.len2 ?? len
  const l: P[] = [[0, 0], dorthin([0, 0], basis, len), dorthin([0, 0], basis + grad, len2)]
  /* Der Bogen eines grossen Winkels braucht auch Platz */
  const r = x.r ?? 34
  for (let w = basis; w < basis + grad; w += 15) l.push(dorthin([0, 0], w, r))
  const xs = l.map((p) => p[0]), ys = l.map((p) => p[1])
  const m: P = [Math.round(b / 2 - (Math.min(...xs) + Math.max(...xs)) / 2), Math.round(h / 2 - (Math.min(...ys) + Math.max(...ys)) / 2)]
  return {
    b, h, alt: x.alt ?? 'Winkel', punkte: [{ p: m }],
    linien: [{ a: m, b: dorthin(m, basis, len) }, ...(x.dreh ? [] : [{ a: m, b: dorthin(m, basis + grad, len2) }]), ...(x.recht ? [{ a: m, b: dorthin(m, basis + 90, len), s: 'hilf' as const }] : [])],
    boegen: [{ x: m[0], y: m[1], von: basis, bis: basis + grad, r, t: x.t, d: x.d, ...(x.dreh ? { dreh: len2 } : {}) }],
  }
}
/** Kleiner Winkel für eine Karte */
export const karteWinkel = (basis: number, grad: number, len = 44, len2 = len): WFigur => winkelBild(basis, grad, { b: 120, h: 104, len, len2, r: grad > 180 ? 18 : 22 })
export const artVon = (g: number) => (g < 90 ? 'spitz' : g === 90 ? 'recht' : g < 180 ? 'stumpf' : g === 180 ? 'gestreckt' : 'überstumpf')
export const buchstaben = ['ABC', 'PQR', 'KLM', 'RST', 'EFG', 'XYZ', 'UVW', 'DEF']
