/* Konto der Kinder: Anmelden mit Klassen-Code oder Benutzername, Abmelden, eigenes Passwort ändern. */
import { supabase } from './supabase'
import { anzeigename, serverAufruf, suchform } from './hubSchueler'

/** Interne E-Mail-Adresse eines Kindes (Kinder haben keine echte E-Mail) */
const EMAIL_DOMAIN = 'schueler.sidequests.invalid'

export interface KlassenKind {
  vorname: string
  initial: string
  benutzername: string
}

export interface KlasseZumCode {
  name: string
  kinder: KlassenKind[]
}

export interface AngemeldetesKind {
  id: string
  vorname: string
  initial: string
  benutzername: string
}

/** «k7f3 qa» -> «K7F3QA» */
export function codeBereinigen(code: string): string {
  return code.replace(/[^A-Za-z0-9]/g, '').toUpperCase()
}

/** «Simon.P » -> «simon.p» */
export function benutzernameBereinigen(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, '')
}

/** Regel für Passwörter von Kindern: mindestens 6 Zeichen, höchstens 50 */
export function kinderPasswortFehler(passwort: string): string | null {
  const laenge = [...passwort].length
  if (laenge < 6) return 'Das Passwort braucht mindestens 6 Zeichen.'
  if (laenge > 50) return 'Das Passwort darf höchstens 50 Zeichen haben.'
  return null
}

/** Höchstens so viele Namen werden bei der Anmeldung vorgeschlagen */
export const VORSCHLAEGE_MAX = 6

/**
  Namen, die zur Eingabe passen. Jedes eingegebene Wort muss der Anfang eines Namensteils sein
  («si» findet «Simon P.», aber nicht «Lisa K.»; «simon p» findet «Simon P.» und «Simon Pi.»).
  Ohne Eingabe gibt es keine Vorschläge.
*/
export function namenVorschlaege(kinder: KlassenKind[], eingabe: string, max = VORSCHLAEGE_MAX): KlassenKind[] {
  const woerter = suchform(eingabe).split(/[\s.]+/).filter(Boolean)
  if (woerter.length === 0) return []
  return kinder
    .filter((k) => {
      const teile = suchform(anzeigename(k)).split(/[\s.]+/).filter(Boolean)
      return woerter.every((w) => teile.some((t) => t.startsWith(w)))
    })
    .sort((a, b) => anzeigename(a).localeCompare(anzeigename(b), 'de-CH'))
    .slice(0, max)
}

function verbindungsMeldung(fehler: { message?: string }): string {
  if (/fetch/i.test(fehler.message ?? '')) return 'Keine Verbindung. Bitte prüfe das Internet und versuche es nochmals.'
  return 'Etwas hat nicht geklappt. Bitte versuche es nochmals.'
}

/** Klasse und Namen zu einem Klassen-Code. null, wenn es den Code nicht gibt. */
export async function klasseZumCode(code: string): Promise<KlasseZumCode | null> {
  const sauber = codeBereinigen(code)
  if (sauber.length !== 6) return null
  const { data, error } = await supabase().rpc('hub_klasse_per_code', { p_code: sauber })
  if (error) throw new Error(verbindungsMeldung(error))
  return (data as KlasseZumCode | null) ?? null
}

/** Das angemeldete Kind, oder null, wenn kein Kind angemeldet ist */
export async function aktuellesKind(): Promise<AngemeldetesKind | null> {
  const { data } = await supabase().auth.getSession()
  const id = data.session?.user.id
  if (!id) return null
  const { data: zeile, error } = await supabase()
    .from('schueler')
    .select('id, vorname, initial, benutzername')
    .eq('id', id)
    .maybeSingle()
  if (error) throw new Error(verbindungsMeldung(error))
  return (zeile as AngemeldetesKind | null) ?? null
}

export async function meldeKindAn(benutzername: string, passwort: string): Promise<AngemeldetesKind> {
  const name = benutzernameBereinigen(benutzername)
  if (!name || !passwort) throw new Error('Bitte gib Benutzername und Passwort ein.')
  const { error } = await supabase().auth.signInWithPassword({ email: `${name}@${EMAIL_DOMAIN}`, password: passwort })
  if (error) {
    if (error.code === 'invalid_credentials') throw new Error('Benutzername oder Passwort stimmt nicht.')
    if (error.code === 'over_request_rate_limit') throw new Error('Zu viele Versuche. Bitte warte kurz und versuche es nochmals.')
    throw new Error(verbindungsMeldung(error))
  }
  const kind = await aktuellesKind()
  if (!kind) {
    await supabase().auth.signOut()
    throw new Error('Benutzername oder Passwort stimmt nicht.')
  }
  return kind
}

export interface MeineKlasse {
  id: string
  name: string
  /** «M. Keller» */
  lehrperson: string
  /** Die Lehrperson hat die Anfrage noch nicht angenommen */
  wartet: boolean
  /** Hat diese Klasse eine Rangliste? */
  rangliste: boolean
}

/** Alle Klassen des angemeldeten Kindes, auch bei mehreren Lehrpersonen, dazu die offenen Anfragen */
export async function meineKlassen(): Promise<MeineKlasse[]> {
  const { data, error } = await supabase().rpc('hub_kind_klassen')
  if (error) throw new Error(verbindungsMeldung(error))
  return (data ?? []) as MeineKlasse[]
}

const BEITRETEN_FEHLER: Record<string, string> = {
  unbekannt: 'Diesen Code gibt es nicht. Prüfe ihn nochmals.',
  dabei: 'Du bist schon in dieser Klasse.',
  wartet: 'Du hast schon angefragt. Warte, bis deine Lehrperson dich annimmt.',
  zu_viele: 'Du hast schon 5 offene Anfragen. Warte, bis eine angenommen ist.',
}

/** Mit dem Klassen-Code anfragen. Die Lehrperson der Klasse nimmt an. */
export async function klasseBeitreten(code: string): Promise<void> {
  const sauber = codeBereinigen(code)
  if (sauber.length !== 6) throw new Error('Der Klassen-Code hat 6 Zeichen, zum Beispiel K7F3QA.')
  const { data, error } = await supabase().rpc('hub_kind_klasse_beitreten', { p_code: sauber })
  if (error) throw new Error(verbindungsMeldung(error))
  const fehler = BEITRETEN_FEHLER[String(data)]
  if (fehler) throw new Error(fehler)
}

export async function meldeKindAb(): Promise<void> {
  await supabase().auth.signOut()
}

export async function aendereEigenesPasswort(aktuell: string, neu: string): Promise<void> {
  const fehler = kinderPasswortFehler(neu)
  if (fehler) throw new Error(fehler)
  await serverAufruf({ aktion: 'eigenes_passwort', aktuell, neu })
}
