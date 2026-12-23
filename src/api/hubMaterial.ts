/* Eigene Materialien in «Lernen»: PDF, Bild, Link oder Text zu einem Thema. Dateien liegen im privaten Speicher «materialien» unter <Lehrperson>/<Zufallsname>. */
import { supabase } from './supabase'
import { bildDateiFehler, bildVerkleinern, BILD_ERLAUBT } from './hubBilder'
import type { GrundkursId } from './hubKurse'
import type { KursFarbe } from './types'

export type MaterialArt = 'pdf' | 'bild' | 'video' | 'link' | 'text'
export const MATERIAL_ARTNAMEN: Record<MaterialArt, string> = { pdf: 'PDF', bild: 'Bild', video: 'Video', link: 'Link', text: 'Text' }
/** Wohin das Material gehört: eigenes Thema oder festes Thema eines Grundkurses */
export type MaterialZiel = { themaId: string } | { fach: GrundkursId; thema: string }

export interface MaterialInhalt {
  art: MaterialArt
  name: string
  abschnitt: string
  pfad: string | null
  groesse: number | null
  url: string | null
  inhalt: string | null
}
export interface HubMaterial extends MaterialInhalt { id: string; veroeffentlicht: boolean }

export const MATERIAL_NAME_MAX = 60
export const MATERIAL_ABSCHNITT_MAX = 40
export const MATERIAL_TEXT_MAX = 5000
export const MATERIAL_DATEI_MAX = 5 * 1024 * 1024
export const MATERIAL_DATEIEN = ['application/pdf', ...BILD_ERLAUBT]
const EIMER = 'materialien'
const SPALTEN = 'id, art, name, abschnitt, pfad, groesse, url, inhalt, veroeffentlicht'

function meldung(f: { code?: string; message?: string }): string {
  if (/fetch/i.test(f.message ?? '')) return 'Keine Verbindung. Bitte prüfe das Internet und versuche es nochmals.'
  return 'Das hat nicht geklappt. Bitte versuche es nochmals.'
}
const sauber = (t: string) => t.trim().replace(/\s+/g, ' ')

/** «0.4 MB», mindestens 0.1 */
export const mbText = (bytes: number) => `${Math.max(0.1, Math.round((bytes / 1048576) * 10) / 10)} MB`

/** Ergänzt https:// und prüft die Adresse. null = ungültig */
export function linkBereinigen(eingabe: string): string | null {
  const t = eingabe.trim()
  if (!t || /\s/.test(t)) return null
  try {
    const u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(t) ? t : `https://${t}`)
    if (u.protocol === 'http:') u.protocol = 'https:'
    return u.protocol === 'https:' && u.hostname.includes('.') && u.href.length <= 500 ? u.href : null
  } catch {
    return null
  }
}
/** Führt der Link zu einer Videoseite? */
export function istVideoLink(url: string): boolean {
  const h = new URL(url).hostname.replace(/^(www|m)\./, '')
  return ['youtube.com', 'youtu.be', 'vimeo.com', 'youtube-nocookie.com'].includes(h) || /\.mp4$/i.test(new URL(url).pathname) || /\/play\/tv\//.test(url)
}

/** Fehlertext zur gewählten Datei, oder null, wenn sie passt. Bilder werden nachher verkleinert. */
export function materialDateiFehler(d: { type: string; size: number }): string | null {
  if (d.type === 'application/pdf') return d.size > MATERIAL_DATEI_MAX ? `Diese PDF ist zu gross (${mbText(d.size)}). Erlaubt sind höchstens 5 MB.` : null
  return bildDateiFehler(d) && !BILD_ERLAUBT.includes(d.type) ? 'Bitte wähle eine PDF oder ein Bild (JPG, PNG oder WebP).' : bildDateiFehler(d)
}

/** Abschnitte in der Reihenfolge, in der sie zum ersten Mal vorkommen */
export function abschnitteVon<T extends { abschnitt: string }>(liste: T[]): { titel: string; materialien: T[] }[] {
  const karte = new Map<string, T[]>()
  for (const m of liste) karte.set(m.abschnitt, [...(karte.get(m.abschnitt) ?? []), m])
  return [...karte].map(([titel, materialien]) => ({ titel, materialien }))
}

/** Material «id» vor das Material «vor» setzen (null = ans Ende des Abschnitts). Es übernimmt dessen Abschnitt. */
export function materialVerschieben<T extends { id: string; abschnitt: string }>(liste: T[], id: string, abschnitt: string, vor: string | null): T[] {
  const m = liste.find((x) => x.id === id)
  if (!m || id === vor) return liste
  const rest = liste.filter((x) => x.id !== id)
  const letzte = rest.map((x) => x.abschnitt).lastIndexOf(abschnitt)
  const stelle = vor ? rest.findIndex((x) => x.id === vor) : letzte < 0 ? rest.length : letzte + 1
  return [...rest.slice(0, stelle), { ...m, abschnitt }, ...rest.slice(stelle)]
}

