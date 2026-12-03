/*
  Die EINZIGE Stelle, über die Seiten Daten holen.
  Heute: Beispieldaten aus dummy.ts. Später: Supabase (nur diese Datei ändert sich).
*/
import type { Fach, Fortschritt, Id, Klasse, KursUebersicht, Schueler, SchuelerDetail, SchuelerFach, SchuelerStart, Thema } from './types'
import { dummyApi } from './dummy'

export interface Api {
  getKlassen(): Promise<Klasse[]>
  getSchueler(klasseId: Id): Promise<Schueler[]>
  getFaecher(): Promise<Fach[]>
  getThemen(fachId: Id): Promise<Thema[]>
  getFortschritt(klasseId: Id, fachId: Id): Promise<Fortschritt[]>
  /** null, wenn es den Schüler nicht gibt */
  getSchuelerDetail(schuelerId: Id): Promise<SchuelerDetail | null>
  /** Startseite eines Kindes. null, wenn es das Kind nicht gibt */
  getSchuelerStart(schuelerId: Id): Promise<SchuelerStart | null>
  /** Alle Kurse eines Kindes (Seite «Alle Kurse») */
  getSchuelerKurse(schuelerId: Id): Promise<KursUebersicht[]>
  /** Fach-Seite eines Kindes. null, wenn es Kind oder Fach nicht gibt */
  getSchuelerFach(schuelerId: Id, fachId: Id): Promise<SchuelerFach | null>
}

export const api: Api = dummyApi

export type * from './types'
export { RAENGE, rangVonStufe } from './types'
