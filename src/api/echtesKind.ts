/*
  Verbindet ein echt angemeldetes Kind mit der Datenbank:
  - beim Öffnen: Stand pro Thema und eingeschaltete Kurse laden, «zuletzt aktiv» merken
  - nach jeder Runde: Ergebnis speichern (die Datenbank entscheidet über den Stern)
  - Spielstand: Coins, Shop, Ausrüstung, Duelle und Lernstand (Lektionen, Lernziele, zuletzt …)
    Coins und Käufe rechnet die Datenbank selbst; der Lernstand wird nach jeder Änderung gespeichert.
  Die Inhalte (Aufgaben, Lektionen) kommen weiter aus dem Programm.
*/
import { tagText } from './flamme'
import { boosterAusDb } from './booster'
import type { TruhenArt } from './truhen'
import { protokollSenden, type ProtokollNeu } from './protokoll'
import { offeneRunden, offeneRundenVon, rundeAblegen, rundenSenden, type OffeneRunde, type SendeAntwort } from './rundenAblage'
import type { Api } from './index'
import type { LektionLauf } from './types'
import { supabase } from './supabase'
import { eindeutigeNamen } from './hubSchueler'
import { meineKlassen } from './schuelerKonto'
import { hubBildAdressen } from './hubBilder'
import { tafelNachlesen } from './tafelLive'
import { ansichtAuftraegeSetzen, ansichtBeitraegeSetzen } from './hubAktuelles'
import { lektionZusammenfassung } from './hubLernen'
import type { Wettbewerb } from './hubSperre'
import { ausgeblendetMengen, hubKindAusgeblendet, type Mengen } from './hubAusblenden'
import {
  ECHTES_KIND_ID,
  fachFarbeLokal,
  fachFarbenSetzen,
  ausgeblendetSetzen,
  eigeneKurseSetzen,
  echteAusruestungSetzen,
  echteCoins,
  echteCoinsSetzen, echteFlammeSetzen, echteQuestsSetzen, themaDerAufgabe,
  echtenSpielstandSetzen,
  echtenStandEntfernen,
  echtenStandSetzen,
  echtenThemaStandNachRunde,
  echterLernstand,
  type EchterEigenerKurs,
  type LernstandTeil,
} from './dummy'
import type { Ausruestung } from './garderobe'
import type { ErklaerungPflicht, HandyModus } from './types'
import { GRUNDKURSE } from './hubKurse'
import { ranglistenEintraege, type RanglistenRohZeile } from './hubRangliste'

export { ECHTES_KIND_ID }

/** «Aufgaben anschauen»: nur für das echte, verbundene Kind; ein Fehler stört das Kind nicht */
export function protokollMelden(schuelerId: string, p: ProtokollNeu): void {
  if (verbundenMit !== null && schuelerId === ECHTES_KIND_ID) void protokollSenden(p).catch(() => undefined)
}

/** Kennung des verbundenen Kindes (null = keines) */
let verbundenMit: string | null = null

/** Lädt den Stand des angemeldeten Kindes. Gibt false zurück, wenn es nicht geklappt hat. */
export async function echtesKindVerbinden(kindId: string): Promise<boolean> {
  if (verbundenMit === kindId) return true
  const db = supabase()
  /* Zuerst nachsenden, was beim letzten Mal ohne Internet liegen blieb: Dann stimmt der geladene Stand schon */
  if (offeneRundenVon(kindId).length) await rundenSenden(kindId, rundeSchicken, () => undefined)
  const [stand, kurse, eigene, spiel, farben] = await Promise.all([
    db.from('themen_stand').select('*').eq('schueler_id', kindId),
    db.rpc('hub_meine_grundkurse'),
    db.rpc('hub_kind_eigene_kurse'),
    db.rpc('hub_kind_spielstand'),
    db.rpc('hub_kind_fachfarben'),
  ])
  if (stand.error || kurse.error || eigene.error || spiel.error) return false
  const sp = (spiel.data as SpielstandZeile[] | null)?.[0]
  if (!sp) return false
  /* Ausgeblendetes: klappt das Laden nicht, sieht das Kind einfach alles (besser als gar nichts) */
  const wegRoh = await hubKindAusgeblendet().catch(() => [])
  wegStempel = stempel(wegRoh)
  const weg = ausgeblendetMengen(wegRoh)
  await standAnwenden({
    stand: stand.data as ThemaStandZeile[],
    grundkurse: (kurse.data as string[] | null) ?? [],
    eigene: (eigene.data as EchterEigenerKurs[] | null) ?? [],
    spielstand: sp,
    farben: (farben.data as FarbZeile[] | null) ?? [],
    weg,
  })
  verbundenMit = kindId
  kursStempel = stempel(kurse.data, eigene.data, farben.data)
  nachsendenStarten()
  /* «Zuletzt aktiv»: ein Fehler hier stört das Kind nicht */
  await db.rpc('hub_kind_aktiv')
  return true
}

