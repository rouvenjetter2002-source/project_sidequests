/*
  «Schlussprojekt» im eigenen Kurs einer Lehrperson: Blätter der Kinder, Freigaben und Beurteilung.
  Wer es sieht, entscheidet die Datenbank (supabase/migrations/20270226_schlussprojekt.sql).
  Die Texte der Seiten stehen in schlussprojektTexte.ts.
*/
import { supabase } from './supabase'
import type { KursFarbWert } from './hubKurse'
import { KRITERIEN, KRITERIUM_FEHLT, PRODUKTE, PROJEKTTAGE, PLATZ, BUDGET, type KriteriumId } from './schlussprojektTexte'

export * from './schlussprojektTexte'

export type ProjektBlattArt = 'lehrausgang' | 'abrechnung' | 'anmeldung' | 'standort1' | 'standort2' | 'praesentation' | 'ausstellung'
export type ProjektStand = 'entwurf' | 'eingereicht' | 'genehmigt' | 'zurueck'
export interface ProjektBlatt { daten: Record<string, unknown>; stand: ProjektStand; rueckmeldung: string; kriterium: string }
export type ProjektBlaetter = Partial<Record<ProjektBlattArt, ProjektBlatt>>
export type ProjektPunkte = Partial<Record<KriteriumId, number>>
export interface ProjektKurs { id: string; name: string; farbe: KursFarbWert }
export interface ProjektBeurteilung { punkte: ProjektPunkte; rueckmeldung: string }
export interface MeinProjekt { kurs: ProjektKurs; name: string; klasse: string; standort1: boolean; standort2: boolean; blaetter: ProjektBlaetter; beurteilung: ProjektBeurteilung | null }
export interface ProjektPerson { id: string; name: string; klasse: string; test: boolean; blaetter: ProjektBlaetter; beurteilung: (ProjektBeurteilung & { freigegeben: boolean }) | null }
export interface ProjektHub { kurs: ProjektKurs; schuelerAn: boolean; standort1: boolean; standort2: boolean; personen: ProjektPerson[] }

/* ---------- Datenbank ---------- */
const MELDUNGEN: Record<string, string> = {
  kein_zugang: 'Diese Seite ist im Moment nicht offen.',
  gesperrt: 'Dieses Blatt kannst du im Moment nicht ändern. Lade die Seite neu.',
  unvollstaendig: 'Es fehlt noch etwas.',
  veraltet: 'Der Stand hat sich geändert. Lade die Seite neu.',
}
async function ruf<T>(name: string, werte?: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase().rpc(name, werte)
  if (error) {
    const bekannt = Object.keys(MELDUNGEN).find((m) => error.message.includes(m))
    throw new Error(bekannt ? MELDUNGEN[bekannt] : 'Das hat nicht geklappt. Prüfe dein Internet und versuche es nochmals.')
  }
  return data as T
}
/** In welchen Kursen sehe ich das Schlussprojekt? (Lehrperson: im eigenen Kurs. Kinder: sobald es für sie offen ist.) */
export const projektKurse = async () => (await ruf<ProjektKurs[] | null>('projekt_kurse')) ?? []
const istKennung = (id: string) => /^[0-9a-f-]{36}$/i.test(id)
export const projektMeins = async (kursId: string) => (istKennung(kursId) ? ruf<MeinProjekt | null>('projekt_meins', { p_kurs: kursId }) : null)
export const projektSpeichern = (kursId: string, art: ProjektBlattArt, daten: Record<string, unknown>, einreichen = false) =>
  ruf<void>('projekt_speichern', { p_kurs: kursId, p_art: art, p_daten: daten, p_einreichen: einreichen })
export const projektHub = async (kursId: string) => (istKennung(kursId) ? ruf<ProjektHub | null>('projekt_hub', { p_kurs: kursId }) : null)
export const projektSchalten = (kursId: string, was: 'schueler' | 'standort1' | 'standort2', an: boolean) => ruf<void>('projekt_schalten', { p_kurs: kursId, p_was: was, p_an: an })
export const projektEntscheiden = (kursId: string, person: string, art: ProjektBlattArt, stand: Exclude<ProjektStand, 'entwurf'>, rueckmeldung = '', kriterium = '') =>
  ruf<void>('projekt_entscheiden', { p_kurs: kursId, p_person: person, p_art: art, p_stand: stand, p_rueckmeldung: rueckmeldung, p_kriterium: kriterium })
export const projektBeurteilen = (kursId: string, person: string, punkte: ProjektPunkte, rueckmeldung: string, freigeben: boolean) =>
  ruf<void>('projekt_beurteilen', { p_kurs: kursId, p_person: person, p_punkte: punkte, p_rueckmeldung: rueckmeldung, p_freigeben: freigeben })

