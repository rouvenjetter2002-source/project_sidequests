import { supabase } from './supabase'
import { eindeutigeNamen } from './hubSchueler'

export interface Gruppenplan {
  id: string
  name: string
  gruppen: string[][]
}

export async function gruppenNamen(klasse: string) {
  // Für die Projektion nur die nötigen Angaben laden.
  const { data, error } = await supabase().from('klassen_schueler')
    .select('schueler!inner(id,vorname,initial)').eq('klasse_id', klasse)
    .returns<{ schueler: { id: string; vorname: string; initial: string } }[]>()
  if (error) throw new Error('Die Klassenliste konnte nicht geladen werden.')
  const liste = data.map(z => z.schueler)
  const namen = eindeutigeNamen(liste)
  return liste.map((k, i) => ({ id: k.id, name: namen[i]! })).sort((a, b) => a.name.localeCompare(b.name, 'de-CH'))
}

export async function plaeneLaden(klasse: string): Promise<Gruppenplan[]> {
  const { data, error } = await supabase().from('klassen_plaene')
    .select('id,name,klassen_planmitglieder(gruppe,schueler_id)').eq('klasse_id', klasse)
    .order('erstellt_am', { ascending: false })
    .returns<{ id: string; name: string; klassen_planmitglieder: { gruppe: number; schueler_id: string }[] }[]>()
  if (error) throw new Error('Die gespeicherten Gruppen konnten nicht geladen werden.')
  return data.map(p => {
    const gruppen = new Map<number, string[]>()
    for (const m of p.klassen_planmitglieder.sort((a, b) => a.gruppe - b.gruppe)) {
      if (!gruppen.has(m.gruppe)) gruppen.set(m.gruppe, [])
      gruppen.get(m.gruppe)!.push(m.schueler_id)
    }
    return { id: p.id, name: p.name, gruppen: [...gruppen.values()] }
  })
}

export async function planSpeichern(klasse: string, name: string, gruppen: string[][]) {
  const { data, error } = await supabase().rpc('hub_gruppen_speichern', { p_klasse: klasse, p_name: name, p_gruppen: gruppen })
  if (error?.code === '23505') throw new Error('Dieser Name ist bereits vergeben.')
  if (error) throw new Error('Die Gruppen konnten nicht gespeichert werden. Prüfe die Klassenliste und versuche es erneut.')
  return data as string
}

export async function planLoeschen(klasse: string, id: string) {
  const { error } = await supabase().from('klassen_plaene').delete().eq('klasse_id', klasse).eq('id', id)
  if (error) throw new Error('Die Einteilung konnte nicht gelöscht werden.')
}

export function anzahlGruppen(n: number, art: string, zahl: number) {
  if (!n) return 0
  if (art === 'anzahl') return Math.min(n, Math.max(1, zahl))
  // Zielgrösse möglichst gut treffen. Bei Paaren lieber ein Trio als eine Person allein.
  return Math.max(1, Math.min(Math.floor(n / 2), Math.round(n / zahl)))
}

export function neuEinteilen(ids: string[], anzahl: number) {
  if (!ids.length || anzahl < 1) return []
  const gemischt = [...ids]
  for (let i = gemischt.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const alt = gemischt[i]!
    gemischt[i] = gemischt[j]!
    gemischt[j] = alt
  }
  const gruppen = Array.from({ length: Math.min(anzahl, ids.length) }, (): string[] => [])
  gemischt.forEach((id, i) => gruppen[i % gruppen.length]!.push(id))
  return gruppen
}

/** Die Einteilung erhalten. Neu Anwesende kommen jeweils in die kleinste Gruppe. */
export function gruppenAnpassen(plan: string[][], ids: string[]) {
  const offen = new Set(ids)
  const gruppen = plan.map(g => g.filter(id => offen.delete(id))).filter(g => g.length)
  if (!gruppen.length) return neuEinteilen(ids, anzahlGruppen(ids.length, 'groesse', 3))
  for (const id of offen) gruppen.reduce((a, b) => a.length <= b.length ? a : b).push(id)
  return gruppen
}

export function gruppeWechseln(plan: string[][], id: string, ziel: number) {
  if (!plan[ziel] || plan[ziel].includes(id) || !plan.some(g => g.includes(id))) return plan
  return plan.map((g, i) => i === ziel ? [...g, id] : g.filter(x => x !== id)).filter(g => g.length)
}
