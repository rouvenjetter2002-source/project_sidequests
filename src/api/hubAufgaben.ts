/* Neuer Lehrer-Hub: Themen und Aufgaben in eigenen Kursen (Supabase). Zuerst die Aufgabenart «Auswahl». */
import type { EigeneAufgabeZeile } from './eigeneAufgabe'
import { supabase } from './supabase'
import { bildAltFehler, type HubBild } from './hubBilder'
import { istNeueArt, leererNeuEntwurf, neuAusDb, neuFehler, neuKopie, neuZuDb, type Fehler, type NeuEntwurf, type NeueArtId } from './arten'
import { EINHEIT_MAX, FEHLER_ZAHLEN_MAX, FEHLERTEXT_MAX, liesZahl, toleranzFehler, zahlFeldFehler, zahlText } from './zahlEingabe'
import type { Stufe } from './types'
import type { IconName } from '../icons/icons'

/** Alle Aufgabenarten des Editors. «fertig: false» = kommt bald (im Fenster grau). */
export const AUFGABENARTEN = [
  { id: 'auswahl', name: 'Auswahl', text: 'Eine von mehreren Antworten ist richtig.', icon: 'art-auswahl', fertig: true },
  { id: 'stimmt', name: 'Stimmt / Stimmt nicht', text: 'Die Schüler entscheiden, ob eine Aussage stimmt.', icon: 'art-stimmt', fertig: true },
  { id: 'zahl', name: 'Zahl eingeben', text: 'Die Schüler tippen eine Zahl ein.', icon: 'art-zahl', fertig: true },
  { id: 'wort', name: 'Wort eingeben', text: 'Die Schüler tippen ein Wort ein.', icon: 'art-wort', fertig: true },
  { id: 'mehrfach', name: 'Mehrfachauswahl', text: 'Mehrere Antworten können richtig sein.', icon: 'art-mehrfach', fertig: true },
  { id: 'luecken', name: 'Lückentext', text: 'Die Schüler füllen Lücken in einem Text.', icon: 'art-luecken', fertig: true },
  { id: 'verbinden', name: 'Verbinden', text: 'Die Schüler verbinden, was zusammengehört.', icon: 'art-verbinden', fertig: true },
  { id: 'reihenfolge', name: 'Reihenfolge', text: 'Die Schüler bringen Dinge in die richtige Reihenfolge.', icon: 'art-reihenfolge', fertig: true },
  { id: 'gruppen', name: 'In Gruppen sortieren', text: 'Die Schüler ordnen Dinge den richtigen Gruppen zu.', icon: 'art-gruppen', fertig: true },
  { id: 'bildstelle', name: 'Stelle im Bild', text: 'Die Schüler tippen auf die richtige Stelle in einem Bild.', icon: 'art-bildstelle', fertig: true },
  { id: 'zahlenstrahl', name: 'Zahlenstrahl', text: 'Die Schüler setzen eine Zahl auf den Zahlenstrahl.', icon: 'art-zahlenstrahl', fertig: true },
] as const satisfies readonly { id: string; name: string; text: string; icon: IconName; fertig: boolean }[]

export type AufgabenArtId = (typeof AUFGABENARTEN)[number]['id']

export function artName(id: string): string {
  return AUFGABENARTEN.find((a) => a.id === id)?.name ?? id
}

export interface HubThema {
  id: string
  kursId: string
  name: string
  reihenfolge: number
  anzahlAufgaben: number
  anzahlMaterialien: number
}

/** Aufgabe «Auswahl» (eine von 2 bis 6 Antworten ist richtig) oder «Stimmt / Stimmt nicht» (zwei feste Antworten) */
export interface HubAufgabe {
  id: string
  themaId: string
  art: 'auswahl' | 'stimmt' | 'zahl' | NeueArtId
  stufe: Stufe
  /** Bei «Stimmt / Stimmt nicht»: die Aussage */
  frage: string
  /** Bei «Stimmt / Stimmt nicht» fest: «Stimmt» und «Stimmt nicht» */
  antworten: string[]
  /** Nummer der richtigen Antwort, 0 beginnend */
  richtig: number
  mischen: boolean
  /** Nur «Stimmt / Stimmt nicht»: stimmt die Aussage? (null = noch nicht gewählt) */
  stimmt: boolean | null
  /** Nur die 8 weiteren Arten (Wort, Mehrfachauswahl, …): ihre Felder, siehe arten.ts */
  neu: NeuEntwurf | null
  /** Nur «Zahl eingeben» (als Text, so wie die Lehrperson es tippt): die richtige Zahl */
  zahlWert: string
  /** Einheit hinter dem Eingabefeld, zum Beispiel «cm» (darf leer sein) */
  zahlEinheit: string
  /** «Ungefähr reicht»: so weit daneben ist noch richtig (leer = genau) */
  zahlToleranz: string
  /** Typische falsche Zahlen mit eigener Rückmeldung (höchstens 3) */
  zahlFehler: { wert: string; text: string }[]
  hinweise: string[]
  erklaerung: string
  /** Bild zur Frage (freiwillig) */
  bild: HubBild | null
  /** Bild zur Erklärung (freiwillig) */
  erklaerungBild: HubBild | null
}

