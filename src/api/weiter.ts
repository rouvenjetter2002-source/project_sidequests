/* Wo geht es weiter? Ordnet die Themen eines Fachs und sucht das Thema, das zuoberst gross steht. */
import type { ThemaStand, ZuletztEintrag } from './types'

const VOLL = 7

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
  geschafft: ThemaStand[]
  neu: ThemaStand[]
}

/** Zuoberst steht das zuletzt geübte Thema, sonst ein angefangenes, sonst das erste neue */
export function themenGruppen(themen: ThemaStand[], fachId: string, zuletzt: Pick<ZuletztEintrag, 'id'>[]): ThemenGruppen {
  const offen = themen.filter((t) => t.sterne < VOLL)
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
    geschafft: themen.filter((t) => t.sterne >= VOLL),
    neu: rest.filter((t) => !begonnen(t)),
  }
}

/** So viele Themen fehlen noch bis zum nächsten Rang (in jedem Thema braucht es «proThema» Sterne) */
export const themenBisRang = (themen: ThemaStand[], proThema: number): number => themen.filter((t) => t.sterne < proThema).length
