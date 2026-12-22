/*
  Grundoperationen, Stufe 3 «Mehrstellig mal und geteilt» (siehe docs/GRUNDOPERATIONEN-STUFE-3.md).
  Vier Aufgabentypen: Feld zerschneiden, Ziffern legen, Was tun mit dem Rest?, Teilen in Etappen. Je 40 Aufgaben pro Schwierigkeit.
  Die Eingaben sind immer eine Liste von Texten («ein»). Gezeichnet wird in GrundSpiel3.vue.
*/
import { mische, sammle, von, type SpielMarke, type SpielPruefung } from './grundStufe1'
import type { Aufgabe, GrundSpiel3, Schwierigkeit } from './types'
import { tausender as t } from './zahlAnzeige'

export const GRUND3_VORLAGEN = ['grund3-feld', 'grund3-ziffern', 'grund3-rest', 'grund3-etappen'] as const
export type Grund3Vorlage = (typeof GRUND3_VORLAGEN)[number]
type Art<A extends GrundSpiel3['art']> = Extract<GrundSpiel3, { art: A }>

const nein = (ein: string[], rueck: string, stellen: number[]): SpielPruefung => ({ richtig: false, rueck, marken: ein.map((_, i) => (stellen.includes(i) ? 'fast' : '')) })
const ja = (ein: string[]): SpielPruefung => ({ richtig: true, rueck: '', marken: ein.map((x): SpielMarke => (x ? 'richtig' : '')) })

/* ---------- Feld zerschneiden ---------- */
const zehner = (n: number) => n - (n % 10)
/** Die vier Stücke: oben links, oben rechts, unten links, unten rechts (a steht oben, b links) */
export const feldStuecke = (a: number, b: number) => [zehner(a) * zehner(b), (a % 10) * zehner(b), zehner(a) * (b % 10), (a % 10) * (b % 10)]

function pruefeFeld(s: Art<'feld'>, ein: string[]): SpielPruefung {
  const z = ein.map(Number)
  if (s.form === 'schnitt') {
    if (z[0] === 0 || z[1] === 0) return nein(ein, 'Beide Stücke brauchen eine Breite.', [z[0] === 0 ? 0 : 1])
    if (z[0] + z[1] !== s.a) return nein(ein, `Zusammen müssen die zwei Stücke ${s.a} breit sein.`, [0, 1])
    const k = [0, 1].findIndex((i) => z[2 + i] !== z[i] * s.b)
    if (k >= 0) return nein(ein, 'Rechne nur das orange Stück: Wie lang sind seine zwei Seiten?', [2 + k])
    return z[4] === s.a * s.b ? ja(ein) : nein(ein, 'Beide Stücke stimmen. Zähle sie genau zusammen.', [4])
  }
  const stuecke = feldStuecke(s.a, s.b)
  if (s.form === 'vier') {
    const k = stuecke.findIndex((x, i) => x !== z[i])
    if (k >= 0) return nein(ein, k === 0 && z[0] > 0 && [10, 100].some((f) => z[0] * f === stuecke[0]) ? 'Schau das orange Stück an. Beide Seiten sind ganze Zehner.' : 'Rechne nur das orange Stück: Wie lang sind seine zwei Seiten?', [k])
    return z[4] === s.a * s.b ? ja(ein) : nein(ein, 'Alle Stücke stimmen. Zähle sie genau zusammen.', [4])
  }
  const l = [zehner(s.a), s.a % 10, zehner(s.b), s.b % 10]
  const falsch = z.map((x, i) => (x === l[i] ? -1 : i)).filter((i) => i >= 0)
  if (!falsch.length) return ja(ein)
  const keinZehner = [0, 2].find((i) => z[i] === 0 || z[i] % 10 !== 0)
  if (keinZehner !== undefined) return nein(ein, 'Die orange Seite muss eine Zehnerzahl sein. Sie endet also auf 0.', [keinZehner])
  const keinEiner = [1, 3].find((i) => z[i] < 1 || z[i] > 9)
  if (keinEiner !== undefined) return nein(ein, 'Die orange Seite gehört zu den Einern: Dort passt nur eine Zahl von 1 bis 9.', [keinEiner])
  /* Das erste Stück, das nicht aufgeht: Seiten oben (0, 1) mal links (2, 3) */
  const k = stuecke.findIndex((x, i) => z[i % 2] * z[2 + Math.floor(i / 2)] !== x)
  return nein(ein, `Die zwei orangen Seiten geben zusammen noch kein Stück der Grösse ${t(stuecke[k])}.`, [k % 2, 2 + Math.floor(k / 2)])
}

/* ---------- Ziffern legen ---------- */
/** Der Wert der gelegten Rechnung */
export function ziffernWert(s: Art<'ziffern'>, z: string[]): number {
  const zahl = Number(z[0] + z[1])
  return zahl * (s.ziel === 'gleich' ? s.faktor : Number(z.slice(2).join('')))
}
/** Alle Arten, die Plätze mit verschiedenen Karten zu füllen */
export function ziffernLegungen(s: Art<'ziffern'>): string[][] {
  const plaetze = s.ziel === 'gleich' ? 2 : s.karten.length
  const rek = (bisher: number[]): string[][] => (bisher.length === plaetze ? [bisher.map(String)] : s.karten.flatMap((k) => (bisher.includes(k) ? [] : rek([...bisher, k]))))
  return rek([])
}
/** Je kleiner, desto besser; 0 Abstand gibt es nur bei «gleich» und «nahe» */
const guete = (s: Art<'ziffern'>, z: string[]) => {
  const w = ziffernWert(s, z)
  return s.ziel === 'gross' ? -w : s.ziel === 'klein' ? w : Math.abs(w - s.wert)
}
const gut = new WeakMap<object, string[][]>()
/** Alle besten Legungen (bei □□ · □□ darf man die zwei Zahlen vertauschen) */
export function besteLegungen(s: Art<'ziffern'>): string[][] {
  let l = gut.get(s)
  if (!l) {
    const alle = ziffernLegungen(s)
    const best = Math.min(...alle.map((z) => guete(s, z)))
    l = alle.filter((z) => guete(s, z) === best)
    gut.set(s, l)
  }
  return l
}
const legung = (s: Art<'ziffern'>, z: string[]) => `${z[0]}${z[1]} · ${s.ziel === 'gleich' ? s.faktor : z.slice(2).join('')}`

