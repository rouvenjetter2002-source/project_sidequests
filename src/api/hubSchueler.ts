/* Neuer Lehrer-Hub: Schüler der angemeldeten Lehrperson (Supabase + Server-Programm hub-schueler). */
import { supabase } from './supabase'

export interface HubSchueler {
  id: string
  vorname: string
  /** Anfangsbuchstabe des Nachnamens, z. B. «P» */
  initial: string
  /** Eindeutiger Benutzername, z. B. «simon.p2» */
  benutzername: string
  /** Startpasswort, solange das Kind es nicht geändert hat. Sonst null. */
  startpasswort: string | null
  /** In welchen Klassen das Kind ist */
  klassen: string[]
}

export const VORNAME_MAX = 30

/** «Simon P.» */
export function anzeigename(s: { vorname: string; initial: string }): string {
  return `${s.vorname} ${s.initial}.`
}

/** Fehlertext für den Vornamen, oder null, wenn er passt */
export function vornameFehler(vorname: string): string | null {
  const v = vorname.trim().replace(/\s+/g, ' ')
  if (v.length === 0) return 'Bitte gib den Vornamen ein.'
  if (v.length > VORNAME_MAX) return `Der Vorname darf höchstens ${VORNAME_MAX} Zeichen haben.`
  if (!/^[\p{L}][\p{L} '-]*$/u.test(v)) return 'Der Vorname darf nur Buchstaben enthalten.'
  return null
}

/** Fehlertext für den Anfangsbuchstaben des Nachnamens, oder null, wenn er passt */
export function initialFehler(initial: string): string | null {
  const i = initial.trim().replace(/\.$/, '')
  if (!/^\p{L}$/u.test(i)) return 'Bitte gib genau einen Buchstaben ein.'
  return null
}

/** Gibt es in der Liste schon ein Kind mit gleichem Namen (z. B. zweimal «Simon P.»)? */
export function gleicherName(liste: { vorname: string; initial: string }[], vorname: string, initial: string): boolean {
  const name = anzeigename({ vorname: vorname.trim().replace(/\s+/g, ' '), initial: initial.trim().replace(/\.$/, '').toUpperCase() })
  return liste.some((s) => anzeigename(s).toLocaleLowerCase('de-CH') === name.toLocaleLowerCase('de-CH'))
}

function datenbankMeldung(fehler: { code?: string; message?: string }): string {
  if (/fetch/i.test(fehler.message ?? '')) return 'Keine Verbindung. Bitte prüfe das Internet und versuche es nochmals.'
  return 'Etwas hat nicht geklappt. Bitte versuche es nochmals.'
}

/** Ruft das Server-Programm hub-schueler auf */
async function serverAufruf<T>(daten: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase().functions.invoke('hub-schueler', { body: daten })
  if (error) {
    /* Der Server schickt eine deutsche Meldung mit */
    let text = 'Etwas hat nicht geklappt. Bitte versuche es nochmals.'
    const antwort = (error as { context?: Response }).context
    if (antwort && typeof antwort.json === 'function') {
      try {
        const inhalt = (await antwort.json()) as { fehler?: string }
        if (inhalt.fehler) text = inhalt.fehler
      } catch {
        /* keine lesbare Antwort */
      }
    } else if (/fetch/i.test(error.message)) {
      text = 'Keine Verbindung. Bitte prüfe das Internet und versuche es nochmals.'
    }
    throw new Error(text)
  }
  return data as T
}

interface ListenZeile {
  id: string
  vorname: string
  initial: string
  benutzername: string
  startpasswort: string | null
  klassen: string[] | null
}

/** Alle eigenen Kinder (klasseId leer) oder nur die Kinder einer Klasse */
export async function hubSchuelerLaden(klasseId?: string): Promise<HubSchueler[]> {
  const { data, error } = await supabase().rpc('hub_schueler_liste', { p_klasse: klasseId ?? null })
  if (error) throw new Error(datenbankMeldung(error))
  return (data as ListenZeile[]).map((z) => ({ ...z, klassen: z.klassen ?? [] }))
}

export async function hubSchuelerErstellen(vorname: string, initial: string, klassen: string[]): Promise<HubSchueler> {
  const fehler = vornameFehler(vorname) ?? initialFehler(initial)
  if (fehler) throw new Error(fehler)
  return serverAufruf<HubSchueler>({ aktion: 'erstellen', vorname, initial, klassen })
}

export async function hubPasswortZuruecksetzen(schuelerId: string): Promise<string> {
  const antwort = await serverAufruf<{ startpasswort: string }>({ aktion: 'passwort_zuruecksetzen', schuelerId })
  return antwort.startpasswort
}

export async function hubSchuelerLoeschen(schuelerId: string): Promise<void> {
  await serverAufruf({ aktion: 'loeschen', schuelerId })
}

/** Legt fest, in welchen eigenen Klassen ein Kind ist (fügt hinzu und entfernt) */
export async function hubKlassenSetzen(schuelerId: string, vorher: string[], nachher: string[]): Promise<void> {
  const neu = nachher.filter((k) => !vorher.includes(k))
  const weg = vorher.filter((k) => !nachher.includes(k))
  if (neu.length) {
    const { error } = await supabase()
      .from('klassen_schueler')
      .insert(neu.map((klasse_id) => ({ klasse_id, schueler_id: schuelerId })))
    if (error && error.code !== '23505') throw new Error(datenbankMeldung(error))
  }
  if (weg.length) {
    const { error } = await supabase().from('klassen_schueler').delete().eq('schueler_id', schuelerId).in('klasse_id', weg)
    if (error) throw new Error(datenbankMeldung(error))
  }
}
