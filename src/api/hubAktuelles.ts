/* «Aktuelles» einer Klasse: Beiträge der Lehrperson – Mitteilung, Prüfung, Umfrage, Termin (Supabase). */
import { supabase } from './supabase'
import type { KursFarbe } from './types'
import { api } from './index'
import { ECHTES_KIND_ID, fuerKindAusgeblendet } from './dummy'
import { aufgabenPool } from './dummyAufgaben'
import { GRUNDKURSE, hubEigeneGrundkursThemen, hubKlassenKurseLaden, hubKurseLaden, type GrundkursId } from './hubKurse'
import { hubThemenLaden } from './hubAufgaben'

export const AKTUELLES_TEXT_MAX = 1000
export const UMFRAGE_OPTIONEN_MAX = 5
export const PRUEFUNG_THEMEN_MAX = 12

export type AktuellesArt = 'auftrag' | 'mitteilung' | 'termin' | 'pruefung' | 'umfrage'
export const BEITRAG_NAME: Record<AktuellesArt, string> = { auftrag: 'Auftrag', mitteilung: 'Mitteilung', pruefung: 'Prüfung', umfrage: 'Umfrage', termin: 'Termin' }

/** Ein Auftrag gehört entweder zu «Sidequests» (ein Level schaffen) oder zu «Lernen» (eine Lektion machen oder ein Material anschauen), nie zu beiden */
export type Auftrag =
  | { bereich: 'sidequests'; fach: string; thema: string; name: string; stufe: number }
  | { bereich: 'lernen'; lektion: string; thema?: string; name: string; material?: undefined }
  | { bereich: 'lernen'; material: string; fach: string; thema: string; name: string }
/** Ein offener Auftrag, wie ihn das Kind sieht */
export interface AuftragFuerKind {
  id: string
  datum: string
  auftrag: Auftrag
}

/** Ein Übungsthema zu einer Prüfung */
export interface PruefungsThema {
  fach: string
  thema: string
  name: string
  /** Bis zu diesem Level soll man für die Prüfung kommen (fehlt: nur üben, ohne Ziel) */
  bis?: number
}
/** Beim Schüler kommt sein Stand dazu */
export interface PruefungsStand extends PruefungsThema {
  sterne: number
  max: number
}

export interface AktuellesEintrag {
  id: string
  art: AktuellesArt
  text: string
  /** Nur bei Prüfung und Termin: Tag als «2026-12-15» */
  datum: string | null
  fachName: string | null
  fachFarbe: KursFarbe | null
  erstelltAm: string
  sichtbarAb: string | null
  sichtbarBis: string | null
  angeheftet: boolean
  bestaetigen: boolean
  /** null: die ganze Klasse */
  empfaenger: string[] | null
  themen: PruefungsThema[] | null
  optionen: string[] | null
  /** Nur bei der Art «auftrag» */
  auftrag: Auftrag | null
}

/** So kommt ein Eintrag für ein Kind an (mit dem Namen der Klasse) */
export interface AktuellesFuerKind {
  id: string
  art: AktuellesArt
  text: string
  datum: string | null
  fachName: string | null
  fachFarbe: KursFarbe | null
  erstelltAm: string
  klasse: string
  /** Das Kind hat den Eintrag schon gesehen (sonst «Neu») */
  gesehen: boolean
  angeheftet: boolean
  bestaetigen: boolean
  bestaetigt: boolean
  optionen: string[] | null
  wahl: number | null
  themen: PruefungsStand[] | null
}

export interface AktuellesEingabe {
  art: AktuellesArt
  text: string
  datum?: string | null
  fachName?: string | null
  fachFarbe?: KursFarbe | null
  sichtbarAb?: string | null
  sichtbarBis?: string | null
  angeheftet?: boolean
  bestaetigen?: boolean
  empfaenger?: string[] | null
  themen?: PruefungsThema[] | null
  optionen?: string[] | null
  auftrag?: Auftrag | null
}

interface Zeile {
  id: string
  art: AktuellesArt
  text: string
  datum: string | null
  fach_name: string | null
  fach_farbe: KursFarbe | null
  erstellt_am: string
  sichtbar_ab?: string | null
  sichtbar_bis?: string | null
  angeheftet?: boolean
  bestaetigen?: boolean
  empfaenger?: string[] | null
  themen?: PruefungsThema[] | null
  optionen?: string[] | null
  auftrag?: Auftrag | null
}

const SPALTEN = 'id, art, text, datum, fach_name, fach_farbe, erstellt_am, sichtbar_ab, sichtbar_bis, angeheftet, bestaetigen, empfaenger, themen, optionen, auftrag'