/** Was im Formular bearbeitet wird (ohne Kennung) */
export type AufgabenEntwurf = Omit<HubAufgabe, 'id' | 'themaId'>

export const THEMENNAME_MAX = 40
export const FRAGE_MAX = 300
export const ANTWORT_MAX = 150
export const HINWEIS_MAX = 200
export const ERKLAERUNG_MAX = 600
export const ANTWORTEN_MIN = 2
export const ANTWORTEN_MAX = 6
export const HINWEISE_MAX = 3

/** Die zwei festen Antworten bei «Stimmt / Stimmt nicht» */
export const STIMMT_ANTWORTEN = ['Stimmt', 'Stimmt nicht']

export function leererEntwurf(art: HubAufgabe['art'] = 'auswahl'): AufgabenEntwurf {
  const gemeinsam = { stufe: 1 as Stufe, frage: '', hinweise: [], erklaerung: '', bild: null, erklaerungBild: null, stimmt: null, neu: null, ...keineZahl() }
  if (istNeueArt(art)) return { ...gemeinsam, art, antworten: [], richtig: 0, mischen: false, neu: leererNeuEntwurf(art) }
  if (art === 'stimmt') return { ...gemeinsam, art, antworten: [...STIMMT_ANTWORTEN], richtig: 0, mischen: false }
  if (art === 'zahl') return { ...gemeinsam, art, antworten: [], richtig: 0, mischen: false }
  return { ...gemeinsam, art, antworten: ['', ''], richtig: 0, mischen: true }
}

/** Leere Felder für «Zahl eingeben» (bei den anderen Arten ungenutzt) */
function keineZahl(): Pick<AufgabenEntwurf, 'zahlWert' | 'zahlEinheit' | 'zahlToleranz' | 'zahlFehler'> {
  return { zahlWert: '', zahlEinheit: '', zahlToleranz: '', zahlFehler: [] }
}

/** Nummer der richtigen Antwort einer «Stimmt / Stimmt nicht»-Aufgabe (0 = «Stimmt») */
export function stimmtRichtig(stimmt: boolean | null): number {
  return stimmt === false ? 1 : 0
}

/** Unabhängige Kopie eines Entwurfs. Klappt auch mit Vue-Daten (structuredClone kann diese nicht kopieren). */
export function entwurfKopie(e: AufgabenEntwurf): AufgabenEntwurf {
  return {
    ...e,
    antworten: [...e.antworten],
    hinweise: [...e.hinweise],
    zahlFehler: e.zahlFehler.map((f) => ({ ...f })),
    neu: e.neu ? neuKopie(e.neu) : null,
    bild: e.bild ? { ...e.bild } : null,
    erklaerungBild: e.erklaerungBild ? { ...e.erklaerungBild } : null,
  }
}

export function themennameFehler(name: string): string | null {
  const n = name.trim().replace(/\s+/g, ' ')
  if (n.length === 0) return 'Bitte gib einen Namen ein.'
  if (n.length > THEMENNAME_MAX) return `Der Name darf höchstens ${THEMENNAME_MAX} Zeichen haben.`
  return null
}