/* Was die Lehrperson ändern kann, während das Kind angemeldet ist: Kurse, Themen, Aufgaben, Farben und Sichtbarkeit */
let kursStempel = ''
const stempel = (...teile: unknown[]) => JSON.stringify(teile.map((t) => t ?? []))
let wegStempel = ''

/** Holt Änderungen der Lehrperson, ohne die Seite neu zu laden. true = es hat sich etwas geändert.
    Coins, Gekauftes und Lernstand bleiben unberührt. Nie während einer Runde aufrufen (die Aufgaben werden ersetzt). */
export async function kurseFrischen(): Promise<boolean> {
  const kindId = verbundenMit
  /* Liegen noch Runden zum Nachsenden bereit, wäre der Stand der Datenbank älter als der auf dem Gerät */
  if (!kindId || offeneRundenVon(kindId).length) return false
  const db = supabase()
  const [kurse, eigene, farben, weg] = await Promise.all([
    db.rpc('hub_meine_grundkurse'),
    db.rpc('hub_kind_eigene_kurse'),
    db.rpc('hub_kind_fachfarben'),
    hubKindAusgeblendet().catch(() => null),
  ])
  if (kurse.error || eigene.error || farben.error || !weg) return false
  const neu = stempel(kurse.data, eigene.data, farben.data)
  const neuWeg = stempel(weg)
  if (verbundenMit !== kindId || (neu === kursStempel && neuWeg === wegStempel)) return false
  const stand = await db.from('themen_stand').select('*').eq('schueler_id', kindId)
  if (stand.error || verbundenMit !== kindId || offeneRundenVon(kindId).length) return false
  const eigeneKurse = (eigene.data as EchterEigenerKurs[] | null) ?? []
  const adressen = await kursBilder(eigeneKurse)
  fachFarbenSetzen(Object.fromEntries(((farben.data as FarbZeile[] | null) ?? []).map((z) => [z.fach_id, z.farbe])))
  eigeneKurseSetzen(eigeneKurse, adressen)
  echtenStandSetzen(stand.data as ThemaStandZeile[], (kurse.data as string[] | null) ?? [])
  const m = ausgeblendetMengen(weg)
  ausgeblendetSetzen(m.sidequests, m.aufgaben, m.gegenstaende, m.sterne, m.lernen)
  kursStempel = neu
  wegStempel = neuWeg
  return true
}

type ThemaStandZeile = { thema: string; sterne: number; prozent: number; bonus?: number; bonus_ab?: string | null }
type FarbZeile = { fach_id: string; farbe: string }

/** Bilder in eigenen Aufgaben: Adressen für einen Tag; klappt es nicht, erscheinen die Aufgaben ohne Bild */
async function kursBilder(kurse: EchterEigenerKurs[]): Promise<Map<string, string>> {
  const pfade = kurse.flatMap((k) =>
    k.themen.flatMap((t) => t.aufgaben.flatMap((a) => [a.bild?.pfad, a.erklaerungBild?.pfad].filter((p): p is string => !!p))),
  )
  return pfade.length ? hubBildAdressen(pfade, 86_400).catch(() => new Map<string, string>()) : new Map<string, string>()
}

