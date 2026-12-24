/* Neuer Lehrer-Hub: Schüler der angemeldeten Lehrperson (Supabase + Server-Programm hub-schueler). */
import { supabase } from './supabase'

export interface HubSchueler {
  id: string
  vorname: string
  /** Anfangsbuchstabe des Nachnamens, z. B. «P» */
  initial: string
  /** Eindeutiger Benutzername, z. B. «simon.p2» */
  benutzername: string
  /** Startpasswort, solange das Kind es nicht geändert hat. Sonst null. */
  startpasswort: string | null
  /** In welchen Klassen das Kind ist */
  klassen: string[]
  /** Lehrperson, die das Konto verwaltet, z. B. «M. Keller». Leer = ich selbst. */
  konto_bei?: string | null
}

export const VORNAME_MAX = 30

/** «Simon P.» */
export function anzeigename(s: { vorname: string; initial: string }): string {
  return `${s.vorname} ${s.initial}.`
}

/**
  Der kürzeste eindeutige Name jedes Kindes einer Klasse (gleiche Reihenfolge wie die Liste):
  «Mia», wenn der Vorname nur einmal vorkommt; sonst mit dem Anfang des Nachnamens,
  so kurz wie möglich: «Julian G.», «Julian R.»; bei gleichem Anfang mehr Buchstaben: «Julian We.», «Julian Wi.».
*/
export function eindeutigeNamen(liste: { vorname: string; initial: string }[]): string[] {
  const schluessel = (v: string) => v.trim().replace(/\s+/g, ' ').toLowerCase()
  const anfang = (i: string, n: number) => i.replace(/\.$/, '').slice(0, n).toLowerCase()
  return liste.map((k) => {
    const gleich = liste.filter((j) => j !== k && schluessel(j.vorname) === schluessel(k.vorname))
    if (gleich.length === 0) return k.vorname
    const vollLaenge = k.initial.replace(/\.$/, '').length
    let n = 1
    while (n < vollLaenge && gleich.some((j) => anfang(j.initial, n) === anfang(k.initial, n))) n += 1
    return `${k.vorname} ${k.initial.replace(/\.$/, '').slice(0, n)}.`
  })
}

