/*
  «Aufgaben anschauen»: Aufgaben, die ein Kind nicht auf Anhieb ohne Hinweis lösen konnte.
  Gespeichert wird die Aufgabe so, wie das Kind sie gesehen hat, und jeder Versuch.
*/
import { supabase } from './supabase'
import { LERNZIELE, lernzielVon } from './lernziele'
import type { Aufgabe, CheckInFrage, CheckInRueckblick } from './types'

export type ProtokollArt = 'solo' | 'checkin' | 'kontrolle'
export type ProtokollErgebnis = 'falsch' | 'spaeter' | 'hinweis'

export interface Versuch {
  /** Was das Kind geantwortet hat, als Text */
  text: string
  /** Eingaben und Markierungen der Seite, damit die Ansicht genau gleich aussieht */
  stand?: Record<string, unknown>
}

export interface ProtokollNeu {
  art: ProtokollArt
  fach: string
  thema: string
  aufgabe: Aufgabe
  versuche: Versuch[]
  hinweise: number
  sekunden: number
  ergebnis: ProtokollErgebnis
}

export interface ProtokollEintrag extends ProtokollNeu {
  id: string
  schuelerId: string
  vorlage: string
  zeit: string
}

/** Bilder eigener Aufgaben haben eine Adresse, die nach kurzer Zeit abläuft: gemerkt wird nur der Speicherpfad */
export function bildPfadAus(url: string | undefined): string | null {
  const treffer = url ? /\/aufgaben-bilder\/([^?]+)/.exec(url) : null
  return treffer ? decodeURIComponent(treffer[1] as string) : null
}

export async function protokollSenden(p: ProtokollNeu): Promise<void> {
  const { error } = await supabase().rpc('hub_protokoll_speichern', {
    p_art: p.art,
    p_fach: p.fach,
    p_thema: p.thema,
    p_vorlage: p.aufgabe.vorlage ?? '',
    p_aufgabe: p.aufgabe,
    p_versuche: p.versuche.slice(-6),
    p_hinweise: p.hinweise,
    p_sekunden: Math.round(p.sekunden),
    p_ergebnis: p.ergebnis,
  })
  if (error) throw new Error(error.message)
}

interface Zeile {
  id: string
  schueler_id: string
  art: ProtokollArt
  fach: string
  thema: string
  vorlage: string
  aufgabe: Aufgabe
  versuche: Versuch[]
  hinweise: number
  sekunden: number
  ergebnis: ProtokollErgebnis
  erstellt_am: string
}

/** Einträge eines oder mehrerer Kinder, neueste zuerst */
export async function protokollLaden(schuelerIds: string[], hoechstens = 500): Promise<ProtokollEintrag[]> {
  if (!schuelerIds.length) return []
  const { data, error } = await supabase()
    .from('aufgaben_protokoll')
    .select('id, schueler_id, art, fach, thema, vorlage, aufgabe, versuche, hinweise, sekunden, ergebnis, erstellt_am')
    .in('schueler_id', schuelerIds)
    .order('erstellt_am', { ascending: false })
    .limit(hoechstens)
  if (error) throw new Error('Die Aufgaben konnten nicht geladen werden.')
  return (data as Zeile[]).map(({ schueler_id, erstellt_am, ...z }) => ({ ...z, schuelerId: schueler_id, zeit: erstellt_am }))
}

/* ---------- Auswerten ---------- */

/** Nicht gelöst: falsch oder erst beim zweiten Versuch (nur mit Hinweis gelöst zählt als gelöst) */
export const nichtGeloest = (e: { ergebnis: ProtokollErgebnis }) => e.ergebnis !== 'hinweis'

export function ergebnisText(e: Pick<ProtokollEintrag, 'art' | 'ergebnis' | 'hinweise' | 'sekunden'>): string {
  if (e.art !== 'solo') return 'Nicht gelöst'
  const hinweise = e.hinweise === 0 ? 'Kein Hinweis' : e.hinweise === 1 ? '1 Hinweis' : `${e.hinweise} Hinweise`
  const zeit = e.sekunden < 90 ? `${e.sekunden} Sekunden` : `${Math.round(e.sekunden / 60)} Minuten`
  const wie = e.ergebnis === 'falsch' ? 'nicht gelöst' : e.ergebnis === 'spaeter' ? 'beim 2. Versuch richtig' : 'richtig mit Hinweis'
  return `${hinweise}, ${zeit}, ${wie}`
}

