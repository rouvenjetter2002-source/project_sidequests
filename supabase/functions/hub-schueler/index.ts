/*
  Server-Programm des Lehrer-Hubs: Konten für Kinder anlegen, Passwort zurücksetzen, Kind löschen.
  Ausserdem: ein angemeldetes Kind ändert sein eigenes Passwort.
  Läuft bei Supabase. Den geheimen Schlüssel (SUPABASE_SERVICE_ROLE_KEY) setzt Supabase selbst, er steht nie im Code.
  Jeder Aufruf prüft: angemeldet, Lehrperson, und das Kind / die Klassen gehören dieser Lehrperson.
*/
import { createClient } from 'npm:@supabase/supabase-js@2'
import { neuesStartpasswort } from './passwort.ts'

const URL = Deno.env.get('SUPABASE_URL')!
const ANON = Deno.env.get('SUPABASE_ANON_KEY')!
const SERVICE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
const EMAIL_DOMAIN = 'schueler.sidequests.invalid'

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

class Fehler extends Error {
  constructor(public status: number, message: string) {
    super(message)
  }
}

function antwort(daten: unknown, status = 200) {
  return new Response(JSON.stringify(daten), { status, headers: { ...CORS, 'Content-Type': 'application/json' } })
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function pruefeVorname(wert: unknown): string {
  const v = typeof wert === 'string' ? wert.trim().replace(/\s+/g, ' ') : ''
  if (v.length < 1 || v.length > 30) throw new Fehler(400, 'Der Vorname muss 1 bis 30 Zeichen haben.')
  if (!/^[\p{L}][\p{L} '-]*$/u.test(v)) throw new Fehler(400, 'Der Vorname darf nur Buchstaben enthalten.')
  return v
}

/** Anfang des Nachnamens: 1 bis 3 Buchstaben, z. B. «P» oder «Pi» (bei gleichen Namen) */
function pruefeInitial(wert: unknown): string {
  const i = typeof wert === 'string' ? wert.trim().replace(/\.$/, '') : ''
  if (!/^\p{L}{1,3}$/u.test(i)) throw new Fehler(400, 'Bitte gib 1 bis 3 Buchstaben für den Nachnamen ein.')
  return i.charAt(0).toUpperCase() + i.slice(1).toLowerCase()
}

function pruefeIds(wert: unknown, max = 50): string[] {
  if (!Array.isArray(wert) || wert.length > max || !wert.every((x) => typeof x === 'string' && UUID.test(x))) {
    throw new Fehler(400, 'Ungültige Angaben.')
  }
  return [...new Set(wert as string[])]
}

function pruefeId(wert: unknown): string {
  if (typeof wert !== 'string' || !UUID.test(wert)) throw new Fehler(400, 'Ungültige Angaben.')
  return wert
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS })
  try {
    if (req.method !== 'POST') throw new Fehler(405, 'Nicht erlaubt.')

    /* Wer fragt? */
    const auth = req.headers.get('Authorization') ?? ''
    const nutzer = createClient(URL, ANON, { global: { headers: { Authorization: auth } } })
    const { data: angemeldet } = await nutzer.auth.getUser()
    /** Wer gerade angemeldet ist (Lehrperson oder Kind) */
    const ichId = angemeldet.user?.id
    if (!ichId) throw new Fehler(401, 'Bitte melde dich neu an.')

    const admin = createClient(URL, SERVICE, { auth: { persistSession: false, autoRefreshToken: false } })
    const eingabe = await req.json().catch(() => ({}))

    /* Ein Kind ändert sein eigenes Passwort (Regel für Kinder: mindestens 6 Zeichen) */
    if (eingabe.aktion === 'eigenes_passwort') {
      const { data: ich, error: ichFehler } = await admin.from('schueler').select('id').eq('id', ichId).maybeSingle()
      if (ichFehler) throw new Error(ichFehler.message)
      if (!ich) throw new Fehler(403, 'Hier können nur Kinder ihr Passwort ändern.')
      const aktuell = typeof eingabe.aktuell === 'string' ? eingabe.aktuell : ''
      const neu = typeof eingabe.neu === 'string' ? eingabe.neu : ''
      if ([...neu].length < 6) throw new Fehler(400, 'Das neue Passwort braucht mindestens 6 Zeichen.')
      if ([...neu].length > 50) throw new Fehler(400, 'Das neue Passwort darf höchstens 50 Zeichen haben.')
      if (neu === aktuell) throw new Fehler(400, 'Das neue Passwort ist gleich wie das alte.')
      /* Stimmt das aktuelle Passwort? (Probe-Anmeldung, die gleich wieder vergessen wird) */
      const pruefer = createClient(URL, ANON, { auth: { persistSession: false, autoRefreshToken: false } })
      const { error: falsch } = await pruefer.auth.signInWithPassword({ email: angemeldet.user!.email ?? '', password: aktuell })
      if (falsch) throw new Fehler(400, 'Das aktuelle Passwort stimmt nicht.')
      /* Ändern. Das Startpasswort im Lehrer-Hub verschwindet dabei automatisch. */
      const { error } = await admin.auth.admin.updateUserById(ichId, { password: neu })
      if (error) throw new Error(error.message)
      return antwort({ ok: true })
    }

    const { data: lp, error: lpFehler } = await admin.from('lehrpersonen').select('id').eq('id', ichId).maybeSingle()
    if (lpFehler) throw new Error(lpFehler.message)
    if (!lp) throw new Fehler(403, 'Nur Lehrpersonen dürfen das.')

    /** Gehört das Kind dieser Lehrperson? */
    async function eigenesKind(id: string) {
      const { data, error } = await admin.from('schueler').select('id').eq('id', id).eq('lehrperson_id', ichId).maybeSingle()
      if (error) throw new Error(error.message)
      if (!data) throw new Fehler(404, 'Dieses Kind gibt es nicht oder es gehört nicht zu deinem Konto.')
    }

    switch (eingabe.aktion) {
      case 'erstellen': {
        const vorname = pruefeVorname(eingabe.vorname)
        const initial = pruefeInitial(eingabe.initial)
        const klassen = pruefeIds(eingabe.klassen ?? [])
        if (klassen.length) {
          const { count, error } = await admin
            .from('klassen')
            .select('id', { count: 'exact', head: true })
            .in('id', klassen)
            .eq('lehrperson_id', ichId)
          if (error) throw new Error(error.message)
          if (count !== klassen.length) throw new Fehler(403, 'Diese Klasse gehört nicht zu deinem Konto.')
        }

        /* Freien Benutzernamen holen und Konto anlegen (bei gleichzeitigen Anfragen nochmals versuchen) */
        for (let versuch = 0; versuch < 5; versuch++) {
          const { data: benutzername, error: e1 } = await admin.rpc('hub_intern_benutzername', {
            p_vorname: vorname,
            p_initial: initial,
          })
          if (e1 || typeof benutzername !== 'string') throw new Error(e1?.message ?? 'benutzername')
          const passwort = neuesStartpasswort()
          const { data: neu, error: e2 } = await admin.auth.admin.createUser({
            email: `${benutzername}@${EMAIL_DOMAIN}`,
            password: passwort,
            email_confirm: true,
            app_metadata: { rolle: 'schueler' },
          })
          if (e2) {
            if (e2.code === 'email_exists' || e2.code === 'user_already_exists') continue
            throw new Error(e2.message)
          }
          const id = neu.user.id
          const { error: e3 } = await admin.rpc('hub_intern_schueler_speichern', {
            p_id: id,
            p_lehrperson: ichId,
            p_vorname: vorname,
            p_initial: initial,
            p_benutzername: benutzername,
            p_passwort: passwort,
            p_klassen: klassen,
          })
          if (e3) {
            await admin.auth.admin.deleteUser(id)
            throw new Error(e3.message)
          }
          return antwort({ id, vorname, initial, benutzername, startpasswort: passwort, klassen })
        }
        throw new Fehler(409, 'Der Benutzername war gerade besetzt. Bitte versuche es nochmals.')
      }

      case 'passwort_zuruecksetzen': {
        const id = pruefeId(eingabe.schuelerId)
        await eigenesKind(id)
        const passwort = neuesStartpasswort()
        /* Zuerst das Passwort ändern (das löscht das alte Startpasswort), dann das neue merken */
        const { error: e1 } = await admin.auth.admin.updateUserById(id, { password: passwort })
        if (e1) throw new Error(e1.message)
        const { error: e2 } = await admin.rpc('hub_intern_startpasswort_setzen', { p_schueler: id, p_passwort: passwort })
        if (e2) throw new Error(e2.message)
        return antwort({ id, startpasswort: passwort })
      }

      case 'loeschen': {
        const id = pruefeId(eingabe.schuelerId)
        await eigenesKind(id)
        /* Löscht das Konto. Profil, Klassen-Zuordnung und Startpasswort verschwinden automatisch mit. */
        const { error } = await admin.auth.admin.deleteUser(id)
        if (error) throw new Error(error.message)
        return antwort({ id })
      }

      default:
        throw new Fehler(400, 'Unbekannte Aktion.')
    }
  } catch (e) {
    if (e instanceof Fehler) return antwort({ fehler: e.message }, e.status)
    console.error('hub-schueler', e)
    return antwort({ fehler: 'Etwas hat nicht geklappt. Bitte versuche es nochmals.' }, 500)
  }
})