function pruefeZiffern(s: Art<'ziffern'>, ein: string[]): SpielPruefung {
  const beste = besteLegungen(s)
  if (beste.some((z) => z.join() === ein.join())) return ja(ein)
  if (s.ziel === 'gleich') return beste[0][1] !== ein[1] ? nein(ein, 'Schau nur auf die Einer. Welche Ziffer passt hinten?', [1]) : nein(ein, 'Hinten passt die Ziffer. Prüfe die vordere.', [0])
  const w = `Das gibt ${t(ziffernWert(s, ein))}.`
  if (s.ziel === 'nahe') return nein(ein, `${w} Es geht noch näher an ${t(s.wert)}.`, [])
  return nein(ein, `${w} Es geht noch ${s.ziel === 'gross' ? 'grösser' : 'kleiner'}. Welcher Platz zählt am meisten?`, [])
}

/* ---------- Was tun mit dem Rest? ---------- */
interface Geschichte {
  text: (menge: number, pro: number) => string
  ding: string
  /** «Volle Schachteln», «So viele Busse braucht es», «Kinder im letzten Bus» */
  voll: string; noetig?: string; letzte?: string
  uebrig: string
  /** «Wird damit noch eine Schachtel voll?» / «Für die letzte Schachtel …» / «in den vollen Bussen» / «Für den Rest braucht es noch einen Bus» */
  noch: string; fuer: string; inVollen: string; dazu: string
}
const GESCHICHTEN: Geschichte[] = [
  { text: (m, p) => `${m} Eier kommen in Schachteln. In eine Schachtel passen ${p} Eier.`, ding: 'Eier', voll: 'Volle Schachteln', uebrig: 'Eier, die übrig bleiben', noch: 'Wird damit noch eine Schachtel voll?', fuer: 'Für die letzte Schachtel', inVollen: 'in den vollen Schachteln', dazu: 'eine Schachtel' },
  { text: (m, p) => `Aus ${m} Perlen entstehen Ketten. Für jede Kette braucht es ${p} Perlen.`, ding: 'Perlen', voll: 'Fertige Ketten', uebrig: 'Perlen, die übrig bleiben', noch: 'Reicht das noch für eine Kette?', fuer: 'Für die letzte Kette', inVollen: 'in den fertigen Ketten', dazu: 'eine Kette' },
  { text: (m, p) => `${m} Sticker kommen in Packungen. In jede Packung kommen ${p} Sticker.`, ding: 'Sticker', voll: 'Volle Packungen', uebrig: 'Sticker, die übrig bleiben', noch: 'Wird damit noch eine Packung voll?', fuer: 'Für die letzte Packung', inVollen: 'in den vollen Packungen', dazu: 'eine Packung' },
  { text: (m, p) => `Eine Schnur ist ${m} Meter lang. Du schneidest Stücke ab, die ${p} Meter lang sind.`, ding: 'Meter', voll: 'Ganze Stücke', uebrig: 'Meter, die übrig bleiben', noch: 'Reicht das noch für ein Stück?', fuer: 'Für das letzte Stück', inVollen: 'in den ganzen Stücken', dazu: 'ein Stück' },
  { text: (m, p) => `${m} Kinder fahren mit Bussen. In jedem Bus haben ${p} Kinder Platz. Ein Bus nach dem anderen wird gefüllt.`, ding: 'Kinder', voll: 'Ganz volle Busse', noetig: 'So viele Busse braucht es', letzte: 'Kinder im letzten Bus', uebrig: '', noch: 'Wird damit noch ein Bus voll?', fuer: 'Für den letzten Bus', inVollen: 'in den vollen Bussen', dazu: 'einen Bus' },
  { text: (m, p) => `${m} Bücher kommen in Kisten. In jeder Kiste haben ${p} Bücher Platz. Eine Kiste nach der anderen wird gefüllt.`, ding: 'Bücher', voll: 'Ganz volle Kisten', noetig: 'So viele Kisten braucht es', letzte: 'Bücher in der letzten Kiste', uebrig: '', noch: 'Wird damit noch eine Kiste voll?', fuer: 'Für die letzte Kiste', inVollen: 'in den vollen Kisten', dazu: 'eine Kiste' },
  { text: (m, p) => `${m} Stühle stehen in Reihen. In jeder Reihe haben ${p} Stühle Platz. Eine Reihe nach der anderen wird gefüllt.`, ding: 'Stühle', voll: 'Ganz volle Reihen', noetig: 'So viele Reihen braucht es', letzte: 'Stühle in der letzten Reihe', uebrig: '', noch: 'Wird damit noch eine Reihe voll?', fuer: 'Für die letzte Reihe', inVollen: 'in den vollen Reihen', dazu: 'eine Reihe' },
  { text: (m, p) => `${m} Fotos kommen in ein Album. Auf jeder Seite haben ${p} Fotos Platz. Eine Seite nach der anderen wird gefüllt.`, ding: 'Fotos', voll: 'Ganz volle Seiten', noetig: 'So viele Seiten braucht es', letzte: 'Fotos auf der letzten Seite', uebrig: '', noch: 'Wird damit noch eine Seite voll?', fuer: 'Für die letzte Seite', inVollen: 'auf den vollen Seiten', dazu: 'eine Seite' },
]
const geschichte = (s: Art<'rest'>) => GESCHICHTEN[s.geschichte]
/** Was gefragt ist, in der Reihenfolge der Eingaben */
export function restFelder(s: Art<'rest'>): { name: string; wert: number }[] {
  const g = geschichte(s)
  const voll = Math.floor(s.menge / s.pro)
  const rest = s.menge % s.pro
  return g.noetig ? [{ name: g.voll, wert: voll }, { name: g.noetig, wert: voll + 1 }, { name: g.letzte!, wert: rest }] : [{ name: g.voll, wert: voll }, { name: g.uebrig, wert: rest }]
}
function pruefeRest(s: Art<'rest'>, ein: string[]): SpielPruefung {
  const g = geschichte(s)
  const felder = restFelder(s)
  const k = felder.findIndex((f, i) => f.wert !== Number(ein[i]))
  if (k < 0) return ja(ein)
  const [voll] = felder.map((f) => f.wert)
  if (k === 0) return nein(ein, Number(ein[0]) < voll ? `Dann bleiben noch viele ${g.ding} übrig. ${g.noch}` : Number(ein[0]) === voll + 1 ? `${g.fuer} reichen die ${g.ding} nicht.` : `So viele ${g.ding} gibt es nicht. Prüfe mit einer Malrechnung.`, [0])
  if (g.noetig && k === 1) return nein(ein, Number(ein[1]) === voll ? `Dann haben noch nicht alle ${g.ding} Platz.` : `Zähle zu den vollen dazu, was es für die übrigen ${g.ding} braucht.`, [1])
  return nein(ein, `Wie viele ${g.ding} sind ${g.inVollen}? Was bleibt dann noch?`, [k])
}

