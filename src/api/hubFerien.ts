/* Ferien der Lehrperson: In diesen Wochen bleibt die Flamme der Kinder, auch ohne Üben. Gilt für alle ihre Klassen. */
import { supabase } from './supabase'

export interface Ferien { id: string; name: string; von: string; bis: string }
const FEHLER = 'Die Ferien konnten nicht gespeichert werden. Bitte versuche es noch einmal.'

export async function hubFerienLaden(): Promise<Ferien[]> {
  const { data, error } = await supabase().from('ferien').select('id, name, von, bis').order('von')
  if (error) throw new Error('Die Ferien konnten nicht geladen werden.')
  return data as Ferien[]
}
export async function hubFerienEintragen(f: Omit<Ferien, 'id'>): Promise<void> {
  const { error } = await supabase().from('ferien').insert({ name: f.name.trim(), von: f.von, bis: f.bis })
  if (error) throw new Error(FEHLER)
}
export async function hubFerienLoeschen(id: string): Promise<void> {
  const { error } = await supabase().from('ferien').delete().eq('id', id)
  if (error) throw new Error('Die Ferien konnten nicht gelöscht werden.')
}
/** Was an der Eingabe nicht stimmt (leer = alles gut) */
export function ferienFehler(f: Omit<Ferien, 'id'>): string {
  if (!f.name.trim()) return 'Bitte gib den Ferien einen Namen.'
  if (f.name.trim().length > 40) return 'Bitte wähle einen kürzeren Namen (höchstens 40 Zeichen).'
  if (!f.von || !f.bis) return 'Bitte wähle den ersten und den letzten Ferientag.'
  if (f.bis < f.von) return 'Der letzte Ferientag liegt vor dem ersten.'
  if ((Date.parse(f.bis) - Date.parse(f.von)) / 86_400_000 > 100) return 'Das sind mehr als 100 Tage. Bitte prüfe die Daten.'
  return ''
}