/** Setzt den geladenen Stand eines Kindes ins Programm ein (beim Kind selbst und beim Ansehen durch die Lehrperson) */
async function standAnwenden(d: {
  stand: ThemaStandZeile[]
  grundkurse: string[]
  eigene: EchterEigenerKurs[]
  spielstand: SpielstandZeile
  farben: FarbZeile[]
  weg: Mengen
}) {
  /* Zuerst die eigenen Kurse, damit ihr Stand danach auch gesetzt wird */
  const eigeneKurse = d.eigene
  const sp = d.spielstand
  const adressen = await kursBilder(eigeneKurse)
  /* Fachfarben: klappt das Laden nicht, gelten die Standardfarben */
  fachFarbenSetzen(Object.fromEntries(d.farben.map((z) => [z.fach_id, z.farbe])))
  eigeneKurseSetzen(eigeneKurse, adressen)
  echtenStandSetzen(d.stand, d.grundkurse)
  echtenSpielstandSetzen({
    coins: sp.coins,
    besitz: sp.besitz ?? [],
    ausruestung: sp.ausruestung ?? {},
    lernstand: sp.lernstand ?? {},
    einstellung: { erklaerungPflicht: sp.erklaerung_pflicht, erklaerungFaktor: Number(sp.erklaerung_faktor), handyModus: sp.handy_modus ?? 'hinweis' },
    flamme: sp.flamme,
    quests: sp.quests,
  })
  ausgeblendetSetzen(d.weg.sidequests, d.weg.aufgaben, d.weg.gegenstaende, d.weg.sterne, d.weg.lernen)
}

/* ---------- «Als Schüler ansehen» (nur Lehrperson) ----------
   Nichts davon wird gespeichert: «verbundenMit» bleibt leer, damit schreibt keine Seite in die Datenbank. */
interface Momentaufnahme {
  kind: { id: string; vorname: string; initial: string }
  stand: ThemaStandZeile[]
  grundkurse: string[]
  eigene: EchterEigenerKurs[]
  spielstand: SpielstandZeile
  farben: FarbZeile[]
  ausgeblendet: Parameters<typeof ausgeblendetMengen>[0]
  kameraden: KameradZeile[]
  rang_gesamt: RangZeileDb[]
  rang_letzte30: RangZeileDb[]
  beitraege: unknown[]
}
let ansicht: Momentaufnahme | null = null

/** Die Vorschau bleibt als Lehrperson angemeldet. Nur die von der Datenbank
    bestätigten Klassen des angesehenen Schülers nach Freigaben fragen. */
export async function geteilteTafelnFuerKind(blatt: string | null = null) {
  if (!ansicht) return tafelNachlesen(null, blatt)
  const { data, error } = await supabase().from('klassen_schueler')
    .select('klasse_id').eq('schueler_id', ansicht.kind.id)
  if (error) throw error
  const listen = await Promise.all(data.map(k => tafelNachlesen(k.klasse_id, blatt)))
  return listen.flat().sort((a, b) => Date.parse(b.zeit) - Date.parse(a.zeit))
}

/** Lädt, was der Schüler sieht. Die Datenbank erlaubt das nur seiner eigenen Lehrperson (sonst null). */
export async function ansichtVerbinden(schuelerId: string): Promise<{ vorname: string; initial: string } | null> {
  const { data, error } = await supabase().rpc('hub_ansicht', { p_schueler: schuelerId })
  const m = data as Momentaufnahme | null
  if (error || !m?.spielstand) return null
  await standAnwenden({ stand: m.stand, grundkurse: m.grundkurse ?? [], eigene: m.eigene ?? [], spielstand: m.spielstand, farben: m.farben, weg: ausgeblendetMengen(m.ausgeblendet) })
  ansichtBeitraegeSetzen(m.beitraege)
  ansichtAuftraegeSetzen(schuelerId)
  ansicht = m
  return m.kind
}

/** In der Ansicht der Lehrperson: Sind Rangliste und Duelle für dieses Kind an? (sonst immer an) */
export function ansichtWettbewerb(): Wettbewerb {
  const an = (was: keyof Wettbewerb) => !ansicht?.ausgeblendet?.some((z) => z.art === 'aus' && z.objekt === was)
  return { rangliste: an('rangliste'), duelle: an('duelle') }
}

/** In der Ansicht der Lehrperson: Hat dieses Kind «Lernen»? (sonst immer) */
export const ansichtLernenAn = (): boolean => !ansicht?.ausgeblendet?.some((z) => z.art === 'aus' && z.objekt === 'lernen')

/** Eigene Farbe eines Fachs einstellen (HEX-Code); null stellt die Standardfarbe wieder her.
    Bei einem echten Kind wird sie in der Datenbank gespeichert. Das Beispiel-Kind der Lehrperson merkt sie sich nur bis zum Neuladen. */
