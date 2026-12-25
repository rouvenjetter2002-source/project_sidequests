/* Konto der Lehrperson: registrieren, anmelden, abmelden. Passwörter speichert Supabase gehasht. */
import { supabase } from './supabase'
import { fortschrittVergessen } from './hubFortschrittDaten'

export interface Lehrperson {
  id: string
  vorname: string
  nachname: string
  email: string
}

export interface Registrierung {
  vorname: string
  nachname: string
  email: string
  passwort: string
}

/** «angemeldet»: sofort drin. «bestaetigen»: zuerst den Link in der E-Mail anklicken. */
export type RegistrierungsErgebnis = 'angemeldet' | 'bestaetigen'

/* Gemerkte Lehrperson, damit nicht bei jedem Seitenwechsel die Datenbank gefragt wird */
let gemerkt: { userId: string; person: Lehrperson | null } | null = null
let beobachtet = false

function beobachten() {
  if (beobachtet) return
  beobachtet = true
  supabase().auth.onAuthStateChange((ereignis) => {
    if (ereignis === 'SIGNED_OUT') fortschrittVergessen()
    if (ereignis === 'SIGNED_OUT' || ereignis === 'SIGNED_IN' || ereignis === 'USER_UPDATED') gemerkt = null
  })
}

/** Übersetzt Fehler von Supabase in kurze deutsche Sätze */
function meldung(fehler: { code?: string; message?: string; status?: number }): string {
  switch (fehler.code) {
    case 'invalid_credentials':
      return 'E-Mail oder Passwort stimmt nicht.'
    case 'email_not_confirmed':
      return 'Bitte bestätige zuerst deine E-Mail-Adresse. Klicke dazu auf den Link in der E-Mail.'
    case 'user_already_exists':
    case 'email_exists':
      return 'Mit dieser E-Mail-Adresse gibt es schon ein Konto. Bitte melde dich an.'
    case 'same_password':
      return 'Das neue Passwort muss anders sein als das alte.'
    case 'weak_password':
      return 'Das Passwort ist zu schwach. Bitte beachte die Regeln.'
    case 'over_email_send_rate_limit':
    case 'over_request_rate_limit':
      return 'Zu viele Versuche. Bitte warte ein paar Minuten und versuche es nochmals.'
    case 'email_address_invalid':
      return 'Diese E-Mail-Adresse wird nicht angenommen.'
    case 'signup_disabled':
      return 'Neue Konten können im Moment nicht erstellt werden. Bitte melde dich bei der Leitung von Sidequests.'
  }
  if (fehler.status === 0 || /fetch/i.test(fehler.message ?? '')) {
    return 'Keine Verbindung. Bitte prüfe das Internet und versuche es nochmals.'
  }
  return 'Etwas hat nicht geklappt. Bitte versuche es nochmals.'
}

export async function registriereLehrperson(daten: Registrierung): Promise<RegistrierungsErgebnis> {
  const { data, error } = await supabase().auth.signUp({
    email: daten.email.trim(),
    password: daten.passwort,
    options: {
      data: { rolle: 'lehrperson', vorname: daten.vorname.trim(), nachname: daten.nachname.trim() },
      emailRedirectTo: `${window.location.origin}/lehrperson/anmelden`,
    },
  })
  if (error) throw new Error(meldung(error))
  /* Supabase meldet ein schon vorhandenes Konto so: Benutzer ohne Anmeldewege */
  if (data.user && data.user.identities?.length === 0) {
    throw new Error(meldung({ code: 'user_already_exists' }))
  }
  return data.session ? 'angemeldet' : 'bestaetigen'
}

export async function meldeLehrpersonAn(email: string, passwort: string): Promise<Lehrperson> {
  const { error } = await supabase().auth.signInWithPassword({ email: email.trim(), password: passwort })
  if (error) throw new Error(meldung(error))
  gemerkt = null
  const person = await aktuelleLehrperson()
  if (!person) {
    await supabase().auth.signOut()
    throw new Error('Zu dieser E-Mail-Adresse gibt es kein Konto für Lehrpersonen.')
  }
  return person
}

/** Schickt eine E-Mail mit einem Link zum Festlegen eines neuen Passworts.
    Supabase meldet nicht, ob es die Adresse gibt; so verrät die Seite das auch nicht. */
export async function schickePasswortLink(email: string): Promise<void> {
  const { error } = await supabase().auth.resetPasswordForEmail(email.trim(), {
    redirectTo: `${window.location.origin}/lehrperson/neues-passwort`,
  })
  if (error) throw new Error(meldung(error))
}

/** Prüft, ob der Link aus der E-Mail gültig war. Supabase liest ihn selbst aus der Adresse. */
export async function linkFuerNeuesPasswortGueltig(): Promise<boolean> {
  const hinweise = new URLSearchParams(window.location.hash.slice(1))
  if (hinweise.has('error') || hinweise.has('error_code')) return false
  const { data } = await supabase().auth.getSession()
  return data.session !== null
}

/** Speichert das neue Passwort der angemeldeten Lehrperson */
export async function setzeNeuesPasswort(passwort: string): Promise<void> {
  const { error } = await supabase().auth.updateUser({ password: passwort })
  if (error) throw new Error(meldung(error))
  gemerkt = null
}

export async function meldeLehrpersonAb(): Promise<void> {
  gemerkt = null
  await supabase().auth.signOut()
}

/** Die angemeldete Lehrperson, oder null, wenn niemand (oder keine Lehrperson) angemeldet ist */
export async function aktuelleLehrperson(): Promise<Lehrperson | null> {
  beobachten()
  const { data } = await supabase().auth.getSession()
  const userId = data.session?.user.id
  if (!userId) return null
  if (gemerkt?.userId === userId) return gemerkt.person
  const { data: zeile, error } = await supabase()
    .from('lehrpersonen')
    .select('id, vorname, nachname, email')
    .eq('id', userId)
    .maybeSingle()
  if (error) throw new Error(meldung(error))
  gemerkt = { userId, person: zeile ?? null }
  return gemerkt.person
}
