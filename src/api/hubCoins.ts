/* Coins der Kinder im Lehrer-Hub: anzeigen und schenken (oder abziehen). Die Datenbank prüft, ob es die eigenen Kinder sind. */
import { gegenstandText } from './garderobe'
import { supabase } from './supabase'

/** Höchstens so viele Coins auf einmal geben oder abziehen */
export const COINS_MAX = 100000

/** Coins aller eigenen Kinder: Kennung → Coins */
export async function hubCoinsLaden(): Promise<Map<string, number>> {
  const { data, error } = await supabase().rpc('hub_coins_liste')
  if (error) throw new Error('Die Coins konnten nicht geladen werden.')
  return new Map(((data as { schueler_id: string; coins: number }[] | null) ?? []).map((z) => [z.schueler_id, z.coins]))
}

/** Prüft die Eingabe. Gibt den Betrag zurück oder eine Fehlermeldung. */
export function coinsBetrag(text: string): number | string {
  const t = text.trim().replace(/[’'\s]/g, '')
  if (!/^[+-]?\d+$/.test(t)) return 'Bitte gib eine ganze Zahl ein, zum Beispiel 50 oder -20.'
  const zahl = Number(t)
  if (zahl === 0) return 'Bitte gib eine Zahl ein, die nicht 0 ist.'
  if (Math.abs(zahl) > COINS_MAX) return `Höchstens ${COINS_MAX.toLocaleString('de-CH')} Coins auf einmal.`
  return zahl
}

/** Einem eigenen Kind Coins geben (negativ: abziehen). Gibt den neuen Kontostand zurück. */
export async function hubCoinsGeben(schuelerId: string, betrag: number): Promise<number> {
  const { data, error } = await supabase().rpc('hub_coins_geben', { p_schueler: schuelerId, p_betrag: betrag })
  if (error || typeof data !== 'number') throw new Error('Die Coins konnten nicht gespeichert werden. Bitte versuche es nochmals.')
  return data
}

/**
 * Meldet jede Änderung der Coins sofort (Live-Meldung von Supabase). Ein Kind bekommt nur seine eigenen Änderungen,
 * die Lehrperson die ihrer Kinder (das bestimmt die Datenbank). Zur Sicherheit fragt zusätzlich ein Timer nach.
 * «nurKind»: nur dieses Kind beobachten. Gibt eine Funktion zurück, die alles beendet.
 */
export function coinsLiveBeobachten(bei: (kindId: string, coins: number) => void, nurKind?: string): () => void {
  const db = supabase()
  const kanal = db
    .channel(`coins-live-${nurKind ?? 'alle'}-${Math.random().toString(36).slice(2, 8)}`)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'kind_spielstand', ...(nurKind ? { filter: `schueler_id=eq.${nurKind}` } : {}) }, (p) => {
      const z = p.new as { schueler_id?: unknown; coins?: unknown } | null
      if (z && typeof z.schueler_id === 'string' && typeof z.coins === 'number') bei(z.schueler_id, z.coins)
    })
    .subscribe()
  return () => void db.removeChannel(kanal)
}

/** Eine Zeile im Coins-Verlauf eines Kindes */
export interface CoinsBuchung {
  betrag: number
  grund: 'aufgaben' | 'hinweis' | 'kauf' | 'duell' | 'lehrperson'
  zeit: string
  /** Beim Kauf: die Kennung des Gegenstands */
  bemerkung?: string | null
}

/** Was in der Verlaufsliste steht */
export function buchungText(b: Pick<CoinsBuchung, 'betrag' | 'grund' | 'bemerkung'>): string {
  switch (b.grund) {
    case 'aufgaben':
      return 'Aufgaben gelöst'
    case 'hinweis':
      return 'Hinweis gekauft'
    case 'kauf':
      return b.bemerkung ? `${gegenstandText(b.bemerkung) ?? 'Etwas'} im Shop` : 'Im Shop gekauft'
    case 'duell':
      return b.betrag >= 0 ? 'Duell gewonnen' : 'Duell verloren'
    case 'lehrperson':
      return b.betrag >= 0 ? 'Von dir bekommen' : 'Von dir abgezogen'
  }
}

/** Die letzten Buchungen eines eigenen Kindes, die neuste zuerst */
export async function hubCoinsVerlauf(schuelerId: string, anzahl = 30): Promise<CoinsBuchung[]> {
  const { data, error } = await supabase()
    .from('coins_buchungen')
    .select('betrag, grund, zeit, bemerkung')
    .eq('schueler_id', schuelerId)
    .order('zeit', { ascending: false })
    .limit(anzahl)
  if (error) throw new Error('Der Verlauf konnte nicht geladen werden.')
  return (data as CoinsBuchung[] | null) ?? []
}

/** Wann jedes eigene Kind zuletzt auf der Seite war: Kennung → Zeit (oder null) */
export async function hubZuletztAktivLaden(): Promise<Map<string, string | null>> {
  const { data, error } = await supabase().from('schueler').select('id, zuletzt_aktiv')
  if (error) throw new Error('Die letzte Aktivität konnte nicht geladen werden.')
  return new Map(((data as { id: string; zuletzt_aktiv: string | null }[] | null) ?? []).map((z) => [z.id, z.zuletzt_aktiv]))
}

/** Farbe des Punktes bei «Zuletzt aktiv»: in den letzten 7 Tagen, länger her, noch nie */
export function aktivStufe(iso: string | null, jetzt: Date = new Date()): 'frisch' | 'alt' | 'nie' {
  if (!iso) return 'nie'
  return jetzt.getTime() - new Date(iso).getTime() < 7 * 86_400_000 ? 'frisch' : 'alt'
}

/** Wann jedes eigene Kind zuletzt da war und wann sich die Seite zuletzt gemeldet hat (für den grünen Punkt) */
export async function hubPraesenzLaden(): Promise<Map<string, { zuletzt: string | null; online: string | null }>> {
  const { data, error } = await supabase().from('schueler').select('id, zuletzt_aktiv, online_am')
  if (error) throw new Error('Die letzte Aktivität konnte nicht geladen werden.')
  const zeilen = (data as { id: string; zuletzt_aktiv: string | null; online_am: string | null }[] | null) ?? []
  return new Map(
    zeilen.map((z) => {
      const juenger = [z.zuletzt_aktiv, z.online_am].filter((x): x is string => !!x).sort((a, b) => Date.parse(b) - Date.parse(a))[0] ?? null
      return [z.id, { zuletzt: juenger, online: z.online_am }]
    }),
  )
}