/* ---------- Zahlentafel: zwei Bedingungen ---------- */
export const tafelZahlen = (s: Art<'tafel'>) => Array.from({ length: 20 }, (_, i) => s.ab + i)
const passt = (n: number, [teiler, rest]: [number, number]) => n % teiler === rest
export const tafelLoesungen = (s: Art<'tafel'>) => tafelZahlen(s).filter((n) => s.regeln.every((r) => passt(n, r)))
const restText = (r: number) => (r === 0 ? 'kein Rest' : `der Rest ${r}`)
function pruefeTafel(s: Art<'tafel'>, ein: string[]): SpielPruefung {
  const n = Number(ein[0])
  if (n === tafelLoesungen(s)[0]) return ja(ein)
  if (!tafelZahlen(s).includes(n)) return nein(ein, 'Diese Zahl steht nicht auf der Tafel.', [0])
  const [x, y] = s.regeln.map((r) => passt(n, r))
  if (!x && !y) return nein(ein, `Prüfe zuerst das Teilen durch ${s.regeln[0][0]}: Welche Zahlen bleiben stehen?`, [0])
  const [ok, falsch] = x ? s.regeln : [s.regeln[1], s.regeln[0]]
  return nein(ein, `Beim Teilen durch ${ok[0]} passt deine Zahl. Prüfe auch das Teilen durch ${falsch[0]}.`, [0])
}

/* ---------- Teilen in Etappen: zuerst das Ergebnis, dann pro Etappe zwei Zahlen ---------- */
export const etappenPaare = (ein: string[]) => Array.from({ length: Math.floor((ein.length - 1) / 2) }, (_, i) => [ein[1 + 2 * i], ein[2 + 2 * i]])
const kleinsterTeiler = (a: number, b: number) => [2, 3, 5, 7].find((p) => a % p === 0 && b % p === 0)!
/** Der Musterweg: Schritt für Schritt durch den kleinsten Teiler, oder einmal malrechnen */
export function etappenWeg(s: Art<'etappen'>): [number, number][] {
  if (s.ziel === 'luecke') return [[s.neu![0], s.neu![1]]]
  if (s.ziel === 'rund') { const f = [10, 100, 1000].find((r) => r > s.b && r % s.b === 0)! / s.b; return [[s.a * f, s.b * f]] }
  const weg: [number, number][] = []
  let [a, b] = [s.a, s.b]
  while (b > 9) { const p = kleinsterTeiler(a, b); [a, b] = [a / p, b / p]; weg.push([a, b]) }
  return weg
}
const leer = (p: string[]) => !p[0] && !p[1]
function pruefeEtappen(s: Art<'etappen'>, ein: string[]): SpielPruefung {
  const wert = s.a / s.b
  let vor = [s.a, s.b]
  const paare = etappenPaare(ein).filter((p, i) => i === 0 || !leer(p))
  for (const [i, p] of paare.entries()) {
    const [x, y] = p.map(Number)
    const stellen = [1 + 2 * i, 2 + 2 * i]
    if (y === 0) return nein(ein, 'Durch 0 kann man nicht teilen.', [stellen[1]])
    if (x !== wert * y) {
      if (s.ziel === 'luecke') {
        const g = s.gegeben!
        const [alt, neu] = [[s.a, s.b][g], s.neu![g]]
        return nein(ein, `Die eine Zahl wurde ${neu < alt ? `durch ${alt / neu} geteilt` : `mal ${neu / alt} gerechnet`}. Was muss mit der anderen passieren?`, [2 - g])
      }
      if (x !== vor[0] && vor[0] - x === vor[1] - y) return nein(ein, `Beim Teilen hilft ${x < vor[0] ? 'Wegnehmen' : 'Dazuzählen'} nicht. ${s.ziel === 'rund' ? 'Rechne beide Zahlen mal' : 'Teile beide Zahlen durch'} dieselbe Zahl.`, stellen)
      return nein(ein, 'Die orange Etappe gibt nicht gleich viel. Prüfe beide Zahlen.', stellen)
    }
    if (y === vor[1]) return nein(ein, 'Die orange Etappe ist noch gleich wie vorher. Verändere beide Zahlen.', stellen)
    vor = [x, y]
  }
  const ende = 2 * paare.length
  if (s.ziel === 'einstellig' && vor[1] > 9) return nein(ein, 'Alles stimmt bis hier. Die zweite Zahl ist aber noch nicht einstellig.', [ende])
  if (s.ziel === 'rund' && ![10, 100, 1000].includes(vor[1])) return nein(ein, "Deine Rechnung gibt gleich viel. Die zweite Zahl ist aber noch nicht 10, 100 oder 1'000.", [ende])
  return Number(ein[0]) === wert ? ja(ein) : nein(ein, 'Deine einfachere Rechnung stimmt. Das Ergebnis passt aber noch nicht dazu.', [0])
}
export const etappenMax = (s: Art<'etappen'>) => (s.ziel === 'luecke' ? 1 : s.ziel === 'rund' ? 2 : 3)