/* ---------- Lehrperson ---------- */
/** Alle Materialien des Themas, nach Abschnitten geordnet */
export async function hubMaterialienLaden(ziel: MaterialZiel): Promise<HubMaterial[]> {
  const alle = supabase().from('materialien').select(SPALTEN)
  const { data, error } = await ('themaId' in ziel ? alle.eq('thema_id', ziel.themaId) : alle.eq('fach', ziel.fach).eq('thema', ziel.thema)).order('reihenfolge').order('erstellt_am')
  if (error) throw new Error(meldung(error))
  return abschnitteVon(data as HubMaterial[]).flatMap((a) => a.materialien)
}

export async function hubMaterialErstellen(ziel: MaterialZiel, m: MaterialInhalt, reihenfolge: number): Promise<void> {
  const wo = 'themaId' in ziel ? { thema_id: ziel.themaId } : { fach: ziel.fach, thema: ziel.thema }
  const { error } = await supabase().from('materialien').insert({ ...wo, ...m, name: sauber(m.name), abschnitt: sauber(m.abschnitt), reihenfolge })
  if (error) throw new Error(meldung(error))
}

export async function hubMaterialAendern(id: string, m: Partial<Pick<HubMaterial, 'art' | 'name' | 'abschnitt' | 'url' | 'inhalt' | 'veroeffentlicht'>>): Promise<void> {
  const neu = { ...m, ...(m.name !== undefined && { name: sauber(m.name) }), ...(m.abschnitt !== undefined && { abschnitt: sauber(m.abschnitt) }) }
  const { error } = await supabase().from('materialien').update(neu).eq('id', id)
  if (error) throw new Error(meldung(error))
}

export async function hubMaterialOrdnen(liste: HubMaterial[]): Promise<void> {
  const { error } = await supabase().rpc('hub_material_ordnen', { p_ids: liste.map((m) => m.id), p_abschnitte: liste.map((m) => m.abschnitt) })
  if (error) throw new Error(meldung(error))
}

/** Löscht das Material. Die Datei bleibt, solange ein anderes Material (eine Kopie) sie braucht. */
export async function hubMaterialLoeschen(m: HubMaterial): Promise<void> {
  const { error } = await supabase().from('materialien').delete().eq('id', m.id)
  if (error) throw new Error(meldung(error))
  if (!m.pfad) return
  const [andere, korb] = await Promise.all([
    supabase().from('materialien').select('id', { count: 'exact', head: true }).eq('pfad', m.pfad),
    supabase().from('papierkorb').select('daten'),
  ])
  if (!andere.error && !korb.error && andere.count === 0 && !JSON.stringify(korb.data).includes(m.pfad)) await supabase().storage.from(EIMER).remove([m.pfad])
}

/** Eigene Materialien aus allen anderen Themen, zum Übernehmen */
export async function hubMaterialAndere(ziel: MaterialZiel): Promise<HubMaterial[]> {
  const { data, error } = await supabase().from('materialien').select(`${SPALTEN}, thema_id, fach, thema`).order('erstellt_am', { ascending: false })
  if (error) throw new Error(meldung(error))
  type Zeile = HubMaterial & { thema_id: string | null; fach: string | null; thema: string | null }
  return (data as unknown as Zeile[])
    .filter((z) => ('themaId' in ziel ? z.thema_id !== ziel.themaId : z.fach !== ziel.fach || z.thema !== ziel.thema))
    .map(({ thema_id: _t, fach: _f, thema: _n, ...m }) => m)
}

export interface MaterialSpeicher { belegt: number; grenze: number }
/** Belegter Platz. Räumt dabei Dateien weg, die niemand mehr braucht (zum Beispiel nach dem Löschen eines Kurses). */
export async function hubMaterialSpeicher(): Promise<MaterialSpeicher> {
  const { data, error } = await supabase().rpc('hub_material_speicher')
  if (error) throw new Error(meldung(error))
  const s = data as MaterialSpeicher & { ungebraucht: string[] }
  if (!s.ungebraucht.length) return s
  await supabase().storage.from(EIMER).remove(s.ungebraucht)
  const neu = await supabase().rpc('hub_material_speicher')
  return neu.error ? s : (neu.data as MaterialSpeicher)
}

