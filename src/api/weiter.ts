/* Wo geht es weiter? Ordnet die Themen eines Fachs und sucht das Thema, das zuoberst gross steht. */
import { sterneMax } from './bonus'
import { RAENGE, type ThemaStand, type ZuletztEintrag } from './types'

/** Aus dem Eintrag «ueben:fach:thema» werden Fach und Thema. Duelle und Lektionen geben null. */
export function uebungAus(z: { id: string }): { fachId: string; themaId: string } | null {
  const [art, fachId, ...rest] = z.id.split(':')
  return art === 'ueben' && fachId && rest.length ? { fachId, themaId: rest.join(':') } : null
}

export interface ThemenGruppen {
  /** Die grosse Karte. null, wenn alles geschafft ist */
  haupt: ThemaStand | null
  hinweis: 'Hier warst du zuletzt' | 'Mach hier weiter' | 'Starte hier'
  angefangen: ThemaStand[]
  /** Alle Sterne geholt, oder alle, die es bis jetzt gibt */
  geschafft: ThemaStand[]
  neu: ThemaStand[]
  /** Noch ohne Aufgaben */
  bald: ThemaStand[]
}

/** Zuoberst steht das zuletzt geübte Thema, sonst ein angefangenes, sonst das erste neue */
export function themenGruppen(alle: ThemaStand[], fachId: string, zuletzt: Pick<ZuletztEintrag, 'id'>[]): ThemenGruppen {
  const themen = alle.filter((t) => !t.leer)
  const fertig = (t: ThemaStand) => t.levelFehlt || t.sterne >= sterneMax(t)
  const offen = themen.filter((t) => !fertig(t))
  const zuletztIds = zuletzt.map(uebungAus).filter((u) => u?.fachId === fachId).map((u) => u!.themaId)
  const letztes = zuletztIds.map((id) => offen.find((t) => t.themaId === id)).find((t) => t !== undefined)
  /* Auch ein Thema ohne Stern ist angefangen, wenn dort schon geübt wurde */
  const begonnen = (t: ThemaStand) => t.sterne > 0 || t.prozent > 0 || zuletztIds.includes(t.themaId)
  const haupt = letztes ?? offen.find(begonnen) ?? offen[0] ?? null
  const rest = offen.filter((t) => t !== haupt)
  return {
    haupt,
    hinweis: letztes ? 'Hier warst du zuletzt' : haupt && begonnen(haupt) ? 'Mach hier weiter' : 'Starte hier',
    angefangen: rest.filter(begonnen),
    geschafft: themen.filter(fertig),
    neu: rest.filter((t) => !begonnen(t)),
    bald: alle.filter((t) => t.leer),
  }
}

/** Die Themen, die für den Rang zählen: alle, die Aufgaben haben. Kommt ein Thema dazu, kann ein Kind seinen Rang wieder verlieren (so gewollt). */
export const rangThemen = <T extends { leer?: boolean }>(themen: T[]): T[] => themen.filter((t) => !t.leer)

/** So viele Themen fehlen noch bis zum nächsten Rang (in jedem Thema braucht es «proThema» Sterne) */
export const themenBisRang = (themen: ThemaStand[], proThema: number): number => rangThemen(themen).filter((t) => t.sterne < proThema).length

/** Der höchste Rang, den man in diesem Fach erreichen kann: so viele Sterne, wie es im Thema mit den wenigsten gibt */
export const hoechsterRang = (themen: ThemaStand[]): number => Math.min(RAENGE.length, ...rangThemen(themen).map(sterneMax))
