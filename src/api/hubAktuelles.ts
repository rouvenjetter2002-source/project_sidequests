/* «Aktuelles» einer Klasse: kurze Mitteilungen und Termine der Lehrperson (Supabase). */
import { supabase } from './supabase'
import type { KursFarbe } from './types'

export const AKTUELLES_TEXT_MAX = 1000
export const FACH_NAME_MAX = 30

export type AktuellesArt = 'mitteilung' | 'termin'

export interface AktuellesEintrag {
  id: string
  art: AktuellesArt
  text: string
  /** Nur bei Terminen: Tag als «2026-12-15» */
  datum: string | null
  fachName: string | null
  fachFarbe: KursFarbe | null
  erstelltAm: string
}

/** So kommt ein Eintrag für ein Kind an (mit dem Namen der Klasse) */
export interface AktuellesFuerKind extends AktuellesEintrag {
  klasse: string
  /** Das Kind hat den Eintrag schon gesehen (sonst «Neu») */
  gesehen: boolean
}

export interface AktuellesEingabe {
  art: AktuellesArt
  text: string
  datum?: string | null
  fachName?: string | null
  fachFarbe?: KursFarbe | null
}

interface Zeile {
  id: string
  art: AktuellesArt
  text: string
  datum: string | null
  fach_name: string | null
  fach_farbe: KursFarbe | null
  erstellt_am: string
  klasse?: string
  gesehen?: boolean
}

const SPALTEN = 'id, art, text, datum, fach_name, fach_farbe, erstellt_am'

function zuEintrag(z: Zeile): AktuellesEintrag {
  return { id: z.id, art: z.art, text: z.text, datum: z.datum, fachName: z.fach_name, fachFarbe: z.fach_farbe, erstelltAm: z.erstellt_am }
}

/** Text bereinigen: Leerzeichen am Rand und doppelte Leerzeichen weg, Zeilenumbrüche bleiben */
export function aktuellesTextBereinigen(text: string): string {
  return text.replace(/[^\S\n]+/g, ' ').replace(/ ?\n ?/g, '\n').replace(/\n{3,}/g, '\n\n').trim()
}

export function aktuellesTextFehler(text: string): string | null {
  const t = aktuellesTextBereinigen(text)
  if (t.length === 0) return 'Bitte schreibe einen Text.'
  if (t.length > AKTUELLES_TEXT_MAX) return `Der Text darf höchstens ${AKTUELLES_TEXT_MAX} Zeichen haben.`
  return null
}

/** Tag ist ein gültiges Datum der Form «2026-12-15» */
export function terminDatumFehler(datum: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(datum)) return 'Bitte wähle ein Datum.'
  const d = new Date(`${datum}T12:00:00`)
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== datum) return 'Dieses Datum gibt es nicht.'
  return null
}

function meldung(fehler: { code?: string; message?: string }): string {
  if (fehler.code === '23514') return 'Bitte prüfe Text und Datum.'
  if (/fetch/i.test(fehler.message ?? '')) return 'Keine Verbindung. Bitte prüfe das Internet und versuche es nochmals.'
  return 'Etwas hat nicht geklappt. Bitte versuche es nochmals.'
}

function pruefe(daten: AktuellesEingabe): void {
  const fehler = aktuellesTextFehler(daten.text) ?? (daten.art === 'termin' ? terminDatumFehler(daten.datum ?? '') : null)
  if (fehler) throw new Error(fehler)
}

function zuSpalten(daten: AktuellesEingabe) {
  const termin = daten.art === 'termin'
  const fach = termin && daten.fachName && daten.fachFarbe
  return {
    text: aktuellesTextBereinigen(daten.text),
    datum: termin ? daten.datum : null,
    fach_name: fach ? daten.fachName : null,
    fach_farbe: fach ? daten.fachFarbe : null,
  }
}