export async function kindFachFarbeSetzen(fachId: string, farbe: string | null): Promise<boolean> {
  if (verbundenMit !== null) {
    const { error } = await supabase().rpc('hub_kind_fachfarbe_setzen', { p_fach: fachId, p_farbe: farbe })
    if (error) return false
    /* Zurücksetzen: gilt jetzt die Farbe der Lehrperson (falls es eine gibt), sonst die Standardfarbe */
    if (farbe === null) {
      const neu = await supabase().rpc('hub_kind_fachfarben')
      const z = ((neu.data as { fach_id: string; farbe: string }[] | null) ?? []).find((x) => x.fach_id === fachId)
      fachFarbeLokal(fachId, null, z?.farbe)
      return true
    }
  }
  fachFarbeLokal(fachId, farbe)
  return true
}

/** Holt die aktuellen Coins des echten Kindes aus der Datenbank (zum Beispiel nach einem Quiz, bei dem die Lehrperson Coins vergeben hat). null: kein echtes Kind oder es hat nicht geklappt. */
/** Lebenszeichen für «Aktivität»: Seite sichtbar?, wie lange ohne Eingabe, was gerade läuft */
export async function kindStatus(sichtbar: boolean, ruheSekunden: number, tut: string | null): Promise<void> {
  if (verbundenMit === null) return
  await supabase().rpc('kind_status', { p_sichtbar: sichtbar, p_ruhe_sekunden: Math.round(ruheSekunden), p_tut: tut })
}

/** Beim Abmelden sofort offline */
export async function kindWeg(): Promise<void> {
  if (verbundenMit === null) return
  await supabase().rpc('kind_weg')
}

/** Level und Dauer der eben gespeicherten Runde nachtragen (für die Lehrperson). Ein Fehler stört niemanden. */
export async function rundeZusatzMelden(schuelerId: string, thema: string, stufe: number | null, sekunden: number): Promise<void> {
  if (verbundenMit === null || schuelerId !== ECHTES_KIND_ID) return
  await supabase().rpc('kind_runde_zusatz', { p_thema: thema, p_stufe: stufe, p_sekunden: Math.round(sekunden) })
}

export async function echteCoinsFrischLaden(): Promise<number | null> {
  if (verbundenMit === null) return null
  const { data, error } = await supabase().rpc('hub_kind_spielstand')
  const sp = (data as SpielstandZeile[] | null)?.[0]
  if (error || !sp) return null
  echteCoinsSetzen(sp.coins, sp.besitz ?? undefined)
  if (sp.flamme) echteFlammeSetzen(sp.flamme)
  if (sp.quests) echteQuestsSetzen(sp.quests)
  return sp.coins
}

/** Neue Coins (aus einer Live-Meldung) im lokalen Stand übernehmen */
export const echteCoinsUebernehmen = (coins: number) => echteCoinsSetzen(coins)

/** So liefert die Datenbank den Spielstand (hub_kind_spielstand) */
interface SpielstandZeile {
  coins: number
  besitz: string[] | null
  ausruestung: Partial<Ausruestung> | null
  lernstand: Record<string, unknown> | null
  erklaerung_pflicht: ErklaerungPflicht
  erklaerung_faktor: number | string
  handy_modus?: HandyModus
  flamme?: unknown
  quests?: unknown
}

/** Einen Teil des Lernstands speichern. Ein Fehler stört das Kind nicht; beim nächsten Speichern geht der ganze Teil mit. */
async function lernstandSpeichern(...teile: LernstandTeil[]) {
  await Promise.all(teile.map((teil) => supabase().rpc('hub_lernstand_setzen', { p_teil: teil, p_wert: echterLernstand(teil) })))
}

interface KameradZeile {
  id: string
  vorname: string
  initial: string
  coins: number
  ich: boolean
  ausruestung?: Record<string, string | null>
  stand?: { thema: string; sterne: number }[]
}
type RangZeileDb = RanglistenRohZeile & { klasse_name: string; klasse_id?: string }

/** Namen der Mitschüler (für die Duell-Anzeige) */
const kameradenNamen = new Map<string, string>()

/** Name eines Mitschülers (leer, solange die Namen nicht geladen sind) */
export const kameradenName = (id: string): string => kameradenNamen.get(id) ?? ''
const kameradenBilder = new Map<string, Record<string, string | null | undefined>>()
/** Ausrüstung eines Mitschülers (für seine Figur im Duell) */
export const kameradenAusruestung = (id: string) => kameradenBilder.get(id)

