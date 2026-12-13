/*
  Aktivität: ein gemeinsamer Verlauf (Solo, Lektionen, Duelle, Coins) für eine Klasse oder ein Kind,
  dazu pro Kind: online, letzte Tätigkeit und was es heute gemacht hat.
  Gebraucht im Reiter «Aktivität», auf der Kinderseite und im Coins-Fenster.
*/
import { gegenstandText } from './garderobe'
import { supabase } from './supabase'
import { anwesenheit, praesenzAus, type AnwesenheitFelder, type PraesenzZeile } from './hubAnwesenheit'
import { LEKTIONEN } from './lektionen'
import { LERNZIELE } from './lernziele'
import { api } from './index'
import { GRUNDKURSE, hubEigeneGrundkursThemen, hubKlassenKurseLaden, hubKurseLaden, type GrundkursId } from './hubKurse'
import { hubThemenLaden } from './hubAufgaben'

export type AktivitaetArt = 'solo' | 'checkin' | 'checkin_uebersprungen' | 'grundlage' | 'kontrolle' | 'duell' | 'coins'

/** Ein Eintrag im Verlauf */
export interface AktivitaetEintrag {
  schuelerId: string
  zeit: string
  art: AktivitaetArt
  thema: string | null
  lektion: string | null
  lernziel: string | null
  richtig: number | null
  gesamt: number | null
  stern: boolean
  gegner: string | null
  ausgang: 'gewonnen' | 'verloren' | 'gleich' | null
  betrag: number | null
  grund: 'aufgaben' | 'hinweis' | 'kauf' | 'lehrperson' | null
  bemerkung: string | null
}

/** Pro Kind: online, letzte Tätigkeit und Zahlen von heute */
export interface AktivitaetKind {
  schuelerId: string
  onlineAm: string | null
  zuletztAktiv: string | null
  heuteRunden: number
  heuteDuelle: number
  heuteCoins: number
  letzte: AktivitaetEintrag | null
}

interface RohZeile {
  schueler_id: string
  zeit: string | null
  art: AktivitaetArt | null
  thema: string | null
  lektion: string | null
  lernziel: string | null
  richtig: number | null
  gesamt: number | null
  stern: boolean | null
  gegner: string | null
  ausgang: AktivitaetEintrag['ausgang']
  betrag: number | null
  grund: AktivitaetEintrag['grund']
  bemerkung: string | null
}

function eintragAus(z: RohZeile): AktivitaetEintrag | null {
  if (!z.zeit || !z.art) return null
  return {
    schuelerId: z.schueler_id,
    zeit: z.zeit,
    art: z.art,
    thema: z.thema,
    lektion: z.lektion,
    lernziel: z.lernziel,
    richtig: z.richtig,
    gesamt: z.gesamt,
    stern: z.stern === true,
    gegner: z.gegner,
    ausgang: z.ausgang,
    betrag: z.betrag,
    grund: z.grund,
    bemerkung: z.bemerkung,
  }
}

function meldung(fehler: { message?: string }, was: string): string {
  if (/fetch/i.test(fehler.message ?? '')) return 'Keine Verbindung. Bitte prüfe das Internet und versuche es nochmals.'
  return `${was} konnte nicht geladen werden. Bitte versuche es nochmals.`
}

/** Verlauf einer Klasse (oder nur eines Kindes), das Neuste zuerst */
export async function hubAktivitaetLaden(klasseId: string, schuelerId: string | null = null, anzahl = 200): Promise<AktivitaetEintrag[]> {
  const { data, error } = await supabase().rpc('hub_aktivitaet', { p_klasse: klasseId, p_schueler: schuelerId, p_anzahl: anzahl })
  if (error) throw new Error(meldung(error, 'Der Verlauf'))
  return ((data as RohZeile[] | null) ?? []).map(eintragAus).filter((e): e is AktivitaetEintrag => e !== null)
}

/** Pro Kind der Klasse: online, letzte Tätigkeit, heute */
export async function hubAktivitaetUebersichtLaden(klasseId: string): Promise<AktivitaetKind[]> {
  const { data, error } = await supabase().rpc('hub_aktivitaet_uebersicht', { p_klasse: klasseId })
  if (error) throw new Error(meldung(error, 'Die Aktivität'))
  type Zeile = RohZeile & { online_am: string | null; zuletzt_aktiv: string | null; heute_runden: number; heute_duelle: number; heute_coins: number }
  return ((data as Zeile[] | null) ?? []).map((z) => ({
    schuelerId: z.schueler_id,
    onlineAm: z.online_am,
    zuletztAktiv: z.zuletzt_aktiv,
    heuteRunden: z.heute_runden ?? 0,
    heuteDuelle: z.heute_duelle ?? 0,
    heuteCoins: z.heute_coins ?? 0,
    letzte: eintragAus(z),
  }))
}

/** Online heisst: Die Seite hat sich in den letzten 2 Minuten gemeldet */
export const ONLINE_MS = 2 * 60_000
export function istOnline(onlineAm: string | null, jetzt: Date = new Date()): boolean {
  return !!onlineAm && jetzt.getTime() - new Date(onlineAm).getTime() < ONLINE_MS
}