/** Fehler im Formular, pro Feld. Leer = alles in Ordnung. */
export interface EntwurfFehler {
  frage?: string
  /** Bei «Stimmt / Stimmt nicht»: es ist nicht gewählt, ob die Aussage stimmt */
  stimmt?: string
  /** Die 8 weiteren Arten: Fehler pro Feld (Schlüssel siehe arten.ts) */
  neu?: Fehler
  /** «Zahl eingeben»: Fehler bei der richtigen Zahl, der Einheit, «ungefähr reicht» */
  zahlWert?: string
  zahlEinheit?: string
  zahlToleranz?: string
  /** Fehler bei einzelnen typischen Fehlern (gleiche Nummer wie der Eintrag) */
  zahlFehler?: Record<number, string>
  antworten?: string
  /** Fehler bei einzelnen Antworten (gleiche Nummer wie die Antwort) */
  antwort?: Record<number, string>
  hinweise?: string
  erklaerung?: string
  /** Beschreibung zum Bild der Frage fehlt oder ist zu lang */
  bild?: string
  erklaerungBild?: string
}

const sauber = (t: string) => t.trim().replace(/\s+/g, ' ')

export function entwurfFehler(e: AufgabenEntwurf): EntwurfFehler {
  const f: EntwurfFehler = {}
  const frage = sauber(e.frage)
  const ist = e.art === 'stimmt' ? 'Aussage' : 'Frage'
  if (!frage) f.frage = `Bitte schreibe eine ${ist}.`
  else if (frage.length > FRAGE_MAX) f.frage = `Die ${ist} darf höchstens ${FRAGE_MAX} Zeichen haben.`

  if (e.art === 'stimmt') {
    if (e.stimmt === null) f.stimmt = 'Bitte wähle, ob die Aussage stimmt oder nicht.'
  } else if (istNeueArt(e.art)) {
    const nf = e.neu ? neuFehler(e.neu) : { art: 'Die Felder fehlen.' }
    if (Object.keys(nf).length) f.neu = nf
  } else if (e.art === 'zahl') {
    const wert = zahlFeldFehler(e.zahlWert)
    if (wert) f.zahlWert = wert
    if (sauber(e.zahlEinheit).length > EINHEIT_MAX) f.zahlEinheit = `Höchstens ${EINHEIT_MAX} Zeichen.`
    const toleranz = toleranzFehler(e.zahlToleranz)
    if (toleranz) f.zahlToleranz = toleranz
    const richtigeZahl = liesZahl(e.zahlWert)
    const gesehen = new Set<number>()
    const proZeile: Record<number, string> = {}
    e.zahlFehler.forEach((z, i) => {
      const zahlFehler = zahlFeldFehler(z.wert)
      const zahl = liesZahl(z.wert)
      const text = sauber(z.text)
      if (zahlFehler) proZeile[i] = zahlFehler
      else if (zahl === richtigeZahl) proZeile[i] = 'Das ist die richtige Zahl. Hier gehört eine falsche Zahl hin.'
      else if (zahl !== null && gesehen.has(zahl)) proZeile[i] = 'Diese Zahl gibt es schon.'
      else if (!text) proZeile[i] = 'Bitte schreibe einen Satz dazu.'
      else if (text.length > FEHLERTEXT_MAX) proZeile[i] = `Höchstens ${FEHLERTEXT_MAX} Zeichen.`
      if (zahl !== null) gesehen.add(zahl)
    })
    if (e.zahlFehler.length > FEHLER_ZAHLEN_MAX) proZeile[FEHLER_ZAHLEN_MAX] = `Höchstens ${FEHLER_ZAHLEN_MAX} typische Fehler.`
    if (Object.keys(proZeile).length) f.zahlFehler = proZeile
  } else if (e.antworten.length < ANTWORTEN_MIN) f.antworten = `Es braucht mindestens ${ANTWORTEN_MIN} Antworten.`
  else if (e.antworten.length > ANTWORTEN_MAX) f.antworten = `Es gibt höchstens ${ANTWORTEN_MAX} Antworten.`
  else if (e.richtig < 0 || e.richtig >= e.antworten.length) f.antworten = 'Markiere die richtige Antwort.'

  const einzel: Record<number, string> = {}
  const gesehen = new Map<string, number>()
  /* Bei «Stimmt / Stimmt nicht» sind die Antworten fest */
  ;(e.art === 'auswahl' ? e.antworten : []).forEach((roh, i) => {
    const a = sauber(roh)
    if (!a) einzel[i] = 'Diese Antwort ist leer.'
    else if (a.length > ANTWORT_MAX) einzel[i] = `Höchstens ${ANTWORT_MAX} Zeichen.`
    else {
      const schluessel = a.toLocaleLowerCase('de-CH')
      if (gesehen.has(schluessel)) einzel[i] = 'Diese Antwort gibt es schon.'
      else gesehen.set(schluessel, i)
    }
  })
  if (Object.keys(einzel).length) f.antwort = einzel

  if (e.hinweise.length > HINWEISE_MAX) f.hinweise = `Höchstens ${HINWEISE_MAX} Hinweise.`
  else if (e.hinweise.some((h) => !sauber(h))) f.hinweise = 'Ein Hinweis ist leer. Fülle ihn aus oder lösche ihn.'
  else if (e.hinweise.some((h) => sauber(h).length > HINWEIS_MAX)) f.hinweise = `Ein Hinweis hat mehr als ${HINWEIS_MAX} Zeichen.`

  const erklaerung = sauber(e.erklaerung)
  if (!erklaerung) f.erklaerung = 'Bitte schreibe eine Erklärung. Sie erscheint, wenn ein Schüler falsch antwortet.'
  else if (erklaerung.length > ERKLAERUNG_MAX) f.erklaerung = `Die Erklärung darf höchstens ${ERKLAERUNG_MAX} Zeichen haben.`

  const bild = e.bild ? bildAltFehler(e.bild.alt) : e.art === 'bildstelle' ? 'Für diese Art braucht es ein Bild.' : undefined
  if (bild) f.bild = bild
  const erklaerungBild = e.erklaerungBild && bildAltFehler(e.erklaerungBild.alt)
  if (erklaerungBild) f.erklaerungBild = erklaerungBild
  return f
}