export function echtesKindTrennen() {
  verbundenMit = null
  nachsendenBeenden()
  ansicht = null
  ansichtBeitraegeSetzen(null)
  ansichtAuftraegeSetzen(null)
  kameradenNamen.clear()
  kameradenBilder.clear()
  echtenStandEntfernen()
}

/** Grundkurs oder eigener Kurs einer Lehrperson (Kennung im UUID-Format) */
function wirdGespeichert(fachId: string): boolean {
  return GRUNDKURSE.some((g) => g.id === fachId) || /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(fachId)
}

/** Zuletzt geschickte Zusammenfassung pro Lektion und Niveau, damit nicht bei jedem Blättern etwas gesendet wird */
const zuletztGesendet = new Map<string, string>()

async function lektionSenden(lauf: LektionLauf) {
  const z = lektionZusammenfassung(lauf)
  const schluessel = `${z.p_lektion}:${z.p_niveau}`
  const text = JSON.stringify(z)
  if (zuletztGesendet.get(schluessel) === text) return
  const { error } = await supabase().rpc('hub_lektion_speichern', z)
  if (!error) zuletztGesendet.set(schluessel, text)
}

/* ---------- Runden speichern, auch wenn das Internet kurz weg ist ---------- */
type RundenZeile = { sterne: number; prozent: number; stern: boolean; bonus?: number; bonus_ab?: string | null }
/** Bei diesen Fehlern nimmt die Datenbank die Runde auch später nicht an. Alles andere (kein Internet, Anmeldung abgelaufen …) wird nochmals versucht. */
const ENDGUELTIG = ['ungueltige_runde', 'fremdes_thema']
/** So lange wartet das Kind höchstens auf das Speichern; danach geht es im Hintergrund weiter */
const SENDEN_MS = 8000

async function rundeSchicken(r: OffeneRunde): Promise<SendeAntwort<RundenZeile>> {
  const { data, error } = await supabase().rpc('hub_runde_melden', {
    p_kennung: r.kennung,
    p_sterne_vorher: r.sterneVorher,
    p_coins: r.coins,
    p_fach: r.fach,
    p_thema: r.thema,
    p_richtig: r.richtig,
    p_gesamt: r.gesamt,
    p_hinweise: r.hinweise,
    p_nachtraeglich: r.nachtraeglich,
    p_fehler: r.fehler,
  }).abortSignal(AbortSignal.timeout(SENDEN_MS))
  const zeile = (data as RundenZeile[] | null)?.[0]
  if (!error && zeile) return { art: 'gespeichert', zeile }
  return { art: error && ENDGUELTIG.includes(error.message) ? 'weg' : 'spaeter' }
}

/** Schickt alles Offene und übernimmt den Stand der Datenbank */
async function offeneRundenSenden(gespeichert?: (r: OffeneRunde, zeile: RundenZeile) => void) {
  const kind = verbundenMit
  if (!kind) return
  let etwas = false
  await rundenSenden(kind, rundeSchicken, (r, zeile: RundenZeile, nochOffen) => {
    if (verbundenMit !== kind) return
    etwas = true
    gespeichert?.(r, zeile)
    /* Wartet im selben Thema noch eine Runde, gilt erst deren Ergebnis (sonst fiele das Kind kurz ein Level zurück) */
    if (!nochOffen.some((x) => x.thema === r.thema)) echtenThemaStandNachRunde(r.thema, zeile.sterne, zeile.prozent, zeile.bonus ?? 0, zeile.bonus_ab ?? null)
  })
  if (verbundenMit !== kind) return
  offeneRunden.value = offeneRundenVon(kind).length
  /* Die Runde kann eine Quest abschliessen: Quests und Coins neu lesen */
  if (etwas) await echteCoinsFrischLaden()
}

