/*
  Verbindet ein echt angemeldetes Kind mit der Datenbank:
  - beim Öffnen: Stand pro Thema und eingeschaltete Kurse laden, «zuletzt aktiv» merken
  - nach jeder Runde: Ergebnis speichern (die Datenbank entscheidet über den Stern)
  Alles andere (Coins, Garderobe, Duelle) läuft vorerst weiter über die Beispieldaten im Browser.
*/
import type { Api } from './index'
import { supabase } from './supabase'
import { hubBildAdressen } from './hubBilder'
import { ECHTES_KIND_ID, eigeneKurseSetzen, echtenStandEntfernen, echtenStandSetzen, echtenThemaStandSetzen, type EchterEigenerKurs } from './dummy'
import { GRUNDKURSE } from './hubKurse'

export { ECHTES_KIND_ID }

/** Kennung des verbundenen Kindes (null = keines) */
let verbundenMit: string | null = null

/** Lädt den Stand des angemeldeten Kindes. Gibt false zurück, wenn es nicht geklappt hat. */
export async function echtesKindVerbinden(kindId: string): Promise<boolean> {
  if (verbundenMit === kindId) return true
  const db = supabase()
  const [stand, kurse, eigene] = await Promise.all([
    db.from('themen_stand').select('thema, sterne, prozent').eq('schueler_id', kindId),
    db.rpc('hub_meine_grundkurse'),
    db.rpc('hub_kind_eigene_kurse'),
  ])
  if (stand.error || kurse.error || eigene.error) return false
  /* Zuerst die eigenen Kurse, damit ihr Stand danach auch gesetzt wird */
  const eigeneKurse = (eigene.data as EchterEigenerKurs[] | null) ?? []
  const pfade = eigeneKurse.flatMap((k) =>
    k.themen.flatMap((t) => t.aufgaben.flatMap((a) => [a.bild?.pfad, a.erklaerungBild?.pfad].filter((p): p is string => !!p))),
  )
  /* Adressen für einen Tag; klappt es nicht, erscheinen die Aufgaben ohne Bild */
  const adressen = pfade.length ? await hubBildAdressen(pfade, 86_400).catch(() => new Map<string, string>()) : new Map<string, string>()
  eigeneKurseSetzen(eigeneKurse, adressen)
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

/** Grundkurs oder eigener Kurs einer Lehrperson (Kennung im UUID-Format) */
function wirdGespeichert(fachId: string): boolean {
  return GRUNDKURSE.some((g) => g.id === fachId) || /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(fachId)
}

/** Die Beispieldaten-Schnittstelle, ergänzt ums Speichern der Runden eines echten Kindes */
export function mitEchtemKind(basis: Api): Api {
  return {
    ...basis,
    async beendeRunde(schuelerId, fachId, themaId, richtig, gesamt, coins, hinweise, nachtraeglich) {
      const ergebnis = await basis.beendeRunde(schuelerId, fachId, themaId, richtig, gesamt, coins, hinweise, nachtraeglich)
      if (verbundenMit && schuelerId === ECHTES_KIND_ID && themaId !== 'mix' && wirdGespeichert(fachId) && gesamt > 0) {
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