/* ---------- Werte aus einem Blatt lesen ---------- */
export const blattText = (b: ProjektBlatt | undefined, feld: string): string => { const w = b?.daten[feld]; return typeof w === 'string' ? w : '' }
export const blattWahl = (b: ProjektBlatt | undefined): string[] => { const w = b?.daten.wahl; return Array.isArray(w) ? w.filter((x): x is string => typeof x === 'string') : [] }

/* ---------- Auswahl im Planungsblatt ---------- */
/** Tippt man etwas an, geht es an oder aus. «1 Tisch» und «2 Tische» gehen nie zusammen, die zwei Antworten beim Platzbedarf auch nicht. */
export function wahlTippen(wahl: string[], text: string): string[] {
  if (wahl.includes(text)) return wahl.filter((x) => x !== text)
  const gruppe = (x: string) => (PLATZ.includes(x) ? 'platz' : /^\d/.test(x) ? x.slice(2, 7) : x)
  return [...wahl.filter((x) => gruppe(x) !== gruppe(text)), text]
}

/* ---------- Projektanmeldung: Satzanfänge und Prüfen ---------- */
export type SatzFeld = 'kurz' | 'ziel' | 'risiken'
const satzStamm = (t: string) => t.replace('…', '').trim()
export function satzanfaenge(produkt: string, feld: SatzFeld): string[] {
  if (feld === 'risiken') return ['Ich weiss noch nicht, wie …', 'Schwierig wird vielleicht …', 'Hilfe bekomme ich von …']
  return (PRODUKTE[produkt] ?? PRODUKTE['Etwas anderes']!)[feld]
}
const zeilen = (text: string) => text.split('\n').filter((x) => x.trim())
const istOffen = (vorschlaege: string[], zeile: string) => vorschlaege.some((t) => t.includes('…') && zeile.trim() === satzStamm(t))
/** Nur Vorschläge zeigen, die noch nicht im Feld stehen */
export const freieSaetze = (vorschlaege: string[], text: string) => vorschlaege.filter((t) => !zeilen(text).some((x) => x.startsWith(satzStamm(t))))
/** Satzanfang auf einer neuen Zeile einfügen. Steht zuletzt ein angefangener Satz, wird er ersetzt. */
export function satzEinfuegen(vorschlaege: string[], text: string, satz: string): string {
  const z = zeilen(text)
  if (z.length && istOffen(vorschlaege, z[z.length - 1]!)) z.pop()
  return [...z, satzStamm(satz) + (satz.includes('…') ? ' ' : '')].join('\n')
}
const ANMELDUNG_FELDER = { art: 'Was machst du?', titel: 'Projekttitel', kurz: 'Kurzbeschrieb', ziel: 'Projektziel', schritte: 'Arbeitsschritte', risiken: 'Risiken und Unsicherheiten' }
/** Was fehlt noch, bevor die Anmeldung eingereicht werden kann? Leer = alles gut. */
export function anmeldungFehlt(d: Record<string, unknown>): string {
  const wert = (n: string) => (typeof d[n] === 'string' ? (d[n] as string) : '')
  const leer = Object.entries(ANMELDUNG_FELDER).filter(([n]) => !wert(n).trim()).map(([, t]) => t)
  if (leer.length) return `Es fehlt noch: ${leer.join(', ')}.`
  const halb = (['kurz', 'ziel', 'risiken'] as const).filter((n) => zeilen(wert(n)).some((z) => istOffen(satzanfaenge(wert('art'), n), z))).map((n) => ANMELDUNG_FELDER[n])
  if (halb.length) return `Schreib den Satz noch fertig: ${halb.join(', ')}.`
  return d.einverstanden === true ? '' : 'Setze noch das Häkchen bei der Lernvereinbarung.'
}
export const STANDORT_FELDER = { getan: 'Daran habe ich gearbeitet', gut: 'Das ist mir gut gelungen', schwer: 'Das war schwierig', next: 'Meine nächsten Schritte' }
export function standortFehlt(d: Record<string, unknown>): string {
  const leer = Object.entries(STANDORT_FELDER).filter(([n]) => typeof d[n] !== 'string' || !(d[n] as string).trim()).map(([, t]) => t)
  return leer.length ? `Es fehlt noch: ${leer.join(', ')}.` : ''
}

