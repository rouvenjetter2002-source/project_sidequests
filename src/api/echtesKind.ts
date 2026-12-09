/*
  Verbindet ein echt angemeldetes Kind mit der Datenbank:
  - beim Öffnen: Stand pro Thema und eingeschaltete Kurse laden, «zuletzt aktiv» merken
  - nach jeder Runde: Ergebnis speichern (die Datenbank entscheidet über den Stern)
  - Spielstand: Coins, Shop, Ausrüstung, Duelle und Lernstand (Lektionen, Lernziele, zuletzt …)
    Coins und Käufe rechnet die Datenbank selbst; der Lernstand wird nach jeder Änderung gespeichert.
  Die Inhalte (Aufgaben, Lektionen) kommen weiter aus dem Programm.
*/
import type { Api } from './index'
import type { LektionLauf } from './types'
import { supabase } from './supabase'
import { eindeutigeNamen } from './hubSchueler'
import { hubBildAdressen } from './hubBilder'
import { lektionZusammenfassung } from './hubLernen'
import { ausgeblendetMengen, hubKindAusgeblendet } from './hubAusblenden'
import {
  ECHTES_KIND_ID,
  ausgeblendetSetzen,
  eigeneKurseSetzen,
  echteAusruestungSetzen,
  echteCoins,
  echteCoinsSetzen,
  echtenSpielstandSetzen,
  echtenStandEntfernen,
  echtenStandSetzen,
  echtenThemaStandSetzen,
  echterLernstand,
  type EchterEigenerKurs,
  type LernstandTeil,
  rangFuerRangliste,
} from './dummy'
import type { Ausruestung } from './garderobe'
import { BASIS_AUSRUESTUNG, darstellung } from './garderobe'
import type { DuellErgebnis, ErklaerungPflicht, RanglistenEintrag } from './types'
import { GRUNDKURSE } from './hubKurse'

export { ECHTES_KIND_ID }

/** Kennung des verbundenen Kindes (null = keines) */
let verbundenMit: string | null = null

/** Lädt den Stand des angemeldeten Kindes. Gibt false zurück, wenn es nicht geklappt hat. */
export async function echtesKindVerbinden(kindId: string): Promise<boolean> {
  if (verbundenMit === kindId) return true
  const db = supabase()
  const [stand, kurse, eigene, spiel] = await Promise.all([
    db.from('themen_stand').select('thema, sterne, prozent').eq('schueler_id', kindId),
    db.rpc('hub_meine_grundkurse'),
    db.rpc('hub_kind_eigene_kurse'),
    db.rpc('hub_kind_spielstand'),
  ])
  if (stand.error || kurse.error || eigene.error || spiel.error) return false
  const sp = (spiel.data as SpielstandZeile[] | null)?.[0]
  if (!sp) return false
  /* Zuerst die eigenen Kurse, damit ihr Stand danach auch gesetzt wird */
  const eigeneKurse = (eigene.data as EchterEigenerKurs[] | null) ?? []
  const pfade = eigeneKurse.flatMap((k) =>
    k.themen.flatMap((t) => t.aufgaben.flatMap((a) => [a.bild?.pfad, a.erklaerungBild?.pfad].filter((p): p is string => !!p))),
  )
  /* Adressen für einen Tag; klappt es nicht, erscheinen die Aufgaben ohne Bild */
  const adressen = pfade.length ? await hubBildAdressen(pfade, 86_400).catch(() => new Map<string, string>()) : new Map<string, string>()
  eigeneKurseSetzen(eigeneKurse, adressen)
  echtenStandSetzen(stand.data as { thema: string; sterne: number; prozent: number }[], (kurse.data as string[] | null) ?? [])
  echtenSpielstandSetzen({
    coins: sp.coins,
    besitz: sp.besitz ?? [],
    ausruestung: sp.ausruestung ?? {},
    lernstand: sp.lernstand ?? {},
    einstellung: { erklaerungPflicht: sp.erklaerung_pflicht, erklaerungFaktor: Number(sp.erklaerung_faktor) },
  })
  /* Ausgeblendetes: klappt das Laden nicht, sieht das Kind einfach alles (besser als gar nichts) */
  const weg = await hubKindAusgeblendet().then(ausgeblendetMengen).catch(() => ({ themen: new Set<string>(), aufgaben: new Set<string>() }))
  ausgeblendetSetzen(weg.themen, weg.aufgaben)
  verbundenMit = kindId
  /* «Zuletzt aktiv»: ein Fehler hier stört das Kind nicht */
  await db.rpc('hub_kind_aktiv')
  return true
}