function zuEintrag(z: Zeile): AktuellesEintrag {
  return {
    id: z.id, art: z.art, text: z.text, datum: z.datum, fachName: z.fach_name, fachFarbe: z.fach_farbe, erstelltAm: z.erstellt_am,
    sichtbarAb: z.sichtbar_ab ?? null, sichtbarBis: z.sichtbar_bis ?? null, angeheftet: z.angeheftet === true, bestaetigen: z.bestaetigen === true,
    empfaenger: z.empfaenger ?? null, themen: z.themen ?? null, optionen: z.optionen ?? null, auftrag: z.auftrag ?? null,
  }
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

const hatDatum = (art: AktuellesArt) => art === 'termin' || art === 'pruefung' || art === 'auftrag'

/** Die Antworten einer Umfrage ohne Leerzeilen */
export const optionenBereinigen = (liste: string[]) => liste.map((o) => o.replace(/\s+/g, ' ').trim()).filter(Boolean)

export function beitragFehler(daten: AktuellesEingabe): string | null {
  if (daten.art === 'auftrag') {
    if (!daten.auftrag) return 'Bitte wähle, was die Kinder machen sollen.'
  } else {
    const text = aktuellesTextFehler(daten.text)
    if (text) return text
  }
  if (hatDatum(daten.art)) {
    const datum = terminDatumFehler(daten.datum ?? '')
    if (datum) return datum
  }
  if (daten.art === 'umfrage') {
    const o = optionenBereinigen(daten.optionen ?? [])
    if (o.length < 2) return 'Eine Umfrage braucht mindestens 2 Antworten.'
    if (o.length > UMFRAGE_OPTIONEN_MAX) return `Höchstens ${UMFRAGE_OPTIONEN_MAX} Antworten.`
    if (o.join('').length > 400) return 'Die Antworten sind zu lang.'
  }
  if (daten.sichtbarAb && daten.sichtbarBis && daten.sichtbarBis < daten.sichtbarAb) return '«Sichtbar bis» liegt vor «Sichtbar ab».'
  if (daten.empfaenger && daten.empfaenger.length === 0) return 'Bitte wähle mindestens einen Schüler.'
  return null
}

function pruefe(daten: AktuellesEingabe): void {
  const fehler = beitragFehler(daten)
  if (fehler) throw new Error(fehler)
}

function zuSpalten(daten: AktuellesEingabe) {
  const datum = hatDatum(daten.art)
  const auftrag = daten.art === 'auftrag' ? (daten.auftrag ?? null) : null
  const fach = datum && !auftrag && daten.fachName && daten.fachFarbe
  return {
    text: auftrag ? auftragTitel(auftrag) : aktuellesTextBereinigen(daten.text),
    datum: datum ? daten.datum : null,
    fach_name: fach ? daten.fachName : null,
    fach_farbe: fach ? daten.fachFarbe : null,
    sichtbar_ab: daten.sichtbarAb || null,
    sichtbar_bis: daten.sichtbarBis || null,
    angeheftet: daten.angeheftet === true,
    bestaetigen: daten.art === 'mitteilung' || daten.art === 'pruefung' ? daten.bestaetigen === true : false,
    empfaenger: daten.empfaenger ?? null,
    themen: (daten.art === 'pruefung' || daten.art === 'mitteilung') && daten.themen?.length ? daten.themen.slice(0, PRUEFUNG_THEMEN_MAX) : null,
    optionen: daten.art === 'umfrage' ? optionenBereinigen(daten.optionen ?? []) : null,
    auftrag,
  }
}

const tagHeute = (heute: Date) => `${heute.getFullYear()}-${String(heute.getMonth() + 1).padStart(2, '0')}-${String(heute.getDate()).padStart(2, '0')}`

export type BeitragStand = 'sichtbar' | 'geplant' | 'archiv'

/** Sieht man den Beitrag jetzt, erst später, oder ist er vorbei? Ein Auftrag bleibt auch nach dem Datum, bis die Lehrperson ihn beendet. */
export function beitragStand(e: Pick<AktuellesEintrag, 'datum' | 'sichtbarAb' | 'sichtbarBis'> & { art?: AktuellesArt }, heute: Date = new Date()): BeitragStand {
  const h = tagHeute(heute)
  if ((e.sichtbarBis && e.sichtbarBis < h) || (e.art !== 'auftrag' && e.datum && e.datum < h)) return 'archiv'
  return e.sichtbarAb && e.sichtbarAb > h ? 'geplant' : 'sichtbar'
}

/** Angeheftete zuerst, dann nach Datum (Prüfungen, Termine) bzw. das Neuste zuerst */
export function beitraegeSortieren(liste: AktuellesEintrag[], stand: BeitragStand): AktuellesEintrag[] {
  const zeit = (e: AktuellesEintrag) => e.datum ?? e.sichtbarAb ?? e.erstelltAm.slice(0, 10)
  return [...liste].sort((a, b) => {
    if (a.angeheftet !== b.angeheftet) return a.angeheftet ? -1 : 1
    if (!!a.datum !== !!b.datum) return a.datum ? -1 : 1
    const nachZeit = zeit(a).localeCompare(zeit(b))
    /* Kommendes: das Nächste oben. Sonst: das Neuste oben. */
    return (a.datum && stand !== 'archiv' ? nachZeit : -nachZeit) || b.erstelltAm.localeCompare(a.erstelltAm)
  })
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

/** Höchstes Level eines festen Themas (eigene Themen rechnet die Datenbank aus) */
export function themaMaxStufe(themaId: string, sonst = 7): number {
  const stufen = aufgabenPool.filter((a) => a.themaId === themaId && !a.ohneLevel).map((a) => a.stufe)
  return stufen.length ? Math.max(...stufen) : sonst
}

/** Höchstes Level eines Themas, auch bei eigenen Themen der Lehrperson */
export async function hubMaxStufeLaden(themaId: string): Promise<number> {
  if (aufgabenPool.some((a) => a.themaId === themaId)) return themaMaxStufe(themaId)
  const { data } = await supabase().from('aufgaben').select('stufe').eq('thema_id', themaId).order('stufe', { ascending: false }).limit(1)
  return Number((data as { stufe: number }[] | null)?.[0]?.stufe ?? 7)
}

export const auftragTitel = (a: Auftrag): string => (a.bereich === 'sidequests' ? `${a.name}, Level ${a.stufe}` : a.name)
export function auftragPfad(a: Auftrag): string {
  if (a.bereich === 'sidequests') return `/schueler/aufgabe/${a.fach}/${a.thema}`
  return a.material ? `/schueler/lektionen/${a.fach}/${a.thema}?material=${a.material}` : `/schueler/lektion/${(a as { lektion: string }).lektion}`
}

/** «bis heute», «bis Fr, 8.1.» (vorbei: «war bis Fr, 8.1.») */
export function auftragBisText(datum: string, heute: Date = new Date()): string {
  const abstand = terminAbstandText(datum, heute)
  if (abstand === 'heute' || abstand === 'morgen') return `bis ${abstand}`
  return `${datum < tagHeute(heute) ? 'war bis' : 'bis'} ${terminDatumText(datum)}`
}

/** Die einzelnen Level, die man für eine Prüfung können soll */
export function pruefungsZiele<T extends PruefungsThema>(themen: T[] | null): { thema: T; stufe: number }[] {
  return (themen ?? []).flatMap((thema) => Array.from({ length: thema.bis ?? 0 }, (_, i) => ({ thema, stufe: i + 1 })))
}

/** Pro Auftrag die Kinder, die ihn geschafft haben */
export async function hubAuftraegeStandLaden(klasseId: string): Promise<Map<string, Set<string>>> {
  const { data, error } = await supabase().rpc('hub_auftraege_stand', { p_klasse: klasseId })
  if (error) throw new Error(meldung(error))
  const pro = new Map<string, Set<string>>()
  for (const z of data as { eintrag_id: string; schueler_id: string }[]) pro.set(z.eintrag_id, (pro.get(z.eintrag_id) ?? new Set()).add(z.schueler_id))
  return pro
}

/** Alle Beiträge einer Klasse */
export async function hubBeitraegeLaden(klasseId: string): Promise<AktuellesEintrag[]> {
  const { data, error } = await supabase().from('klassen_aktuelles').select(SPALTEN).eq('klasse_id', klasseId)
  if (error) throw new Error(meldung(error))
  return (data as Zeile[]).map(zuEintrag)
}

/** Antworten der Schüler auf die Beiträge: Bestätigungen und Umfrage-Wahl */
export async function hubAntwortenLaden(eintragIds: string[]): Promise<{ eintragId: string; schuelerId: string; wahl: number | null }[]> {
  if (!eintragIds.length) return []
  const { data, error } = await supabase().from('aktuelles_antworten').select('eintrag_id, schueler_id, wahl').in('eintrag_id', eintragIds)
  if (error) throw new Error(meldung(error))
  return (data as { eintrag_id: string; schueler_id: string; wahl: number | null }[]).map((z) => ({ eintragId: z.eintrag_id, schuelerId: z.schueler_id, wahl: z.wahl }))
}

/** Ein neuer Beitrag, für eine oder mehrere Klassen (Empfänger nur bei genau einer) */
export async function hubAktuellesErstellen(klasseIds: string[], daten: AktuellesEingabe): Promise<void> {
  pruefe(daten)
  if (!klasseIds.length) throw new Error('Bitte wähle mindestens eine Klasse.')
  const spalten = zuSpalten(klasseIds.length > 1 ? { ...daten, empfaenger: null } : daten)
  const { error } = await supabase().from('klassen_aktuelles').insert(klasseIds.map((klasse_id) => ({ klasse_id, art: daten.art, ...spalten })))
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

/** Themen der eingeschalteten Kurse, für «Das kannst du üben» */
export async function hubPruefungsThemenLaden(klasseId: string): Promise<(PruefungsThema & { kurs: string })[]> {
  const [schalter, eigene] = await Promise.all([hubKlassenKurseLaden(klasseId), hubKurseLaden().catch(() => [])])
  const gruppen: Promise<(PruefungsThema & { kurs: string })[]>[] = []
  for (const g of GRUNDKURSE.filter((g) => schalter.grundkurse.includes(g.id))) {
    gruppen.push(
      Promise.all([api.getThemen(g.id).catch(() => []), hubEigeneGrundkursThemen(g.id as GrundkursId).catch(() => [])]).then(([fest, selbst]) =>
        [...fest.filter((t) => aufgabenPool.some((a) => a.themaId === t.id)), ...selbst.filter((t) => t.anzahlAufgaben > 0)].map((t) => ({ fach: g.id, thema: t.id, name: t.name, kurs: g.name })),
      ),
    )
  }
  for (const k of eigene.filter((k) => schalter.kurse.includes(k.id))) {
    gruppen.push(hubThemenLaden(k.id).then((t) => t.map((x) => ({ fach: k.id, thema: x.id, name: x.name, kurs: k.name }))).catch(() => []))
  }
  return (await Promise.all(gruppen)).flat()
}

type KindZeile = Omit<Zeile, 'themen'> & { klasse: string; gesehen: boolean; bestaetigt: boolean; wahl: number | null; themen: PruefungsStand[] | null }

function zuKindBeitrag(z: KindZeile): AktuellesFuerKind {
  return {
    id: z.id, art: z.art, text: z.text, datum: z.datum, fachName: z.fach_name, fachFarbe: z.fach_farbe, erstelltAm: z.erstellt_am,
    klasse: z.klasse, gesehen: z.gesehen, angeheftet: z.angeheftet === true, bestaetigen: z.bestaetigen === true, bestaetigt: z.bestaetigt,
    optionen: z.optionen ?? null, wahl: z.wahl, /* Ist ein Thema bei Sidequests ausgeschaltet, kann das Kind es dort nicht üben */
    themen: z.themen?.filter((t) => !fuerKindAusgeblendet(ECHTES_KIND_ID, t.thema)).map((t) => ({ ...t, max: themaMaxStufe(t.thema, t.max) })) ?? null,
  }
}

/* «Als Schüler ansehen»: die Beiträge kommen aus der Momentaufnahme, gespeichert wird nichts */
let ansichtBeitraege: AktuellesFuerKind[] | null = null
export function ansichtBeitraegeSetzen(zeilen: unknown[] | null) {
  ansichtBeitraege = zeilen ? (zeilen as KindZeile[]).map(zuKindBeitrag) : null
}

/* «Als Schüler ansehen»: die Aufträge dieses Kindes */
let ansichtAuftraegeVon: string | null = null
export function ansichtAuftraegeSetzen(schuelerId: string | null) {
  ansichtAuftraegeVon = schuelerId
}
/** Für das Kind: seine offenen Aufträge, der nächste zuerst */
export async function kindAuftraege(): Promise<AuftragFuerKind[]> {
  const { data, error } = ansichtAuftraegeVon
    ? await supabase().rpc('hub_ansicht_auftraege', { p_schueler: ansichtAuftraegeVon })
    : await supabase().rpc('hub_kind_auftraege')
  if (error) throw new Error(meldung(error))
  return data as AuftragFuerKind[]
}

/** Für das Kind: die sichtbaren Beiträge aller seiner Klassen */
export async function kindAktuelles(): Promise<AktuellesFuerKind[]> {
  if (ansichtBeitraege) return ansichtBeitraege
  const { data, error } = await supabase().rpc('hub_kind_beitraege')
  if (error) throw new Error(meldung(error))
  return (data as KindZeile[]).map(zuKindBeitrag)
}

/** Bestätigen («gelesen») oder bei einer Umfrage wählen */
export async function kindAntworten(eintragId: string, wahl: number | null = null): Promise<void> {
  if (ansichtBeitraege) return
  const { error } = await supabase().rpc('hub_kind_antworten', { p_eintrag: eintragId, p_wahl: wahl })
  if (error) throw new Error(meldung(error))
}

/** Das Kind hat diese Einträge gesehen: die Datenbank merkt es sich für alle seine Geräte */
export async function kindAktuellesGesehen(ids: string[]): Promise<void> {
  if (ansichtBeitraege) return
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
