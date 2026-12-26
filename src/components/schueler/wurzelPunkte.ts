/* Plätze der Plättchen für die Bilder zu «Potenzen und Wurzeln» */
import { platzVon } from '../../api/wurzelSpiel'

export interface Punkt { x: number; y: number; farbe?: 'blau' | 'orange' | 'gelb' | 'violett'; /** Unsichtbar */ weg?: boolean; /** Bewegt sich erst nach so vielen Millisekunden */ warte?: number; griff?: boolean }
export interface PunktBild { punkte: Punkt[]; breite: number; hoehe: number }
const reihe = (n: number) => Array.from({ length: n }, (_, i) => i)
const p = platzVon
/** So breit ist eine Reihe mit n Plättchen */
export const breiteVon = (n: number) => p(n - 1) + 1

export const quadrat = (n: number): Punkt[] => reihe(n * n).map((i) => ({ x: p(i % n), y: p(Math.floor(i / n)) }))
/** Quadrat mit n pro Reihe und der Winkel darum. «seiten»: Rechts und unten liegen Plättchen, «ecke»: auch in der Ecke */
export function winkelBild(n: number, seiten: boolean, ecke: boolean): PunktBild {
  const e = p(n) + (seiten ? 0 : 1.5), d = p(n) + (ecke ? 0 : 1.5)
  return {
    punkte: [...quadrat(n), ...reihe(n).map((i): Punkt => ({ x: e, y: p(i), farbe: 'orange', weg: !seiten, warte: i * 40 })), ...reihe(n).map((i): Punkt => ({ x: p(i), y: e, farbe: 'orange', weg: !seiten, warte: 500 + i * 40 })), { x: d, y: d, farbe: 'gelb', weg: !ecke, warte: seiten && ecke ? 1000 : 0 }],
    breite: breiteVon(n + 1), hoehe: breiteVon(n + 1),
  }
}
/** Volles Quadrat mit n pro Reihe. Danach leuchtet der Winkel und rückt etwas ab */
export function wegBild(n: number, los: boolean): PunktBild {
  const a = los ? 0.8 : 0, k = n - 1
  return { punkte: quadrat(n).map((q, i): Punkt => { const x = i % n === k, y = Math.floor(i / n) === k; return x || y ? { x: q.x + (x ? a : 0), y: q.y + (y ? a : 0), farbe: los ? (x && y ? 'gelb' : 'orange') : 'blau' } : q }), breite: breiteVon(n) + 0.8, hoehe: breiteVon(n) + 0.8 }
}
/** Die rechte Spalte (oder bei «quer» die unterste Reihe) wird umgelegt. Das letzte Plättchen hat keinen Platz und bleibt daneben */
export function umlegenBild(n: number, gelegt: boolean, quer = false): PunktBild {
  const k = n - 1
  const punkte = reihe(n * n).map((i): Punkt => {
    const s = i % n, z = Math.floor(i / n)
    if (s !== k) return { x: p(s), y: p(z) }
    if (!gelegt) return { x: p(k), y: p(z), farbe: 'orange', griff: true }
    return z < k ? { x: p(z), y: p(n), farbe: 'orange', griff: true, warte: z * 50 } : { x: p(k) + 0.9, y: p(n), farbe: 'gelb', griff: true, warte: k * 50 }
  })
  const b = breiteVon(n) + 0.9, h = breiteVon(n + 1)
  return quer ? { punkte: punkte.map((q) => ({ ...q, x: q.y, y: q.x })), breite: h, hoehe: b } : { punkte, breite: b, hoehe: h }
}
/** Zuerst «da» Reihen, danach alle. «hell»: Danach leuchten so viele Reihen */
export function reihenBild(n: number, da: number, los: boolean, hell?: number): PunktBild {
  return { punkte: quadrat(n).map((q, i): Punkt => { const z = Math.floor(i / n), fehlt = z >= da && !los; return { x: q.x, y: fehlt ? q.y - 1.5 : q.y, weg: fehlt, warte: Math.max(0, z - da) * 90, farbe: hell && los && z < hell ? 'orange' : 'blau' } }), breite: breiteVon(n), hoehe: breiteVon(n) }
}
/** Zuerst ein Haufen aus n Plättchen, danach ein Quadrat und der Rest daneben */
export function restBild(n: number, seite: number, los: boolean): PunktBild {
  const q = seite * seite, w = n > 60 ? 20 : 10, rest = Math.ceil((n - q) / seite), danach = breiteVon(seite) + (rest ? rest + 0.8 : 0), breite = Math.max(breiteVon(Math.min(n, w)), danach), hoehe = Math.max(breiteVon(Math.ceil(n / w)), breiteVon(seite)), links = (breite - breiteVon(Math.min(n, w))) / 2, mitte = (breite - danach) / 2
  return { punkte: reihe(n).map((i): Punkt => {
    if (!los) return { x: links + p(i % w), y: p(Math.floor(i / w)) }
    if (i < q) return { x: mitte + p(i % seite), y: p(Math.floor(i / seite)) }
    const r = i - q
    return { x: mitte + breiteVon(seite) + 0.8 + Math.floor(r / seite), y: p(r % seite), farbe: 'orange', warte: 300 }
  }), breite, hoehe }
}
/** Schichten 1, 3, 5 …: Danach kommt die letzte dazu */
export function schichtenBild(n: number, los: boolean): PunktBild {
  return { punkte: quadrat(n).map((q, i): Punkt => { const s = Math.max(i % n, Math.floor(i / n)), neu = s === n - 1; return { x: q.x + (neu && !los ? 1.2 : 0), y: q.y + (neu && !los ? 1.2 : 0), weg: neu && !los, farbe: neu ? 'orange' : s % 2 ? 'violett' : 'blau' } }), breite: breiteVon(n), hoehe: breiteVon(n) }
}