export function entwurfGueltig(e: AufgabenEntwurf): boolean {
  return Object.keys(entwurfFehler(e)).length === 0
}

/** Antwort entfernen: die Markierung «richtig» wandert mit */
export function antwortEntfernen(e: AufgabenEntwurf, i: number): AufgabenEntwurf {
  if (e.antworten.length <= ANTWORTEN_MIN) return e
  const antworten = e.antworten.filter((_, j) => j !== i)
  let richtig = e.richtig
  if (i === e.richtig) richtig = 0
  else if (i < e.richtig) richtig = e.richtig - 1
  return { ...e, antworten, richtig }
}

/** Eintrag in einer Liste um eine Stelle nach oben (-1) oder unten (+1) schieben */
export function verschieben<T>(liste: T[], i: number, richtung: -1 | 1): T[] {
  const j = i + richtung
  if (j < 0 || j >= liste.length) return liste
  const neu = [...liste]
  ;[neu[i], neu[j]] = [neu[j] as T, neu[i] as T]
  return neu
}

function meldung(fehler: { code?: string; message?: string }): string {
  if (fehler.code === '23505') return 'In diesem Kurs gibt es schon ein Thema mit diesem Namen.'
  if (fehler.code === '23514') return 'Etwas an der Aufgabe passt nicht. Bitte prüfe alle Felder.'
  if (/fetch/i.test(fehler.message ?? '')) return 'Keine Verbindung. Bitte prüfe das Internet und versuche es nochmals.'
  return 'Etwas hat nicht geklappt. Bitte versuche es nochmals.'
}

/* ---------- Themen ---------- */

interface ThemaZeile {
  id: string
  kurs_id: string
  name: string
  reihenfolge: number
  aufgaben?: { count: number }[]
  materialien?: { count: number }[]
}

const THEMA_SPALTEN = 'id, kurs_id, name, reihenfolge, aufgaben(count), materialien(count)'

function zuThema(z: ThemaZeile): HubThema {
  return { id: z.id, kursId: z.kurs_id, name: z.name, reihenfolge: z.reihenfolge, anzahlAufgaben: z.aufgaben?.[0]?.count ?? 0, anzahlMaterialien: z.materialien?.[0]?.count ?? 0 }
}

export async function hubThemenLaden(kursId: string): Promise<HubThema[]> {
  const { data, error } = await supabase()
    .from('themen')
    .select(THEMA_SPALTEN)
    .eq('kurs_id', kursId)
    .order('reihenfolge')
    .order('erstellt_am')
  if (error) throw new Error(meldung(error))
  return (data as ThemaZeile[]).map(zuThema)
}

export async function hubThemaLaden(id: string): Promise<HubThema | null> {
  const { data, error } = await supabase().from('themen').select(THEMA_SPALTEN).eq('id', id).maybeSingle()
  if (error) {
    if (error.code === '22P02') return null
    throw new Error(meldung(error))
  }
  return data ? zuThema(data as ThemaZeile) : null
}