/* ---------- Start, Lösung, Text, Prüfen ---------- */
export function spielStart3(s: GrundSpiel3): string[] {
  if (s.art === 'feld') return Array(s.form === 'rueck' ? 4 : 5).fill('')
  if (s.art === 'ziffern') return besteLegungen(s)[0].map(() => '')
  if (s.art === 'rest') return restFelder(s).map(() => '')
  if (s.art === 'tafel') return ['']
  return ['', ...[0, 1].map((i) => (s.gegeben === i ? String(s.neu![i]) : ''))]
}
export function spielLoesung3(s: GrundSpiel3): string[] {
  if (s.art === 'feld') {
    const [z, e] = [zehner(s.a), s.a % 10]
    return (s.form === 'schnitt' ? [z, e, z * s.b, e * s.b, s.a * s.b] : s.form === 'vier' ? [...feldStuecke(s.a, s.b), s.a * s.b] : [z, e, zehner(s.b), s.b % 10]).map(String)
  }
  if (s.art === 'ziffern') return besteLegungen(s)[0]
  if (s.art === 'rest') return restFelder(s).map((f) => String(f.wert))
  if (s.art === 'tafel') return [String(tafelLoesungen(s)[0])]
  return [s.a / s.b, ...etappenWeg(s).flat()].map(String)
}
export function spielBereit3(s: GrundSpiel3, ein: string[]): boolean {
  if (s.art === 'etappen') return !!ein[0] && etappenPaare(ein).every((p, i) => (p[0] && p[1]) || (i > 0 && leer(p)))
  return ein.length > 0 && ein.every((x) => x !== '')
}
export function spielText3(s: GrundSpiel3, ein: string[]): string {
  const f = (x: string | undefined) => (x ? t(Number(x)) : '?')
  if (s.art === 'feld') return s.form === 'rueck' ? `${ein[0] && ein[1] ? Number(ein[0]) + Number(ein[1]) : '?'} · ${ein[2] && ein[3] ? Number(ein[2]) + Number(ein[3]) : '?'}` : `${s.a} · ${s.b} = ${ein.slice(s.form === 'vier' ? 0 : 2, 4).map(f).join(' + ')} = ${f(ein[4])}`
  if (s.art === 'ziffern') return ein.every(Boolean) ? `${legung(s, ein)} = ${t(ziffernWert(s, ein))}` : '?'
  if (s.art === 'rest') return restFelder(s).map((x, i) => `${x.name}: ${f(ein[i])}`).join('; ')
  if (s.art === 'tafel') return f(ein[0])
  return [...[[String(s.a), String(s.b)], ...etappenPaare(ein).filter((p, i) => i === 0 || !leer(p))].map((p) => `${f(p[0])} : ${f(p[1])}`), f(ein[0])].join(' = ')
}
export function pruefeSpiel3(s: GrundSpiel3, ein: string[]): SpielPruefung {
  if (s.art === 'feld') return pruefeFeld(s, ein)
  if (s.art === 'ziffern') return pruefeZiffern(s, ein)
  if (s.art === 'rest') return pruefeRest(s, ein)
  if (s.art === 'tafel') return pruefeTafel(s, ein)
  return pruefeEtappen(s, ein)
}

/* ---------- Aufgaben ---------- */
type Zufall = () => number
const eine = <T,>(z: Zufall, l: T[]): T => l[von(z, 0, l.length - 1)]

