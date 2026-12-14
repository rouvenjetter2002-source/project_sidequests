/* Einstellung «Handy» pro Klasse: Was sehen Kinder, wenn sie «Lernen» auf einem kleinen Bildschirm öffnen? */
import { supabase } from './supabase'
import type { HandyModus } from './types'

export const HANDY_MODI = ['hinweis', 'sperren', 'aus'] as const satisfies readonly HandyModus[]
export type { HandyModus }
export const HANDY_STANDARD: HandyModus = 'hinweis'

export async function hubHandyLaden(klasseId: string): Promise<HandyModus> {
  const { data } = await supabase().from('klassen').select('handy_modus').eq('id', klasseId).maybeSingle()
  const wert = (data as { handy_modus?: string } | null)?.handy_modus
  return HANDY_MODI.find((m) => m === wert) ?? HANDY_STANDARD
}

export async function hubHandySpeichern(klasseId: string, modus: HandyModus): Promise<void> {
  const { error } = await supabase().from('klassen').update({ handy_modus: modus }).eq('id', klasseId)
  if (error) throw new Error('Die Einstellung konnte nicht gespeichert werden. Bitte versuche es noch einmal.')
}