/* ---------- Blatt zum Lesen (Papier) ---------- */
export interface PapierTeil { titel: string; text: string }
export function anmeldungPapier(b: ProjektBlatt, regeln?: string[]): PapierTeil[] {
  const mofa = blattText(b, 'art') === 'Mofa'
  return [
    { titel: 'Kurzbeschrieb', text: blattText(b, 'kurz') },
    { titel: 'Projektziel', text: blattText(b, 'ziel') },
    ...(b.stand === 'genehmigt' && b.kriterium ? [{ titel: 'Kriterium der Lehrperson', text: b.kriterium }] : []),
    { titel: 'Arbeitsschritte', text: blattText(b, 'schritte') },
    { titel: 'Risiken und Unsicherheiten', text: blattText(b, 'risiken') },
    { titel: 'Lernvereinbarung', text: regeln ? regeln.map((x) => `• ${x}`).join('\n') : `Gelesen und einverstanden${mofa ? ', mit den Regeln zum Mofa' : ''}` },
  ]
}
export const standortPapier = (b: ProjektBlatt): PapierTeil[] => [
  ...Object.entries(STANDORT_FELDER).map(([n, titel]) => ({ titel, text: blattText(b, n) })),
  { titel: 'Fragen und Wünsche', text: blattText(b, 'frage').trim() || 'Keine' },
]

/* ---------- Kriterienraster ---------- */
export interface RasterZeile { id: KriteriumId; titel: string; doppelt: boolean; text: string }
/** Die zwei persönlichen Kriterien kommen aus der genehmigten Projektanmeldung. vorname: für den Lehrer-Hub («Kriterium von Lea»). */
export function rasterFuerBlatt(anmeldung: ProjektBlatt | undefined, vorname = ''): { titel: string; zeilen: RasterZeile[] }[] {
  const ok = anmeldung?.stand === 'genehmigt'
  return KRITERIEN.map((g) => ({
    titel: g.titel,
    zeilen: g.zeilen.map((z) => ({
      id: z.id, doppelt: g.doppelt,
      titel: z.id === 'ziel' && vorname ? `Kriterium von ${vorname}` : z.titel,
      text: z.id === 'ziel' ? (ok && blattText(anmeldung, 'ziel').trim()) || KRITERIUM_FEHLT : z.id === 'lehrperson' ? (ok && anmeldung.kriterium) || KRITERIUM_FEHLT : z.text,
    })),
  }))
}
export const KRITERIEN_ANZAHL = KRITERIEN.reduce((a, g) => a + g.zeilen.length, 0)
export const RASTER_MAX = KRITERIEN.reduce((a, g) => a + g.zeilen.length * 4 * (g.doppelt ? 2 : 1), 0)
export const punkteTotal = (p: ProjektPunkte) => KRITERIEN.reduce((a, g) => a + g.zeilen.reduce((b, z) => b + (p[z.id] ?? 0) * (g.doppelt ? 2 : 1), 0), 0)
export const punkteAnzahl = (p: ProjektPunkte) => KRITERIEN.flatMap((g) => g.zeilen).filter((z) => p[z.id] !== undefined).length

/* ---------- Lehrausgang: immer der nächste Donnerstag, für den die Frist noch läuft ---------- */
const TAGE = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag']
const MONATE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember']
export const datumLang = (d: Date) => `${TAGE[d.getDay()]}, ${d.getDate()}. ${MONATE[d.getMonth()]}`
/** null: Es gibt keinen Donnerstag mehr, für den man sich noch anmelden kann */
export function naechsterLehrausgang(jetzt: Date): { tag: Date; mittwoch: Date; frist: Date } | null {
  for (const [j, m, t] of PROJEKTTAGE) {
    const frist = new Date(j, m - 1, t - 3, 12)
    if (frist > jetzt) return { tag: new Date(j, m - 1, t), mittwoch: new Date(j, m - 1, t - 1), frist }
  }
  return null
}

/* ---------- Abrechnung ---------- */
export interface Beleg { artikel: string; betrag: string }
export function belegeAus(d: Record<string, unknown> | undefined): Beleg[] {
  const roh = Array.isArray(d?.belege) ? (d.belege as Partial<Beleg>[]) : []
  const l = roh.slice(0, 12).map((x) => ({ artikel: String(x?.artikel ?? ''), betrag: String(x?.betrag ?? '') }))
  while (l.length < 4) l.push({ artikel: '', betrag: '' })
  return l
}
/** Betrag in Rappen. Punkt und Komma gehen beide. null = kein gültiger Betrag. */
export function rappen(text: string): number | null {
  const t = text.trim()
  if (t === '') return 0
  if (!/^\d{1,5}([.,]\d{1,2})?$/.test(t)) return null
  return Math.round(Number(t.replace(',', '.')) * 100)
}
export function abrechnung(belege: Beleg[]): { summe: number; rest: number } | null {
  const b = belege.map((x) => rappen(x.betrag))
  if (b.includes(null)) return null
  const summe = (b as number[]).reduce((x, y) => x + y, 0)
  return { summe, rest: BUDGET * 100 - summe }
}
export const franken = (r: number) => (r / 100).toFixed(2)