function felder(s: Schwierigkeit): GrundSpiel3[] {
  return sammle<GrundSpiel3>(900 + s, (z) => {
    const a = von(z, s === 1 ? 13 : 12, s === 1 ? 68 : s === 2 ? 58 : 67)
    const b = s === 1 ? von(z, 3, 9) : von(z, 12, s === 2 ? 38 : 68)
    if (a % 10 < 2 || b % 10 < (s === 1 ? 0 : 2) || a === b || (s === 2 && a * b > 1500)) return null
    if (s < 3) return { art: 'feld', form: s === 1 ? 'schnitt' : 'vier', a, b }
    /* Rückwärts: Es darf nur eine Lösung geben */
    const soll = feldStuecke(a, b).join()
    let n = 0
    for (let x = 11; x < 100; x++) for (let y = 11; y < 100; y++) if (feldStuecke(x, y).join() === soll) n++
    return n === 1 ? { art: 'feld', form: 'rueck', a, b } : null
  })
}
const ziffernKarten = (z: Zufall, n: number) => mische(z, [1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, n)
function ziffern(s: Schwierigkeit): GrundSpiel3[] {
  return sammle<GrundSpiel3>(1000 + s, (z, i) => {
    const karten = ziffernKarten(z, s === 3 ? 4 : 3).sort((a, b) => a - b)
    if (s === 1) {
      const faktor = von(z, 3, 9)
      const [x, y] = mische(z, karten)
      const echt = (x * 10 + y) * faktor
      /* Genau eine Karte passt bei den Einern */
      return karten.filter((k) => (k * faktor) % 10 === echt % 10).length !== 1 ? null : { art: 'ziffern', karten, faktor, ziel: 'gleich', wert: echt }
    }
    if (s === 2) {
      if (karten[0] === 1) return null
      const spiel: Art<'ziffern'> = { art: 'ziffern', karten, faktor: 0, ziel: i % 3 === 2 ? 'klein' : 'gross', wert: 0 }
      return besteLegungen(spiel).length === 1 ? spiel : null
    }
    const spiel: Art<'ziffern'> = { art: 'ziffern', karten, faktor: 0, ziel: 'nahe', wert: eine(z, [10, 15, 20, 25, 30, 40]) * 100 }
    const beste = besteLegungen(spiel)
    const rang = [...new Set(ziffernLegungen(spiel).map((l) => guete(spiel, l)))].sort((a, b) => a - b)
    return beste.length !== 2 || rang[0] > 60 || rang[1] - rang[0] < 8 ? null : spiel
  })
}
function reste(s: Schwierigkeit): GrundSpiel3[] {
  return sammle<GrundSpiel3>(1100 + s, (z, i) => {
    if (s === 3) {
      const [m, n] = eine(z, [[7, 4], [7, 3], [6, 5], [8, 3], [9, 4], [8, 5], [7, 5], [9, 2], [9, 5], [5, 4]])
      const ab = eine(z, [21, 41, 61, 81])
      const spiel: Art<'tafel'> = { art: 'tafel', ab, regeln: [[m, von(z, 0, m - 1)], [n, von(z, 0, n - 1)]] }
      return tafelLoesungen(spiel).length !== 1 || spiel.regeln.every(([, r]) => r === 0) || spiel.regeln.some((r) => tafelZahlen(spiel).filter((x) => passt(x, r)).length < 2) ? null : spiel
    }
    const g = (s === 1 ? 0 : 4) + (i % 4)
    const pro = s === 1 ? von(z, 4, 9) : g === 4 ? von(z, 36, 54) : von(z, 12, 28)
    const menge = s === 1 ? von(z, 23, 94) : von(z, 104, 390)
    const voll = Math.floor(menge / pro)
    const rest = menge % pro
    return voll < 3 - (s === 2 ? 1 : 0) || voll > (s === 1 ? 12 : 9) || rest < 2 || rest === voll || rest === voll + 1 ? null : { art: 'rest', geschichte: g, menge, pro }
  })
}
function etappen(s: Schwierigkeit): GrundSpiel3[] {
  return sammle<GrundSpiel3>(1200 + s, (z, i) => {
    if (s === 1) {
      const [b, neu] = eine(z, [[4, 2], [6, 2], [6, 3], [8, 4], [8, 2], [9, 3], [5, 10], [12, 6], [14, 7], [15, 5]])
      const q = von(z, 12, 48)
      const a = q * b
      return q % 10 === 0 || a > 480 ? null : { art: 'etappen', a, b, ziel: 'luecke', gegeben: i % 2 ? 1 : 0, neu: [q * neu, neu] }
    }
    const q = von(z, s === 2 ? 11 : 4, s === 2 ? 34 : 49)
    const b = eine(z, s === 2 ? [12, 14, 15, 16, 18, 21, 24, 27, 28, 32, 35, 36, 42, 45, 48] : [20, 25, 25, 50, 125, 125, 250, 500])
    const a = q * b
    return q % 10 === 0 || a > (s === 2 ? 990 : 9000) || a < 100 ? null : { art: 'etappen', a, b, ziel: s === 2 ? 'einstellig' : 'rund' }
  })
}
const ERZEUGER: Record<Grund3Vorlage, (s: Schwierigkeit) => GrundSpiel3[]> = { 'grund3-feld': felder, 'grund3-ziffern': ziffern, 'grund3-rest': reste, 'grund3-etappen': etappen }

const und = (l: (string | number)[]) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} und ${l[l.length - 1]}`)
const regelText = (s: Art<'tafel'>) => {
  const [[m, r], [n, q]] = s.regeln
  return `Teilst du sie durch ${m}, bleibt ${restText(r)}. Teilst du sie durch ${n}, bleibt ${r === q ? 'auch ' : ''}${restText(q)}.`
}

function texte(s: GrundSpiel3): { frage: string; weg: string; hinweise: string[] } {
  if (s.art === 'feld') {
    const [z, e] = [zehner(s.a), s.a % 10]
    if (s.form === 'schnitt') return {
      frage: `Zerschneide das Feld ${s.a} · ${s.b} in zwei einfache Stücke. Wie gross ist das ganze Feld?`,
      weg: `Zum Beispiel: ${z} · ${s.b} = ${z * s.b} und ${e} · ${s.b} = ${e * s.b}. Zusammen: ${z * s.b} + ${e * s.b} = ${s.a * s.b}.`,
      hinweise: ['Wo musst du schneiden, damit du ein Stück sofort ausrechnen kannst?', 'Rechne jedes Stück einzeln: Breite mal Höhe. Zähle am Schluss beide zusammen.', `Schneide nach ${z}. Rechne zuerst ${z} · ${s.b}.`],
    }
    const st = feldStuecke(s.a, s.b)
    const [zb, eb] = [zehner(s.b), s.b % 10]
    if (s.form === 'vier') return {
      frage: `Wie gross sind die vier Stücke von ${s.a} · ${s.b}? Wie gross ist das ganze Feld?`,
      weg: `${z} · ${zb} = ${t(st[0])}, ${e} · ${zb} = ${st[1]}, ${z} · ${eb} = ${st[2]}, ${e} · ${eb} = ${st[3]}. Zusammen: ${st.map(t).join(' + ')} = ${t(s.a * s.b)}.`,
      hinweise: ['Welches Stück kannst du sofort ausrechnen?', 'Rechne jedes Stück einzeln: Breite mal Höhe. Zähle am Schluss alle zusammen.', `Beginne mit ${z} · ${zb}.`],
    }
    return {
      frage: 'Du siehst nur, wie gross die vier Stücke sind. Welche Malrechnung gehört zum ganzen Feld?',
      weg: `Oben ${z} und ${e}, links ${zb} und ${eb}: ${z} · ${zb} = ${t(st[0])}, ${e} · ${zb} = ${st[1]}, ${z} · ${eb} = ${st[2]}, ${e} · ${eb} = ${st[3]}. Das ganze Feld ist ${s.a} · ${s.b}.`,
      hinweise: ['Welche Zehnerzahlen passen zum grössten Stück?', 'Zwei Stücke nebeneinander haben eine Seite gemeinsam. Diese Seite muss zu beiden passen.', `Die Stücke ${t(st[0])} und ${st[1]} haben links dieselbe Zehnerzahl.`],
    }
  }
  if (s.art === 'ziffern') {
    const beste = besteLegungen(s)[0]
    const erg = `${legung(s, beste)} = ${t(ziffernWert(s, beste))}`
    if (s.ziel === 'gleich') return {
      frage: `Lege zwei der drei Karten so, dass die Rechnung stimmt.`,
      weg: `Einer: ${beste[1]} · ${s.faktor} = ${Number(beste[1]) * s.faktor}, das endet auf ${s.wert % 10}. Also ${erg}.`,
      hinweise: ['Welche Ziffer steht im Ergebnis ganz hinten?', 'Rechne zuerst nur mit den Einern.', `Rechne jede Karte mal ${s.faktor}. Welches Ergebnis endet auf ${s.wert % 10}?`],
    }
    if (s.ziel === 'nahe') {
      const zehnerNah = Math.min(Number(beste[0]), Number(beste[2]))
      return {
        frage: `Lege alle Karten so, dass das Ergebnis möglichst nahe bei ${t(s.wert)} liegt.`,
        weg: `${erg}. Näher an ${t(s.wert)} geht es nicht.`,
        hinweise: ['Welche zwei Zehnerzahlen geben ungefähr das gesuchte Ergebnis?', 'Überschlage zuerst mit den Zehnern. Verändere dann die Einer.', `Eine der zwei Zahlen beginnt mit ${zehnerNah}.`],
      }
    }
    const gross = s.ziel === 'gross'
    const [x, y, w] = s.karten
    const andere = gross ? [w, y, x] : [x, y, w]
    return {
      frage: `Lege alle Karten so, dass das Ergebnis möglichst ${gross ? 'gross' : 'klein'} wird.`,
      weg: `${erg}. Der Platz hinter dem Malzeichen zählt am meisten, denn er verändert die Zehner und die Einer.`,
      hinweise: ['Welcher Platz verändert das Ergebnis am stärksten?', 'Vergleiche zwei Möglichkeiten und tausche dann eine Karte.', `Rechne zum Vergleich ${andere[0]}${andere[1]} · ${andere[2]}.`],
    }
  }
  if (s.art === 'rest') {
    const g = geschichte(s)
    const [voll, rest] = [Math.floor(s.menge / s.pro), s.menge % s.pro]
    const start = Math.max(1, voll - (s.pro > 9 ? 1 : 3))
    return {
      frage: `${g.text(s.menge, s.pro)} Was gehört in die Felder?`,
      weg: `${voll} · ${s.pro} = ${voll * s.pro} und ${s.menge} − ${voll * s.pro} = ${rest}.${g.noetig ? ` Für die übrigen ${g.ding} braucht es noch ${g.dazu}: ${voll} + 1 = ${voll + 1}.` : ''}`,
      hinweise: [g.noetig ? `Wohin kommen die übrigen ${g.ding}?` : 'Was passiert mit dem, was übrig bleibt?', `Suche die grösste Zahl der ${s.pro}er-Reihe, die noch in ${s.menge} passt.`, `${start} · ${s.pro} = ${start * s.pro}. Wie oft passt ${s.pro} noch dazu?`],
    }
  }
  if (s.art === 'tafel') {
    const n = tafelLoesungen(s)[0]
    const [[m, r], [q, r2]] = s.regeln
    const bleiben = tafelZahlen(s).filter((x) => passt(x, s.regeln[0]))
    const durch = tafelZahlen(s).find((x) => x % m === 0)!
    return {
      frage: `Welche Zahl auf der Tafel ist gesucht? ${regelText(s)}`,
      weg: `Beim Teilen durch ${m} passen ${und(bleiben)}. Davon passt beim Teilen durch ${q} nur ${n}: ${r2 === 0 ? `${n / q} · ${q} = ${n}` : `${Math.floor(n / q)} · ${q} + ${r2} = ${n}`}.`,
      hinweise: ['Mit welcher Bedingung kannst du am meisten Zahlen wegstreichen?', 'Streiche zuerst für die eine Bedingung. Prüfe dann nur noch die übrigen Zahlen.', r === 0 ? `Beginne bei ${durch}: Diese Zahl ist durch ${m} teilbar. Welche auch?` : `${durch} ist durch ${m} teilbar. Welche Zahlen haben den Rest ${r}?`],
    }
  }
  const weg = etappenWeg(s)
  const kette = `${[[s.a, s.b], ...weg].map(([a, b]) => `${t(a)} : ${t(b)}`).join(' = ')} = ${t(s.a / s.b)}`
  const [x, y] = weg[0]
  if (s.ziel === 'luecke') {
    const kleiner = y < s.b
    const f = kleiner ? s.b / y : y / s.b
    return {
      frage: 'Beide Rechnungen geben gleich viel. Welche Zahlen fehlen?', weg: `${kette}.`,
      hinweise: ['Wie hat sich die eine Zahl verändert?', kleiner ? 'Teile beide Zahlen durch dieselbe Zahl.' : 'Rechne beide Zahlen mal dieselbe Zahl.', `${t([s.a, s.b][s.gegeben!])} ${kleiner ? ':' : '·'} ${f} = ${t([x, y][s.gegeben!])}. Mache mit der anderen Zahl dasselbe.`],
    }
  }
  if (s.ziel === 'rund') return {
    frage: `Mache aus ${t(s.a)} : ${s.b} eine einfachere Rechnung. Die zweite Zahl soll 10, 100 oder 1'000 sein.`, weg: `Zum Beispiel: ${kette}.`,
    hinweise: ['Welche der drei runden Zahlen erreichst du, wenn du die zweite Zahl mehrmals nimmst?', 'Rechne beide Zahlen mal dieselbe Zahl.', `${s.b} · ${y / s.b} = ${t(y)}. Rechne die andere Zahl auch mal ${y / s.b}.`],
  }
  return {
    frage: `Mache ${s.a} : ${s.b} einfacher, bis die zweite Zahl einstellig ist. Rechne dann aus.`, weg: `Zum Beispiel: ${kette}.`,
    hinweise: ['Durch welche Zahl kannst du beide teilen?', 'Teile beide Zahlen durch dieselbe Zahl. Das darfst du mehrmals machen.', `Beide Zahlen kannst du durch ${s.b / y} teilen.`],
  }
}

