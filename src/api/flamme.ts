/* Flamme mit Wochenziel. Ein Tag zählt ab 10 richtig gelösten Aufgaben, 3 solche Tage pro Woche halten die Flamme.
   Bei echten Kindern rechnet die Datenbank (hub_intern_flamme); hier steht dieselbe Regel für die Beispiel-Kinder. */
export const ZIEL_AUFGABEN = 10
export const ZIEL_TAGE = 3

export interface FlammenStand {
  /** So viele geschaffte Wochen stecken in der Flamme */
  wochen: number
  /** Ferienwoche: Die Flamme bleibt, auch ohne Üben */
  pause: boolean
  /** Montag der laufenden Woche, «2027-02-08» */
  montag: string
  /** Richtig gelöste Aufgaben, Montag bis Sonntag */
  tage: number[]
}
export interface FerienZeit { von: string; bis: string }

export const FLAMMEN_GROESSEN = [
  { ab: 0, name: 'Noch keine Flamme', kurz: '' },
  { ab: 1, name: 'Kleine Flamme', kurz: 'kleinen Flamme' },
  { ab: 3, name: 'Grosse Flamme', kurz: 'grossen Flamme' },
  { ab: 6, name: 'Blaue Flamme', kurz: 'blauen Flamme' },
  { ab: 10, name: 'Violette Flamme', kurz: 'violetten Flamme' },
] as const

/** Grösse der Flamme: 0 (keine) bis 4 (violett) */
export const flammenStufe = (wochen: number): number => FLAMMEN_GROESSEN.filter((g) => wochen >= g.ab).length - 1
/** «1 Woche», «4 Wochen» */
export const wochenText = (n: number): string => `${n} ${n === 1 ? 'Woche' : 'Wochen'}`
/** So viele Tage der Woche sind geschafft */
export const geschaffteTage = (f: FlammenStand): number => f.tage.filter((n) => n >= ZIEL_AUFGABEN).length
export const wochenzielGeschafft = (f: FlammenStand): boolean => geschaffteTage(f) >= ZIEL_TAGE

const text = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const tagText = text
const plus = (tag: string, n: number) => { const d = new Date(`${tag}T12:00:00`); d.setDate(d.getDate() + n); return text(d) }
/** 0 = Montag bis 6 = Sonntag */
export const wochentag = (d: Date): number => (d.getDay() + 6) % 7
export const montagVon = (d: Date): string => plus(text(d), -wochentag(d))

/** Nach einer verpassten Woche: eine Grösse zurück */
const kleiner = (wochen: number) => FLAMMEN_GROESSEN[Math.max(0, flammenStufe(wochen) - 1)]!.ab

export function flammeBerechnen(richtigProTag: Record<string, number>, ferien: FerienZeit[], heute = new Date()): FlammenStand {
  const diese = montagVon(heute)
  const tageAb = (montag: string) => Array.from({ length: 7 }, (_, i) => richtigProTag[plus(montag, i)] ?? 0)
  const frei = (montag: string) => [0, 1, 2, 3, 4].filter((i) => ferien.some((f) => plus(montag, i) >= f.von && plus(montag, i) <= f.bis)).length >= 3
  const erster = Object.keys(richtigProTag).sort()[0]
  let wochen = 0
  for (let m = erster ? montagVon(new Date(`${erster}T12:00:00`)) : diese; m <= diese; m = plus(m, 7)) {
    if (tageAb(m).filter((n) => n >= ZIEL_AUFGABEN).length >= ZIEL_TAGE) wochen += 1
    else if (m < diese && !frei(m)) wochen = kleiner(wochen)
  }
  return { wochen, pause: frei(diese), montag: diese, tage: tageAb(diese) }
}

/** Stand aus der Datenbank prüfen. Ist er von letzter Woche (Seite blieb offen), beginnt die Woche leer. */
export function flammeAusDb(roh: unknown, heute = new Date()): FlammenStand {
  const r = (typeof roh === 'object' && roh !== null ? roh : {}) as Partial<FlammenStand>
  const montag = montagVon(heute)
  const frisch = r.montag === montag && Array.isArray(r.tage) && r.tage.length === 7
  return { wochen: Number(r.wochen) || 0, pause: frisch && r.pause === true, montag, tage: frisch ? r.tage!.map((n) => Number(n) || 0) : [0, 0, 0, 0, 0, 0, 0] }
}
