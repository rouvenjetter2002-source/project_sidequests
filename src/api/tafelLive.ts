import { supabase } from './supabase'
import { teileAus, type TafelHintergrund, type TafelTeil } from './whiteboard'

export interface TafelBild {
  teile: TafelTeil[]
  hintergrund: TafelHintergrund
  sicht: { x: number; y: number; w: number; h: number }
}
export interface LiveTafel {
  id: string
  name: string
  stift: boolean
  version: number
  bild: TafelBild | null
}

export async function tafelSenden(klasse: string, id: string, aktion: 'start'|'sync'|'ende',
  bild: TafelBild | null = null, stifte: string[] = [], erhalten: string[] = []) {
  const { data, error } = await supabase().rpc('tafel_senden', {
    p_klasse: klasse, p_id: id, p_aktion: aktion, p_bild: bild, p_stifte: stifte, p_erhalten: erhalten,
  })
  if (error) throw error
  return data === null ? null : teileAus(data)
}

export async function tafelSehen(id: string, version: number): Promise<LiveTafel[]> {
  const { data, error } = await supabase().rpc('tafel_sehen', { p_id: id || null, p_version: version })
  if (error) throw error
  return data
}

export async function tafelZeichnen(id: string, punkte: number[]): Promise<string> {
  const { data, error } = await supabase().rpc('tafel_zeichnen', { p_id: id, p_punkte: punkte })
  if (error) throw error
  return data
}