export async function hubThemaErstellen(kursId: string, name: string, reihenfolge: number): Promise<void> {
  const fehler = themennameFehler(name)
  if (fehler) throw new Error(fehler)
  const { error } = await supabase().from('themen').insert({ kurs_id: kursId, name: sauber(name), reihenfolge })
  if (error) throw new Error(meldung(error))
}

export async function hubThemaUmbenennen(id: string, name: string): Promise<void> {
  const fehler = themennameFehler(name)
  if (fehler) throw new Error(fehler)
  const { error } = await supabase().from('themen').update({ name: sauber(name) }).eq('id', id)
  if (error) throw new Error(meldung(error))
}

export async function hubThemaLoeschen(id: string): Promise<void> {
  /* Landet mit seinen Aufgaben im Papierkorb */
  const { error } = await supabase().rpc('hub_in_papierkorb', { p_art: 'thema', p_id: id })
  if (error) throw new Error(meldung(error))
}

/** Neue Reihenfolge speichern (Kennungen in der gewünschten Reihenfolge) */
export async function hubThemenOrdnen(ids: string[]): Promise<void> {
  const ergebnisse = await Promise.all(ids.map((id, i) => supabase().from('themen').update({ reihenfolge: i }).eq('id', id)))
  const fehler = ergebnisse.find((r) => r.error)?.error
  if (fehler) throw new Error(meldung(fehler))
}

/* ---------- Aufgaben ---------- */

interface AufgabeZeile {
  id: string
  thema_id: string
  art: 'auswahl' | 'stimmt' | 'zahl' | NeueArtId
  stufe: number
  frage: string
  inhalt: {
    antworten?: string[]
    richtig?: number
    mischen?: boolean
    stimmt?: boolean
    wert?: number
    einheit?: string
    toleranz?: number
    fehler?: { wert: number; text: string }[]
  }
  hinweise: string[]
  erklaerung: string
  bild: HubBild | null
  erklaerung_bild: HubBild | null
}

const AUFGABE_SPALTEN = 'id, thema_id, art, stufe, frage, inhalt, hinweise, erklaerung, bild, erklaerung_bild'

function zuAufgabe(z: AufgabeZeile): HubAufgabe {
  if (istNeueArt(z.art)) {
    return {
      id: z.id,
      themaId: z.thema_id,
      art: z.art,
      stufe: z.stufe as Stufe,
      frage: z.frage,
      antworten: [],
      richtig: 0,
      mischen: false,
      stimmt: null,
      neu: neuAusDb(z.art, z.inhalt as unknown),
      ...keineZahl(),
      hinweise: z.hinweise,
      erklaerung: z.erklaerung,
      bild: z.bild,
      erklaerungBild: z.erklaerung_bild,
    }
  }
  if (z.art === 'zahl') {
    return {
      id: z.id,
      themaId: z.thema_id,
      art: 'zahl',
      stufe: z.stufe as Stufe,
      frage: z.frage,
      antworten: [],
      richtig: 0,
      mischen: false,
      stimmt: null,
      neu: null,
      zahlWert: zahlText(z.inhalt.wert ?? 0),
      zahlEinheit: z.inhalt.einheit ?? '',
      zahlToleranz: z.inhalt.toleranz ? zahlText(z.inhalt.toleranz) : '',
      zahlFehler: (z.inhalt.fehler ?? []).map((f) => ({ wert: zahlText(f.wert), text: f.text })),
      hinweise: z.hinweise,
      erklaerung: z.erklaerung,
      bild: z.bild,
      erklaerungBild: z.erklaerung_bild,
    }
  }
  if (z.art === 'stimmt') {
    const stimmt = z.inhalt.stimmt ?? true
    return {
      id: z.id,
      themaId: z.thema_id,
      art: 'stimmt',
      stufe: z.stufe as Stufe,
      frage: z.frage,
      antworten: [...STIMMT_ANTWORTEN],
      richtig: stimmtRichtig(stimmt),
      mischen: false,
      stimmt,
      neu: null,
      ...keineZahl(),
      hinweise: z.hinweise,
      erklaerung: z.erklaerung,
      bild: z.bild,
      erklaerungBild: z.erklaerung_bild,
    }
  }
  return {
    id: z.id,
    themaId: z.thema_id,
    art: z.art,
    stufe: z.stufe as Stufe,
    frage: z.frage,
    antworten: z.inhalt.antworten ?? [],
    richtig: z.inhalt.richtig ?? 0,
    mischen: z.inhalt.mischen ?? true,
    stimmt: null,
    neu: null,
    ...keineZahl(),
    hinweise: z.hinweise,
    erklaerung: z.erklaerung,
    bild: z.bild,
    erklaerungBild: z.erklaerung_bild,
  }
}