/** Zu welchem Lernziel der Eintrag gehört (bei der Lernkontrolle steht es als «lz:…» in der Vorlage) */
export function lernzielTitel(e: Pick<ProtokollEintrag, 'vorlage'> | undefined): string | null {
  const v = e?.vorlage ?? ''
  if (v.startsWith('lz:')) return LERNZIELE.find((z) => z.id === v.slice(3))?.name ?? null
  return lernzielVon(v || undefined)?.name ?? null
}

/** Die Frage der Lernkontrolle, wie sie gespeichert ist */
export const kontrollFrage = (e: Pick<ProtokollEintrag, 'aufgabe'>): CheckInFrage | null => (e.aufgabe as unknown as { kontrolle?: CheckInFrage }).kontrolle ?? null

/** Falsche Fragen einer Lernkontrolle als Protokoll-Einträge */
export function kontrollEintraege(fach: string, lektion: string, rueckblick: CheckInRueckblick[]): ProtokollNeu[] {
  return rueckblick
    .filter((r) => !r.ok && r.frage)
    .map((r) => ({
      art: 'kontrolle',
      fach,
      thema: lektion,
      aufgabe: { frage: r.text, vorlage: `lz:${r.lernziel}`, kontrolle: r.frage } as unknown as Aufgabe,
      versuche: [{ text: r.deine, stand: { antwort: r.antwort ?? '', loesung: r.richtig } }],
      hinweise: 0,
      sekunden: 0,
      ergebnis: 'falsch',
    }))
}

export interface Fehlerart {
  /** Die falsche Antwort (bei gleichen Aufgaben) oder der gleiche Denkfehler */
  text: string
  kinder: string[]
  eintraege: ProtokollEintrag[]
}

export interface VorlagenFehler {
  vorlage: string
  /** Kinder mit mindestens einer nicht gelösten Aufgabe dieser Art */
  kinder: string[]
  eintraege: ProtokollEintrag[]
  arten: Fehlerart[]
}

const ohneZahlen = (t: string) => t.replace(/\d+(?:[.,]\d+)?/g, '…')

/**
 * Falsche erste Antwort bündeln: gleiche Aufgabe und gleiche Antwort gehören zusammen.
 * Wechseln nur die Zahlen, zählt die Rückmeldung (der Denkfehler) ohne Zahlen.
 */
export function fehlerSchluessel(e: ProtokollEintrag): { schluessel: string; text: string } {
  const erste = e.versuche[0]
  const antwort = erste?.text ?? ''
  const rueck = String(erste?.stand?.rueck ?? '')
  if (rueck) return { schluessel: ohneZahlen(rueck), text: rueck }
  return { schluessel: `${e.aufgabe.frage}|${antwort}`, text: antwort }
}

export function nachVorlagen(eintraege: ProtokollEintrag[]): VorlagenFehler[] {
  const gruppen = new Map<string, ProtokollEintrag[]>()
  for (const e of eintraege.filter(nichtGeloest)) {
    const k = e.vorlage || `${e.thema}|${e.aufgabe.frage}`
    gruppen.set(k, [...(gruppen.get(k) ?? []), e])
  }
  const kinderVon = (liste: ProtokollEintrag[]) => [...new Set(liste.map((e) => e.schuelerId))]
  return [...gruppen]
    .map(([vorlage, liste]) => {
      const arten = new Map<string, Fehlerart>()
      for (const e of liste) {
        const { schluessel, text } = fehlerSchluessel(e)
        const a = arten.get(schluessel) ?? { text, kinder: [], eintraege: [] }
        a.eintraege.push(e)
        a.kinder = kinderVon(a.eintraege)
        arten.set(schluessel, a)
      }
      return {
        vorlage,
        kinder: kinderVon(liste),
        eintraege: liste,
        arten: [...arten.values()].sort((a, b) => b.kinder.length - a.kinder.length || b.eintraege.length - a.eintraege.length),
      }
    })
    .sort((a, b) => b.kinder.length - a.kinder.length || b.eintraege.length - a.eintraege.length)
}
