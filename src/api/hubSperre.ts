/* Sperren pro Klasse: «Sidequests» und «Lernen» lassen sich einzeln sperren (für eine Zeit oder bis die Lehrperson wieder öffnet). */
import { supabase } from './supabase'

export type SperrBereich = 'sidequests' | 'lernen'
export const SPERR_BEREICHE = ['sidequests', 'lernen'] as const satisfies readonly SperrBereich[]
export const SPERR_NAME: Record<SperrBereich, string> = { sidequests: 'Sidequests', lernen: 'Lernen' }

/** Offen, gesperrt bis zu einer Zeit, oder gesperrt bis die Lehrperson wieder öffnet */
export interface Sperre {
  gesperrt: boolean
  /** ISO-Zeit; nur wichtig, wenn nicht «bis ich öffne» */
  bis: string | null
  /** Nur zu, weil gerade keine Übungszeit ist: Wer mitten in einer Runde ist, darf sie fertig machen */
  zeit?: boolean
}
export type SperrStand = Record<SperrBereich, Sperre>
export const OFFEN: Sperre = { gesperrt: false, bis: null }
export const ALLES_OFFEN: SperrStand = { sidequests: OFFEN, lernen: OFFEN }

/** Gilt die Sperre jetzt? */
export function sperreGilt(s: Sperre, jetzt: number = Date.now()): boolean {
  if (s.gesperrt) return true
  return s.bis !== null && new Date(s.bis).getTime() > jetzt
}

/** Text für Kinder: «Gesperrt bis 14:00 Uhr» (am selben Tag) oder «Gesperrt bis Do., 14.05., 14:00 Uhr» oder nur «Gesperrt» */
export function sperreText(s: Sperre, jetzt: number = Date.now()): string {
  if (s.gesperrt || !s.bis) return 'Gesperrt'
  const bis = new Date(s.bis)
  const zeit = bis.toLocaleTimeString('de-CH', { hour: '2-digit', minute: '2-digit' })
  const heute = new Date(jetzt)
  if (bis.toDateString() === heute.toDateString()) return `Gesperrt bis ${zeit} Uhr`
  const tag = bis.toLocaleDateString('de-CH', { weekday: 'short', day: '2-digit', month: '2-digit' })
  return `Gesperrt bis ${tag}, ${zeit} Uhr`
}

interface KlassenZeile {
  sidequests_gesperrt: boolean | null
  sidequests_bis: string | null
  lernen_gesperrt: boolean | null
  lernen_bis: string | null
}

export async function hubSperreLaden(klasseId: string): Promise<SperrStand> {
  const { data } = await supabase()
    .from('klassen')
    .select('sidequests_gesperrt, sidequests_bis, lernen_gesperrt, lernen_bis')
    .eq('id', klasseId)
    .maybeSingle()
  const z = data as KlassenZeile | null
  return {
    sidequests: { gesperrt: z?.sidequests_gesperrt ?? false, bis: z?.sidequests_bis ?? null },
    lernen: { gesperrt: z?.lernen_gesperrt ?? false, bis: z?.lernen_bis ?? null },
  }
}

export async function hubSperreSpeichern(klasseId: string, bereich: SperrBereich, s: Sperre): Promise<void> {
  const { error } = await supabase()
    .from('klassen')
    .update({ [`${bereich}_gesperrt`]: s.gesperrt, [`${bereich}_bis`]: s.gesperrt ? null : s.bis })
    .eq('id', klasseId)
  if (error) throw new Error('Die Einstellung konnte nicht gespeichert werden. Bitte versuche es noch einmal.')
}

/* Schalter «Sounds» pro Klasse */
export async function hubSoundsLaden(klasseId: string): Promise<boolean> {
  const { data } = await supabase().from('klassen').select('sounds_erlaubt').eq('id', klasseId).maybeSingle()
  return (data as { sounds_erlaubt?: boolean } | null)?.sounds_erlaubt ?? true
}
export async function hubSoundsSpeichern(klasseId: string, erlaubt: boolean): Promise<void> {
  const { error } = await supabase().from('klassen').update({ sounds_erlaubt: erlaubt }).eq('id', klasseId)
  if (error) throw new Error('Die Einstellung konnte nicht gespeichert werden. Bitte versuche es noch einmal.')
}

