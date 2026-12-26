/* Besondere Bereiche in einem eigenen Kurs (zum Beispiel «Soundcheck» oder «Schlussprojekt»). Die Datenbank gibt sie nur der Lehrperson, der der Kurs gehört. */
import { supabase } from './supabase'
import type { KursFarbWert } from './hubKurse'

export type KursBereich = 'soundcheck' | 'schlussprojekt'

/** Der Kurs, wenn er diesen Bereich hat und mir gehört. Sonst null. */
export async function kursMitBereich(kursId: string, bereich: KursBereich): Promise<{ id: string; name: string; farbe: KursFarbWert } | null> {
  const { data, error } = await supabase().from('kurs_bereiche').select('kurse(id, name, farbe)').eq('kurs_id', kursId).eq('bereich', bereich).maybeSingle()
  if (error?.code === '22P02') return null
  if (error) throw new Error('Das konnte nicht geladen werden. Bitte versuche es nochmals.')
  return (data as unknown as { kurse: { id: string; name: string; farbe: KursFarbWert } } | null)?.kurse ?? null
}