export function grundStufe3(vorlage: Grund3Vorlage): Aufgabe[] {
  return ([1, 2, 3] as Schwierigkeit[]).flatMap((schwierigkeit) => ERZEUGER[vorlage](schwierigkeit).map((spiel, i): Aufgabe => {
    const { frage, weg: rechenweg, hinweise } = texte(spiel)
    const weg = rechenweg.replace(/ ([+−=·:]) /g, '\u00a0$1\u00a0')
    return {
      id: `${vorlage}-${schwierigkeit}-${i}`, vorlage, themaId: 'm1', stufe: 3, schwierigkeit,
      frage, bild: null, antworten: [{ text: spielText3(spiel, spielLoesung3(spiel)), feedback: weg }], richtig: 0, mischen: false, hinweise, spiel,
      erklaerung: { schritte: [{ titel: 'So geht es', text: weg, bild: null }], merke: hinweise[1], merkeBild: null, kontrolle: weg },
    }
  }))
}

/* ---------- Als Frage mit vier Antworten (Live-Quiz und Wandtafel) ---------- */
function wahl(s: GrundSpiel3, nr: number): { frage: string; antworten: string[]; weg?: string } {
  const zahlen = (richtig: number, falsch: number[]) => [richtig, ...[...new Set(falsch)].filter((n) => n !== richtig && n > 0 && Number.isInteger(n)).slice(0, 3)].map(t)
  if (s.art === 'feld') {
    const [z, e] = [zehner(s.a), s.a % 10]
    const w = s.a * s.b
    if (s.form === 'schnitt') return { frage: `Wie viel ist ${s.a} · ${s.b}?`, antworten: zahlen(w, [z * s.b + e, w + 10, w - 10, w + s.b]) }
    const st = feldStuecke(s.a, s.b)
    if (s.form === 'vier') return { frage: `Wie viel ist ${s.a} · ${s.b}?`, antworten: zahlen(w, [st[0] + st[3], w - 10 * (1 + (nr % 3)), w + 100, w + 10]) }
    const [a1, a2, b1, b2] = [z / 10, e, zehner(s.b) / 10, s.b % 10]
    const satz = (x: number, y: number) => feldStuecke(x, y).sort((p, q) => p - q).join()
    const andere = [[a1 * 10 + b2, b1 * 10 + a2], [a2 * 10 + a1, b2 * 10 + b1], [a1 * 10 + a2, b2 * 10 + b1], [a2 * 10 + a1, b1 * 10 + b2], [s.a + 10, s.b], [s.a, s.b + 1]]
    const gesehen = new Set([satz(s.a, s.b)])
    const falsch = andere.filter(([x, y]) => { const k = satz(x, y); return !gesehen.has(k) && !!gesehen.add(k) }).slice(0, 3)
    return { frage: `Ein Feld ist bei den Zehnern zerschnitten. Die Stücke sind ${st.slice(0, 3).map(t).join(', ')} und ${st[3]} gross. Welche Malrechnung gehört zum ganzen Feld?`, antworten: [[s.a, s.b], ...falsch].map(([x, y]) => `${x} · ${y}`) }
  }
  if (s.art === 'ziffern') {
    const beste = besteLegungen(s)[0]
    const zahl = (z: string[]) => z.slice(0, 2).join('')
    if (s.ziel === 'gleich') return { frage: `Welche Zahl passt: □□ · ${s.faktor} = ${s.wert}?`, antworten: [zahl(beste), ...ziffernLegungen(s).map(zahl).filter((x) => x !== zahl(beste)).sort((a, b) => Math.abs(Number(a) - Number(zahl(beste))) - Math.abs(Number(b) - Number(zahl(beste)))).slice(0, 3)] }
    const best = guete(s, beste)
    const rest = ziffernLegungen(s).filter((z) => guete(s, z) !== best).sort((a, b) => guete(s, a) - guete(s, b)).filter((z, i, l) => l.findIndex((y) => ziffernWert(s, y) === ziffernWert(s, z)) === i).slice(0, 3)
    return { frage: s.ziel === 'nahe' ? `Welches Ergebnis liegt am nächsten bei ${t(s.wert)}?` : `Welche Rechnung gibt am ${s.ziel === 'gross' ? 'meisten' : 'wenigsten'}?`, antworten: [beste, ...rest].map((z) => legung(s, z)), weg: s.ziel === 'nahe' ? undefined : `${legung(s, beste)} = ${ziffernWert(s, beste)}, ${legung(s, rest[0])} = ${ziffernWert(s, rest[0])}.` }
  }
  if (s.art === 'rest') {
    const f = restFelder(s)
    const i = nr % f.length
    const [voll, rest] = [Math.floor(s.menge / s.pro), s.menge % s.pro]
    const frage = [`Wie viele ${f[0].name.split(' ').pop()} werden ${f[0].name.startsWith('Fertige') ? 'fertig' : f[0].name.startsWith('Ganze ') ? 'es' : f.length === 3 ? 'ganz voll' : 'voll'}?`, `Wie viele ${f[1].name.split(' ')[2]} braucht es?`, `Wie viele ${f[2]?.name}?`]
    const q = f.length === 2 && i === 1 ? `Wie viele ${geschichte(s).ding} bleiben übrig?` : i === 2 ? frage[2].replace(/^Wie viele (\S+) (.*)\?$/, 'Wie viele $1 sind $2?') : frage[i]
    return { frage: `${geschichte(s).text(s.menge, s.pro)} ${q}`, antworten: zahlen(f[i].wert, [voll, voll + 1, rest, s.pro - rest, voll + 2, voll + 3]) }
  }
  if (s.art === 'tafel') {
    const n = tafelLoesungen(s)[0]
    const halb = tafelZahlen(s).filter((x) => x !== n && s.regeln.some((r) => passt(x, r)))
    const start = nr % Math.max(1, halb.length - 2)
    return { frage: `Eine Zahl ist gesucht. ${regelText(s)} Welche Zahl ist es?`, antworten: zahlen(n, [...halb.slice(start, start + 3), ...halb]), weg: `${s.regeln.map(([m, r]) => (r ? `${Math.floor(n / m)} · ${m} + ${r} = ${n}` : `${n / m} · ${m} = ${n}`)).join(' und ')}.` }
  }
  const w = s.a / s.b
  if (s.ziel === 'luecke') {
    const o = 1 - s.gegeben!
    const [alt, neu] = [[s.a, s.b][o], s.neu![o]]
    const d = [s.a, s.b][s.gegeben!] - s.neu![s.gegeben!]
    return { frage: `Beide Rechnungen geben gleich viel: ${s.a} : ${s.b} = ${s.neu!.map((n, i) => (i === o ? '□' : t(n))).join(' : ')}. Welche Zahl fehlt?`, antworten: zahlen(neu, [alt, alt * alt / neu, alt - d, neu + 1, neu + 2, neu + 3]) }
  }
  if (s.ziel === 'einstellig') return { frage: `Wie viel ist ${s.a} : ${s.b}?`, antworten: zahlen(w, [w + 1 + (nr % 2), w - 1, w + 10, w * 2]) }
  const [x, y] = etappenWeg(s)[0]
  return { frage: `Welche Rechnung gibt gleich viel wie ${t(s.a)} : ${s.b}?`, antworten: [x, ...[s.a, s.a + y - s.b, x * 2, s.a * 10].filter((n) => n !== x).slice(0, 3)].map((n) => `${t(n)} : ${t(y)}`) }
}

export function grundStufe3Auswahl(): Aufgabe[] {
  return GRUND3_VORLAGEN.flatMap((v) => grundStufe3(v)).map((a, i): Aufgabe => {
    const { spiel, ...rest } = a
    const w = wahl(spiel as GrundSpiel3, i)
    const weg = w.weg ?? a.antworten[0].feedback.replace(/\u00a0/g, ' ')
    return {
      ...rest, id: `${a.id}-wahl`, frage: w.frage, richtig: 0, mischen: true,
      antworten: w.antworten.map((text, n) => ({ text, feedback: n ? 'Das passt nicht. Rechne noch einmal.' : weg })),
      erklaerung: { ...a.erklaerung, schritte: [{ titel: 'So geht es', text: weg, bild: null }], kontrolle: weg },
    }
  })
}
