/* Seite eines Schülers: Kennzahlen, Diagramm, häufige Fehler und Verlauf. Alles Rechnen steht hier, nicht in der Seite. */
import { supabase } from './supabase'
import { LERNZIELE, lernzielVon } from './lernziele'
import { aufgabenPool } from './dummyAufgaben'
import { lernzielTitel, type ProtokollEintrag } from './protokoll'

export interface KindRundeVoll {
  fach: string
  thema: string
  richtig: number
  gesamt: number
  stern: boolean
  fehler: { vorlage?: string; frage: string }[]
  zeit: string
  /** null: Runde von früher, das Level wurde noch nicht gemerkt */
  stufe: number | null
  /** null: Runde von früher, die Dauer wurde noch nicht gemerkt */
  sekunden: number | null
}

/** Alle Übungsrunden eines eigenen Kindes, die neuste zuerst */
export async function hubKindRundenVoll(schuelerId: string): Promise<KindRundeVoll[]> {
  const { data, error } = await supabase().rpc('hub_kind_runden_voll', { p_schueler: schuelerId, p_limit: 2000 })
  if (error) throw new Error('Die Runden konnten nicht geladen werden. Bitte versuche es nochmals.')
  return ((data as KindRundeVoll[] | null) ?? []).map((r) => ({ ...r, fehler: r.fehler ?? [] }))
}

export type KindZeitraum = 'heute' | 'woche' | 'monat' | 'alles'
export const KIND_ZEITRAEUME: { id: KindZeitraum; label: string }[] = [
  { id: 'heute', label: 'Heute' },
  { id: 'woche', label: '7 Tage' },
  { id: 'monat', label: '30 Tage' },
  { id: 'alles', label: 'Gesamt' },
]

/** Liegt die Zeit im Zeitraum? Gerechnet in Kalendertagen, heute zählt mit. */
export function imZeitraum(iso: string, wahl: KindZeitraum, jetzt: Date = new Date()): boolean {
  if (wahl === 'alles') return true
  const tage = wahl === 'heute' ? 0 : wahl === 'woche' ? 6 : 29
  return new Date(iso).getTime() >= new Date(jetzt.getFullYear(), jetzt.getMonth(), jetzt.getDate() - tage).getTime()
}

/** Anteil richtiger Antworten in Prozent, null ohne Aufgaben */
export function trefferquote(runden: Pick<KindRundeVoll, 'richtig' | 'gesamt'>[]): number | null {
  const gesamt = runden.reduce((s, r) => s + r.gesamt, 0)
  return gesamt ? Math.round((runden.reduce((s, r) => s + r.richtig, 0) * 100) / gesamt) : null
}

export const lernzeitSekunden = (runden: Pick<KindRundeVoll, 'sekunden'>[]) => runden.reduce((s, r) => s + (r.sekunden ?? 0), 0)

/** «45 Sek.», «12 Min.», «2 Std. 5 Min.» */
export function dauerText(sekunden: number): string {
  if (sekunden < 60) return `${sekunden} Sek.`
  const min = Math.round(sekunden / 60)
  if (min < 60) return `${min} Min.`
  const rest = min % 60
  return rest ? `${Math.floor(min / 60)} Std. ${rest} Min.` : `${Math.floor(min / 60)} Std.`
}

/* ---------- Häufige Fehler nach Lernziel ---------- */
export type FehlerEntwicklung = 'besser' | 'gleich' | 'schlechter'

export interface LernzielFehler {
  schluessel: string
  name: string
  fach: string
  thema: string
  /** Falsche Aufgaben in den letzten (höchstens 10) Runden dieses Themas */
  fehler: number
  /** Auf so viele Runden bezieht sich die Zahl */
  runden: number
  /** null: zu wenige Runden für einen Vergleich */
  entwicklung: FehlerEntwicklung | null
  /** Gemerkte Aufgaben mit Antwort und Lösung, die neuste zuerst */
  aufgaben: ProtokollEintrag[]
}

export const OHNE_LERNZIEL = 'Eigene und weitere Aufgaben'

