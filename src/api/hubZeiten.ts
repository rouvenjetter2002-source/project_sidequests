/* Übungszeiten pro Klasse: Ausserhalb sind «Sidequests» oder «Lernen» von selbst gesperrt. In den Ferien gelten die Zeiten vom Wochenende.
   Ob ein Kind gesperrt ist, entscheidet die Datenbank; hier wird nur eingestellt und für die Lehrperson beschrieben. */
import { supabase } from './supabase'
import { heuteTag } from './hubAusnahmen'
import type { Ferien } from './hubFerien'
import { SPERR_BEREICHE, SPERR_NAME, type SperrBereich } from './hubSperre'

/** Zeiten im Format «07:00» */
export interface Spanne { von: string; bis: string }
export interface Zeiten { woche: Spanne; frei: Spanne }
/** null = immer offen */
export type KlassenZeiten = Record<SperrBereich, Zeiten | null>
export const KEINE_ZEITEN: KlassenZeiten = { sidequests: null, lernen: null }
export const zeitenVorschlag = (): Zeiten => ({ woche: { von: '07:00', bis: '20:00' }, frei: { von: '09:00', bis: '20:00' } })

/** «07:00» → «7.00» */
export const uhr = (zeit: string): string => `${Number(zeit.slice(0, 2))}.${zeit.slice(3, 5)}`
const spanneText = (s: Spanne) => `${uhr(s.von)} bis ${uhr(s.bis)} Uhr`

/** Ein Satz pro Bereich, zum Beispiel «Sidequests: Montag bis Freitag 7.00 bis 20.00 Uhr, Wochenende 9.00 bis 20.00 Uhr. Lernen: immer offen.» */
export function zeitenText(z: KlassenZeiten): string {
  if (SPERR_BEREICHE.every((b) => !z[b])) return 'Keine. Sidequests und Lernen sind den ganzen Tag offen.'
  return SPERR_BEREICHE.map((b) => {
    const t = z[b]
    if (!t) return `${SPERR_NAME[b]}: immer offen.`
    const gleich = t.woche.von === t.frei.von && t.woche.bis === t.frei.bis
    return `${SPERR_NAME[b]}: ${gleich ? `jeden Tag ${spanneText(t.woche)}` : `Montag bis Freitag ${spanneText(t.woche)}, Wochenende ${spanneText(t.frei)}`}.`
  }).join(' ')
}

/** Was an den Eingaben nicht stimmt (leer = alles gut) */
export function zeitenFehler(z: KlassenZeiten): string {
  for (const b of SPERR_BEREICHE) {
    for (const s of z[b] ? [z[b].woche, z[b].frei] : []) {
      if (!s.von || !s.bis) return `Bitte fülle bei ${SPERR_NAME[b]} alle Zeiten aus.`
      if (s.von >= s.bis) return `Bei ${SPERR_NAME[b]} muss die zweite Zeit später sein als die erste.`
    }
  }
  return ''
}

/** Wie es gerade aussieht: offen und heute bis wann, oder zu und ab wann wieder offen */
export function zeitJetzt(z: Zeiten, ferien: Pick<Ferien, 'von' | 'bis'>[], jetzt: Date = new Date()): { offen: boolean; text: string } {
  const spanne = (d: Date) => {
    const tag = heuteTag(d)
    return [0, 6].includes(d.getDay()) || ferien.some((f) => tag >= f.von && tag <= f.bis) ? z.frei : z.woche
  }
  const uhrzeit = `${String(jetzt.getHours()).padStart(2, '0')}:${String(jetzt.getMinutes()).padStart(2, '0')}`
  const heute = spanne(jetzt)
  if (uhrzeit >= heute.von && uhrzeit < heute.bis) return { offen: true, text: `Die Kinder können es öffnen, heute bis ${uhr(heute.bis)} Uhr.` }
  if (uhrzeit < heute.von) return { offen: false, text: `Jetzt ist keine Übungszeit. Heute um ${uhr(heute.von)} Uhr geht es wieder auf.` }
  const morgen = new Date(jetzt.getFullYear(), jetzt.getMonth(), jetzt.getDate() + 1)
  return { offen: false, text: `Jetzt ist keine Übungszeit. Morgen um ${uhr(spanne(morgen).von)} Uhr geht es wieder auf.` }
}

interface Zeile { bereich: SperrBereich; woche_von: string; woche_bis: string; frei_von: string; frei_bis: string }

export async function hubZeitenLaden(klasseId: string): Promise<KlassenZeiten> {
  const { data, error } = await supabase().from('klassen_zeiten').select('bereich, woche_von, woche_bis, frei_von, frei_bis').eq('klasse_id', klasseId)
  if (error) throw new Error('Die Übungszeiten konnten nicht geladen werden.')
  const stand: KlassenZeiten = { ...KEINE_ZEITEN }
  for (const z of data as Zeile[]) {
    stand[z.bereich] = { woche: { von: z.woche_von.slice(0, 5), bis: z.woche_bis.slice(0, 5) }, frei: { von: z.frei_von.slice(0, 5), bis: z.frei_bis.slice(0, 5) } }
  }
  return stand
}

export async function hubZeitenSpeichern(klasseId: string, z: KlassenZeiten): Promise<void> {
  const setzen = SPERR_BEREICHE.flatMap((b) => {
    const t = z[b]
    return t ? [{ klasse_id: klasseId, bereich: b, woche_von: t.woche.von, woche_bis: t.woche.bis, frei_von: t.frei.von, frei_bis: t.frei.bis }] : []
  })
  const weg = SPERR_BEREICHE.filter((b) => !z[b])
  const antworten = await Promise.all([
    setzen.length ? supabase().from('klassen_zeiten').upsert(setzen, { onConflict: 'klasse_id,bereich' }) : null,
    weg.length ? supabase().from('klassen_zeiten').delete().eq('klasse_id', klasseId).in('bereich', weg) : null,
  ])
  if (antworten.some((a) => a?.error)) throw new Error('Die Übungszeiten konnten nicht gespeichert werden. Bitte versuche es noch einmal.')
}
