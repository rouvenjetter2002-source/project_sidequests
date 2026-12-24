/*
  «Aufgaben anschauen»: Aufgaben, die ein Kind nicht auf Anhieb ohne Hinweis lösen konnte.
  Gespeichert wird die Aufgabe so, wie das Kind sie gesehen hat, und jeder Versuch.
*/
import { supabase } from './supabase'
import { lernzielVon, zielName } from './lernziele'
import { gesuchterStrich, teilstriche, type BildStelleDb, type GruppenDb, type LueckenDb, type MehrfachDb, type ReihenfolgeDb, type StrahlDb, type VerbindenDb, type WortDb } from './arten'
import { hoelzchenAnzahl, hoelzchenPlaetze } from './hoelzchen'
import { spielLoesung } from './grundSpiel'
import { zahlText } from './zahlEingabe'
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
  const zeit = e.sekunden === 1 ? '1 Sekunde' : e.sekunden < 90 ? `${e.sekunden} Sekunden` : `${Math.round(e.sekunden / 60)} Minuten`
  const wie = e.ergebnis === 'falsch' ? 'nicht gelöst' : e.ergebnis === 'spaeter' ? 'beim 2. Versuch richtig' : 'richtig mit Hinweis'
  return `${hinweise}, ${zeit}, ${wie}`
}