/** Wie lange her: «gerade eben», «vor 5 Min.», «vor 2 Std.», «gestern», «vor 3 Tagen» */
export function wannText(iso: string | null, jetzt: Date = new Date()): string {
  if (!iso) return 'noch nie'
  const ms = jetzt.getTime() - new Date(iso).getTime()
  const min = Math.floor(ms / 60_000)
  if (min < 1) return 'gerade eben'
  if (min < 60) return `vor ${min} Min.`
  const heute = new Date(jetzt.getFullYear(), jetzt.getMonth(), jetzt.getDate()).getTime()
  const t = new Date(iso).getTime()
  if (t >= heute) return `vor ${Math.floor(min / 60)} Std.`
  const tage = Math.ceil((heute - t) / 86_400_000)
  return tage <= 1 ? 'gestern' : `vor ${tage} Tagen`
}

/** Uhrzeit «14:05» */
export const uhrzeit = (iso: string) => new Date(iso).toLocaleTimeString('de-CH', { hour: '2-digit', minute: '2-digit' })

/** Überschrift eines Tages im Verlauf: «Heute», «Gestern», «Montag, 7. Dezember» */
export function tagText(iso: string, jetzt: Date = new Date()): string {
  const d = new Date(iso)
  const tag = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime()
  const diff = Math.round((tag(jetzt) - tag(d)) / 86_400_000)
  if (diff === 0) return 'Heute'
  if (diff === 1) return 'Gestern'
  return d.toLocaleDateString('de-CH', { weekday: 'long', day: 'numeric', month: 'long' })
}

/** Namen der Themen in den Kursen der Klasse: Kennung → Name */
export async function hubThemenNamenLaden(klasseId: string): Promise<Map<string, string>> {
  const namen = new Map<string, string>()
  const [schalter, eigene] = await Promise.all([hubKlassenKurseLaden(klasseId), hubKurseLaden().catch(() => [])])
  const auftraege: Promise<void>[] = []
  for (const g of GRUNDKURSE.filter((g) => schalter.grundkurse.includes(g.id))) {
    auftraege.push(api.getThemen(g.id).then((t) => t.forEach((x) => namen.set(x.id, x.name))).catch(() => undefined))
    auftraege.push(hubEigeneGrundkursThemen(g.id as GrundkursId).then((t) => t.forEach((x) => namen.set(x.id, x.name))).catch(() => undefined))
  }
  for (const k of eigene.filter((k) => schalter.kurse.includes(k.id))) {
    auftraege.push(hubThemenLaden(k.id).then((t) => t.forEach((x) => namen.set(x.id, x.name))).catch(() => undefined))
  }
  await Promise.all(auftraege)
  return namen
}

export type AktivitaetTon = 'gut' | 'mittel' | 'hilfe' | 'neutral' | 'plus' | 'minus'
export type AktivitaetSymbol = 'solo' | 'stern' | 'lektion' | 'haken' | 'duell' | 'coins' | 'shop'

/** So wird ein Eintrag gezeigt */
export interface AktivitaetText {
  symbol: AktivitaetSymbol
  /** «Solo «Brüche»», «Duell gegen Mia K.» */
  text: string
  /** Ergebnis rechts: «8/10», «+15», «gewonnen» */
  wert: string
  ton: AktivitaetTon
}

const anteilTon = (r: number, g: number): AktivitaetTon => (g > 0 && r >= g ? 'gut' : r * 2 >= g ? 'mittel' : 'hilfe')
const lektionName = (id: string | null) => LEKTIONEN.find((l) => l.id === id)?.name ?? 'Lektion'
const lernzielName = (id: string | null) => LERNZIELE.find((l) => l.id === id)?.name ?? 'Grundlage'

