/* Standard-Einstellungen pro Schulstufe: die Werte stehen in der Datenbank (Tabelle schulstufen_standard). Hier wird verglichen und beschrieben. */
import { supabase } from './supabase'
import { hubPassendLaden, GRUSELIG, type Schulstufe } from './hubPassend'
import { hubZeitenLaden, uhr, type Zeiten } from './hubZeiten'
import { hubSoundsLaden, hubWettbewerbLaden } from './hubSperre'
import { hubHandyLaden } from './hubHandy'
import type { HandyModus } from './types'

/** Alles, was die Schulstufe einstellt */
export interface StandardWerte {
  sterne: number
  /** So viele Themen haben eine eigene Sternzahl (im Standard 0) */
  eigeneSterne: number
  gruseligWeg: boolean
  rangliste: boolean
  duelle: boolean
  sidequests: Zeiten | null
  lernen: Zeiten | null
  handy: HandyModus
  sounds: boolean
}
export type Standards = Record<Schulstufe, StandardWerte>
export type StandardFeld = 'sterne' | 'eigeneSterne' | 'shop' | 'rangliste' | 'duelle' | 'sidequestsWoche' | 'sidequestsFrei' | 'lernen' | 'handy' | 'sounds'
export interface Abweichung { feld: StandardFeld; name: string; jetzt: string; standard: string }

const anAus = (an: boolean) => (an ? 'an' : 'aus')
const spanne = (s: { von: string; bis: string } | undefined) => (s ? `${uhr(s.von)} bis ${uhr(s.bis)} Uhr` : 'immer offen')
const HANDY: Record<HandyModus, string> = { aus: 'offen', hinweis: 'Hinweis', sperren: 'gesperrt' }

/** Jede Einstellung als Name und Wort, in der Reihenfolge der Seite */
const FELDER: { feld: StandardFeld; name: string; wort: (w: StandardWerte) => string }[] = [
  { feld: 'sterne', name: 'Sterne pro Thema', wort: (w) => String(w.sterne) },
  { feld: 'eigeneSterne', name: 'Themen mit eigener Sternzahl', wort: (w) => (w.eigeneSterne ? String(w.eigeneSterne) : 'keine') },
  { feld: 'shop', name: 'Gruseliges im Shop', wort: (w) => (w.gruseligWeg ? 'ausgeblendet' : 'sichtbar') },
  { feld: 'sidequestsWoche', name: 'Sidequests, Montag bis Freitag', wort: (w) => spanne(w.sidequests?.woche) },
  { feld: 'sidequestsFrei', name: 'Sidequests, Wochenende und Ferien', wort: (w) => spanne(w.sidequests?.frei) },
  { feld: 'lernen', name: 'Lernen', wort: (w) => (w.lernen ? 'mit Zeiten' : 'immer offen') },
  { feld: 'rangliste', name: 'Rangliste', wort: (w) => anAus(w.rangliste) },
  { feld: 'duelle', name: 'Duelle', wort: (w) => anAus(w.duelle) },
  { feld: 'handy', name: '«Lernen» auf dem Handy', wort: (w) => HANDY[w.handy] },
  { feld: 'sounds', name: 'Sounds', wort: (w) => anAus(w.sounds) },
]

/** Was in der Klasse anders ist als im Standard */
export function abweichungen(jetzt: StandardWerte, standard: StandardWerte): Abweichung[] {
  return FELDER.map(({ feld, name, wort }) => ({ feld, name, jetzt: wort(jetzt), standard: wort(standard) })).filter((a) => a.jetzt !== a.standard)
}

/** Kurz, was die Stufe einstellt: für das Fenster «Neue Klasse» */
export function standardText(w: StandardWerte): string {
  const sterne = w.sterne === 1 ? '1 Stern pro Thema' : `${w.sterne} Sterne pro Thema`
  const shop = w.gruseligWeg ? 'nichts Gruseliges im Shop' : 'der ganze Shop'
  const wettbewerb = w.rangliste && w.duelle ? 'mit Rangliste und Duellen' : !w.rangliste && !w.duelle ? 'ohne Rangliste und Duelle' : w.rangliste ? 'mit Rangliste, ohne Duelle' : 'mit Duellen, ohne Rangliste'
  const zeit = w.sidequests ? `Sidequests ist unter der Woche von ${spanne(w.sidequests.woche)} offen, am Wochenende und in den Ferien von ${spanne(w.sidequests.frei)}.` : 'Sidequests ist immer offen.'
  return `${sterne}, ${shop}, ${wettbewerb}. ${zeit}`
}

interface Zeile {
  schulstufe: Schulstufe; sterne: number; gruselig_weg: boolean; rangliste: boolean; duelle: boolean
  woche_von: string | null; woche_bis: string | null; frei_von: string | null; frei_bis: string | null; handy: HandyModus; sounds: boolean
}
export async function hubStandardsLaden(): Promise<Standards> {
  const { data, error } = await supabase().from('schulstufen_standard').select('schulstufe, sterne, gruselig_weg, rangliste, duelle, woche_von, woche_bis, frei_von, frei_bis, handy, sounds')
  if (error || !data || data.length < 3) throw new Error('Die Standard-Einstellungen konnten nicht geladen werden.')
  const kurz = (z: string) => z.slice(0, 5)
  return Object.fromEntries((data as Zeile[]).map((z) => [z.schulstufe, {
    sterne: z.sterne, eigeneSterne: 0, gruseligWeg: z.gruselig_weg, rangliste: z.rangliste, duelle: z.duelle, lernen: null, handy: z.handy, sounds: z.sounds,
    sidequests: z.woche_von && z.woche_bis && z.frei_von && z.frei_bis
      ? { woche: { von: kurz(z.woche_von), bis: kurz(z.woche_bis) }, frei: { von: kurz(z.frei_von), bis: kurz(z.frei_bis) } } : null,
  }])) as unknown as Standards
}

/** Was in der Klasse gerade gilt */
export async function hubStandardStand(klasseId: string): Promise<{ stufe: Schulstufe | null; werte: StandardWerte }> {
  const [p, zeiten, w, handy, sounds] = await Promise.all([hubPassendLaden(klasseId), hubZeitenLaden(klasseId), hubWettbewerbLaden(klasseId), hubHandyLaden(klasseId), hubSoundsLaden(klasseId)])
  return {
    stufe: p.schulstufe,
    werte: { sterne: p.sterne.klasse, eigeneSterne: p.sterne.themen.size, gruseligWeg: p.shop.has(GRUSELIG), ...w, ...zeiten, handy, sounds },
  }
}
