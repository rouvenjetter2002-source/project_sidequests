/*
  Modus «Lernen» für die Lehrperson: wo ein Kind in einer Lektion steht (Check-In, Lektion, Lernkontrolle).
  Gespeichert wird nur eine Zusammenfassung pro Kind, Lektion und Niveau.
*/
import { supabase } from './supabase'
import { grundlageSchritte } from './grundlagen'
import { LEKTIONEN } from './lektionen'
import type { CheckInErgebnis, LektionLauf, Niveau } from './types'

export type KontrolleStufe = 'gut' | 'fast' | 'noch'

/** Stand einer Grundlage für die Lehrperson */
export interface GrundlageZahlen {
  schritt: number
  gesamt: number
  fertig: boolean
}

export interface LernenZeile {
  schuelerId: string
  lektion: string
  niveau: Niveau
  checkin: 'offen' | 'uebersprungen' | 'fertig'
  checkinErgebnis: Record<string, CheckInErgebnis>
  kontrolleErgebnis: Record<string, KontrolleStufe>
  prozent: number
  erledigt: boolean
  aktualisiert: string
  /** Stand jeder begonnenen Grundlage (pro Lernziel) */
  grundlagen: Record<string, GrundlageZahlen>
  /** Lernkontrolle: richtig und gesamt pro Lernziel (letzter Durchgang) */
  kontrolleZahlen: Record<string, CheckInErgebnis>
}

/** Die Angaben, die für die Lehrperson gespeichert werden */
export function lektionZusammenfassung(l: LektionLauf) {
  return {
    p_lektion: l.lektionId,
    p_niveau: l.niveau,
    p_checkin: l.checkin,
    p_checkin_ergebnis: l.checkinErgebnis ?? {},
    p_kontrolle_ergebnis: l.kontrolleErgebnis ?? {},
    p_prozent: Math.max(0, Math.min(100, Math.round(l.prozent ?? 0))),
    p_erledigt: !!l.erledigt,
    p_grundlagen: grundlagenStand(l),
    p_kontrolle_zahlen: l.kontrolleZahlen ?? {},
  }
}

/** Stand jeder Grundlage dieser Lektion und dieses Niveaus (nur begonnene): bei welchem Schritt, wie viele Schritte, fertig? */
export function grundlagenStand(l: LektionLauf): Record<string, GrundlageZahlen> {
  const lektion = LEKTIONEN.find((x) => x.id === l.lektionId)
  const aus: Record<string, GrundlageZahlen> = {}
  for (const lz of lektion?.niveaus[l.niveau]?.lernziele ?? []) {
    const gesamt = grundlageSchritte(lz, l.niveau, l.grundlageSamen ?? 1).length
    if (gesamt === 0) continue
    const fertig = l.gesehen.includes(`grundlage-${lz}`)
    const stand = l.grundlagen?.[lz]
    if (!fertig && !stand) continue
    aus[lz] = { schritt: fertig ? gesamt : Math.min(gesamt, Math.max(1, stand?.n ?? 1)), gesamt, fertig }
  }
  return aus
}

function meldung(fehler: { message?: string }): string {
  return /fetch/i.test(fehler.message ?? '')
    ? 'Keine Verbindung. Bitte prüfe das Internet und versuche es nochmals.'
    : 'Der Lernstand konnte nicht geladen werden. Bitte versuche es nochmals.'
}

export async function hubLektionenStandLaden(klasseId: string): Promise<LernenZeile[]> {
  const { data, error } = await supabase().rpc('hub_lektionen_stand', { p_klasse: klasseId })
  if (error) throw new Error(meldung(error))
  return (
    data as {
      schueler_id: string
      lektion: string
      niveau: Niveau
      checkin: LernenZeile['checkin']
      checkin_ergebnis: Record<string, CheckInErgebnis>
      kontrolle_ergebnis: Record<string, KontrolleStufe>
      prozent: number
      erledigt: boolean
      aktualisiert: string
      grundlagen?: Record<string, GrundlageZahlen> | null
      kontrolle_zahlen?: Record<string, CheckInErgebnis> | null
    }[]
  ).map((z) => ({
    schuelerId: z.schueler_id,
    lektion: z.lektion,
    niveau: z.niveau,
    checkin: z.checkin,
    checkinErgebnis: z.checkin_ergebnis,
    kontrolleErgebnis: z.kontrolle_ergebnis,
    grundlagen: z.grundlagen ?? {},
    kontrolleZahlen: z.kontrolle_zahlen ?? {},
    prozent: z.prozent,
    erledigt: z.erledigt,
    aktualisiert: z.aktualisiert,
  }))
}

/** Wo steht das Kind gerade? */
export function lernenStandText(z: LernenZeile | undefined): string {
  if (!z) return 'Noch nicht begonnen'
  if (z.erledigt) return 'Lektion abgeschlossen'
  if (Object.keys(z.kontrolleErgebnis).length > 0) return 'Lernkontrolle gemacht'
  if (z.prozent > 0) return `In der Lektion (${z.prozent} %)`
  if (z.checkin === 'fertig') return 'Check-In gemacht'
  if (z.checkin === 'uebersprungen') return 'Check-In übersprungen'
  return 'Noch nicht begonnen'
}

/**
 * Wie gut ein Lernziel sitzt. Nach der Lernkontrolle zählt sie, vorher der Check-In
 * (alles richtig = gut, etwas richtig = fast, nichts richtig = noch nicht). null = noch nichts bekannt.
 */
export function lernzielStufe(z: LernenZeile | undefined, lernzielId: string): KontrolleStufe | null {
  if (!z) return null
  const k = z.kontrolleErgebnis[lernzielId]
  if (k) return k
  const c = z.checkinErgebnis[lernzielId]
  if (!c || c.gesamt === 0) return null
  return c.richtig >= c.gesamt ? 'gut' : c.richtig > 0 ? 'fast' : 'noch'
}

/** Pro Kind die zuletzt benutzte Zeile einer Lektion (ein Kind kann mehrere Niveaus begonnen haben) */
export function neuesteZeile(zeilen: LernenZeile[], schuelerId: string, lektion: string): LernenZeile | undefined {
  return zeilen
    .filter((z) => z.schuelerId === schuelerId && z.lektion === lektion)
    .sort((a, b) => b.aktualisiert.localeCompare(a.aktualisiert))[0]
}
