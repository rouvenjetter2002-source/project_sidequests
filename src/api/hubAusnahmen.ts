/* Ausnahmen für einzelne Schüler: Sidequests, Lernen und das Handy anders einstellen als für die Klasse. null = wie die Klasse. */
import { supabase } from './supabase'
import type { HandyModus } from './types'

export type AusnahmeSperre = 'offen' | 'gesperrt'
export interface Ausnahme {
  schuelerId: string
  sidequests: AusnahmeSperre | null
  lernen: AusnahmeSperre | null
  handy: HandyModus | null
  /** Letzter Tag, an dem die Ausnahme gilt («2027-01-15»), null = ohne Ende */
  bis: string | null
}

/** «Freitag, 15. Januar», für Tage im Format «2027-01-15» */
export const tagLang = (tag: string): string => new Date(`${tag}T12:00:00`).toLocaleDateString('de-CH', { weekday: 'long', day: 'numeric', month: 'long' })

/** Der heutige Tag als «2027-01-15», in der Zeit des Geräts */
export function heuteTag(jetzt: Date = new Date()): string {
  const z = (n: number) => String(n).padStart(2, '0')
  return `${jetzt.getFullYear()}-${z(jetzt.getMonth() + 1)}-${z(jetzt.getDate())}`
}

const HANDY_TEXT: Record<HandyModus, string> = { sperren: 'Lernen auf dem Handy ist gesperrt', hinweis: 'Hinweis auf dem Handy', aus: 'Lernen auf dem Handy ist offen' }

/** Was für dieses Kind anders ist: «Sidequests ist offen, bis Freitag, 15. Januar» */
export function ausnahmeText(a: Omit<Ausnahme, 'schuelerId'>): string {
  const teile = [a.sidequests && `Sidequests ist ${a.sidequests}`, a.lernen && `Lernen ist ${a.lernen}`, a.handy && HANDY_TEXT[a.handy]].filter(Boolean)
  return teile.join(' · ') + (a.bis ? `, bis ${tagLang(a.bis)}` : '')
}

/** Was an der Eingabe nicht stimmt (leer = alles gut) */
export function ausnahmeFehler(kinder: string[], a: Omit<Ausnahme, 'schuelerId'>, heute: string = heuteTag()): string {
  if (!kinder.length) return 'Bitte wähle mindestens einen Schüler.'
  if (!a.sidequests && !a.lernen && !a.handy) return 'Bitte stelle mindestens etwas anders ein als für die Klasse.'
  if (a.bis && a.bis < heute) return 'Bitte wähle einen Tag, der noch nicht vorbei ist.'
  return ''
}

/** Ausnahmen, die heute gelten */
export async function hubAusnahmenLaden(schuelerIds: string[]): Promise<Ausnahme[]> {
  if (!schuelerIds.length) return []
  const { data, error } = await supabase().from('kind_ausnahmen').select('schueler_id, sidequests, lernen, handy, bis').in('schueler_id', schuelerIds)
  if (error) throw new Error('Die Ausnahmen konnten nicht geladen werden.')
  const heute = heuteTag()
  return (data as (Omit<Ausnahme, 'schuelerId'> & { schueler_id: string })[])
    .filter((z) => !z.bis || z.bis >= heute)
    .map(({ schueler_id, ...rest }) => ({ schuelerId: schueler_id, ...rest }))
}

export async function hubAusnahmenSpeichern(schuelerIds: string[], a: Omit<Ausnahme, 'schuelerId'>): Promise<void> {
  const { sidequests, lernen, handy, bis } = a
  const { error } = await supabase().from('kind_ausnahmen').upsert(schuelerIds.map((id) => ({ schueler_id: id, sidequests, lernen, handy, bis })), { onConflict: 'schueler_id' })
  if (error) throw new Error('Die Ausnahme konnte nicht gespeichert werden. Bitte versuche es noch einmal.')
}

export async function hubAusnahmeLoeschen(schuelerId: string): Promise<void> {
  const { error } = await supabase().from('kind_ausnahmen').delete().eq('schueler_id', schuelerId)
  if (error) throw new Error('Die Ausnahme konnte nicht gelöscht werden.')
}