/** So liefert die Datenbank den Spielstand (hub_kind_spielstand) */
interface SpielstandZeile {
  coins: number
  besitz: string[] | null
  ausruestung: Partial<Ausruestung> | null
  lernstand: Record<string, unknown> | null
  erklaerung_pflicht: ErklaerungPflicht
  erklaerung_faktor: number | string
}

/** Einen Teil des Lernstands speichern. Ein Fehler stört das Kind nicht; beim nächsten Speichern geht der ganze Teil mit. */
async function lernstandSpeichern(...teile: LernstandTeil[]) {
  await Promise.all(teile.map((teil) => supabase().rpc('hub_lernstand_setzen', { p_teil: teil, p_wert: echterLernstand(teil) })))
}

/** Laufendes Duell des echten Kindes (Kennung in der Datenbank) */
let laufendesDuell: { id: string; gegnerId: string } | null = null
/** Namen der Mitschüler (für die Duell-Anzeige) */
const kameradenNamen = new Map<string, string>()

/** Name eines Mitschülers (leer, solange die Namen nicht geladen sind) */
export const kameradenName = (id: string): string => kameradenNamen.get(id) ?? ''

export function echtesKindTrennen() {
  verbundenMit = null
  laufendesDuell = null
  kameradenNamen.clear()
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

/** Die Beispieldaten-Schnittstelle, ergänzt ums Speichern der Runden eines echten Kindes */
export function mitEchtemKind(basis: Api): Api {
  /** Gilt für das echte, verbundene Kind? */
  const echt = (schuelerId: string) => verbundenMit !== null && schuelerId === ECHTES_KIND_ID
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
    async aufgabeBeantwortet(schuelerId, aufgabeId, coins, richtig, hilfe) {
      const neu = await basis.aufgabeBeantwortet(schuelerId, aufgabeId, coins, richtig, hilfe)
      if (!echt(schuelerId)) return neu
      const [gutschrift] = await Promise.all([
        coins > 0 ? supabase().rpc('hub_coins_aufgabe', { p_coins: Math.min(11, Math.round(coins)) }) : null,
        richtig ? lernstandSpeichern('lernziele', 'antworten', 'uebungstage') : lernstandSpeichern('lernziele', 'antworten'),
      ])
      /* Die Datenbank hat das letzte Wort */
      if (gutschrift && !gutschrift.error && typeof gutschrift.data === 'number') {
        echteCoinsSetzen(gutschrift.data)
        return gutschrift.data
      }
      return neu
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
    async getRangliste(schuelerId, zeitraum, ansicht) {
      if (!echt(schuelerId) || ansicht.lehrperson) return basis.getRangliste(schuelerId, zeitraum, ansicht)
      const { data, error } = await supabase().rpc('hub_kind_rangliste', { p_zeitraum: zeitraum })
      if (error || !data) return null
      const alle = data as { id: string; vorname: string; initial: string; ausruestung: Record<string, string>; stand: { thema: string; sterne: number }[]; sterne: number; ich: boolean; klasse_name: string }[]
      const namen = eindeutigeNamen(alle)
      const eintraege: RanglistenEintrag[] = alle
        .map((k, i) => {
          const d = darstellung({ ...BASIS_AUSRUESTUNG, ...k.ausruestung })
          return {
            platz: 0, schuelerId: k.id, spielername: namen[i] ?? k.vorname, figur: d.figur, hintergrund: d.hintergrund, rahmen: d.rahmen,
            namenStil: 'schlicht' as const, rang: rangFuerRangliste(k.ausruestung, k.stand), abzeichen: [], sterne: k.sterne, ich: k.ich,
          }
        })
        .sort((a, b) => b.sterne - a.sterne || a.spielername.localeCompare(b.spielername, 'de-CH'))
      eintraege.forEach((e, i) => { e.platz = i > 0 && eintraege[i - 1].sterne === e.sterne ? eintraege[i - 1].platz : i + 1 })
      const ich = eintraege.find((e) => e.ich) ?? null
      return {
        klassen: [], klasseId: 'klasse', klasseName: alle[0]?.klasse_name ?? '', anzahl: eintraege.length,
        eintraege: eintraege.slice(0, 10), ich: ich && ich.platz > 10 ? ich : null,
      }
    },
    async getKlassenkameraden(schuelerId) {
      if (!echt(schuelerId)) return basis.getKlassenkameraden(schuelerId)
      const { data, error } = await supabase().rpc('hub_kind_klassenkameraden')
      if (error || !data) return []
      const alle = data as { id: string; vorname: string; initial: string; coins: number; ich: boolean }[]
      /* Die Namen werden zusammen mit dem Kind selbst eindeutig gemacht, gezeigt werden nur die anderen */
      const namen = eindeutigeNamen(alle)
      const liste = alle.map((k, i) => ({ ...k, name: namen[i] ?? k.vorname })).filter((k) => !k.ich)
      for (const k of liste) kameradenNamen.set(k.id, k.name)
      return liste.map((k) => ({ id: k.id, name: k.name, spielername: k.name, coins: k.coins }))
    },
    async startDuell(schuelerId, gegnerId, fachId, themaId, einsatz) {
      if (!echt(schuelerId)) return basis.startDuell(schuelerId, gegnerId, fachId, themaId, einsatz)
      laufendesDuell = null
      const db = supabase()
      const start = await db.rpc('hub_duell_starten', { p_gegner: gegnerId, p_fach: fachId, p_thema: themaId, p_einsatz: einsatz })
      const zeile = (start.data as { duell_id: string; max_stufe: number }[] | null)?.[0]
      if (start.error || !zeile) return null
      const maxStufe = Math.min(7, Math.max(1, zeile.max_stufe)) as 1 | 2 | 3 | 4 | 5 | 6 | 7
      const runde = await basis.startRunde(schuelerId, fachId, themaId, undefined, undefined, undefined, maxStufe)
      if (!runde || runde.aufgaben.length === 0) return null
      const anzahl = Math.min(20, runde.aufgaben.length)
      runde.aufgaben = runde.aufgaben.slice(0, anzahl)
      const wurf = await db.rpc('hub_duell_wuerfeln', { p_duell: zeile.duell_id, p_anzahl: anzahl })
      if (wurf.error || !Array.isArray(wurf.data)) return null
      laufendesDuell = { id: zeile.duell_id, gegnerId }
      const bot = (wurf.data as { richtig: boolean; sekunden: number }[]).map((b) => ({ richtig: !!b.richtig, sekunden: Number(b.sekunden) }))
      return { runde, duell: { gegnerId, gegnerName: kameradenNamen.get(gegnerId) ?? 'Mitschüler', einsatz, maxStufe, bot } }
    },
    async coinsVerschoben(schuelerId, delta) {
      if (!echt(schuelerId)) return basis.coinsVerschoben(schuelerId, delta)
      const neu = Math.max(0, echteCoins() + delta)
      echteCoinsSetzen(neu)
      return neu
    },
    async beendeDuell(schuelerId, gegnerId, einsatz, meine, gegner) {
      if (!echt(schuelerId) || !laufendesDuell || laufendesDuell.gegnerId !== gegnerId) {
        return basis.beendeDuell(schuelerId, gegnerId, einsatz, meine, gegner)
      }
      const duellId = laufendesDuell.id
      laufendesDuell = null
      const { data, error } = await supabase().rpc('hub_duell_beenden', { p_duell: duellId, p_meine: Math.max(0, Math.round(meine)) })
      const z = (data as { meine: number; gegner: number; ausgang: DuellErgebnis['ausgang']; coins_delta: number; neuer_kontostand: number }[] | null)?.[0]
      if (error || !z) {
        /* Nicht gespeichert: Coins bleiben, wie sie sind */
        return { meine, gegner, ausgang: 'unentschieden', coinsDelta: 0, neuerKontostand: echteCoins() }
      }
      echteCoinsSetzen(z.neuer_kontostand)
      return { meine: z.meine, gegner: z.gegner, ausgang: z.ausgang, coinsDelta: z.coins_delta, neuerKontostand: z.neuer_kontostand }
    },
    async beendeRunde(schuelerId, fachId, themaId, richtig, gesamt, coins, hinweise, nachtraeglich, fehler) {
      const ergebnis = await basis.beendeRunde(schuelerId, fachId, themaId, richtig, gesamt, coins, hinweise, nachtraeglich)
      if (verbundenMit && schuelerId === ECHTES_KIND_ID && themaId !== 'mix' && wirdGespeichert(fachId) && gesamt > 0) {
        const { data, error } = await supabase().rpc('hub_runde_speichern', {
          p_fach: fachId,
          p_thema: themaId,
          p_richtig: richtig,
          p_gesamt: gesamt,
          p_hinweise: hinweise,
          p_nachtraeglich: nachtraeglich,
          p_fehler: (fehler ?? []).slice(0, 50),
        })
        const zeile = (data as { sterne: number; prozent: number; stern: boolean }[] | null)?.[0]
        /* Die Datenbank hat das letzte Wort */
        if (!error && zeile) echtenThemaStandSetzen(themaId, zeile.sterne, zeile.prozent)
      }
      /* Übungstage (Flammen-Serie) und schon gelöste Aufgaben (damit sie nicht gleich wiederkommen) */
      if (echt(schuelerId)) await lernstandSpeichern('uebungstage', 'verwendet')
      return ergebnis
    },
  }
}
