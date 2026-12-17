/* Rangliste mit Figur, Rahmen, Hintergrund und Rang: für Kinder (eigene Klasse) und für die Lehrperson im Hub */
import { supabase } from './supabase'
import { eindeutigeNamen } from './hubSchueler'
import { rangFuerRangliste } from './dummy'
import { BASIS_AUSRUESTUNG, darstellung } from './garderobe'
import type { RanglistenEintrag, RanglistenZeitraum } from './types'

export interface RanglistenRohZeile {
  id: string
  vorname: string
  initial: string
  ausruestung: Record<string, string>
  stand: { thema: string; sterne: number }[]
  sterne: number
  coins?: number
  serie?: number
  ich?: boolean
}

/** Macht aus den Zeilen der Datenbank sortierte Einträge mit Platz (gleich viele Sterne = gleicher Platz) */
export function ranglistenEintraege(alle: RanglistenRohZeile[]): RanglistenEintrag[] {
  const namen = eindeutigeNamen(alle)
  const eintraege: RanglistenEintrag[] = alle
    .map((k, i) => {
      const d = darstellung({ ...BASIS_AUSRUESTUNG, ...k.ausruestung })
      return {
        platz: 0, schuelerId: k.id, spielername: namen[i] ?? k.vorname, figur: d.figur, hintergrund: d.hintergrund, rahmen: d.rahmen,
        namenStil: 'schlicht' as const, rang: rangFuerRangliste(k.ausruestung, k.stand), abzeichen: [], sterne: k.sterne, serie: k.serie ?? 0, coins: k.coins ?? 0, ich: k.ich ?? false,
      }
    })
    .sort((a, b) => b.sterne - a.sterne || a.spielername.localeCompare(b.spielername, 'de-CH'))
  eintraege.forEach((e, i) => { e.platz = i > 0 && eintraege[i - 1].sterne === e.sterne ? eintraege[i - 1].platz : i + 1 })
  return eintraege
}

/** Lehrer-Hub: alle Kinder einer eigenen Klasse */
export async function hubRanglisteLaden(klasseId: string, zeitraum: RanglistenZeitraum): Promise<RanglistenEintrag[]> {
  const { data, error } = await supabase().rpc('hub_lehrer_rangliste', { p_klasse: klasseId, p_zeitraum: zeitraum })
  if (error) throw new Error('Die Rangliste konnte nicht geladen werden.')
  return ranglistenEintraege((data ?? []) as RanglistenRohZeile[])
}

/**
 * Sterne live: ruft «neuLaden» auf, sobald in der Klasse jemand einen Stern bekommt (Signal der Datenbank),
 * zur Sicherheit zusätzlich alle 10 Sekunden (nicht, wenn die Seite versteckt ist).
 * Ohne «klasseId» kommen die Signale aller Klassen, die man sehen darf (für Kinder: die eigene Klasse).
 * Gibt eine Funktion zum Beenden zurück.
 */
export function sterneLiveBeobachten(neuLaden: () => void, klasseId?: string): () => void {
  let kanal: ReturnType<ReturnType<typeof supabase>['channel']> | null = null
  try {
    const db = supabase()
    kanal = db
      .channel(`sterne-live-${klasseId ?? 'alle'}-${Math.random().toString(36).slice(2, 8)}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'klassen_signal', ...(klasseId ? { filter: `klasse_id=eq.${klasseId}` } : {}) }, () => neuLaden())
      .subscribe()
  } catch {
    kanal = null // keine Verbindung zur Datenbank (Beispieldaten): nur nachfragen
  }
  const timer = window.setInterval(() => {
    if (!document.hidden) neuLaden()
  }, 10_000)
  return () => {
    window.clearInterval(timer)
    if (kanal) void supabase().removeChannel(kanal)
  }
}
