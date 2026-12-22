/* Passend zur Klasse: Schulstufe, wie viele Sterne es pro Thema gibt und was die Klasse im Shop sieht. */
import { supabase } from './supabase'
import { KATALOG, type Gegenstand } from './garderobe'
import { hubAusgeblendetKlasse } from './hubAusblenden'

export type Schulstufe = 'primar' | 'sek' | 'kanti'
export const SCHULSTUFEN: { id: Schulstufe; label: string }[] = [{ id: 'primar', label: 'Primar' }, { id: 'sek', label: 'Sek' }, { id: 'kanti', label: 'Kanti' }]
/** Dieser Eintrag blendet alles Gruselige aus, auch was später in den Shop kommt */
export const GRUSELIG = 'gruselig'

/** Sterne für die ganze Klasse und die Themen, für die eine andere Zahl gilt */
export interface KlassenSterne { klasse: number; themen: Map<string, number> }
export interface KlassenPassend { schulstufe: Schulstufe | null; sterne: KlassenSterne; shop: Set<string> }

export const sterneVonThema = (s: KlassenSterne, themaId: string): number => s.themen.get(themaId) ?? s.klasse
export const imShopVerborgen = (shop: ReadonlySet<string>, g: Gegenstand): boolean => shop.has(g.id) || (g.gruselig === true && shop.has(GRUSELIG))
/** Was man im Shop kaufen kann (Grundausstattung lässt sich nicht ausblenden) */
export const SHOP_WAREN = KATALOG.filter((g) => g.quelle === 'shop')

export function sterneText(n: number): string {
  if (n === 7) return 'Die Kinder sehen alle 7 Level.'
  return n === 1 ? 'Die Kinder sehen nur Level 1.' : `Die Kinder sehen Level 1 ${n === 2 ? 'und' : 'bis'} ${n}.`
}
export function shopText(shop: ReadonlySet<string>): string {
  const weg = SHOP_WAREN.filter((g) => imShopVerborgen(shop, g)).length
  const anfang = shop.has(GRUSELIG) ? 'Gruseliges ist ausgeblendet. ' : ''
  if (!weg) return `${anfang}Die Klasse sieht alle Gegenstände.`
  return `${anfang}${weg === 1 ? '1 Gegenstand ist' : `${weg} Gegenstände sind`} nicht zu sehen.`
}

export async function hubPassendLaden(klasseId: string): Promise<KlassenPassend> {
  const [k, t, weg] = await Promise.all([
    supabase().from('klassen').select('schulstufe, sterne_max').eq('id', klasseId).maybeSingle(),
    supabase().from('klassen_sterne').select('thema, sterne').eq('klasse_id', klasseId),
    hubAusgeblendetKlasse(klasseId),
  ])
  if (k.error || t.error) throw new Error('Die Einstellungen konnten nicht geladen werden.')
  const zeile = k.data as { schulstufe: Schulstufe | null; sterne_max: number } | null
  return {
    schulstufe: zeile?.schulstufe ?? null,
    sterne: { klasse: zeile?.sterne_max ?? 7, themen: new Map((t.data as { thema: string; sterne: number }[]).map((x) => [x.thema, x.sterne])) },
    shop: weg.gegenstaende,
  }
}

const NICHT_GESPEICHERT = 'Die Einstellung konnte nicht gespeichert werden. Bitte versuche es noch einmal.'
/** Setzt alle Einstellungen auf den Standard der Stufe */
export async function hubSchulstufeSetzen(klasseId: string, stufe: Schulstufe): Promise<void> {
  const { error } = await supabase().rpc('hub_klasse_schulstufe_setzen', { p_klasse: klasseId, p_stufe: stufe })
  if (error) throw new Error(NICHT_GESPEICHERT)
}
/** thema null = ganze Klasse; sterne null = dieses Thema wieder wie die Klasse */
export async function hubSterneSetzen(klasseId: string, thema: string | null, sterne: number | null): Promise<void> {
  const { error } = await supabase().rpc('hub_klasse_sterne_setzen', { p_klasse: klasseId, p_thema: thema, p_sterne: sterne })
  if (error) throw new Error(NICHT_GESPEICHERT)
}