/** Fehlertext für den Vornamen, oder null, wenn er passt */
export function vornameFehler(vorname: string): string | null {
  const v = vorname.trim().replace(/\s+/g, ' ')
  if (v.length === 0) return 'Bitte gib den Vornamen ein.'
  if (v.length > VORNAME_MAX) return `Der Vorname darf höchstens ${VORNAME_MAX} Zeichen haben.`
  if (!/^[\p{L}][\p{L} '-]*$/u.test(v)) return 'Der Vorname darf nur Buchstaben enthalten.'
  return null
}

/** «pi.» -> «Pi» */
export function initialBereinigen(initial: string): string {
  const i = initial.trim().replace(/\.$/, '')
  return i.charAt(0).toLocaleUpperCase('de-CH') + i.slice(1).toLocaleLowerCase('de-CH')
}

function gleich(a: string, b: string): boolean {
  return a.trim().replace(/\s+/g, ' ').toLocaleLowerCase('de-CH') === b.trim().replace(/\s+/g, ' ').toLocaleLowerCase('de-CH')
}

/**
 * Fehlertext für den Anfang des Nachnamens, oder null, wenn er passt.
 * Normal ist 1 Buchstabe. Bis 3 Buchstaben (z. B. «Pi») nur, wenn es den Namen schon gibt (mehrErlaubt).
 */
export function initialFehler(initial: string, mehrErlaubt = false): string | null {
  const i = initial.trim().replace(/\.$/, '')
  if (i.length === 0) return 'Bitte gib den 1. Buchstaben ein.'
  if (!/^\p{L}{1,3}$/u.test(i)) return mehrErlaubt ? 'Bitte gib 1 bis 3 Buchstaben ein.' : 'Bitte gib nur den 1. Buchstaben ein.'
  if (i.length > 1 && !mehrErlaubt) return 'Bitte gib nur den 1. Buchstaben ein.'
  return null
}

/**
 * Darf man beim Nachnamen mehr Buchstaben nehmen? Ja, wenn es in der Liste schon ein Kind
 * mit gleichem Vornamen und gleichem 1. Buchstaben gibt (z. B. «Simon P.» -> «Simon Pi.»).
 */
export function mehrBuchstabenErlaubt(liste: { vorname: string; initial: string }[], vorname: string, initial: string): boolean {
  const erster = initialBereinigen(initial).charAt(0)
  if (!erster || !vorname.trim()) return false
  return liste.some((s) => gleich(s.vorname, vorname) && gleich(s.initial.charAt(0), erster))
}

/** Gibt es in der Liste schon ein Kind mit genau gleichem Namen (z. B. zweimal «Simon P.»)? */
export function gleicherName(liste: { vorname: string; initial: string }[], vorname: string, initial: string): boolean {
  const name = anzeigename({ vorname, initial: initialBereinigen(initial) })
  return liste.some((s) => gleich(anzeigename(s), name))
}

/** So viele Zeilen darf man auf einmal einfügen */
export const NAMENLISTE_MAX = 60

export interface GelesenerName {
  /** Die Zeile, wie sie eingetippt wurde */
  zeile: string
  vorname: string
  /** Anfang des Nachnamens (bis 3 Buchstaben), so wie er gespeichert wird */
  initial: string
  /** Fehlertext, wenn die Zeile nicht passt */
  fehler: string | null
}

/**
  Liest eine Liste von Namen, einen pro Zeile: «Julian Wenkler», «Wenkler, Julian» oder «Julian W».
  Das letzte Wort ist der Nachname (ohne Komma), bei «Nachname, Vorname» steht er vor dem Komma.
  Gespeichert werden nur die ersten 3 Buchstaben des Nachnamens. Zahlen am Anfang («1.», «2)») und Leerzeilen werden übersprungen.
*/
export function namenListeLesen(text: string): GelesenerName[] {
  const zeilen = text
    .split(/\r?\n/)
    .map((z) => z.trim().replace(/^\d+\s*[.)]\s*/, '').trim())
    .filter(Boolean)
  return zeilen.map((zeile) => {
    let vorname: string
    let nachname: string
    if (zeile.includes(',')) {
      const [vorn, ...rest] = zeile.split(',').reverse()
      vorname = (vorn ?? '').trim()
      nachname = rest.reverse().join(' ').trim()
    } else {
      const woerter = zeile.replace(/\s+/g, ' ').split(' ')
      nachname = woerter.length > 1 ? (woerter.pop() ?? '') : ''
      vorname = woerter.join(' ')
    }
    vorname = vorname.replace(/\s+/g, ' ')
    const buchstaben = [...nachname.replace(/\.$/, '')].filter((c) => /\p{L}/u.test(c)).slice(0, 3).join('')
    if (!nachname) return { zeile, vorname, initial: '', fehler: 'Der Nachname fehlt.' }
    if (!buchstaben) return { zeile, vorname, initial: '', fehler: 'Der Nachname braucht Buchstaben.' }
    const fehler = vornameFehler(vorname)
    return { zeile, vorname, initial: initialBereinigen(buchstaben), fehler }
  })
}

/** Für die Suche: klein, ohne Akzente (Zoë -> zoe, Jürg -> jurg) */
export function suchform(text: string): string {
  return text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('de-CH')
}

/** Passt ein Text zur Suche? Jedes Suchwort muss irgendwo vorkommen («sim 5b» findet Simon P. aus der 5b). */
export function passtZurSuche(text: string, suche: string): boolean {
  const woerter = suchform(suche).split(/\s+/).filter(Boolean)
  const t = suchform(text)
  return woerter.every((w) => t.includes(w))
}

function datenbankMeldung(fehler: { code?: string; message?: string }): string {
  if (/fetch/i.test(fehler.message ?? '')) return 'Keine Verbindung. Bitte prüfe das Internet und versuche es nochmals.'
  return 'Etwas hat nicht geklappt. Bitte versuche es nochmals.'
}

/** Ruft das Server-Programm hub-schueler auf */
export async function serverAufruf<T>(daten: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase().functions.invoke('hub-schueler', { body: daten })
  if (error) {
    /* Der Server schickt eine deutsche Meldung mit */
    let text = 'Etwas hat nicht geklappt. Bitte versuche es nochmals.'
    const antwort = (error as { context?: Response }).context
    if (antwort && typeof antwort.json === 'function') {
      try {
        const inhalt = (await antwort.json()) as { fehler?: string }
        if (inhalt.fehler) text = inhalt.fehler
      } catch {
        /* keine lesbare Antwort */
      }
    } else if (/fetch/i.test(error.message)) {
      text = 'Keine Verbindung. Bitte prüfe das Internet und versuche es nochmals.'
    }
    throw new Error(text)
  }
  return data as T
}

interface ListenZeile {
  id: string
  vorname: string
  initial: string
  benutzername: string
  startpasswort: string | null
  klassen: string[] | null
  konto_bei?: string | null
}

/** Alle eigenen Kinder (klasseId leer) oder nur die Kinder einer Klasse */
export async function hubSchuelerLaden(klasseId?: string): Promise<HubSchueler[]> {
  const { data, error } = await supabase().rpc('hub_schueler_liste', { p_klasse: klasseId ?? null })
  if (error) throw new Error(datenbankMeldung(error))
  return (data as ListenZeile[]).map((z) => ({ ...z, klassen: z.klassen ?? [] }))
}

export async function hubSchuelerErstellen(vorname: string, initial: string, klassen: string[]): Promise<HubSchueler> {
  /* Ob mehrere Buchstaben erlaubt sind, entscheidet das Fenster. Hier nur die Grundregel (1 bis 3). */
  const fehler = vornameFehler(vorname) ?? initialFehler(initial, true)
  if (fehler) throw new Error(fehler)
  return serverAufruf<HubSchueler>({ aktion: 'erstellen', vorname, initial, klassen })
}

export async function hubPasswortZuruecksetzen(schuelerId: string): Promise<string> {
  const antwort = await serverAufruf<{ startpasswort: string }>({ aktion: 'passwort_zuruecksetzen', schuelerId })
  return antwort.startpasswort
}

/** Nimmt ein Kind ganz heraus. Das Konto wird nur gelöscht, wenn keine andere Lehrperson das Kind in einer Klasse hat. */
export async function hubSchuelerLoeschen(schuelerId: string): Promise<void> {
  const { data: erledigt, error } = await supabase().rpc('hub_schueler_austragen', { p_schueler: schuelerId })
  if (error) throw new Error(datenbankMeldung(error))
  if (erledigt) return
  await serverAufruf({ aktion: 'loeschen', schuelerId })
}

/** Legt fest, in welchen eigenen Klassen ein Kind ist (fügt hinzu und entfernt) */
export async function hubKlassenSetzen(schuelerId: string, vorher: string[], nachher: string[]): Promise<void> {
  const neu = nachher.filter((k) => !vorher.includes(k))
  const weg = vorher.filter((k) => !nachher.includes(k))
  if (neu.length) {
    const { error } = await supabase()
      .from('klassen_schueler')
      .insert(neu.map((klasse_id) => ({ klasse_id, schueler_id: schuelerId })))
    if (error && error.code !== '23505') throw new Error(datenbankMeldung(error))
  }
  if (weg.length) {
    const { error } = await supabase().from('klassen_schueler').delete().eq('schueler_id', schuelerId).in('klasse_id', weg)
    if (error) throw new Error(datenbankMeldung(error))
  }
}

export interface KlassenAnfrage {
  id: string
  vorname: string
  initial: string
  /** Lehrperson, die das Konto verwaltet. Leer = ich selbst. */
  konto_bei: string | null
}

/** Kinder mit bestehendem Konto, die mit dem Klassen-Code in diese Klasse möchten */
export async function hubAnfragenLaden(klasseId: string): Promise<KlassenAnfrage[]> {
  const { data, error } = await supabase().rpc('hub_klassen_anfragen', { p_klasse: klasseId })
  if (error) throw new Error(datenbankMeldung(error))
  return (data ?? []) as KlassenAnfrage[]
}

export async function hubAnfragenBeantworten(klasseId: string, schuelerIds: string[], annehmen: boolean): Promise<void> {
  const { error } = await supabase().rpc('hub_anfragen_beantworten', { p_klasse: klasseId, p_schueler: schuelerIds, p_annehmen: annehmen })
  if (error) throw new Error(datenbankMeldung(error))
}

export interface SperreAnderswo {
  schueler_id: string
  bereich: 'sidequests' | 'lernen'
  lehrperson: string
}

/** Kinder dieser Klasse, bei denen gerade eine andere Lehrperson gesperrt hat */
export async function hubSperrenAnderswoLaden(klasseId: string): Promise<SperreAnderswo[]> {
  const { data, error } = await supabase().rpc('hub_sperren_anderswo', { p_klasse: klasseId })
  if (error) throw new Error(datenbankMeldung(error))
  return (data ?? []) as SperreAnderswo[]
}

/** Ein Satz pro Bereich und Lehrperson: «Bei 3 Schülern hat M. Keller «Sidequests» gesperrt.» */
export function sperrenAnderswoTexte(liste: SperreAnderswo[]): string[] {
  const gruppen = new Map<string, { zeile: SperreAnderswo; anzahl: number }>()
  for (const z of liste) {
    const schluessel = `${z.bereich}|${z.lehrperson}`
    gruppen.set(schluessel, { zeile: z, anzahl: (gruppen.get(schluessel)?.anzahl ?? 0) + 1 })
  }
  return [...gruppen.values()].map(({ zeile, anzahl }) =>
    `Bei ${anzahl === 1 ? '1 Schüler' : `${anzahl} Schülern`} hat ${zeile.lehrperson} «${zeile.bereich === 'lernen' ? 'Lernen' : 'Sidequests'}» gesperrt.`)
}

/** Eine Klassenliste aus einer Datei (CSV aus Excel oder Textdatei) in Zeilen «Nachname, Vorname» umwandeln */
export function klassenlisteLesen(text: string): string {
  const zeilen = text.replace(/^\uFEFF/, '').split(/\r?\n/).filter((z) => z.trim())
  const kopf = (zeilen[0] ?? '').toLocaleLowerCase('de-CH')
  const hatKopf = /(^|[;,\t"])\s*(vorname|nachname)\b/.test(kopf)
  const trenner = kopf.includes(';') ? ';' : kopf.includes('\t') ? '\t' : hatKopf && kopf.includes(',') ? ',' : null
  if (!trenner) return zeilen.slice(hatKopf ? 1 : 0).join('\n')
  const teile = (z: string) => z.split(trenner).map((t) => t.trim().replace(/^"(.*)"$/, '$1').trim())
  const titel = hatKopf ? teile(kopf) : []
  const spalte = (name: string, sonst: number) => (titel.includes(name) ? titel.indexOf(name) : sonst)
  const v = spalte('vorname', 0)
  const n = spalte('nachname', spalte('name', 1))
  return zeilen
    .slice(hatKopf ? 1 : 0)
    .map(teile)
    .filter((t) => t[v] || t[n])
    .map((t) => (t[n] ? `${t[n]}, ${t[v] ?? ''}` : (t[v] ?? '')))
    .join('\n')
}

/** Vorname und Nachname (Buchstaben) ändern. Der Benutzername zum Anmelden bleibt. */
export async function hubSchuelerUmbenennen(id: string, vorname: string, initial: string): Promise<void> {
  const { error } = await supabase().rpc('hub_schueler_umbenennen', {
    p_schueler: id,
    p_vorname: vorname.trim().replace(/\s+/g, ' '),
    p_initial: initialBereinigen(initial),
  })
  if (error) throw new Error(datenbankMeldung(error))
}

export const SORTIERUNGEN = ['name-auf', 'name-ab', 'aktiv-auf', 'aktiv-ab', 'status-auf', 'status-ab', 'coins-auf', 'coins-ab'] as const
export type Sortierung = (typeof SORTIERUNGEN)[number]

/** Die zuletzt gewählte Sortierung der Klasse */
export async function hubSortierungLaden(klasseId: string): Promise<Sortierung> {
  const { data } = await supabase().from('klassen').select('schueler_sortierung').eq('id', klasseId).maybeSingle()
  const wert = (data as { schueler_sortierung?: string } | null)?.schueler_sortierung
  return SORTIERUNGEN.find((s) => s === wert) ?? 'name-auf'
}

export async function hubSortierungSpeichern(klasseId: string, sortierung: Sortierung): Promise<void> {
  const { error } = await supabase().from('klassen').update({ schueler_sortierung: sortierung }).eq('id', klasseId)
  if (error) throw new Error(datenbankMeldung(error))
}
