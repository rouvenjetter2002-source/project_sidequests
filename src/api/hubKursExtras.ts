/* Rund um die eigenen Kurse: Papierkorb, Reihenfolge, Klassen eines Kurses, Aufgaben-Statistik, Runden eines Kindes */
import { supabase } from './supabase'

function meldung(f: { message?: string }): string {
  const m = f.message ?? ''
  if (m.includes('name_vergeben')) return 'Ein Thema mit diesem Namen gibt es schon. Benenne es zuerst um.'
  if (m.includes('thema_fehlt')) return 'Das Thema dieser Aufgabe wurde gelöscht. Stelle zuerst das Thema wieder her.'
  if (m.includes('nicht_gefunden')) return 'Diesen Eintrag gibt es nicht mehr. Lade die Seite neu.'
  if (/fetch/i.test(m)) return 'Keine Verbindung. Bitte prüfe das Internet und versuche es nochmals.'
  return 'Das hat nicht geklappt. Bitte versuche es nochmals.'
}

/* ---------- Papierkorb ---------- */
export interface PapierkorbEintrag {
  id: string
  art: 'thema' | 'aufgabe'
  titel: string
  geloeschtAm: string
}

export async function hubPapierkorbLaden(kursId: string): Promise<PapierkorbEintrag[]> {
  const { data, error } = await supabase()
    .from('papierkorb')
    .select('id, art, titel, geloescht_am')
    .eq('kurs_id', kursId)
    .order('geloescht_am', { ascending: false })
  if (error) throw new Error(meldung(error))
  return (data as { id: string; art: 'thema' | 'aufgabe'; titel: string; geloescht_am: string }[]).map((z) => ({
    id: z.id,
    art: z.art,
    titel: z.titel,
    geloeschtAm: z.geloescht_am,
  }))
}

export async function hubWiederherstellen(id: string): Promise<void> {
  const { error } = await supabase().rpc('hub_wiederherstellen', { p_eintrag: id })
  if (error) throw new Error(meldung(error))
}

export async function hubEndgueltigLoeschen(id: string): Promise<void> {
  const { error } = await supabase().from('papierkorb').delete().eq('id', id)
  if (error) throw new Error(meldung(error))
}

/* ---------- Reihenfolge der Aufgaben ---------- */
export async function hubAufgabenOrdnen(ids: string[]): Promise<void> {
  /* Zahlen unter 0: neue Aufgaben haben 0 und kommen darum hinten dazu */
  const antworten = await Promise.all(ids.map((id, i) => supabase().from('aufgaben').update({ reihenfolge: i - ids.length }).eq('id', id)))
  const fehler = antworten.find((a) => a.error)?.error
  if (fehler) throw new Error(meldung(fehler))
}

/** Eintrag von Stelle «von» an Stelle «nach» ziehen */
export function umsetzen<T>(liste: T[], von: number, nach: number): T[] {
  if (von === nach || von < 0 || nach < 0 || von >= liste.length || nach >= liste.length) return liste
  const neu = [...liste]
  const [x] = neu.splice(von, 1)
  neu.splice(nach, 0, x as T)
  return neu
}

/* ---------- Welche Klassen haben diesen Kurs? ---------- */
export async function hubKlassenMitKurs(kursId: string): Promise<string[]> {
  const { data, error } = await supabase().from('klassen_kurse').select('klasse_id').eq('kurs_id', kursId)
  if (error) throw new Error(meldung(error))
  return (data as { klasse_id: string }[]).map((z) => z.klasse_id)
}

/* ---------- Aufgaben-Statistik ---------- */
export interface AufgabenStatistik {
  /** So viele Kinder haben die Aufgabe beantwortet */
  kinder: number
  /** So viele davon beim letzten Mal richtig */
  richtig: number
}

export function statistikZusammenfassen(zeilen: { aufgabe_id: string; zuletzt_richtig: boolean }[]): Map<string, AufgabenStatistik> {
  const ergebnis = new Map<string, AufgabenStatistik>()
  for (const z of zeilen) {
    const s = ergebnis.get(z.aufgabe_id) ?? { kinder: 0, richtig: 0 }
    s.kinder += 1
    if (z.zuletzt_richtig) s.richtig += 1
    ergebnis.set(z.aufgabe_id, s)
  }
  return ergebnis
}

export async function hubAufgabenStatistikLaden(aufgabenIds: string[]): Promise<Map<string, AufgabenStatistik>> {
  if (!aufgabenIds.length) return new Map()
  const { data, error } = await supabase().from('aufgaben_statistik').select('aufgabe_id, zuletzt_richtig').in('aufgabe_id', aufgabenIds)
  if (error) throw new Error(meldung(error))
  return statistikZusammenfassen(data as { aufgabe_id: string; zuletzt_richtig: boolean }[])
}

/* ---------- Kind-Detailseite ---------- */
export interface KindRunde {
  fach: string
  thema: string
  richtig: number
  gesamt: number
  stern: boolean
  fehler: { frage: string }[]
  zeit: string
}

export async function hubKindRunden(schuelerId: string): Promise<KindRunde[]> {
  const { data, error } = await supabase().rpc('hub_kind_runden', { p_schueler: schuelerId, p_limit: 100 })
  if (error) throw new Error(meldung(error))
  return (data ?? []) as KindRunde[]
}

export interface KindThema {
  fach: string
  thema: string
  runden: number
  sterne: number
  letzte: string
}

/** Pro Kurs und Thema: wie viele Runden, wie viele davon mit Stern. «runden» kommt neueste zuerst. */
export function themenAusRunden(runden: KindRunde[]): KindThema[] {
  const ergebnis = new Map<string, KindThema>()
  for (const r of runden) {
    const k = `${r.fach}|${r.thema}`
    const t = ergebnis.get(k) ?? { fach: r.fach, thema: r.thema, runden: 0, sterne: 0, letzte: r.zeit }
    t.runden += 1
    if (r.stern) t.sterne += 1
    ergebnis.set(k, t)
  }
  return [...ergebnis.values()]
}

/** Fragen, die das Kind öfter falsch hatte (häufigste zuerst) */
export function haeufigeFehler(runden: KindRunde[], hoechstens = 8): { frage: string; mal: number }[] {
  const zaehler = new Map<string, number>()
  for (const r of runden) for (const f of r.fehler ?? []) if (f.frage) zaehler.set(f.frage, (zaehler.get(f.frage) ?? 0) + 1)
  return [...zaehler]
    .map(([frage, mal]) => ({ frage, mal }))
    .sort((a, b) => b.mal - a.mal)
    .slice(0, hoechstens)
}