function inhaltVon(e: AufgabenEntwurf) {
  if (e.art === 'stimmt') return { stimmt: e.stimmt }
  if (istNeueArt(e.art) && e.neu) return neuZuDb(e.neu)
  if (e.art === 'zahl') {
    return {
      wert: liesZahl(e.zahlWert),
      einheit: sauber(e.zahlEinheit),
      toleranz: liesZahl(e.zahlToleranz) ?? 0,
      fehler: e.zahlFehler.map((f) => ({ wert: liesZahl(f.wert), text: sauber(f.text) })),
    }
  }
  return { antworten: e.antworten.map(sauber), richtig: e.richtig, mischen: e.mischen }
}

function zuZeile(e: AufgabenEntwurf) {
  return {
    art: e.art,
    stufe: e.stufe,
    frage: sauber(e.frage),
    inhalt: inhaltVon(e),
    hinweise: e.hinweise.map(sauber),
    erklaerung: sauber(e.erklaerung),
    bild: e.bild ? { pfad: e.bild.pfad, alt: sauber(e.bild.alt) } : null,
    erklaerung_bild: e.erklaerungBild ? { pfad: e.erklaerungBild.pfad, alt: sauber(e.erklaerungBild.alt) } : null,
  }
}

export async function hubAufgabenLaden(themaId: string): Promise<HubAufgabe[]> {
  const { data, error } = await supabase()
    .from('aufgaben')
    .select(AUFGABE_SPALTEN)
    .eq('thema_id', themaId)
    .order('stufe')
    .order('reihenfolge')
    .order('erstellt_am')
  if (error) throw new Error(meldung(error))
  return (data as AufgabeZeile[]).map(zuAufgabe)
}

/** Neue Aufgabe (ohne id) oder bestehende ändern (mit id) */
export async function quizFrageSpeichern(themaId: string, entwurf: AufgabenEntwurf, id?: string): Promise<string> {
  if (!entwurfGueltig(entwurf)) throw new Error('Prüfe die Frage und die Antworten.')
  const { art, ...felder } = zuZeile(entwurf)
  const tabelle = supabase().from('aufgaben')
  const abfrage = id
    ? tabelle.update(felder).eq('id', id).eq('thema_id', themaId).eq('art', art)
    : tabelle.insert({ ...felder, art, thema_id: themaId })
  const { data, error } = await abfrage.select('id').single()
  if (error) throw new Error(meldung(error))
  return data.id
}

export async function hubAufgabeSpeichern(themaId: string, entwurf: AufgabenEntwurf, id?: string): Promise<void> {
  if (!entwurfGueltig(entwurf)) throw new Error('Bitte prüfe die markierten Felder.')
  const zeile = zuZeile(entwurf)
  /* Die Art einer bestehenden Aufgabe lässt sich nicht ändern */
  const { art: _art, ...ohneArt } = zeile
  const { error } = id
    ? await supabase().from('aufgaben').update(ohneArt).eq('id', id)
    : await supabase().from('aufgaben').insert({ ...zeile, thema_id: themaId })
  if (error) throw new Error(meldung(error))
}

export async function hubAufgabeLoeschen(id: string): Promise<void> {
  /* Landet im Papierkorb */
  const { error } = await supabase().rpc('hub_in_papierkorb', { p_art: 'aufgabe', p_id: id })
  if (error) throw new Error(meldung(error))
}

/** Für die Vorschau im Editor: der Entwurf so, wie er nach dem Speichern in der Datenbank stünde */
export function entwurfAlsZeile(e: AufgabenEntwurf, id: string): EigeneAufgabeZeile {
  const z = zuZeile(e)
  return { id, art: z.art, stufe: z.stufe, frage: z.frage, inhalt: z.inhalt as EigeneAufgabeZeile['inhalt'], hinweise: z.hinweise, erklaerung: z.erklaerung, bild: z.bild, erklaerungBild: z.erklaerung_bild }
}