/* Wettbewerb: Rangliste und Duelle pro Klasse ausschalten (die Lehrperson sieht die Rangliste immer) */
export interface Wettbewerb { rangliste: boolean; duelle: boolean }
export const WETTBEWERB_AN: Wettbewerb = { rangliste: true, duelle: true }
export async function hubWettbewerbLaden(klasseId: string): Promise<Wettbewerb> {
  const { data, error } = await supabase().from('klassen').select('rangliste_an, duelle_an').eq('id', klasseId).maybeSingle()
  if (error) throw new Error('Die Einstellung konnte nicht geladen werden.')
  const z = data as { rangliste_an?: boolean; duelle_an?: boolean } | null
  return { rangliste: z?.rangliste_an ?? true, duelle: z?.duelle_an ?? true }
}
export async function hubWettbewerbSpeichern(klasseId: string, was: keyof Wettbewerb, an: boolean): Promise<void> {
  const { error } = await supabase().from('klassen').update({ [`${was}_an`]: an }).eq('id', klasseId)
  if (error) throw new Error('Die Einstellung konnte nicht gespeichert werden. Bitte versuche es noch einmal.')
}

/* Schalter «Lernen» pro Klasse: aus heisst, die Kinder sehen den Bereich nicht */
export async function hubLernenLaden(klasseId: string): Promise<boolean> {
  const { data, error } = await supabase().from('klassen').select('lernen_an').eq('id', klasseId).maybeSingle()
  if (error) throw new Error('Die Einstellung konnte nicht geladen werden.')
  return (data as { lernen_an?: boolean } | null)?.lernen_an ?? true
}
export async function hubLernenSpeichern(klasseId: string, an: boolean): Promise<void> {
  const { error } = await supabase().from('klassen').update({ lernen_an: an }).eq('id', klasseId)
  if (error) throw new Error('Die Einstellung konnte nicht gespeichert werden. Bitte versuche es noch einmal.')
}

interface KindSperrZeile {
  sidequests_zu: boolean
  sidequests_bis: string | null
  lernen_zu: boolean
  lernen_bis: string | null
  sounds_an?: boolean
  sidequests_zeit?: boolean
  lernen_zeit?: boolean
  rangliste_an?: boolean
  duelle_an?: boolean
  lernen_an?: boolean
}

/** Der Stand für das angemeldete Kind. «zu» kommt von der Datenbank (mit deren Uhr); «bis» dient nur der Anzeige. */
export async function kindSperreLaden(): Promise<{ sperren: SperrStand; soundsErlaubt: boolean; wettbewerb: Wettbewerb; lernenAn: boolean }> {
  const { data, error } = await supabase().rpc('hub_kind_sperre')
  if (error) throw new Error('Der Stand konnte nicht geladen werden.')
  const z = (Array.isArray(data) ? data[0] : data) as KindSperrZeile | undefined
  if (!z) return { sperren: ALLES_OFFEN, soundsErlaubt: true, wettbewerb: WETTBEWERB_AN, lernenAn: true }
  /* Eine Sperre ohne Zeit gilt als «bis ich öffne». Mit Zeit: bis dahin (die Datenbank hat schon geprüft, ob sie noch gilt). */
  const aus = (zu: boolean, bis: string | null, zeit = false): Sperre => (zu ? { gesperrt: !bis, bis, zeit } : OFFEN)
  return { sperren: { sidequests: aus(z.sidequests_zu, z.sidequests_bis, z.sidequests_zeit), lernen: aus(z.lernen_zu, z.lernen_bis, z.lernen_zeit) }, soundsErlaubt: z.sounds_an ?? true, wettbewerb: { rangliste: z.rangliste_an ?? true, duelle: z.duelle_an ?? true }, lernenAn: z.lernen_an ?? true }
}