/** Kommende Termine zuerst (der nächste oben), danach die vergangenen (der jüngste oben) */
export function termineSortieren(liste: AktuellesEintrag[], heute: Date = new Date()): AktuellesEintrag[] {
  const h = `${heute.getFullYear()}-${String(heute.getMonth() + 1).padStart(2, '0')}-${String(heute.getDate()).padStart(2, '0')}`
  return [...liste].sort((a, b) => {
    const [da, db] = [a.datum ?? '', b.datum ?? '']
    const [va, vb] = [da < h, db < h]
    if (va !== vb) return va ? 1 : -1
    return (va ? db.localeCompare(da) : da.localeCompare(db)) || a.erstelltAm.localeCompare(b.erstelltAm)
  })
}

/** Alle Einträge einer Klasse: Termine (kommende zuerst), Mitteilungen mit den neuesten zuerst */
export async function hubAktuellesLaden(klasseId: string): Promise<{ termine: AktuellesEintrag[]; mitteilungen: AktuellesEintrag[] }> {
  const { data, error } = await supabase().from('klassen_aktuelles').select(SPALTEN).eq('klasse_id', klasseId)
  if (error) throw new Error(meldung(error))
  const alle = (data as Zeile[]).map(zuEintrag)
  return {
    termine: termineSortieren(alle.filter((e) => e.art === 'termin')),
    mitteilungen: alle.filter((e) => e.art === 'mitteilung').sort((a, b) => b.erstelltAm.localeCompare(a.erstelltAm)),
  }
}

export async function hubAktuellesErstellen(klasseId: string, daten: AktuellesEingabe): Promise<void> {
  pruefe(daten)
  const { error } = await supabase().from('klassen_aktuelles').insert({ klasse_id: klasseId, art: daten.art, ...zuSpalten(daten) })
  if (error) throw new Error(meldung(error))
}

export async function hubAktuellesAendern(id: string, daten: AktuellesEingabe): Promise<void> {
  pruefe(daten)
  const { error } = await supabase().from('klassen_aktuelles').update(zuSpalten(daten)).eq('id', id)
  if (error) throw new Error(meldung(error))
}

export async function hubAktuellesLoeschen(id: string): Promise<void> {
  const { error } = await supabase().from('klassen_aktuelles').delete().eq('id', id)
  if (error) throw new Error(meldung(error))
}

/** Für das Kind: Termine ab heute und die neuesten Mitteilungen aller seiner Klassen */
export async function kindAktuelles(): Promise<AktuellesFuerKind[]> {
  const { data, error } = await supabase().rpc('hub_kind_aktuelles')
  if (error) throw new Error(meldung(error))
  return (data as Zeile[]).map((z) => ({ ...zuEintrag(z), klasse: z.klasse ?? '', gesehen: z.gesehen ?? true }))
}

/** Das Kind hat diese Einträge gesehen: die Datenbank merkt es sich für alle seine Geräte */
export async function kindAktuellesGesehen(ids: string[]): Promise<void> {
  if (ids.length === 0) return
  const { error } = await supabase().rpc('hub_kind_aktuelles_gesehen', { p_ids: ids })
  if (error) throw new Error(meldung(error))
}

const WOCHENTAGE = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa']

/** «Di, 15.12.» */
export function terminDatumText(datum: string): string {
  const d = new Date(`${datum}T12:00:00`)
  return `${WOCHENTAGE[d.getDay()]}, ${d.getDate()}.${d.getMonth() + 1}.`
}

/** «heute», «morgen», «in 3 Tagen» (vergangen: «vor 2 Tagen») */
export function terminAbstandText(datum: string, heute: Date = new Date()): string {
  const tag = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())
  const ziel = new Date(`${datum}T12:00:00`)
  const n = Math.round((tag(ziel) - tag(heute)) / 86_400_000)
  if (n === 0) return 'heute'
  if (n === 1) return 'morgen'
  if (n === -1) return 'gestern'
  return n > 0 ? `in ${n} Tagen` : `vor ${-n} Tagen`
}

/** Datum und Uhrzeit der Mitteilung: «15.12.» */
export function mitteilungDatumText(erstelltAm: string): string {
  const d = new Date(erstelltAm)
  return `${d.getDate()}.${d.getMonth() + 1}.`
}