/** Datei prüfen, Bilder verkleinern, hochladen */
export async function hubMaterialHochladen(datei: File): Promise<{ art: 'pdf' | 'bild'; pfad: string; groesse: number }> {
  const fehler = materialDateiFehler(datei)
  if (fehler) throw new Error(fehler)
  const pdf = datei.type === 'application/pdf'
  if (pdf && !(await datei.slice(0, 1024).text()).includes('%PDF-')) throw new Error('Diese Datei ist keine richtige PDF.')
  const inhalt = pdf ? datei : await bildVerkleinern(datei)
  const platz = await hubMaterialSpeicher()
  if (platz.belegt + inhalt.size > platz.grenze) throw new Error(`Dein Speicher ist voll. Frei sind noch ${platz.grenze > platz.belegt ? mbText(platz.grenze - platz.belegt) : '0 MB'}, die Datei braucht ${mbText(inhalt.size)}. Lösche alte Dateien oder nimm einen Link.`)
  const { data } = await supabase().auth.getSession()
  const ich = data.session?.user.id
  if (!ich) throw new Error('Du bist nicht mehr angemeldet. Bitte melde dich neu an.')
  const pfad = `${ich}/${crypto.randomUUID()}.${pdf ? 'pdf' : inhalt.type === 'image/webp' ? 'webp' : 'jpg'}`
  const { error } = await supabase().storage.from(EIMER).upload(pfad, inhalt, { contentType: pdf ? 'application/pdf' : inhalt.type, upsert: false })
  if (error) throw new Error(/fetch/i.test(error.message) ? meldung(error) : 'Die Datei konnte nicht hochgeladen werden. Bitte versuche es nochmals.')
  return { art: pdf ? 'pdf' : 'bild', pfad, groesse: inhalt.size }
}

/** Hochgeladene Datei wieder wegnehmen, wenn das Material doch nicht gespeichert wurde */
export async function hubMaterialDateiWeg(pfad: string): Promise<void> {
  await supabase().storage.from(EIMER).remove([pfad])
}

/* ---------- Ansehen (Lehrperson und Kind) ---------- */
/** Zeitlich begrenzte Adresse der Datei */
export async function materialAdresse(pfad: string): Promise<string> {
  const { data, error } = await supabase().storage.from(EIMER).createSignedUrl(pfad, 3600)
  if (error || !data) throw new Error('Die Datei konnte nicht geöffnet werden.')
  return data.signedUrl
}

export interface LernMaterial extends Omit<MaterialInhalt, 'groesse'> {
  id: string
  fachId: string
  /** Nur bei eigenen Themen */
  fachName: string | null
  fachFarbe: KursFarbe | null
  themaId: string
  themaName: string | null
  gesehen: boolean
}
/** Kind: was es sehen darf. Lehrperson (Seite testen): alles eigene Veröffentlichte. */
export async function lernMaterialienLaden(): Promise<LernMaterial[]> {
  const { data, error } = await supabase().rpc('hub_lernen_materialien')
  if (error) throw new Error(meldung(error))
  return (data as LernMaterial[] | null) ?? []
}
export async function materialGesehen(id: string): Promise<void> {
  await supabase().rpc('hub_material_gesehen', { p_material: id })
}
export const materialienText = (n: number) => (n === 1 ? '1 Material' : `${n} Materialien`)

/* ---------- Als Auftrag geben und sehen, wer es angesehen hat ---------- */
/** Pro Material: wie viele Kinder es sehen, wie viele es geöffnet haben und wie viele Aufträge dazu laufen */
export interface MaterialStand { id: string; von: number; gesehen: number; auftraege: number }
export async function hubMaterialStand(ids: string[]): Promise<Map<string, MaterialStand>> {
  if (!ids.length) return new Map()
  const { data, error } = await supabase().rpc('hub_material_stand', { p_ids: ids })
  if (error) throw new Error(meldung(error))
  return new Map((data as MaterialStand[]).map((s) => [s.id, s]))
}
/** Eine Klasse, die das Material sieht, mit ihren Kindern */
export interface MaterialKlasse { id: string; name: string; kinder: { vorname: string; initial: string; gesehen: boolean }[] }
export async function hubMaterialWer(id: string): Promise<MaterialKlasse[]> {
  const { data, error } = await supabase().rpc('hub_material_wer', { p_material: id })
  if (error) throw new Error(meldung(error))
  return data as MaterialKlasse[]
}
/** Material, das eine Klasse sieht (themaName fehlt bei festen Themen) */
export interface MaterialWahl { id: string; art: MaterialArt; name: string; fach: string; thema: string; themaName: string | null }
export async function hubMaterialFuerKlasse(klasseId: string): Promise<MaterialWahl[]> {
  const { data, error } = await supabase().rpc('hub_material_fuer_klasse', { p_klasse: klasseId })
  if (error) throw new Error(meldung(error))
  return data as MaterialWahl[]
}
/** Fehlertext, wenn eine gewählte Klasse das Material eines Auftrags nicht sieht */
export function materialKlassenFehler(gewaehlt: { id: string; name: string }[], sehen: { id: string }[]): string | null {
  const ohne = gewaehlt.filter((k) => !sehen.some((s) => s.id === k.id)).map((k) => k.name)
  if (!ohne.length) return null
  return `${ohne.join(' und ')} ${ohne.length === 1 ? 'sieht' : 'sehen'} dieses Material nicht. Schalte dort zuerst den Kurs und das Thema bei «Lernen» ein oder blende das Material ein.`
}