export function aktivitaetText(e: AktivitaetEintrag, themen: Map<string, string>): AktivitaetText {
  const thema = `«${(e.thema && themen.get(e.thema)) ?? 'Thema'}»`
  const r = e.richtig ?? 0
  const g = e.gesamt ?? 0
  switch (e.art) {
    case 'solo':
      return e.stern
        ? { symbol: 'stern', text: `Üben ${thema}: Stern geholt`, wert: `${r}/${g}`, ton: 'gut' }
        : { symbol: 'solo', text: `Üben ${thema}`, wert: `${r}/${g}`, ton: anteilTon(r, g) }
    case 'checkin':
      return { symbol: 'lektion', text: `Check-In «${lektionName(e.lektion)}»`, wert: `${r}/${g}`, ton: 'neutral' }
    case 'checkin_uebersprungen':
      return { symbol: 'lektion', text: `Check-In «${lektionName(e.lektion)}» übersprungen`, wert: '', ton: 'neutral' }
    case 'grundlage':
      return { symbol: 'haken', text: `Grundlage «${lernzielName(e.lernziel)}» fertig`, wert: '✓', ton: 'neutral' }
    case 'kontrolle':
      return { symbol: 'lektion', text: `Lernkontrolle «${lektionName(e.lektion)}»`, wert: `${r}/${g}`, ton: anteilTon(r, g) }
    case 'duell': {
      const gegen = e.gegner ? ` gegen ${e.gegner}` : ''
      const wert = e.ausgang === 'gewonnen' ? 'gewonnen' : e.ausgang === 'verloren' ? 'verloren' : 'unentschieden'
      return { symbol: 'duell', text: `Duell${gegen} (${r}:${g})`, wert, ton: e.ausgang === 'gewonnen' ? 'gut' : e.ausgang === 'verloren' ? 'hilfe' : 'neutral' }
    }
    case 'coins': {
      const b = e.betrag ?? 0
      const wert = `${b > 0 ? '+' : b < 0 ? '−' : ''}${Math.abs(b)}`
      const ton: AktivitaetTon = b >= 0 ? 'plus' : 'minus'
      if (e.grund === 'kauf') return { symbol: 'shop', text: gegenstandText(e.bemerkung) ?? 'Im Shop gekauft', wert, ton }
      if (e.grund === 'hinweis') return { symbol: 'coins', text: 'Hinweis gekauft', wert, ton }
      if (e.grund === 'lehrperson') return { symbol: 'coins', text: b >= 0 ? 'Coins von dir bekommen' : 'Coins von dir abgezogen', wert, ton }
      return { symbol: 'coins', text: 'Coins für gelöste Aufgaben', wert, ton }
    }
  }
}

/** Kinder, deren letzte Solo-Runde (ohne Stern) oder letzte Lernkontrolle unter 50 % lag */
export function kinderMitHilfe(
  solo: { schuelerId: string; richtig: number; gesamt: number; stern: boolean }[],
  lernen: { schuelerId: string; kontrolleZahlen: Record<string, { richtig: number; gesamt: number }> }[],
): Set<string> {
  const ids = new Set<string>()
  for (const s of solo) if (!s.stern && s.gesamt > 0 && s.richtig * 2 < s.gesamt) ids.add(s.schuelerId)
  for (const l of lernen) {
    const z = Object.values(l.kontrolleZahlen).reduce((a, x) => ({ r: a.r + x.richtig, g: a.g + x.gesamt }), { r: 0, g: 0 })
    if (z.g > 0 && z.r * 2 < z.g) ids.add(l.schuelerId)
  }
  return ids
}

/** Pro Klasse: wie viele Kinder gerade online und heute aktiv sind, und wann zuletzt jemand da war */
export interface KlasseAktiv {
  online: number
  heute: number
  zuletzt: string | null
}

/** Rechnet aus den Kindern einer Klasse die Angaben für die Klassenkarte aus */
export function klasseAktivAus(kinder: (AnwesenheitFelder & { zuletztAktiv: string | null })[], jetzt: Date = new Date()): KlasseAktiv {
  const heuteBeginn = new Date(jetzt.getFullYear(), jetzt.getMonth(), jetzt.getDate()).getTime()
  let online = 0
  let heute = 0
  let zuletzt: string | null = null
  for (const k of kinder) {
    const z = [k.onlineAm, k.zuletztAktiv].filter((x): x is string => !!x).sort().pop() ?? null
    if (anwesenheit(k, jetzt) === 'online') online++
    if (z && new Date(z).getTime() >= heuteBeginn) heute++
    if (z && (!zuletzt || z > zuletzt)) zuletzt = z
  }
  return { online, heute, zuletzt }
}

/** Für alle eigenen Klassen: online, heute aktiv, zuletzt aktiv */
export async function hubKlassenAktivLaden(): Promise<Map<string, KlasseAktiv>> {
  const { data, error } = await supabase()
    .from('klassen_schueler')
    .select('klasse_id, schueler:schueler_id(online_am, zuletzt_aktiv, interaktion_am, seite_sichtbar, abgemeldet)')
  if (error) throw new Error(meldung(error, 'Die Aktivität'))
  type Zeile = { klasse_id: string; schueler: Omit<PraesenzZeile, 'id'> | null }
  const proKlasse = new Map<string, (AnwesenheitFelder & { zuletztAktiv: string | null })[]>()
  for (const z of (data as unknown as Zeile[] | null) ?? []) {
    if (!z.schueler) continue
    const liste = proKlasse.get(z.klasse_id) ?? []
    const p = praesenzAus({ id: '', ...z.schueler })
    liste.push({ ...p, zuletztAktiv: z.schueler.zuletzt_aktiv })
    proKlasse.set(z.klasse_id, liste)
  }
  return new Map([...proKlasse].map(([id, kinder]) => [id, klasseAktivAus(kinder)]))
}

/** Text auf der Klassenkarte */
export function klasseAktivText(a: KlasseAktiv | undefined, anzahl: number, jetzt: Date = new Date()): string {
  if (!a || !a.zuletzt) return 'noch niemand aktiv'
  if (a.online > 0) return `${a.online} online · ${a.heute} heute aktiv`
  if (a.heute > 0) return `${a.heute} von ${anzahl} heute aktiv`
  return `zuletzt aktiv ${wannText(a.zuletzt, jetzt)}`
}