const nachsenden = () => { if (offeneRunden.value > 0) void offeneRundenSenden().catch(() => undefined) }
let nachsendeUhr: ReturnType<typeof setInterval> | undefined
function nachsendenStarten() {
  nachsendenBeenden()
  offeneRunden.value = verbundenMit ? offeneRundenVon(verbundenMit).length : 0
  nachsendeUhr = setInterval(nachsenden, 10_000)
  if (typeof window !== 'undefined') window.addEventListener('online', nachsenden)
}
function nachsendenBeenden() {
  clearInterval(nachsendeUhr)
  if (typeof window !== 'undefined') window.removeEventListener('online', nachsenden)
  offeneRunden.value = 0
  coinsOffen = 0
}
/** Coins aus Aufgaben, bei denen die Gutschrift nicht ankam. Sie gehen mit der nächsten Runde mit. */
let coinsOffen = 0

/** Die Beispieldaten-Schnittstelle, ergänzt ums Speichern der Runden eines echten Kindes */
export function mitEchtemKind(basis: Api): Api {
  /** Gilt für das echte, verbundene Kind? */
  const echt = (schuelerId: string) => verbundenMit !== null && schuelerId === ECHTES_KIND_ID
  /** Sieht gerade die Lehrperson einen Schüler an? */
  const momentaufnahme = (schuelerId: string) => (schuelerId === ECHTES_KIND_ID ? ansicht : null)
  return {
    ...basis,
    async merkeZuletzt(schuelerId, eintrag) {
      await basis.merkeZuletzt(schuelerId, eintrag)
      if (echt(schuelerId)) await lernstandSpeichern('zuletzt')
    },
    async speichereLektionLauf(lauf) {
      await basis.speichereLektionLauf(lauf)
      if (echt(lauf.schuelerId)) {
        await lernstandSpeichern('lektionen')
        /* Für die Lehrperson: ein Fehler hier stört das Kind nicht */
        await lektionSenden(lauf).catch(() => undefined)
      }
    },
    async erklaerungVerstanden(schuelerId, vorlage) {
      await basis.erklaerungVerstanden(schuelerId, vorlage)
      if (echt(schuelerId)) await lernstandSpeichern('gesehen')
    },
    async aufgabeBeantwortet(schuelerId, aufgabeId, coins, richtig, hilfe, mehr = {}) {
      const neu = await basis.aufgabeBeantwortet(schuelerId, aufgabeId, coins, richtig, hilfe, mehr)
      if (!echt(schuelerId)) return neu
      /* Aufgaben der Lehrperson haben eine Datenbank-Kennung: für ihre Aufgaben-Statistik merken (ohne zu warten) */
      if (/^[0-9a-f]{8}-[0-9a-f-]{27}$/.test(aufgabeId)) void supabase().rpc('hub_aufgabe_statistik', { p_aufgabe: aufgabeId, p_richtig: richtig }).then()
      const [gutschrift, geloest] = await Promise.all([
        coins > 0 ? supabase().rpc('hub_coins_aufgabe', { p_coins: Math.min(11, Math.round(coins)) }) : null,
        /* Flamme und Quests zählt die Datenbank */
        richtig || !mehr.vertiefen
          ? supabase().rpc('hub_aufgabe_fertig', { p_richtig: richtig, p_erster: !mehr.zweiter, p_hilfe: hilfe === true, p_thema: themaDerAufgabe(aufgabeId), p_quests: !mehr.vertiefen })
          : null,
        lernstandSpeichern('lernziele', 'antworten'),
      ])
      if (gutschrift?.error) coinsOffen += Math.min(11, Math.round(coins))
      const zaehlung = geloest && !geloest.error ? (geloest.data as { flamme: unknown; quests: unknown; coins: number } | null) : null
      if (zaehlung?.flamme) echteFlammeSetzen(zaehlung.flamme)
      if (zaehlung?.quests) echteQuestsSetzen(zaehlung.quests)
      /* Die Datenbank hat das letzte Wort */
      /* Beide Antworten melden den Kontostand; der höhere ist der neuere (hier kommen nur Coins dazu) */
      const staende = [gutschrift && !gutschrift.error ? gutschrift.data : null, zaehlung?.coins].filter((n): n is number => typeof n === 'number')
      if (staende.length > 0) {
        const aktuell = Math.max(...staende)
        echteCoinsSetzen(aktuell)
        return aktuell
      }
      return neu
    },
    async getBooster(schuelerId) {
      if (!echt(schuelerId)) return basis.getBooster(schuelerId)
      const { data } = await supabase().rpc('hub_booster')
      return boosterAusDb(data)
    },
    async starteBooster(schuelerId, faktor) {
      if (!echt(schuelerId)) return basis.starteBooster(schuelerId, faktor)
      const { data, error } = await supabase().rpc('hub_booster_starten', { p_faktor: faktor })
      if (error) throw new Error('booster')
      return boosterAusDb(data)
    },
    async getTruhen(schuelerId) {
      if (!echt(schuelerId)) return basis.getTruhen(schuelerId)
      const { data, error } = await supabase().rpc('hub_truhen')
      return error || !Array.isArray(data) ? [] : (data as { id: number; art: TruhenArt }[]).map((t) => ({ id: String(t.id), art: t.art }))
    },
    async oeffneTruhe(schuelerId, truheId) {
      if (!echt(schuelerId)) return basis.oeffneTruhe(schuelerId, truheId)
      const { data, error } = await supabase().rpc('hub_truhe_oeffnen', { p_id: Number(truheId) })
      const inhalt = data as { coins: number; gegenstand: string | null; booster: number | null; kontostand: number; besitz: string[] } | null
      if (error || !inhalt) return null
      echteCoinsSetzen(inhalt.kontostand, inhalt.besitz)
      return { coins: inhalt.coins, gegenstand: inhalt.gegenstand, booster: inhalt.booster === 3 ? 3 : null, kontostand: inhalt.kontostand }
    },
    async getQuests(schuelerId) {
      const da = await basis.getQuests(schuelerId)
      /* Neuer Tag (Seite blieb offen): frische Quests holen */
      if (!echt(schuelerId) || da?.tag === tagText(new Date())) return da
      await echteCoinsFrischLaden()
      return basis.getQuests(schuelerId)
    },
    async kaufeHinweis(schuelerId, preis) {
      if (!echt(schuelerId)) return basis.kaufeHinweis(schuelerId, preis)
      const { data, error } = await supabase().rpc('hub_coins_hinweis', { p_preis: preis })
      if (error || typeof data !== 'number') return null
      echteCoinsSetzen(data)
      return data
    },
    async kaufeGegenstand(schuelerId, gegenstandId, gratis) {
      if (!echt(schuelerId) || gratis) return basis.kaufeGegenstand(schuelerId, gegenstandId, gratis)
      const { data, error } = await supabase().rpc('hub_shop_kaufen', { p_gegenstand: gegenstandId })
      const zeile = (data as { coins: number; besitz: string[] }[] | null)?.[0]
      if (error || !zeile) return null
      echteCoinsSetzen(zeile.coins, zeile.besitz)
      const garderobe = await basis.getGarderobe(schuelerId)
      return { coins: zeile.coins, besitz: garderobe.besitz }
    },
    async ruesteAus(schuelerId, kategorie, gegenstandId) {
      if (!echt(schuelerId)) return basis.ruesteAus(schuelerId, kategorie, gegenstandId)
      const { data, error } = await supabase().rpc('hub_ausruesten', { p_kategorie: kategorie, p_gegenstand: gegenstandId })
      if (error || !data) return null
      echteAusruestungSetzen(data as Partial<Ausruestung>)
      return (await basis.getGarderobe(schuelerId)).ausruestung
    },
    async getStartfigurOffen(schuelerId) {
      if (!echt(schuelerId)) return false
      const { data, error } = await supabase().rpc('hub_startfigur_offen')
      /* Klappt die Abfrage nicht, stört die Wahl das Kind nicht */
      return !error && data === true
    },
    async waehleStartfigur(schuelerId, figurId) {
      if (!echt(schuelerId)) return null
      const { data, error } = await supabase().rpc('hub_startfigur_waehlen', { p_figur: figurId })
      if (error || !data) return null
      const garderobe = await basis.getGarderobe(schuelerId)
      const besitz = figurId === 'figur-platzhalter' || garderobe.besitz.includes(figurId) ? garderobe.besitz : [...garderobe.besitz, figurId]
      echteCoinsSetzen(echteCoins(), besitz)
      echteAusruestungSetzen(data as Partial<Ausruestung>)
      return (await basis.getGarderobe(schuelerId)).ausruestung
    },
    async setzeAusruestungZurueck(schuelerId) {
      if (echt(schuelerId)) await supabase().rpc('hub_ausruestung_zuruecksetzen')
      return basis.setzeAusruestungZurueck(schuelerId)
    },
    async getRangliste(schuelerId, zeitraum, wie) {
      const zeigen = momentaufnahme(schuelerId)
      if (!zeigen && (!echt(schuelerId) || wie.lehrperson)) return basis.getRangliste(schuelerId, zeitraum, wie)
      const [{ data, error }, klassen] = await Promise.all([
        zeigen
          ? { data: zeitraum === 'letzte30' ? zeigen.rang_letzte30 : zeigen.rang_gesamt, error: null }
          : supabase().rpc('hub_kind_rangliste', { p_zeitraum: zeitraum, ...(wie.klasseId ? { p_klasse: wie.klasseId } : {}) }),
        /* In mehreren Klassen: Das Kind wählt, welche Rangliste es sieht. Klappt das Laden nicht, bleibt es bei der ersten. */
        zeigen ? [] : meineKlassen().then((l) => l.filter((k) => k.rangliste).map((k) => ({ id: k.id, name: k.name }))).catch(() => []),
      ])
      if (error || !data) return null
      const alle = data as RangZeileDb[]
      const eintraege = ranglistenEintraege(alle)
      const ich = eintraege.find((e) => e.ich) ?? null
      return {
        klassen: klassen.length > 1 ? klassen : [], klasseId: alle[0]?.klasse_id ?? 'klasse', klasseName: alle[0]?.klasse_name ?? '', anzahl: eintraege.length,
        eintraege: eintraege.slice(0, 5), ich: ich && ich.platz > 5 ? ich : null,
      }
    },
    async getKlassenkameraden(schuelerId) {
      const zeigen = momentaufnahme(schuelerId)
      if (!zeigen && !echt(schuelerId)) return basis.getKlassenkameraden(schuelerId)
      const { data, error } = zeigen ? { data: zeigen.kameraden, error: null } : await supabase().rpc('hub_kind_klassenkameraden')
      if (error || !data) return []
      const alle = data as KameradZeile[]
      /* Die Namen werden zusammen mit dem Kind selbst eindeutig gemacht, gezeigt werden nur die anderen */
      const namen = eindeutigeNamen(alle)
      const liste = alle.map((k, i) => ({ ...k, name: namen[i] ?? k.vorname })).filter((k) => !k.ich)
      for (const k of liste) {
        kameradenNamen.set(k.id, k.name)
        kameradenBilder.set(k.id, k.ausruestung ?? {})
      }
      return liste.map((k) => ({ id: k.id, name: k.name, spielername: k.name, coins: k.coins, ausruestung: k.ausruestung ?? {}, stand: k.stand ?? [] }))
    },
    async beendeRunde(schuelerId, fachId, themaId, richtig, gesamt, coins, hinweise, nachtraeglich, fehler, testStufe) {
      const speichern = verbundenMit !== null && schuelerId === ECHTES_KIND_ID && wirdGespeichert(fachId) && gesamt > 0
      const sterneVorher = speichern ? ((await basis.getSchuelerFach(schuelerId, fachId))?.themen.find((t) => t.themaId === themaId)?.sterne ?? 0) : 0
      const ergebnis = await basis.beendeRunde(schuelerId, fachId, themaId, richtig, gesamt, coins, hinweise, nachtraeglich, fehler, testStufe)
      if (speichern && verbundenMit && !ergebnis.nurTest) {
        const kennung = crypto.randomUUID()
        rundeAblegen({ kennung, kind: verbundenMit, seit: Date.now(), fach: fachId, thema: themaId, richtig, gesamt, hinweise, nachtraeglich, fehler: (fehler ?? []).slice(0, 50), sterneVorher, coins: coinsOffen })
        coinsOffen = 0
        await offeneRundenSenden((r, zeile) => {
          /* Die Datenbank hat das letzte Wort (zum Beispiel, wenn die Uhr des Geräts falsch geht und der Bonusstern noch gar nicht bereit war) */
          if (r.kennung === kennung && ergebnis.stern && !zeile.stern) Object.assign(ergebnis, { stern: false, bonus: false, neueStufe: null, neuerRang: null })
        })
        if (offeneRundenVon(verbundenMit).some((r) => r.kennung === kennung)) ergebnis.nichtGespeichert = true
      }
      /* Schon gelöste Aufgaben (damit sie nicht gleich wiederkommen) */
      if (echt(schuelerId)) await lernstandSpeichern('verwendet')
      return ergebnis
    },
  }
}
