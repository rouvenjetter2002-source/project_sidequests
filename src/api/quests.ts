/* Quests: jeden Tag drei Aufträge (leicht, mittel, schwer), jede gibt 100 Coins.
   Bei echten Kindern wählt und zählt die Datenbank (20270201_quests.sql); hier steht dieselbe Regel für die Beispiel-Kinder. */
import { tagText } from './flamme'

export const QUEST_COINS = 100
export const QUEST_ARTEN = ['richtig', 'sauber', 'folge', 'runden', 'themen'] as const
export type QuestArt = (typeof QUEST_ARTEN)[number]
export interface Quest { art: QuestArt; ziel: number; stand: number; fertig: boolean }
export interface QuestTag { tag: string; liste: Quest[] }

export function questText(q: Pick<Quest, 'art' | 'ziel'>): string {
  switch (q.art) {
    case 'richtig': return `Löse ${q.ziel} Aufgaben richtig.`
    case 'sauber': return `Löse ${q.ziel} Aufgaben beim ersten Versuch und ohne Hinweis.`
    case 'folge': return `Löse ${q.ziel} Aufgaben hintereinander richtig.`
    case 'runden': return q.ziel === 1 ? 'Beende 1 Runde und löse mindestens die Hälfte richtig.' : `Beende ${q.ziel} Runden und löse jedes Mal mindestens die Hälfte richtig.`
    case 'themen': return 'Löse in 2 verschiedenen Themen je 5 Aufgaben richtig.'
  }
}

/** Stand aus der Datenbank prüfen; Unbekanntes fällt weg */
export function questsAusDb(roh: unknown): QuestTag | null {
  const r = roh as { tag?: unknown; liste?: unknown } | null
  if (!r || typeof r.tag !== 'string' || !Array.isArray(r.liste)) return null
  const liste = (r.liste as Quest[]).filter((q) => QUEST_ARTEN.includes(q.art)).map((q) => ({ art: q.art, ziel: Number(q.ziel) || 1, stand: Number(q.stand) || 0, fertig: q.fertig === true }))
  return { tag: r.tag, liste }
}

/* ---------- Beispiel-Kinder ---------- */
export interface QuestZaehler { tag: string; wahl: { art: QuestArt; ziel: number; fertig: boolean }[]; richtig: number; sauber: number; folge: number; folgeMax: number; runden: number; themen: Record<string, number> }
const POOL: [QuestArt, number][][] = [
  [['richtig', 5], ['sauber', 3], ['folge', 3]],
  [['richtig', 12], ['sauber', 8], ['folge', 5], ['runden', 1]],
  [['richtig', 25], ['sauber', 15], ['folge', 8], ['runden', 2]],
]
export function neueQuests(kind: string, heute = new Date()): QuestZaehler {
  const tag = tagText(heute)
  let h = 7
  for (const c of `${kind}:${tag}`) h = (h * 31 + c.charCodeAt(0)) >>> 0
  const wahl: QuestZaehler['wahl'] = []
  for (const stufe of POOL) {
    const frei = stufe.filter(([art]) => !wahl.some((w) => w.art === art))
    const [art, ziel] = frei[h % frei.length]!
    wahl.push({ art, ziel, fertig: false })
    h = (h * 1103515245 + 12345) >>> 7
  }
  return { tag, wahl, richtig: 0, sauber: 0, folge: 0, folgeMax: 0, runden: 0, themen: {} }
}
const standVon = (z: QuestZaehler, art: QuestArt): number =>
  art === 'folge' ? z.folgeMax : art === 'themen' ? Object.values(z.themen).sort((a, b) => b - a).slice(0, 2).reduce((s, n) => s + Math.min(5, n), 0) : z[art]
export const questTag = (z: QuestZaehler): QuestTag => ({ tag: z.tag, liste: z.wahl.map((w) => ({ ...w, stand: w.fertig ? w.ziel : Math.min(w.ziel, standVon(z, w.art)) })) })
export function questAntwort(z: QuestZaehler, richtig: boolean, erster: boolean, hilfe: boolean, thema: string): void {
  if (!richtig) { z.folge = 0; return }
  z.richtig += 1
  if (erster && !hilfe) z.sauber += 1
  z.folge = erster ? z.folge + 1 : 0
  z.folgeMax = Math.max(z.folgeMax, z.folge)
  if (thema) z.themen[thema] = (z.themen[thema] ?? 0) + 1
}
export function questRunde(z: QuestZaehler, richtig: number, gesamt: number): void {
  if (gesamt >= 5 && richtig * 2 >= gesamt) z.runden += 1
}
/** Fertige Quests einmal abrechnen: gibt die Coins zurück */
export function questsAbrechnen(z: QuestZaehler): number {
  const neu = z.wahl.filter((w) => !w.fertig && standVon(z, w.art) >= w.ziel)
  for (const w of neu) w.fertig = true
  return neu.length * QUEST_COINS
}
