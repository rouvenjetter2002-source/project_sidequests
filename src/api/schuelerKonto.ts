/* Konto der Kinder: Anmelden mit Klassen-Code oder Benutzername, Abmelden, eigenes Passwort ändern. */
import { supabase } from './supabase'
import { serverAufruf } from './hubSchueler'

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

export async function meldeKindAb(): Promise<void> {
  await supabase().auth.signOut()
}

export async function aendereEigenesPasswort(aktuell: string, neu: string): Promise<void> {
  const fehler = kinderPasswortFehler(neu)
  if (fehler) throw new Error(fehler)
  await serverAufruf({ aktion: 'eigenes_passwort', aktuell, neu })
}
