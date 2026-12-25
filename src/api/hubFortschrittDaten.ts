/*
  Alles für den Reiter «Fortschritt» in einem Schwung: alle Abfragen laufen gleichzeitig (früher vier Runden nacheinander).
  Der letzte Stand jeder Klasse bleibt gemerkt, solange die Seite offen ist. So ist der Reiter beim nächsten Mal sofort da
  und wird im Hintergrund aufgefrischt.
*/
import { supabase } from './supabase'
import { api } from './index'
import { GRUNDKURSE, hubKlassenKurseLaden, kurseSortieren, type KlassenKurse } from './hubKurse'
import { hubSchuelerLaden, type HubSchueler } from './hubSchueler'
import { hubLektionenStandLaden, type LernenZeile } from './hubLernen'
import { hubFortschrittWahlLaden, hubSoloStandLaden, type FortschrittWahl, type SoloZeile } from './hubRaster'
import type { Thema } from './types'

export interface FortschrittKurs {
  id: string
  name: string
  eigen: boolean
  themen: Thema[]
}

export interface FortschrittDaten {
  /** Eingeschaltete Kurse der Klasse: zuerst die Grundkurse, dann die eigenen */
  kurse: FortschrittKurs[]
  /** Alphabetisch nach Vorname */
  kinder: HubSchueler[]
  lernen: LernenZeile[]
  solo: SoloZeile[]
  wahl: FortschrittWahl
}

/** Eigene Kurse der Lehrperson samt Themen. «grundkurs» gesetzt: unsichtbarer Kurs mit eigenen Themen dieses Grundkurses. */
export interface KursMitThemen {
  id: string
  name: string
  grundkurs: string | null
  themen: { id: string; name: string }[]
}

async function kurseMitThemenLaden(): Promise<KursMitThemen[]> {
  const { data, error } = await supabase()
    .from('kurse')
    .select('id, name, grundkurs, themen(id, name)')
    .order('reihenfolge', { referencedTable: 'themen' })
    .order('erstellt_am', { referencedTable: 'themen' })
  if (error) {
    throw new Error(/fetch/i.test(error.message ?? '') ? 'Keine Verbindung. Bitte prüfe das Internet und versuche es nochmals.' : 'Der Fortschritt konnte nicht geladen werden. Bitte versuche es nochmals.')
  }
  return data as KursMitThemen[]
}

/** Eingeschaltete Kurse mit ihren Themen. «feste» sind die Themen, die Sidequests mitbringt (pro Grundkurs). */
export function kurseZusammenstellen(an: KlassenKurse, eigene: KursMitThemen[], feste: Partial<Record<string, Thema[]>>): FortschrittKurs[] {
  const themenVon = (kurs: KursMitThemen | undefined, fachId: string): Thema[] => (kurs?.themen ?? []).map((t) => ({ id: t.id, fachId, name: t.name }))
  return [
    ...GRUNDKURSE.filter((g) => an.grundkurse.includes(g.id)).map((g) => ({
      id: g.id as string,
      name: g.name as string,
      eigen: false,
      themen: [...(feste[g.id] ?? []), ...themenVon(eigene.find((k) => k.grundkurs === g.id), g.id)],
    })),
    ...kurseSortieren(eigene.filter((k) => !k.grundkurs && an.kurse.includes(k.id))).map((k) => ({ id: k.id, name: k.name, eigen: true, themen: themenVon(k, k.id) })),
  ]
}

const gemerkt = new Map<string, FortschrittDaten>()
/** Auf dieser Seite getroffene Wahl: gilt vor der gespeicherten, die beim Laden noch die alte sein kann */
const neueWahl = new Map<string, FortschrittWahl>()
const unterwegs = new Map<string, Promise<FortschrittDaten>>()

/** Beim Abmelden: nichts darf für die nächste Person liegen bleiben */
export function fortschrittVergessen(): void {
  gemerkt.clear()
  neueWahl.clear()
  unterwegs.clear()
}

/** Letzter bekannter Stand dieser Klasse (oder null) */
export const fortschrittGemerkt = (klasseId: string): FortschrittDaten | null => gemerkt.get(klasseId) ?? null

/** Änderungen auf der Seite (neuer Stand, andere Wahl) auch im gemerkten Stand nachführen */
export function fortschrittNachfuehren(klasseId: string, teil: Partial<FortschrittDaten>): void {
  if (teil.wahl) neueWahl.set(klasseId, teil.wahl)
  const alt = gemerkt.get(klasseId)
  if (alt) gemerkt.set(klasseId, { ...alt, ...teil })
}

async function allesLaden(klasseId: string): Promise<FortschrittDaten> {
  const [an, eigene, kinder, lernen, solo, wahl, ...feste] = await Promise.all([
    hubKlassenKurseLaden(klasseId),
    kurseMitThemenLaden(),
    hubSchuelerLaden(klasseId),
    hubLektionenStandLaden(klasseId),
    hubSoloStandLaden(klasseId),
    hubFortschrittWahlLaden(klasseId),
    ...GRUNDKURSE.map((g) => api.getThemen(g.id)),
  ])
  return {
    kurse: kurseZusammenstellen(an, eigene, Object.fromEntries(GRUNDKURSE.map((g, i) => [g.id, feste[i]]))),
    kinder: [...kinder].sort((a, b) => a.vorname.localeCompare(b.vorname, 'de-CH') || a.initial.localeCompare(b.initial, 'de-CH')),
    lernen,
    solo,
    wahl: neueWahl.get(klasseId) ?? wahl,
  }
}

/** Lädt alles neu. Läuft für diese Klasse schon eine Abfrage, wird auf sie gewartet. */
export function hubFortschrittLaden(klasseId: string): Promise<FortschrittDaten> {
  const laufend = unterwegs.get(klasseId)
  if (laufend) return laufend
  const abfrage = allesLaden(klasseId)
  unterwegs.set(klasseId, abfrage)
  const fertig = (daten?: FortschrittDaten) => {
    /* Inzwischen abgemeldet: nicht mehr merken */
    if (unterwegs.get(klasseId) !== abfrage) return
    unterwegs.delete(klasseId)
    if (daten) gemerkt.set(klasseId, daten)
  }
  abfrage.then(fertig, () => fertig())
  return abfrage
}

/** Im Voraus laden, damit der Reiter beim Klick schon bereit ist. Fehler stören nicht: der Reiter lädt dann selbst. */
export function fortschrittVorladen(klasseId: string): void {
  if (!gemerkt.has(klasseId)) void hubFortschrittLaden(klasseId).catch(() => {})
}
