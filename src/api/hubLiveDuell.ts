/* Live-Duell: zwei Kinder derselben Klasse spielen gleichzeitig (Supabase). Alles läuft über Funktionen der Datenbank. */
import { supabase } from './supabase'

export type LiveDuellStatus = 'offen' | 'laeuft' | 'fertig' | 'abgelehnt' | 'abgelaufen' | 'abgebrochen'

export interface LiveDuell {
  id: string
  herausfordererId: string
  gegnerId: string
  fach: string
  thema: string
  einsatz: number
  maxStufe: number
  anzahl: number
  /** Beide Kinder würfeln die Aufgaben mit derselben Zahl */
  seed: number
  status: LiveDuellStatus
  /** Beginn des Spiels (nach dem Countdown), ISO-Zeit */
  startAm: string | null
  punkteH: number
  punkteG: number
  fertigH: boolean
  fertigG: boolean
  ausgang: 'herausforderer' | 'gegner' | 'gleich' | null
  /** Coins, die der Gewinner bekommen hat */
  coins: number
}

interface Zeile {
  id: string
  herausforderer_id: string
  gegner_id: string
  fach: string
  thema: string
  einsatz: number
  max_stufe: number
  anzahl: number
  seed: number
  status: LiveDuellStatus
  start_am: string | null
  punkte_h: number
  punkte_g: number
  fertig_h: boolean
  fertig_g: boolean
  ausgang: LiveDuell['ausgang']
  coins: number
}

export function liveDuellAusZeile(z: Zeile): LiveDuell {
  return {
    id: z.id, herausfordererId: z.herausforderer_id, gegnerId: z.gegner_id, fach: z.fach, thema: z.thema, einsatz: z.einsatz,
    maxStufe: z.max_stufe, anzahl: z.anzahl, seed: z.seed, status: z.status, startAm: z.start_am, punkteH: z.punkte_h,
    punkteG: z.punkte_g, fertigH: z.fertig_h, fertigG: z.fertig_g, ausgang: z.ausgang, coins: z.coins,
  }
}

/** Fehlermeldungen der Datenbank in Worte für Kinder */
export function liveDuellFehlerText(meldung: string | undefined): string {
  const m = meldung ?? ''
  if (m.includes('zu_wenig_coins')) return 'Einer von euch hat zu wenig Coins für diesen Einsatz.'
  if (m.includes('schon_im_duell')) return 'Du oder dein Mitschüler seid schon in einem Duell.'
  if (m.includes('zu_viele_duelle')) return 'Du hast heute schon viele Duelle gemacht. Versuche es morgen wieder.'
  if (m.includes('duelle_aus')) return 'Duelle sind gerade ausgeschaltet.'
  if (m.includes('kein_gegner')) return 'Diesen Mitschüler kannst du nicht herausfordern.'
  return 'Das hat nicht geklappt. Versuche es noch einmal.'
}

async function aufruf(name: string, args?: Record<string, unknown>): Promise<LiveDuell | null> {
  const { data, error } = await supabase().rpc(name, args)
  if (error) throw new Error(error.message)
  const zeile = (data as Zeile[] | null)?.[0]
  return zeile ? liveDuellAusZeile(zeile) : null
}

export const liveDuellEinladen = (gegnerId: string, fach: string, thema: string, einsatz: number) =>
  aufruf('hub_live_duell_einladen', { p_gegner: gegnerId, p_fach: fach, p_thema: thema, p_einsatz: einsatz })
export const liveDuellAntworten = (duellId: string, annehmen: boolean) =>
  aufruf('hub_live_duell_antworten', { p_duell: duellId, p_annehmen: annehmen })
export const liveDuellPunkte = (duellId: string, punkte: number, aufgaben: number) =>
  aufruf('hub_live_duell_punkte', { p_duell: duellId, p_punkte: punkte, p_aufgaben: aufgaben })
export const liveDuellFertig = (duellId: string, punkte: number) =>
  aufruf('hub_live_duell_fertig', { p_duell: duellId, p_punkte: punkte })
export const liveDuellAbbrechen = (duellId: string) => aufruf('hub_live_duell_abbrechen', { p_duell: duellId })
export const liveDuellStand = (duellId: string) => aufruf('hub_live_duell_stand', { p_duell: duellId })
/** Einladung oder laufendes Duell des angemeldeten Kindes (oder null) */
export const liveDuellOffen = () => aufruf('hub_live_duell_offen')

/**
 * Meldet jede Änderung an Duellen des Kindes (Live-Meldung von Supabase).
 * Zur Sicherheit fragt es zusätzlich alle 3 Sekunden nach, falls eine Live-Meldung ausfällt.
 * Gibt eine Funktion zurück, die alles wieder beendet.
 */
export function liveDuellBeobachten(kindId: string, bei: (d: LiveDuell) => void, aktuell: () => LiveDuell | null): () => void {
  const db = supabase()
  const melde = (p: { new: unknown }) => {
    const z = p.new as Partial<Zeile> | null
    if (z && typeof z.id === 'string' && typeof z.status === 'string') bei(liveDuellAusZeile(z as Zeile))
  }
  const kanal = db
    .channel(`live-duell-${kindId}`)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'live_duelle', filter: `gegner_id=eq.${kindId}` }, melde)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'live_duelle', filter: `herausforderer_id=eq.${kindId}` }, melde)
    .subscribe()
  let weg = false
  const abfragen = async () => {
    try {
      const offen = await liveDuellOffen()
      if (weg) return
      if (offen) bei(offen)
      else {
        const jetzt = aktuell()
        if (jetzt && (jetzt.status === 'offen' || jetzt.status === 'laeuft')) {
          const neu = await liveDuellStand(jetzt.id)
          if (!weg && neu) bei(neu)
        }
      }
    } catch {
      /* Nächster Versuch in 3 Sekunden */
    }
  }
  void abfragen()
  const timer = window.setInterval(abfragen, 3000)
  return () => {
    weg = true
    window.clearInterval(timer)
    void db.removeChannel(kanal)
  }
}