/** Zu welchem Lernziel der Eintrag gehört (bei der Lernkontrolle steht es als «lz:…» in der Vorlage) */
export function lernzielTitel(e: Pick<ProtokollEintrag, 'vorlage'> | undefined): string | null {
  const v = e?.vorlage ?? ''
  if (v.startsWith('lz:')) return zielName(v.slice(3)) ?? null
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

const klartext = (t: string) => t.replace(/\{([^|{}]+)\|([^|{}]+)\}/g, '$1/$2')

function artLoesung(art: string, inhalt: unknown): string {
  if (art === 'wort') return (inhalt as WortDb).loesungen[0] ?? ''
  if (art === 'mehrfach') return (inhalt as MehrfachDb).richtig.map((i) => (inhalt as MehrfachDb).antworten[i]).join(', ')
  if (art === 'luecken') return (inhalt as LueckenDb).woerter.join(', ')
  if (art === 'reihenfolge') return (inhalt as ReihenfolgeDb).eintraege.join(' → ')
  if (art === 'gruppen') return (inhalt as GruppenDb).karten.map((k) => `${k.text} → ${(inhalt as GruppenDb).gruppen[k.gruppe]}`).join(', ')
  if (art === 'verbinden') return (inhalt as VerbindenDb).paare.map((p) => `${p.links} → ${p.rechts}`).join(', ')
  if (art === 'zahlenstrahl') return zahlText(teilstriche(inhalt as StrahlDb)[gesuchterStrich(inhalt as StrahlDb)] as number)
  return art === 'bildstelle' && (inhalt as BildStelleDb) ? 'die markierte Stelle' : ''
}

/** Die richtige Antwort als Text, gleich geschrieben wie die Antwort des Kindes */
export function richtigeAntwort(e: Pick<ProtokollEintrag, 'aufgabe' | 'versuche'>): string {
  const gemerkt = e.versuche[0]?.stand?.loesung
  if (typeof gemerkt === 'string') return klartext(gemerkt)
  const a = e.aufgabe
  if (a.eingabe) return `${a.eingabe.zaehler}/${a.eingabe.nenner}`
  if (a.eingabe2) return `${a.eingabe2.zaehlerA}/${a.eingabe2.nenner} und ${a.eingabe2.zaehlerB}/${a.eingabe2.nenner}`
  if (a.faerben) return `${a.faerben.k} von ${a.faerben.n} Teilen gefärbt`
  if (a.legen) return `${hoelzchenAnzahl(a.legen.form, a.legen.n)} Hölzchen gelegt`
  if (a.tabelle) return `Tabelle: ${a.tabelle.figuren.map((f, i) => `Figur ${f}: ${a.tabelle?.werte[i]}`).join(', ')}`
  if (a.tabelleFehler) return String(a.tabelleFehler.werte[a.tabelleFehler.fehler])
  if (a.strahl) return `${a.strahl.z}/${a.strahl.n}`
  if (a.ordnen) return a.ordnen.reihenfolge.map((k) => `${a.ordnen?.karten[k]?.z}/${a.ordnen?.karten[k]?.n}`).join(', ')
  if (a.zahl) return a.zahl.term?.richtig ?? String(a.zahl.wert)
  if (a.freieZahl) return zahlText(a.freieZahl.wert)
  if (a.eigeneArt) return artLoesung(a.eigeneArt.art, a.eigeneArt.inhalt)
  const r = a.antworten?.[a.richtig]
  return klartext(r?.text || r?.alt || '')
}

/** Alle Eingaben und Markierungen für die richtige Lösung: so sieht die Aufgabe grün ausgefüllt aus */
export function loesungStand(a: Aufgabe): Record<string, unknown> {
  const stand: Record<string, unknown> = { gewaehlt: a.richtig, rueck: '' }
  if (a.eingabe) Object.assign(stand, { eingabeZaehler: String(a.eingabe.zaehler), eingabeNenner: String(a.eingabe.nenner), feldZ: 'richtig', feldN: 'richtig' })
  if (a.eingabe2) {
    const e = a.eingabe2
    Object.assign(stand, { ein4: [e.zaehlerA, e.nenner, e.zaehlerB, e.nenner].map(String), feld4: ['richtig', 'richtig', 'richtig', 'richtig'] })
  }
  if (a.faerben) stand.gefaerbt = Array.from({ length: a.faerben.n }, (_, i) => i < (a.faerben?.k ?? 0))
  if (a.legen) stand.gelegt = hoelzchenPlaetze(a.legen.form, a.legen.n + 1).map((p) => p.fig <= (a.legen?.n ?? 0))
  if (a.tabelle) Object.assign(stand, { tabEin: a.tabelle.werte.map(String), tabMarken: a.tabelle.gegeben.map((g) => (g ? '' : 'richtig')) })
  if (a.tabelleFehler) {
    const t = a.tabelleFehler
    Object.assign(stand, { fehlTeil: 2, fehlEin: String(t.werte[t.fehler]), fehlMarken: t.figuren.map((_, i) => (i === t.fehler ? 'richtig' : '')) })
  }
  if (a.strahl) stand.strahlWahl = a.strahl.z
  if (a.ordnen) Object.assign(stand, { ordnenWahl: [...a.ordnen.reihenfolge], ordnenMarken: a.ordnen.reihenfolge.map(() => true) })
  if (a.zahl) Object.assign(stand, { eingabeZahl: a.zahl.term?.richtig ?? String(a.zahl.wert), feldZahl: 'richtig' })
  if (a.freieZahl) Object.assign(stand, { eingabeFrei: String(a.freieZahl.wert), feldFrei: 'richtig' })
  if (a.eigeneArt) stand.art = { loesung: true }
  if (a.spiel) Object.assign(stand, { spielEin: spielLoesung(a.spiel), spielMarken: spielLoesung(a.spiel).map((t) => (t ? 'richtig' : '')) })
  return stand
}

/** Der Lösungsstand zum Anzeigen, auch für Fragen aus Lernkontrollen */
export function loesungAnsicht(a: Aufgabe): Record<string, unknown> {
  const k = (a as { kontrolle?: { zahl?: number; wahl?: { richtig: number }; term?: { a: number; b: number; variable: string } } }).kontrolle
  if (!k) return loesungStand(a)
  return { antwort: k.wahl ? k.wahl.richtig : k.term ? `${k.term.a}${k.term.variable}+${k.term.b}` : k.zahl }
}

export interface Fehlerart {
  /** Der Denkfehler (Rückmeldung) oder die falsche Antwort */
  text: string
  /** Die falsche und die richtige Antwort; «beispiel», wenn nicht alle dieselbe haben */
  antwort: string
  richtig: string
  beispiel: boolean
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
        const antwort = klartext(e.versuche[0]?.text ?? '')
        const richtig = richtigeAntwort(e)
        const a = arten.get(schluessel) ?? { text, antwort, richtig, beispiel: false, kinder: [], eintraege: [] }
        if (a.antwort !== antwort || a.richtig !== richtig) a.beispiel = true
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
