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
  /** Hintergrundbild der Spielerkarte (Schlüssel), null = keines */
  hintergrund: string | null
  /** Bilderrahmen um die Figurenkarte (Schlüssel) */
  rahmen: string | null
  /** Aussehen des Namens auf der Spielerkarte */
  namenStil: NamenStil
}

export type NamenStil = 'schlicht' | 'minze' | 'gold'

/** Farbe eines Kurses. Die vier Standard-Fächer haben feste Farben, eigene Kurse wählt die Lehrperson. */
export type KursFarbe = 'mathe' | 'deutsch' | 'englisch' | 'franzoesisch' | 'tuerkis' | 'rosa' | 'gold'

export interface Fach {
  id: Id
  name: string
  istEigenerKurs: boolean
  farbe: KursFarbe
  /** Bei eigenen Kursen: wer ihn erstellt hat (z. B. «Frau Keller») */
  von: string | null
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
export type SchuelerOeffentlich = Pick<
  Schueler,
  'id' | 'spielername' | 'sterne' | 'coins' | 'serie' | 'figur' | 'hintergrund' | 'rahmen' | 'namenStil'
>

export interface KursStand {
  fachId: Id
  name: string
  istEigenerKurs: boolean
  farbe: KursFarbe
  /** 0 bis 100 */
  prozent: number
}

export interface ZuletztGespielt {
  themaId: Id
  themaName: string
  fachId: Id
  fachName: string
  istEigenerKurs: boolean
  farbe: KursFarbe
  prozent: number
  /** Wie viele von 7 Sternen erreicht wurden (0 bis 7) */
  sterne: number
}

export interface Abzeichen {
  id: Id
  name: string
}

/** Ein Thema auf der Fach-Seite eines Kindes */
export interface ThemaStand {
  themaId: Id
  name: string
  /** Aktuelle Stufe, 1 bis 7 (Stufe = Schwierigkeit; 7 Stufen = 7 Ränge) */
  stufe: Stufe
  /** Fortschritt in der aktuellen Stufe, 0 bis 100. Ab 80 gibt es einen Stern. */
  prozent: number
  /** Verdiente Sterne, 0 bis 7 (ein Stern pro geschaffte Stufe) */
  sterne: number
}

/** Ein Kurs auf der Seite «Alle Kurse» */
export interface KursUebersicht {
  fachId: Id
  name: string
  istEigenerKurs: boolean
  farbe: KursFarbe
  von: string | null
  /** 0 bis 100 */
  prozent: number
  rang: Rang | null
  sterne: number
  sterneMax: number
}

/** Alles, was die Fach-Seite eines Kindes braucht */
export interface SchuelerFach {
  fachId: Id
  name: string
  istEigenerKurs: boolean
  farbe: KursFarbe
  /** Rang im Fach: gilt, wenn in ALLEN Themen mindestens so viele Sterne da sind. null = noch kein Rang */
  rang: Rang | null
  sterne: number
  sterneMax: number
  themen: ThemaStand[]
}

/** Alles, was die Startseite eines Kindes braucht */
export interface SchuelerStart {
  schueler: SchuelerOeffentlich
  /** Der Rang gilt pro Fach (z. B. «Mathematik: Silber»). null = noch kein Rang */
  rang: { fachName: string; rang: Rang } | null
  kurse: KursStand[]
  zuletzt: ZuletztGespielt[]
  abzeichen: Abzeichen[]
}
