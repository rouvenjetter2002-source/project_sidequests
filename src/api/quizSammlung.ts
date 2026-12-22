import { supabase } from './supabase'
import { hubBildAdressen } from './hubBilder'

export interface QuizKarte {
  id: string
  name: string
  anzahl: number
  zeit: string
  pfad: string | null
  ordner: string | null
  bild?: string
}
export interface QuizOrdner { id: string; name: string }

export async function quizSammlung(kurs?: string) {
  const db = supabase()
  const ordner = await db.from('quiz_ordner').select('id,name').order('name')
  if (ordner.error) throw ordner.error
  const liste: QuizKarte[] = []
  if (kurs) {
    const { data, error } = await db.rpc('quiz_sammlung', { p_kurs: kurs })
    if (error) throw error
    liste.push(...data)
    const pfade = [...new Set(liste.flatMap(q => q.pfad ? [q.pfad] : []))]
    const bilder = await hubBildAdressen(pfade).catch(() => new Map<string,string>())
    for (const q of liste) if (q.pfad) q.bild = bilder.get(q.pfad)
  }
  return { liste, ordner: ordner.data as QuizOrdner[] }
}

export async function quizOrdnerAnlegen(name: string) {
  const { data, error } = await supabase().from('quiz_ordner').insert({ name }).select('id').single()
  if (error) throw error
  return data.id as string
}
export async function quizVerschieben(id: string, ordner: string) {
  const t = supabase().from('quiz_ablage')
  const { error } = await (ordner ? t.upsert({ thema_id: id, ordner_id: ordner }) : t.delete().eq('thema_id', id))
  if (error) throw error
}
export async function quizKopieren(id: string, name: string) {
  const { error } = await supabase().rpc('quiz_kopieren', { p_thema: id, p_name: name })
  if (error) throw error
}
