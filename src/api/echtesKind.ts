/*
  Verbindet ein echt angemeldetes Kind mit der Datenbank:
  - beim Öffnen: Stand pro Thema und eingeschaltete Kurse laden, «zuletzt aktiv» merken
  - nach jeder Runde: Ergebnis speichern (die Datenbank entscheidet über den Stern)
  Alles andere (Coins, Garderobe, Duelle) läuft vorerst weiter über die Beispieldaten im Browser.
*/
import type { Api } from './index'
import { supabase } from './supabase'
import { ECHTES_KIND_ID, echtenStandEntfernen, echtenStandSetzen, echtenThemaStandSetzen } from './dummy'
import { GRUNDKURSE } from './hubKurse'

export { ECHTES_KIND_ID }

/** Kennung des verbundenen Kindes (null = keines) */
let verbundenMit: string | null = null

/** Lädt den Stand des angemeldeten Kindes. Gibt false zurück, wenn es nicht geklappt hat. */
export async function echtesKindVerbinden(kindId: string): Promise<boolean> {
  if (verbundenMit === kindId) return true
  const db = supabase()
  const [stand, kurse] = await Promise.all([
    db.from('themen_stand').select('thema, sterne, prozent').eq('schueler_id', kindId),
    db.rpc('hub_meine_grundkurse'),
  ])
  if (stand.error || kurse.error) return false
  echtenStandSetzen(stand.data as { thema: string; sterne: number; prozent: number }[], (kurse.data as string[] | null) ?? [])
  verbundenMit = kindId
  /* «Zuletzt aktiv»: ein Fehler hier stört das Kind nicht */
  await db.rpc('hub_kind_aktiv')
  return true
}

export function echtesKindTrennen() {
  verbundenMit = null
  echtenStandEntfernen()
}

function istGrundkurs(fachId: string): boolean {
  return GRUNDKURSE.some((g) => g.id === fachId)
}

/** Die Beispieldaten-Schnittstelle, ergänzt ums Speichern der Runden eines echten Kindes */
export function mitEchtemKind(basis: Api): Api {
  return {
    ...basis,
    async beendeRunde(schuelerId, fachId, themaId, richtig, gesamt, coins, hinweise, nachtraeglich) {
      const ergebnis = await basis.beendeRunde(schuelerId, fachId, themaId, richtig, gesamt, coins, hinweise, nachtraeglich)
      if (verbundenMit && schuelerId === ECHTES_KIND_ID && themaId !== 'mix' && istGrundkurs(fachId) && gesamt > 0) {
        const { data, error } = await supabase().rpc('hub_runde_speichern', {
          p_fach: fachId,
          p_thema: themaId,
          p_richtig: richtig,
          p_gesamt: gesamt,
          p_hinweise: hinweise,
          p_nachtraeglich: nachtraeglich,
        })
        const zeile = (data as { sterne: number; prozent: number; stern: boolean }[] | null)?.[0]
        /* Die Datenbank hat das letzte Wort */
        if (!error && zeile) echtenThemaStandSetzen(themaId, zeile.sterne, zeile.prozent)
      }
      return ergebnis
    },
  }
}