/** Neuere Hälfte der Runden gegen die ältere: weniger Fehler pro Runde ist besser. «proRunde» beginnt mit der neusten. */
export function entwicklung(proRunde: number[]): FehlerEntwicklung | null {
  if (proRunde.length < 4) return null
  const halb = Math.floor(proRunde.length / 2)
  const schnitt = (l: number[]) => l.reduce((s, x) => s + x, 0) / l.length
  const neu = schnitt(proRunde.slice(0, halb))
  const alt = schnitt(proRunde.slice(-halb))
  return neu < alt ? 'besser' : neu > alt ? 'schlechter' : 'gleich'
}

/** Fasst falsche Antworten der Runden und die gemerkten Aufgaben pro Lernziel und Thema zusammen, die meisten Fehler zuerst */
export function fehlerNachLernziel(runden: KindRundeVoll[], protokoll: ProtokollEintrag[]): LernzielFehler[] {
  const jeThema = new Map<string, KindRundeVoll[]>()
  for (const r of runden) jeThema.set(r.thema, [...(jeThema.get(r.thema) ?? []), r])
  const zielName = (vorlage: string | undefined) => lernzielVon(vorlage)?.name ?? OHNE_LERNZIEL

  const gruppen = new Map<string, LernzielFehler>()
  const gruppe = (name: string, fach: string, thema: string) => {
    const schluessel = `${thema}|${name}`
    let g = gruppen.get(schluessel)
    if (!g) gruppen.set(schluessel, (g = { schluessel, name, fach, thema, fehler: 0, runden: 0, entwicklung: null, aufgaben: [] }))
    return g
  }
  for (const [thema, liste] of jeThema) {
    const letzte = [...liste].sort((a, b) => b.zeit.localeCompare(a.zeit)).slice(0, 10)
    const namen = new Set(letzte.flatMap((r) => r.fehler.map((f) => zielName(f.vorlage))))
    for (const name of namen) {
      const proRunde = letzte.map((r) => r.fehler.filter((f) => zielName(f.vorlage) === name).length)
      const g = gruppe(name, letzte[0]?.fach ?? '', thema)
      g.fehler = proRunde.reduce((s, x) => s + x, 0)
      g.runden = letzte.length
      g.entwicklung = entwicklung(proRunde)
    }
  }
  for (const e of protokoll) {
    if (e.ergebnis === 'hinweis') continue
    gruppe(lernzielTitel(e) ?? OHNE_LERNZIEL, e.fach, e.thema).aufgaben.push(e)
  }
  return [...gruppen.values()].sort((a, b) => b.fehler - a.fehler || b.aufgaben.length - a.aufgaben.length || a.name.localeCompare(b.name, 'de-CH'))
}

/** Die Lernziele, die ein festes Thema hat */
export function lernzieleVomThema(themaId: string): { id: string; name: string; stufe: number }[] {
  const vorlagen = new Set(aufgabenPool.filter((a) => a.themaId === themaId && !a.ohneLevel).map((a) => a.vorlage))
  return LERNZIELE.filter((z) => z.vorlagen.some((v) => vorlagen.has(v))).map((z) => ({ id: z.id, name: z.name, stufe: z.stufe ?? 1 }))
}

/* ---------- Verlauf: gleiche Runden zusammenfassen ---------- */
export interface RundenGruppe {
  schluessel: string
  fach: string
  thema: string
  stufe: number | null
  /** Die neuste zuerst */
  runden: KindRundeVoll[]
  richtig: number
  gesamt: number
  sekunden: number
  sterne: number
}

/** Runden direkt nacheinander, am selben Tag, im selben Thema und Level, gehören zusammen */
export function rundenGruppieren(runden: KindRundeVoll[]): RundenGruppe[] {
  const gruppen: RundenGruppe[] = []
  for (const r of [...runden].sort((a, b) => b.zeit.localeCompare(a.zeit))) {
    let g = gruppen[gruppen.length - 1]
    const gleich = g && g.thema === r.thema && g.fach === r.fach && g.stufe === r.stufe && new Date(g.runden[0]!.zeit).toDateString() === new Date(r.zeit).toDateString()
    if (!g || !gleich) {
      g = { schluessel: `${r.zeit}|${r.thema}`, fach: r.fach, thema: r.thema, stufe: r.stufe, runden: [], richtig: 0, gesamt: 0, sekunden: 0, sterne: 0 }
      gruppen.push(g)
    }
    g.runden.push(r)
    g.richtig += r.richtig
    g.gesamt += r.gesamt
    g.sekunden += r.sekunden ?? 0
    if (r.stern) g.sterne += 1
  }
  return gruppen
}
