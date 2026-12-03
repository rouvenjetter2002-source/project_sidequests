/* Datentypen der Plattform. Später kommen dieselben Daten aus Supabase. */

export type Id = string

export interface Klasse {
  id: Id
  name: string
}

export interface Schueler {
  id: Id
  name: string
  benutzername: string
  /** Nur erfundene Beispiel-Passwörter. Später nie im Klartext gespeichert. */
  passwort: string
  klasseId: Id
  sterne: number
  coins: number
  /** Datum und Zeit als ISO-Text, z. B. 2026-11-30T14:05:00 */
  zuletztAktiv: string | null
  /** Name, den die Lehrperson festlegt und der in der Spielwelt erscheint (z. B. «Glitch») */
  spielername: string
  /** Tage in Folge, an denen geübt wurde */
  serie: number
  /** Name der Spielfigur (Schlüssel für das Bild), null = noch keine */
  figur: string | null
}

export interface Fach {
  id: Id
  name: string
  istEigenerKurs: boolean
}

export interface Thema {
  id: Id
  fachId: Id
  name: string
}

/** Stufe 1 (Bronze) bis 7 (Champion) */
export type Stufe = 1 | 2 | 3 | 4 | 5 | 6 | 7

export const RAENGE = ['Bronze', 'Silber', 'Gold', 'Platin', 'Smaragd', 'Diamant', 'Champion'] as const
export type Rang = (typeof RAENGE)[number]

export function rangVonStufe(stufe: Stufe): Rang {
  return RAENGE[stufe - 1]
}

export interface Fortschritt {
  schuelerId: Id
  themaId: Id
  /** 0 bis 100 */
  prozent: number
  stufe: Stufe
  geloest: number
  gesamt: number
}

export interface SchuelerDetail {
  schueler: Schueler
  fortschritt: Fortschritt[]
}

/** Was ein Kind über sich selbst sehen darf. Bewusst ohne Passwort und echten Namen. */
export type SchuelerOeffentlich = Pick<Schueler, 'id' | 'spielername' | 'sterne' | 'coins' | 'serie' | 'figur'>

export interface KursStand {
  fachId: Id
  name: string
  istEigenerKurs: boolean
  /** 0 bis 100 */
  prozent: number
}

export interface ZuletztGespielt {
  themaId: Id
  themaName: string
  fachId: Id
  fachName: string
  istEigenerKurs: boolean
  prozent: number
}

export interface Abzeichen {
  id: Id
  name: string
}

/** Alles, was die Startseite eines Kindes braucht */
export interface SchuelerStart {
  schueler: SchuelerOeffentlich
  /** null = noch kein Rang */
  rang: Rang | null
  kurse: KursStand[]
  zuletzt: ZuletztGespielt[]
  abzeichen: Abzeichen[]
}
