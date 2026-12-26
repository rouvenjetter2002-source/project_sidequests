<script setup lang="ts">
import { chatAktiv, chatOffen, chatProbe, chatTest, fragen } from "../composables/chat"
import { tausender } from '../api/zahlAnzeige'
import { bewegungAus } from '../composables/bewegung'
import { ortGesperrt } from '../composables/sperre'
import { computed, inject, nextTick, onBeforeUnmount, onMounted, onUpdated, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ICH_KANN } from '../api/lernenKontrolle'
import { PLAKAT_ZIELE } from '../api/plakatZiele'
import { api, zielName, zielVonAufgabe, GRUNDKURSE, inErklaerungGezeigt, ohneGleiche, rundeMerken, laufendeRundeSichern, laufendeRundeVergessen, laufendeRundeVon, istAlltag, istRechteck, istUmform, istWinkel, istFlaechen, istNegativ, istTeiler, istDezimal, istGleichung, istWurzel, istSprache, istStufe1, istStufe3, istStufe4, istStufe5, istStufe6, istStufe7, pruefeSpiel, spielBereit, spielLoesung, spielStart, spielText, type SpielMarke, hatErklaerung, hatMitmachErklaerung, protokollMelden, rundeZusatzMelden, type Versuch, aktuellesKind, kameradenName, kameradenAusruestung, liveDuellAbbrechen, liveDuellFertig, liveDuellPunkte, liveDuellStand, lernzielVon, liesZahl, zahlStimmt, type Pruefung, type Aufgabe, type TeileStand, type DuellErgebnis, type DuellInfo, type LiveDuell, type Runde, type RundenErgebnis, type Stufe, farbKlasse, farbStil } from '../api'
import { aufgabenBilder } from '../assets/aufgaben'
import { rangBilder, symbolBilder } from '../assets/design'
import { effektStoppen, sternEffekt } from '../effekte'
import { liveDuell, liveDuellUebernehmen, liveEnde, liveMeinId } from '../composables/liveDuell'
import { startKey, lehrpersonModus, testSchuelerId } from '../composables/testSchueler'
import { liveStand } from '../composables/liveStand'
import ArtAufgabe from '../components/aufgaben/ArtAufgabe.vue'
import AufgabeBuehne from '../components/schueler/AufgabeBuehne.vue'
import BruchText from '../components/schueler/BruchText.vue'
import ErklaerungsKarten from '../components/schueler/ErklaerungsKarten.vue'
import AufgabenErklaerung from '../components/schueler/AufgabenErklaerung.vue'
import PlaettchenFolge from '../components/schueler/PlaettchenFolge.vue'
import BruchHinweisBild from '../components/schueler/BruchHinweisBild.vue'
import { dunklesBild } from '../api/dunkelBild'
import FaerbeBild from '../components/schueler/FaerbeBild.vue'
import HoelzchenRaster from '../components/schueler/HoelzchenRaster.vue'
import HoelzchenStrahl from '../components/schueler/HoelzchenStrahl.vue'
import { probeSatz } from '../api/rueckTerm'
import { bereinigeFormelFeld, FERTIG_TIPP, formelFertig, formelStimmt } from '../api/formelUmstellen'
import { alsBruchText, bereinigeNennerFeld, bereinigeZaehlerFeld, bruchTermStatus } from '../api/bruchTerm'
import { bereinigeTermFeld, leseTerm, normiereRechnung, normiereTerm, rechnungStimmt, termStimmt } from '../api/termEingabe'
import SchachtelBild from '../components/schueler/SchachtelBild.vue'
import FolgenTabelle from '../components/schueler/FolgenTabelle.vue'
import ZahlenReihe from '../components/schueler/ZahlenReihe.vue'
import TabelleFinden from '../components/schueler/TabelleFinden.vue'
import TabelleEingabe from '../components/schueler/TabelleEingabe.vue'
import HoelzchenFolge from '../components/schueler/HoelzchenFolge.vue'
import RechteckSpiel from '../components/schueler/RechteckSpiel.vue'
import UmformSpiel from '../components/schueler/UmformSpiel.vue'
import AlltagSpiel from '../components/schueler/AlltagSpiel.vue'
import GrundSpiel from '../components/schueler/GrundSpiel.vue'
import GrundSpiel2 from '../components/schueler/GrundSpiel2.vue'
import GrundSpiel3 from '../components/schueler/GrundSpiel3.vue'
import GrundSpiel4 from '../components/schueler/GrundSpiel4.vue'
import GrundSpiel5 from '../components/schueler/GrundSpiel5.vue'
import GrundSpiel6 from '../components/schueler/GrundSpiel6.vue'
import SpracheSpiel from '../components/schueler/SpracheSpiel.vue'
import WinkelSpiel from '../components/schueler/WinkelSpiel.vue'
import FlaechenSpiel from '../components/schueler/FlaechenSpiel.vue'
import WurzelSpiel from '../components/schueler/WurzelSpiel.vue'
import GleichungSpiel from '../components/schueler/GleichungSpiel.vue'
import DezimalSpiel from '../components/schueler/DezimalSpiel.vue'
import TeilerSpiel from '../components/schueler/TeilerSpiel.vue'
import NegativSpiel from '../components/schueler/NegativSpiel.vue'
import GrundSpiel7 from '../components/schueler/GrundSpiel7.vue'
import TeileAufgabe from '../components/schueler/TeileAufgabe.vue'
import { hoelzchenPlaetze } from '../api/hoelzchen'
import SternReihe from '../components/schueler/SternReihe.vue'
import FortschrittsLeiste from '../components/schueler/FortschrittsLeiste.vue'
import StrahlWahl from '../components/schueler/StrahlWahl.vue'
import OrdnenWahl from '../components/schueler/OrdnenWahl.vue'
import MuenzeSymbol from '../components/schueler/MuenzeSymbol.vue'
import DuellLeiste from '../components/schueler/DuellLeiste.vue'
import DuellEnde from '../components/schueler/DuellEnde.vue'
import { antwortTon, hatGeraeusch, hatSounds, rundeBeginnt, soundsErlaubt, sternTon, stoppen as tonStoppen, stumm, stummUmschalten } from '../composables/sound'
import FlammenBild from '../components/schueler/FlammenBild.vue'
import FlammenMeldung from '../components/schueler/FlammenMeldung.vue'
import BoosterBild from '../components/schueler/BoosterBild.vue'
import BoosterLeiste from '../components/schueler/BoosterLeiste.vue'
import TruhenLeiste from '../components/schueler/TruhenLeiste.vue'
import TruhenOeffnen from '../components/schueler/TruhenOeffnen.vue'
import QuestMeldung from '../components/schueler/QuestMeldung.vue'
import { QUEST_COINS, ZIEL_AUFGABEN, flammenStufe, questText, wochentag, type BoosterStand, type FlammenStand, type Quest, type QuestTag, type Truhe } from '../api'
import { istAuswahl, type QuizAbgabe, type QuizAnsicht } from '../api/quizAufgaben'
import { loesungStand } from '../api/protokoll'
import BelohnungsFeier from '../components/schueler/BelohnungsFeier.vue'
import LernPlakatSeite from '../components/schueler/LernPlakatSeite.vue'

/** Live-Quiz: Diese Seite zeigt genau eine Aufgabe, ohne Titel, Hinweise und Rückmeldung (siehe QuizAufgabe.vue).
    «frage» = lösen (ein Versuch), «schauen» = nur anschauen, «loesung» = grün ausgefüllt */
const props = defineProps<{ quiz?: QuizAnsicht }>()
const emit = defineEmits<{ abgabe: [abgabe: QuizAbgabe] }>()
const route = useRoute()
const router = useRouter()
const start = inject(startKey, undefined)

type Phase = 'laden' | 'frage' | 'antwort' | 'ende' | 'fehlt'
const phase = ref<Phase>('laden')

/* Duell: gegen einen Mitschüler (live, siehe unten) */
const DUELL_ZEIT = 30
const duell = ref<DuellInfo | null>(null)
const duellErgebnis = ref<DuellErgebnis | null>(null)
const meinePunkte = ref(0)
const gegnerPunkte = ref(0)
const punkteDiesmal = ref(0)
const zeitRest = ref(DUELL_ZEIT)
const duellZaehler = ref(0)
let frageStart = 0
let zeitTimer = 0
function stoppeZeit() {
  window.clearInterval(zeitTimer)
  zeitTimer = 0
}
function starteZeit() {
  stoppeZeit()
  frageStart = Date.now()
  zeitRest.value = DUELL_ZEIT
  zeitTimer = window.setInterval(() => {
    if (phase.value !== 'frage') return
    const s = (Date.now() - frageStart) / 1000
    zeitRest.value = Math.max(0, DUELL_ZEIT - s)
    if (s >= DUELL_ZEIT) {
      stoppeZeit()
      const a = aufgabe.value
      if (a) antworten(a.richtig === 0 ? 1 : 0, null)
    }
  }, 250)
}
/** 3, 2, 1: Alle fangen gleichzeitig an */
function duellCountdown() {
  duellZaehler.value = 3
  const t = window.setInterval(() => {
    duellZaehler.value -= 1
    if (duellZaehler.value <= 0) {
      window.clearInterval(t)
      starteZeit()
    }
  }, 900)
}
/* Live-Duell: beide Kinder spielen gleichzeitig dieselben Aufgaben. Die Punkte des anderen kommen von der Datenbank. */
const liveId = computed(() => (typeof route.query.live === 'string' ? route.query.live : null))
const liveIchBinH = ref(true)
const liveMeldung = ref('')
let liveBeat = 0
let liveEndeBehandelt = false
const liveAnzahlGespielt = () => verlauf.value.filter((v) => v !== null).length
function liveSende() {
  const id = liveId.value
  if (!id || !duell.value || liveEndeBehandelt) return
  void liveDuellPunkte(id, meinePunkte.value, liveAnzahlGespielt()).catch(() => undefined)
}
function liveStop() {
  window.clearInterval(liveBeat)
  liveBeat = 0
}
watch(liveDuell, (d) => {
  if (!d || d.id !== liveId.value) return
  gegnerPunkte.value = liveIchBinH.value ? d.punkteG : d.punkteH
})
watch(liveEnde, (d) => {
  if (d && d.id === liveId.value) void liveAbgeschlossen(d)
})
async function liveAbgeschlossen(d: LiveDuell) {
  if (liveEndeBehandelt) return
  liveEndeBehandelt = true
  stoppeZeit()
  liveStop()
  const meine = liveIchBinH.value ? d.punkteH : d.punkteG
  const gegner = liveIchBinH.value ? d.punkteG : d.punkteH
  gegnerPunkte.value = gegner
  if (!d.ausgang) {
    liveMeldung.value = 'Das Duell wurde abgebrochen. Es wurde nichts abgerechnet.'
    phase.value = 'ende'
    return
  }
  const gewonnen = d.ausgang === (liveIchBinH.value ? 'herausforderer' : 'gegner')
  const verloren = d.ausgang === (liveIchBinH.value ? 'gegner' : 'herausforderer')
  const delta = gewonnen ? d.coins : verloren ? -d.coins : 0
  const neu = await api.coinsVerschoben(testSchuelerId.value, delta)
  if (start?.value) start.value.schueler.coins = neu
  duellErgebnis.value = { meine, gegner, ausgang: gewonnen ? 'gewonnen' : verloren ? 'verloren' : 'unentschieden', coinsDelta: delta, neuerKontostand: neu }
  phase.value = 'ende'
  if (gewonnen) sternEffekt(runde.value?.effekt)
}
async function liveFertigMelden() {
  const id = liveId.value
  if (!id) return
  /* Pro Aufgabe sind mindestens 2 Sekunden nötig: bei «zu früh» kurz warten und nochmals melden */
  for (let i = 0; i < 8; i++) {
    try {
      const neu = await liveDuellFertig(id, meinePunkte.value)
      if (neu) liveDuellUebernehmen(neu)
      return
    } catch (e) {
      if (!(e as Error).message.includes('ungueltige_zeit')) return
      await new Promise((ok) => setTimeout(ok, 2500))
    }
  }
}
onBeforeUnmount(() => {
  stoppeZeit()
  liveStop()
  /* Wer die Seite mitten im Duell verlässt, gibt auf */
  const id = liveId.value
  if (id && duell.value && !liveEndeBehandelt) void liveDuellAbbrechen(id).then((d) => d && liveDuellUebernehmen(d)).catch(() => undefined)
})
const runde = ref<Runde | null>(null)
const nr = ref(0)
const verlauf = ref<('richtig' | 'spaeter' | 'falsch' | null)[]>([])
const gewaehlt = ref<number | null>(null)
const coinsRunde = ref(0)
const richtigAnzahl = ref(0)
/** Bei wie vielen Aufgaben der zweite Versuch richtig war: wenig Coins, kein Stern */
const nachtraeglichAnzahl = ref(0)
/** Coins, Serienbonus und Versuch der Aufgabe, die gerade beantwortet wurde (für die Anzeige) */
const coinsDiesmal = ref(0)
const bonusDiesmal = ref(0)
const zweiterVersuch = ref(false)
const hinweiseRunde = ref(0)
/** Nur Übung der falschen Aufgaben: 1 Coin pro richtige Antwort, kein Stern */
const uebung = ref(false)
/** Fehler in Folge: nach 2 wird die nächste Aufgabe leichter. Richtige in Folge (= serie): nach 3 schwerer. */
const fehlerFolge = ref(0)
/** Zusatz-Coins für eine Serie: ab 3 richtigen in Folge +1, ab 5 +2, ab 7 +3, ab 10 +4 (jede Aufgabe der Serie) */
const serienBonus = (s: number) => (s >= 10 ? 4 : s >= 7 ? 3 : s >= 5 ? 2 : s >= 3 ? 1 : 0)
/** Richtige Antworten hintereinander (nur beim ersten Versuch richtig) */
const serie = ref(0)
/** Wie viele Hinweise der aktuellen Aufgabe schon gekauft sind */
const hinweiseDa = ref(0)
const zuWenig = ref(false)
const erklaerungOffen = ref(false)
/* Solange die Erklärung offen ist, darf die Seite dahinter weder scrollen noch Berührungen bekommen. */
watch(erklaerungOffen, (offen) => {
  document.documentElement.style.overflow = offen ? 'hidden' : ''
})
onBeforeUnmount(() => { document.documentElement.style.overflow = '' })
/* Ein Tipp auf einen Knopf in der Erklärung nimmt dem Eingabefeld den Fokus nicht weg.
   Sonst schliesst sich auf dem Handy die Tastatur, die Fläche verschiebt sich und der Tipp geht verloren. */
/* Handy: Wenn der Finger beim Tippen minimal rutscht, schickt der Browser manchmal keinen «click».
   Dann löst der Loslass-Moment den Knopf selbst aus (nur einmal, nie doppelt). */
let tippKnopf: HTMLButtonElement | null = null
let tippZeit = 0
let tippTimer = 0
function tippBeginn(e: PointerEvent) {
  if (e.pointerType !== 'touch') return
  tippKnopf = (e.target as HTMLElement | null)?.closest('button') ?? null
}
function tippEnde(e: PointerEvent) {
  if (e.pointerType !== 'touch' || !tippKnopf) return
  const knopf = (e.target as HTMLElement | null)?.closest('button')
  const start = tippKnopf
  tippKnopf = null
  if (knopf !== start || start.disabled) return
  const marke = (tippZeit = performance.now())
  window.clearTimeout(tippTimer)
  tippTimer = window.setTimeout(() => {
    if (tippZeit === marke && start.isConnected && !start.disabled) start.click()
  }, 350)
}
function tippAngekommen() {
  tippZeit = 0
  window.clearTimeout(tippTimer)
}
onBeforeUnmount(() => window.clearTimeout(tippTimer))
function knopfOhneFokusWechsel(e: MouseEvent) {
  if ((e.target as HTMLElement | null)?.closest('button')) e.preventDefault()
}
const erklaerungGelesen = ref(false)
/** Themen ohne Erklärung (siehe erklaerungenAus.ts): kein Knopf, direkt «Weiter» */
/** «Terme und Variablen»: Erklärung zum Mitmachen mit den Zahlen der gelösten Aufgabe (keine Pflicht) */
/* Vertiefen: Die Zusammenfassung (Lernplakat) zum Lernziel steht neben der Aufgabe. Bei Sidequests gibt es vorerst keine. */
const plakatZiel = computed(() => { if (!vertiefen.value || phase.value === 'ende') return undefined; const id = aufgabe.value ? zielVonAufgabe(aufgabe.value, nurLernziele.value) : undefined; return id && PLAKAT_ZIELE.includes(id) ? id : undefined })
const plakatOffen = ref(false)
const mitmachErklaerung = computed(() => !!aufgabe.value && hatMitmachErklaerung(aufgabe.value))
const zeigtErklaerung = computed(() => !!aufgabe.value && (mitmachErklaerung.value || hatErklaerung(aufgabe.value.themaId)))
/** Muss das Kind sich die Erklärung bei dieser falschen Antwort ansehen? (Einstellung der Klasse) */
const erklaerungPflichtJetzt = ref(false)
const erklaerungNoetig = computed(() => !richtigGewaehlt.value && erklaerungPflichtJetzt.value && !erklaerungGelesen.value)
/** Aufgabenart, die das Kind schon kennt: Erklärung kürzer (ausser bei «immer») */
const erklaerungKurz = computed(() => !!runde.value && !!aufgabe.value && runde.value.erklaerungPflicht !== 'immer' && runde.value.erklaerungGesehen.includes(aufgabe.value.vorlage ?? aufgabe.value.themaId))
const ergebnis = ref<RundenErgebnis | null>(null)
const buchstaben = ['A', 'B', 'C', 'D', 'E', 'F']
const untenEl = ref<HTMLElement | null>(null)
/** Eingabeaufgabe: Zähler und Nenner als Text, Versuch (0 = erster, 1 = zweiter), Rückmeldung nach dem ersten Fehler */
const eingabeZaehler = ref('')
const eingabeNenner = ref('')
/** Zwei Brüche gleichnennerig machen: vier Felder (Zähler und Nenner des ersten, dann des zweiten Bruchs) */
const ein4 = ref(['', '', '', ''])
const feld4 = ref<('' | 'richtig' | 'fast' | 'falsch')[]>(['', '', '', ''])
/* Im Live-Quiz gibt es nur einen Versuch: Es beginnt gleich beim zweiten */
const ERSTER = props.quiz ? 1 : 0
const versuch = ref(ERSTER)
const versuchRueck = ref('')
/** Welche Bild-Animation zum Fehler gezeigt wird (0 = keine, 1 = alle Teile zählen, 2 = gefärbte zählen) */
const fehlerModus = ref<0 | 1 | 2>(0)
/** Welche Bild-Animation das Bild gerade zeigt: gekaufter Hinweis, sonst Tipp zum Fehler, nach dem zweiten Fehler die Teile durchgezählt */
const bildModus = computed(() => {
  if (!aufgabe.value?.hinweisBild) return 0
  if (phase.value === 'antwort') return gewaehlt.value !== aufgabe.value.richtig ? 1 : 0
  return hinweiseDa.value > 0 ? hinweiseDa.value : fehlerModus.value
})
/** Nach «Prüfen»: welches Feld stimmt (grün) oder nicht (rot) */
const feldZ = ref<'' | 'richtig' | 'fast' | 'falsch'>('')
const feldN = ref<'' | 'richtig' | 'fast' | 'falsch'>('')
/** Orange nur, wenn etwas stimmt (eine Zahl richtig, vertauscht oder gleicher Wert). Sonst rot. */
/* Auf dem Handy liegt die Meldung nach dem ersten Fehler unter dem Bildschirmrand. Darum scrollt die Seite dorthin, sonst sieht es aus, als passiere nichts. */
watch(versuchRueck, async (t) => {
  if (!t) return
  await nextTick()
  const el = document.querySelector<HTMLElement>('.versuch')
  el?.scrollIntoView({ block: 'nearest', behavior: bewegungAus() ? 'auto' : 'smooth' })
})
const versuchFast = computed(() => !!aufgabe.value?.spiel || !!aufgabe.value?.faerben || !!aufgabe.value?.zahl || !!aufgabe.value?.strahl || !!aufgabe.value?.ordnen || !!aufgabe.value?.legen || !!aufgabe.value?.tabelle || !!aufgabe.value?.tabelleFehler || [feldZ.value, feldN.value, ...feld4.value].some((f) => f === 'richtig' || f === 'fast'))
/** Spiel-Aufgabe (Zahlenmauer, Karten, Punktefeld, Mal-Gitter): eine Eingabe pro Feld und ihre Markierung nach dem Prüfen */
const spielEin = ref<string[]>([])
const spielMarken = ref<SpielMarke[]>([])
/** Zahlenstrahl-Aufgabe: der angetippte Strich (0 bis n) */
const strahlWahl = ref<number | null>(null)
/** Ordnen-Aufgabe: Nummern der gelegten Karten (in der Reihenfolge der Plätze) und welche Plätze nach dem Prüfen stimmen */
const ordnenWahl = ref<number[]>([])  // pro Platz die Nummer der Karte, -1 = leer
const ordnenMarken = ref<boolean[] | null>(null)
/** Eine Karte wird gerade gezogen oder gleitet an ihren Platz. Wer in dieser Zeit schon auf «Prüfen» tippt, wird nicht übergangen: Die Prüfung startet, sobald die Karte liegt. */
const ordnenZug = ref(false)
const ordnenWartet = ref(false)
const ordnenFertig = computed(() => !!aufgabe.value?.ordnen && ordnenWahl.value.length === aufgabe.value.ordnen.karten.length && !ordnenWahl.value.includes(-1))
/** Tabelle-Aufgabe: was in den Zellen steht und welche Zellen nach dem Prüfen stimmen */
const tabEin = ref<string[]>([])
const tabMarken = ref<('' | 'richtig' | 'falsch')[]>([])
const tabBereit = computed(() => {
  const t = aufgabe.value?.tabelle
  return !!t && t.gegeben.every((g, i) => g || (tabEin.value[i] ?? '') !== '')
})
/** Fehler-in-der-Tabelle-Aufgabe: Teil 1 = falsche Zelle antippen, Teil 2 = richtige Zahl eintippen. Pro Teil zwei Versuche. */
const fehlTeil = ref<1 | 2>(1)
const fehlVersuch = ref(ERSTER)
const fehlEin = ref('')
const fehlMarken = ref<('' | 'stimmt' | 'gewaehlt' | 'richtig' | 'falsch')[]>([])
/** Zahl-Aufgabe: die getippte Zahl und ob sie stimmt (grün) oder nicht (rot) */
const eingabeZahl = ref('')
/** Bruch mit Buchstaben (Lernziel 7.4): Zähler und Nenner getrennt */
const bruchZ = ref('')
const bruchN = ref('')
const feldZahl = ref<'' | 'richtig' | 'falsch'>('')
/* «Zahl eingeben» (Aufgaben der Lehrperson): freie Eingabe mit Punkt oder Komma */
const eingabeFrei = ref('')
const feldFrei = ref<'' | 'richtig' | 'falsch'>('')
const freiMeldung = ref('')
/** Färbe-Aufgabe: welche Teile gerade gefärbt sind */
const gefaerbt = ref<boolean[]>([])
const gefaerbtAnzahl = computed(() => gefaerbt.value.filter(Boolean).length)
/** Figur-legen-Aufgabe: welche Plätze ein Hölzchen haben, und welche nach dem Prüfen falsch sind */
const gelegt = ref<boolean[]>([])
const gelegtFalsch = ref<boolean[] | undefined>(undefined)
const gelegtAnzahl = computed(() => gelegt.value.filter(Boolean).length)
/** Aufgaben mit Auswahl und Figurenfolge: Ab dem 3. Hinweis leuchten die neuen Hölzchen der letzten Figur */
const folgeHell = computed(() => (gekaufteHinweise.value.length >= 3 && aufgabe.value?.folge && (!aufgabe.value.zahl || aufgabe.value.folge.ohneGesucht) && !aufgabe.value.legen ? aufgabe.value.folge.zeige[aufgabe.value.folge.zeige.length - 1] : 0))
/** Zahlenreihe: Hinweis 1 = ein Bogen mit «?», Hinweis 2 = ein Bogen mit dem Sprung, Hinweis 3 und nach der Antwort = alle Bögen */
const vergleichSpalten = computed(() => {
  const v = aufgabe.value?.zahl?.vergleich
  if (!v) return 3
  if (phase.value !== 'frage') return Math.min(10, v.antwort + 1)
  return Math.min(10, [3, 5, 7, v.antwort + 1][Math.min(3, gekaufteHinweise.value.length)])
})
const reiheBogen = computed(() => (phase.value !== 'frage' || gekaufteHinweise.value.length >= 3 ? 'alle' : gekaufteHinweise.value.length === 2 ? 'einer-zahl' : gekaufteHinweise.value.length === 1 ? 'einer' : 'keine'))
const strahlHinweis = computed(() => (aufgabe.value?.hinweisStrahl && gekaufteHinweise.value.length > aufgabe.value.hinweisStrahl.ab ? aufgabe.value.hinweisStrahl.strahl : null))
const legenHell = computed(() => (gekaufteHinweise.value.length >= 3 && aufgabe.value?.legen ? aufgabe.value.legen.n : 0))
function legenSetzen(i: number, wert: boolean) {
  if (phase.value !== 'frage') return
  gelegt.value[i] = wert
  gelegtFalsch.value = undefined
}
function pruefenLegen(quelle: HTMLElement | null) {
  const l = aufgabe.value?.legen
  if (!l || phase.value !== 'frage' || gelegtAnzahl.value === 0) return
  merke()
  const plaetze = hoelzchenPlaetze(l.form, l.n + 1)
  const fehlt = plaetze.filter((p, i) => p.fig <= l.n && !gelegt.value[i]).length
  const zuViel = plaetze.filter((p, i) => p.fig > l.n && gelegt.value[i]).length
  if (fehlt === 0 && zuViel === 0) {
    antworten(0, quelle)
    return
  }
  gelegtFalsch.value = plaetze.map((p, i) => p.fig > l.n && !!gelegt.value[i])
  const frueher = `Die Hölzchen der früheren Figuren bleiben liegen, nur am Rand kommen neue dazu.`
  versuchRueck.value = fehlt > 0 && zuViel > 0
    ? `Die Hölzchen bilden noch nicht Figur ${l.n}. ${frueher}`
    : fehlt > 0 ? 'Es fehlen noch Hölzchen.' : 'Das sind zu viele Hölzchen.'
  if (versuch.value === 0) {
    versuch.value = 1
    return
  }
  /* Zweiter Fehler: Das Feld zeigt die richtige Figur */
  gelegt.value = plaetze.map((p) => p.fig <= l.n)
  gelegtFalsch.value = undefined
  antworten(1, quelle)
}
function spielAendern(neu: string[]) {
  if (phase.value !== 'frage') return
  /* Die Markierung verschwindet dort, wo das Kind etwas ändert */
  spielMarken.value = neu.map((t, i) => (t === spielEin.value[i] ? spielMarken.value[i] ?? '' : ''))
  spielEin.value = neu
}
/** «Prüfen» bei einer Spiel-Aufgabe: erster Fehler = Tipp, zweiter Fehler = die Lösung steht im Bild */
function pruefenSpiel(quelle: HTMLElement | null) {
  const s = aufgabe.value?.spiel
  if (!s || phase.value !== 'frage' || !spielBereit(s, spielEin.value)) return
  merke()
  const p = pruefeSpiel(s, spielEin.value)
  spielMarken.value = p.marken
  if (p.richtig) {
    antworten(0, quelle)
    return
  }
  versuchRueck.value = p.rueck
  if (versuch.value === 0) {
    versuch.value = 1
    return
  }
  const loesung = spielLoesung(s)
  spielMarken.value = loesung.map((t, i) => (t && t !== spielEin.value[i] ? 'loesung' : ''))
  spielEin.value = loesung
  antworten(1, quelle)
}
function faerbeSetzen(i: number, wert: boolean) {
  if (phase.value !== 'frage') return
  if (i < (aufgabe.value?.faerben?.fest ?? 0)) return
  gefaerbt.value[i] = wert
}
function faerbeUmschalten(i: number) {
  if (phase.value !== 'frage') return
  if (i < (aufgabe.value?.faerben?.fest ?? 0)) return
  gefaerbt.value[i] = !gefaerbt.value[i]
}
const eingabeBereit = computed(() => (aufgabe.value?.eingabe2 ? ein4.value.every((t) => t !== '') : eingabeZaehler.value !== '' && eingabeNenner.value !== ''))

const fachId = computed(() => String(route.params.fachId))
/** Kurs der Lehrperson: Dort ist nicht versprochen, dass es noch weitere Level gibt */
const eigenerKurs = computed(() => !GRUNDKURSE.some((g) => g.id === fachId.value))
const themaId = computed(() => String(route.params.themaId))
const aufgabe = computed<Aufgabe | null>(() => runde.value?.aufgaben[nr.value] ?? null)
/* Die Lehrperson hat unendlich Coins */
const kontostand = computed(() => (lehrpersonModus.value || vorschau.value || vertiefen.value ? 999999 : start?.value?.schueler.coins ?? 0))
const coinsProAufgabe = computed(() => (uebung.value ? 1 : (runde.value?.stufe ?? 1)))
const hinweisPreis = computed(() => Math.max(1, Math.floor((runde.value?.stufe ?? 1) / 2)))
const fehlerAnzahl = computed(() => verlauf.value.filter((v) => v === 'falsch').length)
const richtigGewaehlt = computed(() => aufgabe.value !== null && gewaehlt.value === aufgabe.value.richtig)
const naechsterHinweis = computed(() => (!duell.value && aufgabe.value && phase.value === 'frage' && hinweiseDa.value < aufgabe.value.hinweise.length ? hinweisPreis.value : 0))
const gekaufteHinweise = computed(() => aufgabe.value?.hinweise.slice(0, hinweiseDa.value) ?? [])
/* Hinweis-Regel für den Stern: Bei einer Frage darf man Hinweise nutzen (bis 2). Die zweite Frage mit Hinweis oder der dritte Hinweis bei einer Frage kostet den Stern.
   hinweiseRunde zählt: +1 für jede Frage mit Hinweis, +1 wenn bei einer Frage auch der dritte Hinweis gekauft wird. Der Stern bleibt, solange der Zähler höchstens «hinweiseFrei» ist. */
const HINWEISE_PRO_FRAGE_FREI = 2
const hinweisZaehlt = computed(() => (hinweiseDa.value === 0 || hinweiseDa.value >= HINWEISE_PRO_FRAGE_FREI ? 1 : 0))
/** In dieser Runde geht es um keinen Stern: gemischte Runde oder alle Sterne da und der Bonusstern noch nicht bereit */
const ohneStern = computed(() => !!runde.value?.istMix || !!runde.value?.bonusIn)
const sternMoeglich = computed(() => !uebung.value && !ohneStern.value && !verlauf.value.includes('falsch') && nachtraeglichAnzahl.value === 0 && hinweiseRunde.value <= (runde.value?.hinweiseFrei ?? 1))
const keinSternMehr = computed(() => !uebung.value && !ohneStern.value && !sternMoeglich.value)
const hinweisKostetStern = computed(() => sternMoeglich.value && hinweiseRunde.value + hinweisZaehlt.value > (runde.value?.hinweiseFrei ?? 1))
/** Der Hinweis würde den Stern kosten: erst nach einem zweiten Tippen wird er wirklich gekauft */
const hinweisWarnung = ref(false)
/* Vorschau im Editor der Lehrperson: genau diese Seite, aber mit einer einzigen Aufgabe aus dem Editor.
   Nichts wird gespeichert, es gibt keine Coins und keine Auswertung. */
const vorschau = computed(() => route.meta.vorschau === true || !!props.quiz)
interface VorschauDaten { aufgabe: Aufgabe; fachName: string; themaName: string; farbe: Runde['farbe']; stand?: Record<string, unknown>; hinweise?: number }
const quizDaten = (q: QuizAnsicht): VorschauDaten => ({ aufgabe: q.aufgabe, fachName: '', themaName: '', farbe: 'mathe', stand: q.stand ? q.stand : q.modus === 'loesung' ? { ...loesungStand(q.aufgabe), ...(q.gewaehlt === undefined ? {} : { gewaehlt: q.gewaehlt }) } : undefined })
const vorschauDaten = ref<VorschauDaten | null>(null)
function vorschauRunde(d: VorschauDaten): Runde {
  return {
    fachId: 'vorschau', fachName: d.fachName, themaName: d.themaName, farbe: d.farbe, stufe: d.aufgabe.stufe,
    aufgaben: [d.aufgabe], vorrat: [], sicherheit: 'normal', erklaerungFaktor: 1, erklaerungPflicht: 'immer',
    erklaerungGesehen: [], figur: null, hintergrund: null, fortschritt: 'leiste', effekt: 'keiner', sound: null, coins: 0, sternAb: 100,
    hinweiseFrei: 1, alleGeloest: false, istMix: false,
  }
}
function vorschauNachricht(e: MessageEvent) {
  if (e.origin !== window.location.origin || e.source !== window.parent) return
  const d = e.data as { typ?: string } & Partial<VorschauDaten>
  if (d?.typ !== 'sidequests-vorschau' || !d.aufgabe) return
  vorschauDaten.value = { aufgabe: d.aufgabe, fachName: d.fachName ?? '', themaName: d.themaName ?? '', farbe: d.farbe ?? 'mathe', stand: d.stand, hinweise: d.hinweise }
  void laden()
}
onMounted(() => {
  if (!vorschau.value || props.quiz) return
  window.addEventListener('message', vorschauNachricht)
  window.parent.postMessage({ typ: 'sidequests-vorschau-bereit' }, window.location.origin)
})
onBeforeUnmount(() => window.removeEventListener('message', vorschauNachricht))
const nurVorlage = computed(() => (typeof route.query.vorlage === 'string' ? route.query.vorlage : undefined))
const nurStufe = computed(() => {
  const n = typeof route.query.stufe === 'string' ? Number(route.query.stufe) : 0
  return n >= 1 && n <= 7 ? (n as Stufe) : undefined
})
/** Vertiefen (aus einer Lektion): dieselben Aufgaben wie sonst, aber ohne Coins und Sterne, Hinweise gratis, endlos; «Beenden» führt zurück in die Lektion */
const vertiefen = computed(() => route.query.vertiefen === '1')
/** Vertiefen: Überschrift mit dem Lernziel der Aufgabe, die gerade dran ist */
const vertiefenZiel = computed(() => {
  if (!vertiefen.value || !aufgabe.value) return ''
  const id = zielVonAufgabe(aufgabe.value, nurLernziele.value)
  return id ? (ICH_KANN[id] ?? zielName(id) ?? '') : ''
})
const vertiefenNiveau = computed(() => (['leicht', 'mittel', 'schwer'] as const).find((n) => n === route.query.niveau) ?? 'mittel')
const zurueckZurLektion = computed(() => {
  const z = typeof route.query.zurueck === 'string' ? route.query.zurueck : ''
  return z.startsWith('/schueler/lernen/') ? z : ''
})
const nurLernziele = computed(() => (typeof route.query.ziele === 'string' && route.query.ziele ? route.query.ziele.split(',') : undefined))
const fachLink = computed(() => (vertiefen.value && zurueckZurLektion.value ? zurueckZurLektion.value : liveId.value ? `/schueler/kurse/${fachId.value}` : nurVorlage.value ? `/lehrperson/testen/pruefen?vorlage=${encodeURIComponent(nurVorlage.value)}` : nurStufe.value ? '/lehrperson/testen/pruefen' : `/schueler/kurse/${fachId.value}`))

/* ---------- Neu laden mitten in der Runde: an derselben Stelle weitermachen ---------- */
/** Nur die erste Runde nach dem Öffnen der Seite kann eine angefangene sein */
let ersteRunde = true
let sichertRunde = false
let rundenKind = ''
/** Wo das Kind in einer Aufgabe mit mehreren Teilen steht */
const teileStand = ref<TeileStand>()
const rundenZahlen = () => ({ verlauf, coinsRunde, richtigAnzahl, nachtraeglichAnzahl, hinweiseRunde, hinweiseDa, uebung, serie, fehlerFolge, coinsDiesmal, bonusDiesmal, mal, zweiterVersuch, versuchRueck, fehlerModus, erklaerungPflichtJetzt, erklaerungGelesen })
/** Nur gewöhnliche Runden: kein Duell, kein Live-Quiz, kein Vertiefen, keine Prüfseite */
const merkbar = () => !vorschau.value && !props.quiz && !liveId.value && !vertiefen.value && !nurVorlage.value && !nurStufe.value && !nurLernziele.value
async function angefangeneRunde(neu: Runde) {
  rundenKind = (await aktuellesKind().catch(() => null))?.id ?? testSchuelerId.value
  const alt = laufendeRundeVon(rundenKind, fachId.value, themaId.value)
  /* Ist das Kind inzwischen in einem anderen Level (zum Beispiel an einem zweiten Gerät), passt die alte Runde nicht mehr */
  return alt && alt.stufe === neu.stufe && alt.istBonus === !!neu.istBonus ? alt : null
}
function rundeSichern() {
  const r = runde.value
  if (!sichertRunde || !r || (phase.value !== 'frage' && phase.value !== 'antwort')) return
  laufendeRundeSichern({
    kind: rundenKind, fach: fachId.value, thema: themaId.value, seit: Date.now(), stufe: r.stufe, istBonus: !!r.istBonus,
    aufgaben: r.aufgaben, nr: nr.value, phase: phase.value, zahlen: { ...kopie(rundenZahlen()), rundeBeginn },
    eingaben: { ...kopie(eingaben), ...kopie(marken), gewaehlt: gewaehlt.value }, versuche, teile: teileStand.value,
  })
}
function rundeNichtMehrSichern() {
  sichertRunde = false
  laufendeRundeVergessen()
}
function rundeFortsetzen(alt: NonNullable<Awaited<ReturnType<typeof angefangeneRunde>>>) {
  nr.value = alt.nr
  neueAufgabe()
  versuche = alt.versuche as Versuch[]
  eingabenSetzen({ ...alt.eingaben, art: versuche.at(-1)?.stand?.art })
  for (const [name, feld] of Object.entries(rundenZahlen())) if (alt.zahlen[name] !== undefined) (feld as { value: unknown }).value = alt.zahlen[name]
  rundeBeginn = Number(alt.zahlen.rundeBeginn) || Date.now()
  teileStand.value = alt.teile
  phase.value = alt.phase
}
onBeforeUnmount(rundeNichtMehrSichern)

async function laden() {
  if (!ersteRunde) rundeNichtMehrSichern()
  /* Eine neue Runde gibt es nur, wenn offen ist (eine angefangene darf man fertig machen) */
  if (!vorschau.value && !liveId.value && ortGesperrt(route)) return void router.replace('/schueler')
  phase.value = 'laden'
  ergebnis.value = null
  uebung.value = false
  serie.value = 0
  fehlerFolge.value = 0
  stoppeZeit()
  duell.value = null
  duellErgebnis.value = null
  meinePunkte.value = 0
  gegnerPunkte.value = 0
  liveStop()
  liveEndeBehandelt = false
  liveMeldung.value = ''
  let r: Runde | null
  if (liveId.value) {
    const id = liveId.value
    const d = (liveDuell.value?.id === id ? liveDuell.value : null) ?? (await liveDuellStand(id).catch(() => null))
    r = null
    if (d && d.status === 'laeuft') {
      const ich = (await aktuellesKind().catch(() => null))?.id ?? liveMeinId()
      liveIchBinH.value = d.herausfordererId === ich
      r = await api.startDuellRunde(testSchuelerId.value, d.fach, d.thema, d.maxStufe as Stufe, d.anzahl, d.seed)
      if (r) {
        const andere = liveIchBinH.value ? d.gegnerId : d.herausfordererId
        duell.value = { gegnerId: andere, gegnerName: kameradenName(andere) || 'Mitschüler', einsatz: d.einsatz, maxStufe: d.maxStufe as Stufe }
        gegnerPunkte.value = liveIchBinH.value ? d.punkteG : d.punkteH
      }
    }
  } else if (vorschau.value) {
    r = vorschauDaten.value ? vorschauRunde(vorschauDaten.value) : null
    if (!r) return
  } else {
    r = await api.startRunde(testSchuelerId.value, fachId.value, themaId.value, nurVorlage.value, nurStufe.value, nurLernziele.value, undefined, vertiefen.value ? vertiefenNiveau.value : undefined)
  }
  const angefangen = r && ersteRunde && merkbar() ? await angefangeneRunde(r) : null
  ersteRunde = false
  if (r && angefangen) r = { ...r, aufgaben: angefangen.aufgaben, vorrat: r.vorrat.filter((a) => !angefangen.aufgaben.some((b) => b.id === a.id)), alleGeloest: false }
  runde.value = r
  rundeMerken(r?.aufgaben ?? [], true)
  if (!r) {
    phase.value = 'fehlt'
    return
  }
  if (r.nurUebung) uebung.value = true
  if (!vorschau.value && !nurVorlage.value && !nurStufe.value && !liveId.value && !vertiefen.value && r.aufgaben.length > 0) {
    void api.merkeZuletzt(testSchuelerId.value, {
      id: `ueben:${fachId.value}:${themaId.value}`,
      titel: r.themaName,
      unter: `${r.fachName} · Üben`,
      farbe: r.farbe,
      pfad: `/schueler/aufgabe/${fachId.value}/${themaId.value}`,
    })
  }
  rundeBeginn = Date.now()
  nr.value = 0
  verlauf.value = r.aufgaben.map(() => null)
  coinsRunde.value = 0
  richtigAnzahl.value = 0
  nachtraeglichAnzahl.value = 0
  hinweiseRunde.value = 0
  if (angefangen) rundeFortsetzen(angefangen)
  else {
    neueAufgabe()
    phase.value = r.aufgaben.length === 0 ? 'fehlt' : 'frage'
  }
  sichertRunde = phase.value !== 'fehlt' && merkbar()
  rundeSichern()
  if (vorschau.value && vorschauDaten.value) standZeigen(vorschauDaten.value)
  if (duell.value) duellCountdown()
  if (duell.value && liveId.value) liveBeat = window.setInterval(liveSende, 10000)
}
watch([fachId, themaId, testSchuelerId, nurVorlage, nurStufe, nurLernziele, liveId], laden, { immediate: true })

function neueAufgabe() {
  gewaehlt.value = null
  hinweiseDa.value = 0
  hinweisWarnung.value = false
  zuWenig.value = false
  erklaerungOffen.value = false
  erklaerungGelesen.value = false
  erklaerungPflichtJetzt.value = false
  const vor = aufgabe.value?.eingabe
  eingabeZaehler.value = vor?.vorgabe === 'zaehler' ? String(vor.zaehler) : ''
  eingabeNenner.value = vor?.vorgabe === 'nenner' ? String(vor.nenner) : ''
  ein4.value = ['', '', '', '']
  feld4.value = ['', '', '', '']
  versuch.value = ERSTER
  versuchRueck.value = ''
  fehlerModus.value = 0
  feldZ.value = ''
  feldN.value = ''
  gefaerbt.value = Array.from({ length: aufgabe.value?.faerben?.n ?? 0 }, (_, i) => i < (aufgabe.value?.faerben?.fest ?? 0))
  gelegt.value = Array(aufgabe.value?.legen ? hoelzchenPlaetze(aufgabe.value.legen.form, aufgabe.value.legen.n + 1).length : 0).fill(false)
  gelegtFalsch.value = undefined
  tabEin.value = (aufgabe.value?.tabelle?.figuren ?? []).map(() => '')
  tabMarken.value = (aufgabe.value?.tabelle?.figuren ?? []).map(() => '')
  fehlTeil.value = 1
  fehlVersuch.value = ERSTER
  fehlEin.value = ''
  fehlMarken.value = (aufgabe.value?.tabelleFehler?.figuren ?? []).map(() => '')
  spielEin.value = aufgabe.value?.spiel ? spielStart(aufgabe.value.spiel) : []
  spielMarken.value = []
  strahlWahl.value = null
  ordnenWahl.value = Array(aufgabe.value?.ordnen?.karten.length ?? 0).fill(-1)
  ordnenMarken.value = null
  ordnenZug.value = false
  ordnenWartet.value = false
  eingabeZahl.value = ''
  bruchZ.value = ''
  bruchN.value = ''
  feldZahl.value = ''
  eingabeFrei.value = ''
  feldFrei.value = ''
  freiMeldung.value = ''
  teileStand.value = undefined
  versuche = []
  aufgabeSeit = Date.now()
}

/* ---------- «Aufgaben anschauen»: jeden Versuch merken ---------- */
let versuche: Versuch[] = []
let aufgabeSeit = Date.now()
/* Alle Eingaben und Markierungen der Seite: damit zeigt die Lehrer-Ansicht genau, was das Kind sah */
const eingaben = { eingabeZaehler, eingabeNenner, ein4, gefaerbt, gelegt, tabEin, strahlWahl, ordnenWahl, eingabeZahl, eingabeFrei, fehlEin, fehlTeil, spielEin }
const marken = { feldZ, feldN, feld4, feldZahl, feldFrei, tabMarken, ordnenMarken, gelegtFalsch, fehlMarken, spielMarken, versuch }
const kopie = (teile: Record<string, { value: unknown }>): Record<string, unknown> =>
  JSON.parse(JSON.stringify(Object.fromEntries(Object.entries(teile).map(([k, r]) => [k, r.value ?? null]))))

/** Was das Kind gerade eingegeben hat, als Text */
function antwortText(): string {
  const a = aufgabe.value
  if (!a) return ''
  if (a.eingabe) return `${eingabeZaehler.value || '?'}/${eingabeNenner.value || '?'}`
  if (a.eingabe2) return `${ein4.value[0]}/${ein4.value[1]} und ${ein4.value[2]}/${ein4.value[3]}`
  if (a.faerben) return `${gefaerbtAnzahl.value} von ${a.faerben.n} Teilen gefärbt`
  if (a.legen) return `${gelegtAnzahl.value} Hölzchen gelegt`
  if (a.tabelle) return `Tabelle: ${a.tabelle.figuren.map((f, i) => `Figur ${f}: ${a.tabelle?.gegeben[i] ? a.tabelle.werte[i] : tabEin.value[i] || '?'}`).join(', ')}`
  if (a.tabelleFehler) return fehlEin.value
  if (a.spiel) return spielText(a.spiel, spielEin.value)
  if (a.strahl) return `${strahlWahl.value}/${a.strahl.n}`
  if (a.ordnen) return ordnenWahl.value.map((k) => `${a.ordnen?.karten[k]?.z}/${a.ordnen?.karten[k]?.n}`).join(', ')
  if (a.zahl) return eingabeZahl.value
  if (a.freieZahl) return eingabeFrei.value
  const gewaehlteAntwort = gewaehlt.value === null ? undefined : a.antworten[gewaehlt.value]
  return gewaehlteAntwort ? klartext(gewaehlteAntwort.text || gewaehlteAntwort.alt || '') : ''
}

/** Frage an die Lehrperson: Aufgabe und alles, was das Kind gerade sieht, kommen mit */
function lehrpersonFragen() {
  /* Beim Testen gibt es keinen Chat: Ein Fenster erklärt, was ein Kind hier sieht */
  if (!chatAktiv.value) return void (chatTest.value = true)
  const a = aufgabe.value
  const r = runde.value
  if (!a || !r) return
  const art = versuche[versuche.length - 1]?.stand?.art
  fragen(a.frage, '.aufgabe .karte', {
    aufgabe: a,
    stand: { ...kopie(eingaben), ...kopie(marken), ...(art ? { art } : {}), gewaehlt: gewaehlt.value, rueck: versuchRueck.value, offen: phase.value === 'frage' },
    hinweise: hinweiseDa.value, fach: r.fachName, thema: r.themaName, farbe: r.farbe, level: a.stufe,
    breite: window.innerWidth, hoehe: window.innerHeight,
  })
}

/** Beim Prüfen aufrufen, bevor die Seite die Eingabe überschreibt */
function merke(text?: string, art?: Record<string, unknown>) {
  if (vorschau.value && !props.quiz) return
  if (props.quiz) return void versuche.push({ text: text ?? antwortText(), stand: { ...kopie(eingaben), ...kopie(marken) } })
  const eintrag: Versuch = { text: text ?? antwortText(), stand: { ...kopie(eingaben), ...(art ? { art } : {}) } }
  versuche.push(eintrag)
  /* Gibt es noch einen Versuch, gehören auch die roten Markierungen und der Hinweis zum Fehler dazu */
  void nextTick(() => {
    if (phase.value === 'frage') eintrag.stand = { ...eintrag.stand, ...kopie(marken), rueck: versuchRueck.value, offen: true }
  })
}

/** Nach der letzten Antwort: nur speichern, wenn es nicht auf Anhieb und ohne Hinweis ging */
function protokollieren(a: Aufgabe, richtig: boolean) {
  if (vorschau.value || duell.value || lehrpersonModus.value) return
  if (richtig && versuch.value === 0 && hinweiseDa.value === 0) return
  if (versuche.length === 0) merke()
  const letzter = versuche[versuche.length - 1] as Versuch
  letzter.stand = { ...letzter.stand, ...kopie(marken), gewaehlt: gewaehlt.value, rueck: versuchRueck.value || klartext(a.antworten[gewaehlt.value ?? -1]?.feedback ?? '') }
  protokollMelden(testSchuelerId.value, {
    art: 'solo',
    fach: fachId.value,
    thema: themaId.value,
    aufgabe: a,
    versuche,
    hinweise: hinweiseDa.value,
    sekunden: (Date.now() - aufgabeSeit) / 1000,
    ergebnis: !richtig ? 'falsch' : versuch.value === 1 ? 'spaeter' : 'hinweis',
  })
}

/** Gespeicherte Eingaben und Markierungen wieder in die Aufgabe setzen */
function eingabenSetzen(stand: Record<string, unknown>) {
  for (const [name, r] of Object.entries({ ...eingaben, ...marken })) {
    const wert = stand[name]
    if (wert !== undefined) (r as { value: unknown }).value = name === 'gelegtFalsch' && wert === null ? undefined : wert
  }
  if (bruchTerm()) [bruchZ.value, bruchN.value] = [...eingabeZahl.value.split('/'), ''].map((t) => t.replace(/[()]/g, ''))
  gewaehlt.value = typeof stand.gewaehlt === 'number' ? stand.gewaehlt : null
  artStand.value = (stand.art as Record<string, unknown> | undefined) ?? null
  artStandNr.value += 1
}
/** Lehrer-Ansicht: so zeigen, wie es beim Kind nach dem Antworten aussah */
function standZeigen(d: VorschauDaten) {
  if (!d.stand) return
  eingabenSetzen(d.stand)
  versuchRueck.value = String(d.stand.rueck ?? '')
  hinweiseDa.value = d.hinweise ?? 0
  /* «offen»: nach einem ersten Fehler wartet die Aufgabe noch auf den zweiten Versuch */
  if (d.stand.offen) return
  verlauf.value = [gewaehlt.value !== d.aufgabe.richtig ? 'falsch' : versuch.value === 1 ? 'spaeter' : 'richtig']
  phase.value = 'antwort'
}
const artStand = ref<Record<string, unknown> | null>(null)
const artStandNr = ref(0)

/** Nur Ziffern, höchstens 2 Stellen */
function nurZiffern(e: Event, welche: 'z' | 'n') {
  const el = e.target as HTMLInputElement
  const t = bereinigeNennerFeld(el.value, nennerMitBuchstabe.value).slice(0, nennerMitBuchstabe.value ? 6 : 2)
  el.value = t
  if (welche === 'z') {
    eingabeZaehler.value = t
    feldZ.value = ''
  } else {
    eingabeNenner.value = t
    feldN.value = ''
  }
}

/** Vier Felder: nur Ziffern, höchstens 2 Stellen */
function nurZiffern4(e: Event, i: number) {
  const el = e.target as HTMLInputElement
  const t = el.value.replace(/\D/g, '').slice(0, 2)
  el.value = t
  ein4.value = ein4.value.map((x, k) => (k === i ? t : x))
  feld4.value = feld4.value.map((x, k) => (k === i ? '' : x))
}

/** «Prüfen» bei zwei Brüchen: Beide müssen den kleinsten gemeinsamen Nenner haben und richtig umgeschrieben sein */
function pruefenZwei(quelle: HTMLElement | null) {
  const a = aufgabe.value
  const e = a?.eingabe2
  if (!a || !e || phase.value !== 'frage' || !eingabeBereit.value) return
  merke()
  const [z1, n1, z2, n2] = ein4.value.map(Number)
  const gleichwertig = (z: number, n: number, ur: { z: number; n: number }) => z > 0 && n > 0 && z * ur.n === ur.z * n
  const getauscht = (z: number, n: number, richtigZ: number) => z === e.nenner && n === richtigZ
  const alleRichtig = z1 === e.zaehlerA && n1 === e.nenner && z2 === e.zaehlerB && n2 === e.nenner
  if (alleRichtig) {
    feld4.value = ['richtig', 'richtig', 'richtig', 'richtig']
    antworten(0, quelle)
    return
  }
  const beideGleichwertig = gleichwertig(z1, n1, e.a) && gleichwertig(z2, n2, e.b)
  const gemeinsam = n1 === n2 && n1 % e.a.n === 0 && n1 % e.b.n === 0
  let rueck: string
  if (getauscht(z1, n1, e.zaehlerA) || getauscht(z2, n2, e.zaehlerB)) rueck = e.rueck.vertauscht
  else if (n1 !== n2) rueck = e.rueck.verschieden
  else if (!gemeinsam) rueck = e.rueck.nichtGemeinsam
  else if (n1 !== e.nenner) rueck = e.rueck.zuGross
  else rueck = z1 !== e.zaehlerA && z2 !== e.zaehlerB ? e.rueck.zaehlerBeide : z1 !== e.zaehlerA ? e.rueck.zaehlerA : e.rueck.zaehlerB
  /* Orange: gleichwertig, aber nicht der kleinste Nenner. Sonst stimmt ein Feld (grün) oder nicht (rot). */
  const soll = [e.zaehlerA, e.nenner, e.zaehlerB, e.nenner]
  const ist = [z1, n1, z2, n2]
  feld4.value = ist.map((x, i) => (beideGleichwertig || getauscht(z1, n1, e.zaehlerA) || getauscht(z2, n2, e.zaehlerB) ? 'fast' : x === soll[i] ? 'richtig' : 'falsch'))
  versuchRueck.value = rueck
  if (versuch.value === 0) {
    versuch.value = 1
    return
  }
  antworten(1, quelle)
}

/** «Prüfen»: beim ersten Fehler Rückmeldung und noch ein Versuch, beim zweiten Fehler zählt es als falsch */
function pruefen(quelle: HTMLElement | null) {
  const a = aufgabe.value
  const ein = a?.eingabe
  if (!a || !ein || phase.value !== 'frage' || !eingabeBereit.value) return
  merke()
  const z = Number(eingabeZaehler.value)
  const n = Number(eingabeNenner.value)
  const ganzFalsch = (z === ein.nenner && n === ein.zaehler) || (z > 0 && n > 0 && z * ein.nenner === ein.zaehler * n && !(z === ein.zaehler))
  /* Vertauscht oder gleicher Wert: «fast» (orange). Sonst stimmt ein Feld (grün) oder nicht (rot). */
  feldZ.value = ganzFalsch ? 'fast' : z === ein.zaehler ? 'richtig' : 'falsch'
  feldN.value = ganzFalsch ? 'fast' : n === ein.nenner ? 'richtig' : 'falsch'
  if (ein.vorgabe === 'zaehler') feldZ.value = ''
  if (ein.vorgabe === 'nenner') feldN.value = ''
  if (z === ein.zaehler && n === ein.nenner) {
    antworten(0, quelle)
    return
  }
  const gleichwertig = z > 0 && n > 0 && z * ein.nenner === ein.zaehler * n
  const rueck = gleichwertig ? ein.rueck.gleichwertig : z === ein.nenner && n === ein.zaehler ? ein.rueck.vertauscht : z === ein.zaehler ? ein.rueck.nenner : n === ein.nenner ? ein.rueck.zaehler : ein.rueck.beide
  /* Bild-Hinweis zum Fehler (nur «Bruch schreiben»): Nenner falsch oder beides falsch → alle Teile zählen, Zähler falsch → gefärbte zählen */
  if (ein.vorgabe === undefined && aufgabe.value?.hinweisBild) fehlerModus.value = gleichwertig || (z === ein.nenner && n === ein.zaehler) ? 0 : n === ein.nenner ? 2 : 1
  if (versuch.value === 0) {
    versuch.value = 1
    versuchRueck.value = rueck
    return
  }
  versuchRueck.value = rueck
  antworten(1, quelle)
}

/** «Prüfen» bei der Färbe-Aufgabe: zählt nur die Anzahl der gefärbten Teile */
function pruefenFaerben(quelle: HTMLElement | null) {
  const f = aufgabe.value?.faerben
  if (!f || phase.value !== 'frage' || gefaerbtAnzahl.value === (f.fest ?? 0)) return
  merke()
  const ist = gefaerbtAnzahl.value
  if (ist === f.k) {
    antworten(0, quelle)
    return
  }
  const teile = (x: number) => (x === 1 ? '1 Teil' : `${x} Teile`)
  const vorlage = ist < f.k ? f.rueck.zuWenig : f.rueck.zuViel
  const text = vorlage
    .replace('[ist]', teile(ist))
    .replace('[k]', teile(f.k))
    .replace('[fehlt]', teile(f.k - ist))
    .replace('[zuviel]', teile(ist - f.k))
    .replace('[weiss]', ist === f.n ? 'bleibt kein Teil weiss' : f.n - ist === 1 ? 'bleibt 1 Teil weiss' : `bleiben ${f.n - ist} Teile weiss`)
  versuchRueck.value = text
  if (versuch.value === 0) {
    versuch.value = 1
    return
  }
  /* Zweiter Fehler: Das Bild zeigt die richtige Lösung */
  gefaerbt.value = gefaerbt.value.map((_, i) => i < f.k)
  antworten(1, quelle)
}

/** «Prüfen» bei der Zahlenstrahl-Aufgabe: Beim ersten Fehler gibt es einen Hinweis und noch einen Versuch, beim zweiten zählt es als falsch */
function pruefenStrahl(quelle: HTMLElement | null) {
  const st = aufgabe.value?.strahl
  if (!st || phase.value !== 'frage' || strahlWahl.value === null) return
  merke()
  if (strahlWahl.value === st.z) {
    antworten(0, quelle)
    return
  }
  versuchRueck.value = st.rueck[strahlWahl.value] ?? ''
  if (versuch.value === 0) {
    versuch.value = 1
    return
  }
  antworten(1, quelle)
}

const istGrundrechnung = computed(() => aufgabe.value?.themaId === 'm1' && !!aufgabe.value.zahl?.term)

/* Kein Extra-Knopf für Hochzahlen: ein kurzer Satz, wie man sie tippt */
const hochzahlHinweis = computed(() => {
  const r = aufgabe.value?.zahl?.term?.richtig ?? ''
  return /²/.test(r) ? 'Eine Hochzahl tippst du mit ^, zum Beispiel x^2 für x².' : /[³⁴⁵⁶]/.test(r) ? 'Eine Hochzahl tippst du mit ^, zum Beispiel x^3 für x³.' : ''
})
const maxTermLaenge = computed(() => aufgabe.value?.zahl?.term?.maxLaenge ?? 14)

function nurZiffernZahl(e: Event) {
  const el = e.target as HTMLInputElement
  const t = istGrundrechnung.value ? el.value.slice(0, maxTermLaenge.value)
    : aufgabe.value?.zahl?.term ? (formel() ? bereinigeFormelFeld(el.value) : zweiBuchstaben() ? bereinigeTermFeld(el.value).replace(/[c-zC-Z]/g, '') : bereinigeTermFeld(el.value)) : el.value.replace(/\D/g, '').slice(0, aufgabe.value?.zahl?.stellen ?? 2)
  el.value = t
  eingabeZahl.value = t
  feldZahl.value = ''
}

/** Alle Teile einer mehrteiligen Aufgabe sind bearbeitet: richtig = ohne Lösung-Anzeige */
function teileFertig(ok: boolean, hinweise: number, zweiter: boolean) {
  if (phase.value !== 'frage') return
  if (!ok || zweiter) versuch.value = 1
  if (hinweise > 0) {
    hinweiseRunde.value += 1
    hinweiseDa.value += hinweise
  }
  antworten(ok ? 0 : 1, null)
}

/** Aufgaben mit Bruch aus Buchstaben (Lernziel 7.4): Eingabe mit Zähler und Nenner */
function bruchTerm(): boolean {
  return /^bruch-(term|nenner)-/.test(aufgabe.value?.vorlage ?? '') && !!aufgabe.value?.zahl?.term
}
/** Hier darf im Nenner ein Buchstabe stehen: «5/(2n)» */
const nennerMitBuchstabe = computed(() => !!aufgabe.value?.vorlage?.startsWith('bruch-nenner-'))
function bruchTippen(e: Event, teil: 'z' | 'n') {
  const el = e.target as HTMLInputElement
  const t = teil === 'z' ? bereinigeZaehlerFeld(el.value) : el.value.replace(/\D/g, '').slice(0, 2)
  el.value = t
  if (teil === 'z') bruchZ.value = t
  else bruchN.value = t
  eingabeZahl.value = alsBruchText(bruchZ.value, bruchN.value)
  feldZahl.value = ''
}

/** Aufgaben zum Umstellen von Formeln (Lernziel 7.6) */
function formel(): boolean {
  return !!aufgabe.value?.vorlage?.startsWith('umstellen-') || raumTerm()
}
/** Terme zu Kreis, Körper, Vergrössern und Begründen (Lernziele 6.4, 7.1 und 7.5): mit π und Hochzahlen, fertig ausgerechnet */
function raumTerm(): boolean {
  return /^(kreis|raum|doppelt|begruenden)-/.test(aufgabe.value?.vorlage ?? '')
}
const formelKnoepfe = computed(() => (!raumTerm() ? [':', '(', ')'] : aufgabe.value?.zahl?.term?.richtig.includes('π') ? ['π', ...(aufgabe.value.zahl.term.richtig.includes(':') ? [':'] : [])] : []))
/** Term aus einer Formel: gleichwertig und, wo nötig, fertig ausgerechnet */
const formelOk = (e: string, r: string) => formelStimmt(e, r) && (!raumTerm() || formelFertig(e, r))

/** Aufgaben mit den zwei Buchstaben a und b (Lernziel 7.2) */
function zweiBuchstaben(): boolean {
  return !!aufgabe.value?.vorlage?.startsWith('mehr-buchstaben')
}

/** Tasten «a» und «b»: schreiben den Buchstaben ins Feld */
function setzeHoch2(e: Event, z: string) {
  const btn = e.currentTarget as HTMLElement
  const el = btn.parentElement?.querySelector('input') as HTMLInputElement | null
  if (!el) return
  const t = bereinigeTermFeld(el.value + z)
  el.value = t
  eingabeZahl.value = t
  feldZahl.value = ''
  el.focus()
}

/** Tasten «:», «(» und «)» bei Formel-Aufgaben */
function setzeFormelZeichen(e: Event, z: string) {
  const btn = e.currentTarget as HTMLElement
  const el = btn.parentElement?.querySelector('input') as HTMLInputElement | null
  if (!el) return
  const t = bereinigeFormelFeld(el.value + z)
  el.value = t
  eingabeZahl.value = t
  feldZahl.value = ''
  el.focus()
}

function nurZahlZeichen(e: Event) {
  const el = e.target as HTMLInputElement
  const t = el.value.replace(/[^0-9.,-]/g, '').slice(0, 12)
  el.value = t
  eingabeFrei.value = t
  feldFrei.value = ''
  freiMeldung.value = ''
}

function tabelleTippen(i: number, text: string) {
  tabEin.value = tabEin.value.map((x, k) => (k === i ? text : x))
  tabMarken.value = tabMarken.value.map((x, k) => (k === i ? '' : x))
}

/** «Prüfen» bei «Tabelle ausfüllen»: nur ein Versuch. Falsche Zellen werden rot und zeigen die richtige Zahl. */
function pruefenTabelle(quelle: HTMLElement | null) {
  const t = aufgabe.value?.tabelle
  if (!t || phase.value !== 'frage' || !tabBereit.value) return
  merke()
  const falsch = t.figuren.map((_, i) => !t.gegeben[i] && Number(tabEin.value[i]) !== t.werte[i])
  tabMarken.value = t.figuren.map((_, i) => (t.gegeben[i] ? '' : falsch[i] ? 'falsch' : 'richtig'))
  const erste = falsch.indexOf(true)
  if (erste < 0) {
    antworten(0, quelle)
    return
  }
  const eingetippt = Number(tabEin.value[erste])
  versuchRueck.value = t.fehler[erste].find((f) => f.wert === eingetippt)?.text ?? t.allgemein[erste]
  tabEin.value = tabEin.value.map((x, i) => (falsch[i] ? String(t.werte[i]) : x))
  antworten(1, quelle)
}

/** Fehler finden, Teil 1: eine Zelle antippen */
function fehlerTippen(i: number) {
  const t = aufgabe.value?.tabelleFehler
  if (!t || phase.value !== 'frage' || fehlTeil.value !== 1) return
  const f = t.figuren[i]
  const mal = (k: number, m: '' | 'stimmt' | 'gewaehlt' | 'richtig' | 'falsch') => fehlMarken.value.map((x, j) => (j === k ? m : x))
  if (i === t.fehler) {
    fehlMarken.value = mal(i, 'gewaehlt')
    fehlTeil.value = 2
    fehlVersuch.value = ERSTER
    versuchRueck.value = ''
    return
  }
  merke(`Figur ${f} angetippt`)
  const dav = i > 0 ? t.angezeigt[i - 1] : null
  const nachFehler = i > t.fehler
  const text = i === 0
    ? `Figur ${f} stimmt. Prüfe die nächsten Zahlen.`
    : i - 1 === t.fehler
      ? `Figur ${f} stimmt. Prüfe die Zahl davor.`
      : nachFehler && t.folge
        ? `Figur ${f}: ${dav} + ${t.zuwachs} = ${t.angezeigt[i]}. Das passt zur Zahl davor. Gesucht ist die erste Zahl, die nicht passt.`
        : `Figur ${f}: ${dav} + ${t.zuwachs} = ${t.angezeigt[i]}. Das passt.`
  if (fehlVersuch.value === 0) {
    fehlVersuch.value = 1
    fehlMarken.value = mal(i, 'stimmt')
    versuchRueck.value = text
    return
  }
  fehlMarken.value = fehlMarken.value.map((x, j) => (j === t.fehler ? 'falsch' : x))
  const davor = t.fehler > 0 ? t.werte[t.fehler - 1] : null
  versuchRueck.value = `Die falsche Zahl steht bei Figur ${t.figuren[t.fehler]}: ${davor === null ? `Figur 2 hat ${t.werte[1]}, davor kommen ${t.zuwachs} weniger` : `${davor} + ${t.zuwachs}`} = ${t.werte[t.fehler]}.`
  antworten(1, null)
}
function fehlerEingabe(text: string) {
  fehlEin.value = text
  fehlMarken.value = fehlMarken.value.map((x, j) => (j === aufgabe.value?.tabelleFehler?.fehler ? 'gewaehlt' : x))
}
/** Fehler finden, Teil 2: die richtige Zahl prüfen */
function pruefenFehler(quelle: HTMLElement | null) {
  const t = aufgabe.value?.tabelleFehler
  if (!t || phase.value !== 'frage' || fehlTeil.value !== 2 || fehlEin.value === '') return
  merke()
  const v = Number(fehlEin.value)
  const k = t.fehler
  const setze = (m: 'richtig' | 'falsch') => { fehlMarken.value = fehlMarken.value.map((x, j) => (j === k ? m : x)) }
  if (v === t.werte[k]) {
    setze('richtig')
    antworten(0, quelle)
    return
  }
  const davor = k > 0 ? t.werte[k - 1] : null
  const rechnung = davor === null ? `Figur 2 hat ${t.werte[1]}, davor kommen ${t.zuwachs} weniger` : `${davor} + ${t.zuwachs}`
  if (fehlVersuch.value === 0) {
    fehlVersuch.value = 1
    setze('falsch')
    versuchRueck.value = v === t.angezeigt[k]
      ? 'Das ist die falsche Zahl aus der Tabelle. Gesucht ist die richtige.'
      : v === t.zuwachs
        ? 'Das sind nur die neuen Hölzchen. Die Figur hat auch alle Hölzchen der Figur davor.'
        : davor !== null && v === davor
          ? `Das ist die Zahl von Figur ${t.figuren[k - 1]}. Figur ${t.figuren[k]} hat mehr Hölzchen.`
          : davor === null ? 'Gehe von Figur 2 einen Schritt zurück.' : 'Rechne von der Zahl davor weiter. Wie viele kommen dazu?'
    return
  }
  setze('falsch')
  fehlEin.value = String(t.werte[k])
  versuchRueck.value = `Richtig: ${rechnung} = ${t.werte[k]}.`
  antworten(1, quelle)
}

/** Eine der 8 weiteren Aufgabenarten wurde geprüft (nur ein Versuch) */
function eigeneAbgabe(res: Pruefung, gegeben = '', stand?: Record<string, unknown>) {
  if (phase.value !== 'frage') return
  merke(gegeben, stand)
  versuchRueck.value = res.rueck
  antworten(res.richtig ? 0 : 1, document.querySelector<HTMLElement>('.karte'))
}

function freiEnter() {
  pruefenFrei(document.querySelector<HTMLElement>('.pruefen'))
}

/** «Prüfen» bei «Zahl eingeben»: nur ein Versuch. Eine Eingabe, die keine Zahl ist, zählt nicht als Versuch. */
function pruefenFrei(quelle: HTMLElement | null) {
  const fz = aufgabe.value?.freieZahl
  if (!fz || phase.value !== 'frage' || eingabeFrei.value === '') return
  const n = liesZahl(eingabeFrei.value)
  if (n === null) {
    freiMeldung.value = 'Bitte gib eine Zahl ein.'
    return
  }
  merke()
  if (zahlStimmt(n, fz.wert, fz.toleranz)) {
    feldFrei.value = 'richtig'
    antworten(0, quelle)
    return
  }
  feldFrei.value = 'falsch'
  versuchRueck.value = fz.fehler.find((f) => f.wert === n)?.text ?? ''
  antworten(1, quelle)
}

/** «Prüfen» bei der Zahl-Aufgabe: Beim ersten Fehler gibt es eine passende Rückmeldung und noch einen Versuch */
function pruefenZahl(quelle: HTMLElement | null) {
  const zl = aufgabe.value?.zahl
  if (!zl || phase.value !== 'frage' || eingabeZahl.value === '') return
  merke()
  if (zl.term && bruchTerm()) {
    const s = bruchTermStatus(eingabeZahl.value, zl.term.richtig)
    if (s === 'richtig') {
      feldZahl.value = 'richtig'
      antworten(0, quelle)
      return
    }
    feldZahl.value = 'falsch'
    const gleichwertig = (b: string) => bruchTermStatus(eingabeZahl.value, b) !== 'falsch'
    versuchRueck.value = s === 'ungekuerzt' ? 'Du kannst noch kürzen.' : (zl.term.fehler.find((f) => gleichwertig(f.term))?.text ?? zl.term.tipp ?? 'Das stimmt noch nicht.')
    if (versuch.value === 0) {
      versuch.value = 1
      return
    }
    antworten(1, quelle)
    return
  }
  if (zl.term) {
    const rechnung = istGrundrechnung.value
    const stimmt = rechnung ? rechnungStimmt : formel() ? formelOk : termStimmt
    const normieren = rechnung ? normiereRechnung : normiereTerm
    if (rechnung ? rechnungStimmt(eingabeZahl.value, zl.term.richtig, zl.term.teilrechnungen, zl.term.klammern, zl.term.produktteile) : stimmt(eingabeZahl.value, zl.term.richtig)) {
      feldZahl.value = 'richtig'
      antworten(0, quelle)
      return
    }
    feldZahl.value = 'falsch'
    const t = normieren(eingabeZahl.value)
    const gelesen = leseTerm(eingabeZahl.value)
    const abweichung = gelesen ? zl.term.punkte?.find((p) => gelesen.a * p.n + gelesen.b !== p.wert) : undefined
    versuchRueck.value = (raumTerm() && formelStimmt(eingabeZahl.value, zl.term.richtig) ? FERTIG_TIPP : undefined) ?? zl.term.fehler.find((f) => (rechnung ? normieren(f.term) === t : stimmt(eingabeZahl.value, f.term)))?.text
      ?? (gelesen && abweichung ? `Dein Term ergibt für Figur ${abweichung.n} den Wert ${gelesen.a * abweichung.n + gelesen.b}. Die Figur hat ${abweichung.wert} Hölzchen.` : undefined)
      ?? (rechnung || formel() ? zl.term.tipp ?? 'Die Zahl vor dem n zählt die Schachteln. Danach kommt + oder − mit den einzelnen Stiften.' : `${zl.term.tipp ?? 'Die Zahl vor dem n zählt die Schachteln. Danach kommt + oder − mit den einzelnen Stiften.'} ${probeSatz(eingabeZahl.value, zl.term.richtig)}`.trim())
    if (versuch.value === 0) {
      versuch.value = 1
      return
    }
    antworten(1, quelle)
    return
  }
  const w = Number(eingabeZahl.value)
  if (w === zl.wert) {
    feldZahl.value = 'richtig'
    antworten(0, quelle)
    return
  }
  feldZahl.value = 'falsch'
  versuchRueck.value = zl.fehler?.find((f) => f.wert === w)?.text ?? (zl.zuWenig && w < zl.wert ? zl.zuWenig : zl.zuViel && w > zl.wert ? zl.zuViel : w === zl.gesamt ? zl.rueck.gesamt : w === zl.nenner ? zl.rueck.nenner : zl.rueck.rest && w === zl.restZahl ? zl.rueck.rest : zl.rueck.sonst)
  if (versuch.value === 0) {
    versuch.value = 1
    return
  }
  antworten(1, quelle)
}

/** «Prüfen» bei der Ordnen-Aufgabe: Beim ersten Fehler sagt die Rückmeldung, wie viele Plätze stimmen, und es gibt noch einen Versuch */
function pruefenOrdnen(quelle: HTMLElement | null) {
  const o = aufgabe.value?.ordnen
  if (!o || phase.value !== 'frage' || ordnenWahl.value.length !== o.karten.length || ordnenWahl.value.includes(-1)) return
  merke()
  const marken = ordnenWahl.value.map((k, p) => k === o.reihenfolge[p])
  if (marken.every(Boolean)) {
    antworten(0, quelle)
    return
  }
  const richtige = marken.filter(Boolean).length
  ordnenMarken.value = marken
  versuchRueck.value = `${richtige === 1 ? '1 Karte liegt' : `${richtige} Karten liegen`} auf dem richtigen Platz. ${o.grund}`
  if (versuch.value === 0) {
    versuch.value = 1
    return
  }
  antworten(1, quelle)
}

/* «Prüfen» auf dem Handy: Der Tipp zählt schon beim Loslassen des Fingers. So geht er nicht verloren, wenn der Browser danach keinen Klick meldet
   (zum Beispiel nach dem Ziehen einer Karte oder wenn die Seite gerade scrollt). Der Klick, der kurz danach doch noch kommt, wird übersprungen. */
let letzterTipp = 0
function tippe(e: Event, fn: (el: HTMLElement) => void) {
  const el = e.currentTarget as HTMLElement
  if (e.type === 'pointerup') {
    if ((e as PointerEvent).pointerType !== 'touch') return
    letzterTipp = Date.now()
    fn(el)
    return
  }
  if (Date.now() - letzterTipp < 800) return
  fn(el)
}

/** Die Karten wurden anders gelegt. Hat das Kind schon auf «Prüfen» getippt, wird jetzt geprüft. */
function ordnenGeaendert(w: number[]) {
  ordnenWahl.value = w
  ordnenMarken.value = null
  if (ordnenWartet.value && ordnenFertig.value) {
    ordnenWartet.value = false
    pruefenOrdnen(document.querySelector<HTMLElement>('.pruefen'))
  }
}
function ordnenKlick(quelle: HTMLElement | null) {
  if (!ordnenFertig.value) {
    ordnenWartet.value = true
    return
  }
  pruefenOrdnen(quelle)
}

/* Jede neue Anzeige beendet das laufende Hochzählen, sonst schreibt es einen alten Stand */
let zaehlung = 0
function setzeKontostand(coins: number) {
  zaehlung += 1
  if (start?.value) start.value.schueler.coins = coins
}

/** Zahl im Kopf langsam hoch- oder runterzählen */
function zaehle(nach: number, verzoegerung = 0, dauer = 600) {
  const ziel = start?.value?.schueler
  if (!ziel) return
  const meine = ++zaehlung
  const von = ziel.coins
  const anfang = performance.now() + verzoegerung
  const schritt = (jetzt: number) => {
    if (meine !== zaehlung) return
    const t = Math.min(1, Math.max(0, (jetzt - anfang) / dauer))
    ziel.coins = Math.round(von + (nach - von) * (1 - Math.pow(1 - t, 3)))
    if (t < 1) requestAnimationFrame(schritt)
  }
  requestAnimationFrame(schritt)
}

/** Münzen fliegen von der Antwort zum Kontostand oben, der Kontostand zuckt kurz */
function muenzenFliegen(quelle: HTMLElement | null, anzahl: number) {
  const ziel = document.querySelector<HTMLElement>('[data-muenzstand]')
  if (!quelle || !ziel || bewegungAus()) return
  const q = quelle.getBoundingClientRect()
  const z = ziel.getBoundingClientRect()
  const startX = q.right - 60
  const startY = q.top + q.height / 2
  const zielX = z.left + 20
  const zielY = z.top + z.height / 2
  const n = Math.min(anzahl, 6)
  for (let i = 0; i < n; i++) {
    const m = document.createElement('div')
    Object.assign(m.style, {
      position: 'fixed', left: `${startX - 14}px`, top: `${startY - 14}px`, width: '28px', height: '28px',
      borderRadius: '50%', background: 'var(--muenze-flaeche)', boxShadow: 'var(--muenze-schatten)', zIndex: '1000', pointerEvents: 'none',
    })
    document.body.appendChild(m)
    const bogen = -70 - Math.random() * 50
    const seite = (Math.random() - 0.5) * 120
    const flug = m.animate(
      [
        { transform: 'translate(0,0) scale(0.4)', opacity: 0 },
        { transform: `translate(${seite}px,${bogen}px) scale(1.2)`, opacity: 1, offset: 0.35 },
        { transform: `translate(${zielX - startX}px,${zielY - startY}px) scale(0.7)`, opacity: 1 },
      ],
      { duration: 850, delay: i * 90, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', fill: 'forwards' },
    )
    flug.onfinish = () => {
      m.remove()
      ziel.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.18)' }, { transform: 'scale(1)' }], { duration: 220 })
    }
  }
  const plus = document.createElement('div')
  plus.textContent = `+${anzahl}`
  Object.assign(plus.style, {
    position: 'fixed', left: `${startX - 60}px`, top: `${startY - 20}px`, zIndex: '1000', pointerEvents: 'none',
    font: 'inherit', fontSize: '28px', fontWeight: '700', color: 'var(--muenze-text)', textShadow: '0 2px 8px var(--aufg-schatten-dunkel)',
  })
  document.body.appendChild(plus)
  plus.animate([{ transform: 'translateY(0)', opacity: 0 }, { opacity: 1, offset: 0.2 }, { transform: 'translateY(-44px)', opacity: 0 }], { duration: 900, easing: 'ease-out' }).onfinish = () => plus.remove()
}

/* Töne: Beim ersten Fehler einer Eingabe bleibt die Frage offen, «antworten» kommt erst später. */
watch(versuch, (neu, alt) => {
  if (alt === 0 && neu === 1 && phase.value === 'frage') antwortTon('falsch')
})
watch(runde, (r, vorher) => {
  /* «Fehler üben» ändert nur die Aufgaben: gleiche Töne, neue Serie */
  if (r && r !== vorher) {
    effektStoppen()
    rundeBeginnt(r.sound, r.effekt)
  }
})
onBeforeUnmount(() => {
  tonStoppen()
  effektStoppen()
})
const tonKnopf = computed(() => soundsErlaubt.value && !!runde.value && ((!!runde.value.sound && hatSounds(runde.value.sound)) || hatGeraeusch(runde.value.effekt)))

/* ---------- Live-Quiz ---------- */
const quizAbgegeben = ref(false)
/** Nach «Abgeben» bleibt die eigene Eingabe stehen. Ob sie stimmt, sieht das Kind erst, wenn alle fertig sind. */
function quizAbgeben(i: number) {
  if (quizAbgegeben.value || props.quiz?.modus !== 'frage') return
  quizAbgegeben.value = true
  const auswahl = !!aufgabe.value && istAuswahl(aufgabe.value)
  if (auswahl) gewaehlt.value = i
  const letzter = versuche.at(-1)
  if (!auswahl && letzter) {
    for (const [name, feld] of Object.entries({ ...eingaben, ...marken })) (feld as { value: unknown }).value = letzter.stand?.[name] ?? (name === 'gelegtFalsch' ? undefined : null)
  }
  versuchRueck.value = ''
  fehlerModus.value = 0
  emit('abgabe', { antwort: auswahl ? i : i === aufgabe.value?.richtig, text: auswahl ? antwortText() : letzter?.text ?? '' })
}
/** Die Zeit ist um: abgeben, was schon da ist. Ist noch nichts Ganzes da, passiert nichts. */
function quizZeitUm() {
  const a = aufgabe.value
  if (!a || quizAbgegeben.value) return
  if (a.freieZahl) pruefenFrei(null)
  else if (a.zahl) pruefenZahl(null)
  else if (a.ordnen) pruefenOrdnen(null)
  else if (a.strahl) pruefenStrahl(null)
  else if (a.spiel) pruefenSpiel(null)
  else if (a.tabelle) pruefenTabelle(null)
  else if (a.tabelleFehler) pruefenFehler(null)
  else if (a.legen) pruefenLegen(null)
  else if (a.faerben) pruefenFaerben(null)
  else if (a.eingabe2) pruefenZwei(null)
  else if (a.eingabe) pruefen(null)
}
const quizGesperrt = computed(() => !!props.quiz && (props.quiz.modus !== 'frage' || quizAbgegeben.value))
const pruefWort = computed(() => (props.quiz ? 'Abgeben' : 'Prüfen'))
function quizZeigen(q?: QuizAnsicht, alt?: QuizAnsicht) {
  if (!q || (alt && q.modus === alt.modus && q.aufgabe === alt.aufgabe && q.gewaehlt === alt.gewaehlt)) return
  if (q.modus === 'loesung' || q.aufgabe !== alt?.aufgabe) { vorschauDaten.value = quizDaten(q); quizAbgegeben.value = false; void laden() }
  if (q.modus === 'schauen' && typeof q.gewaehlt === 'number') gewaehlt.value = q.gewaehlt
}
watch(() => props.quiz, quizZeigen)
onMounted(() => quizZeigen(props.quiz))
defineExpose({ quizZeitUm })

async function antworten(i: number, quelle: HTMLElement | null) {
  const a = aufgabe.value
  if (!a || phase.value !== 'frage') return
  if (props.quiz) return quizAbgeben(i)
  gewaehlt.value = i
  const richtig = i === a.richtig
  /* Beim zweiten Versuch richtig: orange (beim ersten Mal nicht gewusst) */
  verlauf.value[nr.value] = richtig ? (versuch.value === 1 ? 'spaeter' : 'richtig') : 'falsch'
  /* Beim zweiten Versuch richtig: halb so viele Coins, keine Serie, später kein Stern */
  const zweiter = richtig && versuch.value === 1
  antwortTon(!richtig ? 'falsch' : zweiter ? 'spaeter' : 'richtig')
  let coins = 0
  let bonus = 0
  if (duell.value) {
    stoppeZeit()
    const sek = Math.min(DUELL_ZEIT, (Date.now() - frageStart) / 1000)
    punkteDiesmal.value = !richtig ? 0 : zweiter ? 50 : 100 + Math.round(100 * (1 - sek / DUELL_ZEIT))
    meinePunkte.value += punkteDiesmal.value
    liveSende()
    if (richtig) richtigAnzahl.value += 1
    coinsDiesmal.value = 0
    bonusDiesmal.value = 0
    zweiterVersuch.value = zweiter
    phase.value = 'antwort'
    nextTick(() => {
      if (window.innerWidth <= 760) untenEl.value?.scrollIntoView({ behavior: 'smooth', block: 'end' })
    })
    return
  }
  if (richtig) {
    if (zweiter) {
      coins = Math.max(1, Math.floor(coinsProAufgabe.value / 2))
      serie.value = 0
      nachtraeglichAnzahl.value += 1
    } else {
      serie.value += 1
      bonus = uebung.value ? 0 : serienBonus(serie.value)
      coins = coinsProAufgabe.value + bonus
      fehlerFolge.value = 0
    }
    coinsRunde.value += coins
    richtigAnzahl.value += 1
  } else {
    serie.value = 0
    fehlerFolge.value += 1
    const r = runde.value
    const modus = r?.erklaerungPflicht ?? 'immer'
    /* Hat die Aufgabe eine Mitmach-Erklärung, muss das Kind sie bei Sidequests nach einem Fehler immer machen (bei Vertiefen nicht) */
    erklaerungPflichtJetzt.value = (hatMitmachErklaerung(a) && !vertiefen.value) || (hatErklaerung(a.themaId) && (modus === 'immer' || (modus === 'erstesMal' && !r?.erklaerungGesehen.includes(a.vorlage ?? a.themaId))))
  }
  if (vertiefen.value) { coins = 0; bonus = 0 }
  /* Läuft ein Coin-Booster, zählt die Datenbank ihn dazu; hier nur für die Anzeige */
  const roh = coins
  mal.value = 1
  if (coins > 0 && !vorschau.value && booster.value?.aktiv) {
    mal.value = booster.value.aktiv.faktor
    coins = roh * mal.value
    coinsRunde.value += coins - roh
    const rest = booster.value.aktiv.rest - 1
    booster.value = { ...booster.value, aktiv: rest > 0 ? { ...booster.value.aktiv, rest } : null }
  }
  coinsDiesmal.value = coins
  bonusDiesmal.value = bonus
  zweiterVersuch.value = zweiter
  phase.value = 'antwort'
  /* Auf dem Handy zur Rückmeldung scrollen, damit «Weiter» sichtbar ist */
  nextTick(() => {
    if (window.innerWidth <= 760) untenEl.value?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  })
  protokollieren(a, richtig)
  const neu = vorschau.value ? kontostand.value : await api.aufgabeBeantwortet(testSchuelerId.value, a.id, roh, richtig, hinweiseDa.value > 0 || zweiter, { zweiter, vertiefen: vertiefen.value })
  if (!vorschau.value) { if (richtig) void flammePruefen(); if (!vertiefen.value) void questsPruefen() }
  if (richtig) {
    if (!vertiefen.value) { muenzenFliegen(quelle, coins); zaehle(neu, 650, 700) }
  } else {
    setzeKontostand(neu)
  }
}

/* Flamme: Fortschritt von heute am Ende der Runde, kurze Meldung beim Erreichen von Tages- und Wochenziel */
const flamme = ref<FlammenStand | null>(null)
/* Meldungen oben kommen nacheinander, nie übereinander */
const meldungen = ref<({ nr: number; flamme: FlammenStand } | { nr: number; quest: Quest; booster: boolean })[]>([])
let meldungNr = 0
const flammeHeute = computed(() => flamme.value?.tage[wochentag(new Date())] ?? 0)
async function flammePruefen() {
  const vorher = flamme.value ? flammeHeute.value : null
  flamme.value = await api.getFlamme(testSchuelerId.value)
  if (flamme.value && flammeHeute.value === ZIEL_AUFGABEN && vorher !== ZIEL_AUFGABEN) meldungen.value.push({ nr: meldungNr++, flamme: flamme.value })
}
/* Quests: Meldung, sobald eine fertig ist. Beim Öffnen den Stand merken, damit nur neue gemeldet werden. */
const quests = ref<QuestTag | null>(null)
onMounted(async () => { if (!vorschau.value) quests.value = await api.getQuests(testSchuelerId.value) })
async function questsPruefen() {
  const vorher = quests.value
  const neu = await api.getQuests(testSchuelerId.value)
  quests.value = neu
  if (!neu || vorher?.tag !== neu.tag) return
  /* Die schwere Quest bringt einen Coin-Booster (wenn noch Platz ist) */
  const schwer = neu.liste[2]?.fertig === true && !vorher.liste[2]?.fertig
  const bereit = booster.value?.bereit.length ?? 0
  if (schwer) await boosterLaden()
  const neuerBooster = schwer && (booster.value?.bereit.length ?? 0) > bereit
  neu.liste.forEach((q, i) => { if (q.fertig && !vorher.liste[i]?.fertig) meldungen.value.push({ nr: meldungNr++, quest: q, booster: i === 2 && neuerBooster }) })
}
/* Coin-Booster: wie viele Aufgaben er noch gilt, und womit die Coins der letzten Antwort vervielfacht wurden */
const booster = ref<BoosterStand | null>(null)
const mal = ref(1)
const boosterLaden = async () => { booster.value = await api.getBooster(testSchuelerId.value) }
onMounted(() => { if (!vorschau.value) void boosterLaden() })
const boosterChip = computed(() => (vertiefen.value || duell.value || vorschau.value || phase.value === 'ende' ? null : booster.value?.aktiv ?? null))
/* Verdiente Truhen: am Ende der Runde gleich öffnen */
const truhen = ref<Truhe[]>([])
const truhenOffen = ref(false)
const truhenLaden = async () => { truhen.value = await api.getTruhen(testSchuelerId.value) }
async function truhenZu() { truhenOffen.value = false; await Promise.all([truhenLaden(), boosterLaden()]) }
/** Die offene Quest, die am nächsten am Ziel ist (für das Ende der Runde) */
const naechsteQuest = computed(() => (vertiefen.value ? undefined : [...(quests.value?.liste ?? [])].filter((q) => !q.fertig).sort((a, b) => b.stand / b.ziel - a.stand / a.ziel)[0]))

async function hinweisKaufen() {
  if (!vertiefen.value && hinweisKostetStern.value && !hinweisWarnung.value) {
    hinweisWarnung.value = true
    return
  }
  hinweisWarnung.value = false
  const neu = lehrpersonModus.value || vorschau.value || vertiefen.value ? kontostand.value : await api.kaufeHinweis(testSchuelerId.value, hinweisPreis.value)
  if (neu === null) {
    zuWenig.value = true
    return
  }
  if (!lehrpersonModus.value && !vorschau.value && !vertiefen.value) zaehle(neu, 0, 400)
  hinweiseRunde.value += hinweisZaehlt.value
  hinweiseDa.value += 1
}

/** Viele Fehler hintereinander: etwas leichter. Viele richtige hintereinander: etwas schwerer. Das Kind merkt es nicht. */
function passeNaechsteAufgabeAn(r: NonNullable<typeof runde.value>) {
  if (uebung.value || !aufgabe.value) return
  const jetzt = aufgabe.value.schwierigkeit ?? 2
  const wunsch = fehlerFolge.value >= 2 ? jetzt - 1 : serie.value >= 3 ? jetzt + 1 : null
  if (wunsch === null) return
  const ziel = Math.min(3, Math.max(1, wunsch))
  const platz = nr.value + 1
  const alt = r.aufgaben[platz]
  if (!alt) return
  if (themaId.value === 'm1' && sternMoeglich.value && alt.schwierigkeit === 3 && ziel < 3) return
  /* Der Ersatz bleibt im selben Lernziel (so wird jedes Lernziel weiter geprüft). Wer Fehler macht, übt das Lernziel der letzten Aufgabe. */
  const zielId = (fehlerFolge.value >= 2 ? lernzielVon(aufgabe.value.vorlage) : lernzielVon(alt.vorlage))?.id
  const imZiel = zielId ? r.vorrat.filter((a) => lernzielVon(a.vorlage)?.id === zielId) : r.vorrat
  const andere = [...r.aufgaben.filter((a) => a !== alt), ...inErklaerungGezeigt()]
  const passend = ohneGleiche(imZiel, andere).filter((a) => (a.schwierigkeit ?? 2) === ziel && a.stufe === alt.stufe && (a.vorlage ?? a.themaId) !== (aufgabe.value?.vorlage ?? aufgabe.value?.themaId))
  if (passend.length === 0) return
  const neu = passend[Math.floor(Math.random() * passend.length)]
  r.aufgaben[platz] = neu
  r.vorrat = [...r.vorrat.filter((a) => a !== neu), alt]
  rundeMerken(r.aufgaben)
}

function weiter() {
  const r = runde.value
  if (!r) return
  if (erklaerungNoetig.value) return
  if (nr.value + 1 < r.aufgaben.length) {
    if (!duell.value) passeNaechsteAufgabeAn(r)
    nr.value += 1
    neueAufgabe()
    phase.value = 'frage'
    if (duell.value) starteZeit()
  } else if (vertiefen.value) {
    /* Vertiefen hat kein Ende: gleich die nächste Runde aus dem Pool */
    void laden()
  } else {
    abschliessen()
  }
}

/** Nach der Runde: weiter im nächsten Level. Beim Ausprobieren («Als Kind lösen») steht das Level in der Adresse, darum dort weiterzählen */
function naechsteRunde() {
  const neu = aufstieg.value ? ergebnis.value?.neueStufe : null
  if (neu && (nurStufe.value || nurVorlage.value) && neu !== nurStufe.value) void router.replace({ query: { stufe: neu } })
  else void laden()
}

/** Aufgaben, bei denen schon der erste Versuch falsch war (für die Auswertung der Lehrperson) */
function fehlerDerRunde(r: { aufgaben: { id: string; vorlage?: string; frage: string }[] }) {
  return r.aufgaben
    .filter((_, i) => verlauf.value[i] === 'falsch' || verlauf.value[i] === 'spaeter')
    .map((a) => ({ id: a.id, vorlage: a.vorlage, frage: klartext(a.frage).slice(0, 200) }))
}

/* Das Speichern dauert einen Moment: Ein zweiter Klick auf «Weiter» darf die Runde nicht nochmals zählen */
let schliesstAb = false
async function abschliessen() {
  if (schliesstAb) return
  schliesstAb = true
  try {
    await rundeAbschliessen()
  } finally {
    schliesstAb = false
  }
}
async function rundeAbschliessen() {
  const r = runde.value
  if (!r) return
  /* Vorschau: nach der Aufgabe beginnt sie von vorne */
  if (vorschau.value) {
    void laden()
    return
  }
  if (duell.value && liveId.value) {
    stoppeZeit()
    phase.value = 'ende'
    await liveFertigMelden()
    return
  }
  if (uebung.value) {
    rundeNichtMehrSichern()
    const gesamt = r.aufgaben.length
    ergebnis.value = { richtig: richtigAnzahl.value, gesamt, prozent: gesamt === 0 ? 0 : Math.round((richtigAnzahl.value / gesamt) * 100), coins: coinsRunde.value, hinweise: hinweiseRunde.value, nachtraeglich: 0, stern: false, neueStufe: null, neuerRang: null, neueAbzeichen: [] }
  } else {
    const beendet = api.beendeRunde(testSchuelerId.value, fachId.value, themaId.value, richtigAnzahl.value, r.aufgaben.length, coinsRunde.value, hinweiseRunde.value, nachtraeglichAnzahl.value, fehlerDerRunde(r), nurStufe.value || nurVorlage.value ? r.stufe : undefined)
    /* Ab jetzt ist die Runde abgegeben: Neu laden darf sie nicht noch einmal zählen */
    rundeNichtMehrSichern()
    ergebnis.value = await beendet
    if (start?.value && ergebnis.value.stern && !ergebnis.value.nurTest) start.value.schueler.sterne += 1
    if (!ergebnis.value.nichtGespeichert) void rundeZusatzMelden(testSchuelerId.value, themaId.value, r.istMix || r.istBonus ? null : r.stufe, (Date.now() - rundeBeginn) / 1000).catch(() => undefined)
  }
  if (!vertiefen.value && !uebung.value && !vorschau.value) {
    await questsPruefen()
    /* Eine Quest kann Coins gebracht haben */
    setzeKontostand((await api.getSchuelerStart(testSchuelerId.value))?.schueler.coins ?? kontostand.value)
  }
  if (!uebung.value && !vorschau.value) await truhenLaden()
  if (!vertiefen.value && !vorschau.value) await boosterLaden()
  phase.value = 'ende'
  if (ergebnis.value.stern && !vertiefen.value) sternTon()
  /* Neuer Rang oder neues Abzeichen: zuerst die grosse Feier, danach das Ergebnis */
  if (ergebnis.value.neuerRang || ergebnis.value.neueAbzeichen.length > 0) belohnungsFeier.value = true
  else if (ergebnis.value.stern) sternEffekt(r.effekt)
}
const belohnungsFeier = ref(false)

/* Für die Lehrperson unter «Aktivität»: woran gerade gearbeitet wird */
let rundeBeginn = Date.now()
watch(
  () => {
    const r = runde.value
    if (!r || vorschau.value || phase.value === 'ende' || phase.value === 'laden') return null
    const level = r.istMix ? '' : r.istBonus ? ' – Bonusrunde' : ` – Level ${r.stufe}`
    return `${r.themaName}${level} – Aufgabe ${Math.min(nr.value + 1, r.aufgaben.length)}/${r.aufgaben.length}`
  },
  (v) => (liveStand.value = v),
)
onBeforeUnmount(() => (liveStand.value = null))
/* Nach jeder Antwort, jedem Fehlversuch und jedem Hinweis den Stand der Runde merken.
   «nextTick», weil die roten Markierungen einer Antwort erst dann dabei sind. */
watch([nr, phase, versuch, fehlTeil, fehlVersuch, hinweiseDa, hinweiseRunde, erklaerungGelesen, teileStand], () => void nextTick(rundeSichern), { flush: 'post' })
function feierFertig() {
  belohnungsFeier.value = false
  if (ergebnis.value?.stern) sternEffekt(runde.value?.effekt, !!ergebnis.value.neuerRang)
}

/** Nur die falsch beantworteten Aufgaben nochmals: Coins ja (1 pro richtige), Stern nein */
function startUebung() {
  const r = runde.value
  if (!r) return
  const falsch = r.aufgaben.filter((_, i) => verlauf.value[i] === 'falsch')
  if (falsch.length === 0) return
  uebung.value = true
  runde.value = { ...r, aufgaben: falsch }
  rundeMerken(falsch, true)
  nr.value = 0
  verlauf.value = falsch.map(() => null)
  coinsRunde.value = 0
  richtigAnzahl.value = 0
  nachtraeglichAnzahl.value = 0
  hinweiseRunde.value = 0
  serie.value = 0
  ergebnis.value = null
  neueAufgabe()
  phase.value = 'frage'
  sichertRunde = merkbar()
  rundeSichern()
}

/** Tastatur am Computer: A–D oder 1–4 antwortet, H kauft einen Hinweis, Enter geht weiter */
/* Bild vergrössern: weiche Bewegung von der kleinen Position in die Mitte und zurück */
const zoom = ref<{ url: string; alt: string; breite: number; hoehe: number } | null>(null)
const zoomKarte = ref<HTMLElement | null>(null)
const zoomHintergrund = ref<HTMLElement | null>(null)
let zoomQuelle: HTMLElement | null = null
let zoomBewegt = false
/** Verschiebung und Verkleinerung, damit die grosse Karte genau auf der kleinen Quelle liegt */
function zoomStart(quelle: HTMLElement, karte: HTMLElement) {
  const a = quelle.getBoundingClientRect()
  const b = karte.getBoundingClientRect()
  const dx = a.left + a.width / 2 - (b.left + b.width / 2)
  const dy = a.top + a.height / 2 - (b.top + b.height / 2)
  return `translate(${dx}px, ${dy}px) scale(${a.width / b.width})`
}
async function zoomOeffnen(url: string, alt: string, quelle: HTMLElement | null) {
  if (zoom.value || !quelle) return
  const a = quelle.getBoundingClientRect()
  if (a.width === 0 || a.height === 0) return
  /* So gross wie möglich, im Seitenverhältnis des kleinen Bildes */
  const faktor = Math.min((window.innerWidth * 0.9) / a.width, (window.innerHeight * 0.82) / a.height)
  zoomQuelle = quelle
  zoom.value = { url, alt, breite: a.width * faktor, hoehe: a.height * faktor }
  await nextTick()
  const karte = zoomKarte.value
  if (!karte || bewegungAus()) return
  zoomBewegt = true
  zoomHintergrund.value?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: 'ease-out', fill: 'both' })
  karte.animate([{ transform: zoomStart(quelle, karte) }, { transform: 'none' }], { duration: 480, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'both' })
}
async function zoomSchliessen() {
  const karte = zoomKarte.value
  if (!zoom.value) return
  if (karte && zoomQuelle && zoomBewegt && !bewegungAus()) {
    zoomHintergrund.value?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 90, easing: 'linear', fill: 'both' })
    const flug = karte.animate([{ transform: 'none' }, { transform: zoomStart(zoomQuelle, karte) }], { duration: 110, easing: 'ease-out', fill: 'both' })
    void flug
    await new Promise((fertig) => setTimeout(fertig, 110))
  }
  zoom.value = null
  zoomQuelle = null
  zoomBewegt = false
}

function taste(e: KeyboardEvent) {
  if (quizGesperrt.value) return
  if (zoom.value) {
    if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      zoomSchliessen()
    }
    return
  }
  if (erklaerungOffen.value && e.key === 'Escape' && !erklaerungNoetig.value) {
    e.preventDefault()
    erklaerungOffen.value = false
    return
  }
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || !runde.value) return
  const ziel = e.target as HTMLElement | null
  if (ziel && /^(INPUT|TEXTAREA|SELECT)$/.test(ziel.tagName)) return
  const k = e.key.toLowerCase()
  if (phase.value === 'frage' && aufgabe.value) {
    if (aufgabe.value.eigeneArt || aufgabe.value.teile) return
    if (aufgabe.value.freieZahl) {
      if (e.key === 'Enter') { e.preventDefault(); pruefenFrei(document.querySelector<HTMLElement>('.pruefen')) }
      return
    }
    if (aufgabe.value.zahl) {
      if (e.key === 'Enter') { e.preventDefault(); pruefenZahl(document.querySelector<HTMLElement>('.pruefen')) }
      return
    }
    if (aufgabe.value.ordnen) {
      if (e.key === 'Enter' && !(e.target as HTMLElement | null)?.matches('.karte')) { e.preventDefault(); pruefenOrdnen(document.querySelector<HTMLElement>('.pruefen')) }
      return
    }
    if (aufgabe.value.strahl) {
      if (e.key === 'Enter') { e.preventDefault(); pruefenStrahl(document.querySelector<HTMLElement>('.pruefen')) }
      return
    }
    if (aufgabe.value.spiel) {
      if (e.key === 'Enter' && !(e.target as HTMLElement | null)?.closest('button')) { e.preventDefault(); pruefenSpiel(document.querySelector<HTMLElement>('.pruefen')) }
      return
    }
    if (aufgabe.value.tabelle) return
    if (aufgabe.value.tabelleFehler) return
    if (aufgabe.value.legen) {
      if (e.key === 'Enter') { e.preventDefault(); pruefenLegen(document.querySelector<HTMLElement>('.pruefen')) }
      return
    }
    if (aufgabe.value.faerben) {
      if (e.key === 'Enter' && !(e.target as HTMLElement | null)?.matches('.teil')) { e.preventDefault(); pruefenFaerben(document.querySelector<HTMLElement>('.pruefen')) }
      return
    }
    if (aufgabe.value.eingabe2) {
      if (e.key === 'Enter') { e.preventDefault(); pruefenZwei(document.querySelector<HTMLElement>('.pruefen')) }
      return
    }
    if (aufgabe.value.eingabe) {
      if (e.key === 'Enter') { e.preventDefault(); pruefen(document.querySelector<HTMLElement>('.pruefen')) }
      return
    }
    const i = k.length === 1 ? Math.max('abcdef'.indexOf(k), '123456'.indexOf(k)) : -1
    if (i >= 0 && i < aufgabe.value.antworten.length) {
      e.preventDefault()
      antworten(i, document.querySelectorAll<HTMLElement>('.antwort')[i] ?? null)
    } else if (k === 'h' && naechsterHinweis.value > 0 && kontostand.value >= hinweisPreis.value) {
      e.preventDefault()
      hinweisKaufen()
    }
  } else if (phase.value === 'antwort' && e.key === 'Enter') {
    if (erklaerungOffen.value) return
    e.preventDefault()
    if (erklaerungNoetig.value) erklaerungOffen.value = true
    else weiter()
  }
}
onMounted(() => window.addEventListener('keydown', taste))
onBeforeUnmount(() => window.removeEventListener('keydown', taste))

/** Lange Fragen und Antworten bekommen eine kleinere Schrift */
const klartext = (t: string) => t.replace(/\{([^|{}]+)\|([^|{}]+)\}/g, '$1/$2')
const frageFaktor = computed(() => {
  const n = klartext(aufgabe.value?.frage ?? '').length
  return n <= 50 ? 1 : n <= 90 ? 0.82 : n <= 140 ? 0.68 : 0.56
})
/** Kurzes Feedback zur gewählten Antwort. Fehlt es, steht ein Standardsatz da. */
const feedbackText = computed(() => {
  const a = aufgabe.value
  if (!a || gewaehlt.value === null) return ''
  if (a.eigeneArt) return gewaehlt.value === a.richtig ? '' : versuchRueck.value
  if (a.tabelleFehler) return gewaehlt.value === a.richtig ? a.antworten[0].feedback : `${versuchRueck.value}`
  if (a.tabelle) return gewaehlt.value === a.richtig ? a.antworten[0].feedback : `${versuchRueck.value} Die richtigen Zahlen stehen jetzt in der Tabelle.`
  if (a.legen) return gewaehlt.value === a.richtig ? a.antworten[0].feedback : `${versuchRueck.value} Richtig: ${a.antworten[0].text}.`
  if (a.faerben) return gewaehlt.value === a.richtig ? a.antworten[0].feedback : `${versuchRueck.value} Richtig: ${a.faerben.k === 1 ? '1 gefärbtes Teil' : `${a.faerben.k} gefärbte Teile`}.`
  if (a.freieZahl) return gewaehlt.value === a.richtig ? a.antworten[0].feedback : `${versuchRueck.value} Richtig ist ${a.antworten[0].text}.`.trim()
  if (a.teile || a.spiel) return a.antworten[0].feedback
  if (a.zahl) return gewaehlt.value === a.richtig ? a.antworten[0].feedback : a.zahl.weg ?? `${versuchRueck.value} Richtig ist ${a.antworten[0].text}.`
  if (a.ordnen) return gewaehlt.value === a.richtig ? a.antworten[0].feedback : `${versuchRueck.value} Richtig: ${a.antworten[0].text}.`
  if (a.strahl) return gewaehlt.value === a.richtig ? a.antworten[0].feedback : `${versuchRueck.value} Richtig: ${a.antworten[0].text} liegt nach ${a.strahl.z === 1 ? '1 Abschnitt' : `${a.strahl.z} Abschnitten`}.`
  if (a.eingabe || a.eingabe2) return gewaehlt.value === a.richtig ? a.antworten[0].feedback : `${a.eingabe?.loesung ?? versuchRueck.value} Richtig ist ${a.antworten[0].text}.`
  return a.antworten[gewaehlt.value]?.feedback ?? ''
})
/* Brüche sind hoch und breit: jeder zählt wie zusätzliche Zeichen */
const feedbackLaenge = computed(() => klartext(feedbackText.value).length + (feedbackText.value.match(/\{[^|{}]+\|[^|{}]+\}/g)?.length ?? 0) * 8)
const feedbackFaktor = computed(() => (feedbackLaenge.value > 110 ? 0.85 : 1))
/** Bild aus einer Datei oder aus fertig gezeichnetem SVG-Text. Als Bild geladen, also ohne Skripte. */
const bildUrl = computed(() => {
  const b = aufgabe.value?.bild
  if (!b) return undefined
  if (b.url) return b.url
  if (b.svg) return svgUrl(b.svg)
  return b.name ? aufgabenBilder[b.name] : undefined
})
function svgUrl(svg: string) { return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(dunklesBild(svg))}` }
const bilderAntworten = computed(() => !!aufgabe.value && aufgabe.value.antworten.every((a) => !!a.svg))
/** Lange Hinweise: zuerst kleinere Schrift, erst danach wächst die Kachel */
const hinweisFaktor = (t: string) => {
  const n = klartext(t).length
  return n <= 90 ? 1 : n <= 140 ? 0.88 : n <= 190 ? 0.78 : 0.7
}
/** Der Text einer Antwort passt immer in die Kachel: Ist er zu lang, wird die Schrift kleiner (er darf auch umbrechen). */
function textAnpassen() {
  document.querySelectorAll<HTMLElement>('.antworten:not(.antworten--bilder) .antwort').forEach((knopf) => {
    const t = knopf.querySelector<HTMLElement>('.antwort__text:not(.antwort__beschriftung)')
    if (!t) return
    let groesse = 1
    t.style.fontSize = '1em'
    const platzH = knopf.clientHeight - 10
    while (groesse > 0.5 && (t.offsetHeight > platzH || t.scrollWidth > t.clientWidth + 1)) {
      groesse -= 0.04
      t.style.fontSize = `${groesse.toFixed(2)}em`
    }
  })
}
const textAnpassenSpaeter = () => nextTick(textAnpassen)
onMounted(() => {
  textAnpassenSpaeter()
  window.addEventListener('resize', textAnpassen)
  document.fonts?.ready.then(textAnpassen)
})
onUpdated(textAnpassenSpaeter)
onBeforeUnmount(() => window.removeEventListener('resize', textAnpassen))

async function verstanden() {
  const r = runde.value
  const a = aufgabe.value
  erklaerungOffen.value = false
  if (erklaerungGelesen.value || !r || !a) return
  erklaerungGelesen.value = true
  const art = a.vorlage ?? a.themaId
  if (vorschau.value) return
  await api.erklaerungVerstanden(testSchuelerId.value, art)
  if (!r.erklaerungGesehen.includes(art)) r.erklaerungGesehen.push(art)
}

function beenden() {
  if (vorschau.value) return void laden()
  router.push(fachLink.value)
}
/** Nochmals gegeneinander: zurück zur Auswahl (eine neue Einladung) */
function revanche() {
  if (liveId.value) router.push(`/schueler/duell/${fachId.value}/${themaId.value}`)
  else void laden()
}

const titelAbschluss = computed(() => {
  const p = ergebnis.value?.prozent ?? 0
  if (uebung.value) return p === 100 ? 'Gut geübt!' : 'Weiter üben!'
  return p >= 80 ? 'Sehr stark!' : p >= 50 ? 'Gut gemacht!' : 'Weiter üben!'
})
/** Hat das Kind gerade einen Bonusstern geholt? */
const bonusGeholt = computed(() => ergebnis.value?.stern === true && ergebnis.value.bonus === true)
const aufstieg = computed(() => ergebnis.value?.stern === true && ergebnis.value.neueStufe !== null)
/** Sterne in diesem Thema nach der Runde (null: Die Runde zählt nicht für Sterne) */
const endeSterne = computed(() => {
  const r = runde.value
  if (!r || uebung.value || vertiefen.value || duell.value || r.istMix || r.istBonus || r.bonusIn || route.query.stufe) return null
  return Math.min(r.stufe - 1 + (aufstieg.value ? 1 : 0), r.sterneMax ?? 7)
})
/** Das Kind hat das letzte Level geschafft, das es bis jetzt gibt */
const geschafftesLevel = computed(() => (aufstieg.value && ergebnis.value?.levelFehlt && ergebnis.value.neueStufe ? ergebnis.value.neueStufe - 1 : null))
</script>

<template>
  <div v-if="phase === 'fehlt'" :class="['leer-seite', runde ? farbKlasse(runde.farbe) : '']" :style="runde ? farbStil(runde.farbe) : undefined">
    <h1>{{ runde?.kommtBald ? (eigenerKurs ? 'Alles geschafft' : `Level ${runde.stufe} kommt bald`) : runde?.alleGeloest ? 'Alle Aufgaben gelöst' : 'Hier gibt es noch keine Aufgaben' }}</h1>
    <p v-if="runde?.kommtBald">Du hast hier schon alles geschafft, was es gibt. Probier {{ eigenerKurs ? '' : 'solange ' }}ein anderes Thema.</p>
    <p v-else-if="runde?.alleGeloest">Du hast in diesem Thema schon alle Aufgaben gelöst. Frag deine Lehrperson nach neuen Aufgaben oder probier ein anderes Thema.</p>
    <p v-else>Für dieses Thema sind noch keine Aufgaben da. Probier ein anderes Thema.</p>
    <button type="button" class="knopf" @click="beenden">Zurück zum Fach</button>
  </div>

  <div v-else-if="runde && phase !== 'laden'" class="aufgabe" :inert="quizGesperrt || undefined" :class="[farbKlasse(runde.farbe), { 'aufgabe--quiz': quiz, 'aufgabe--zu': quizGesperrt, 'aufgabe--plakat': plakatZiel && plakatOffen, 'aufgabe--chat': !quiz && chatOffen }]" :style="farbStil(runde.farbe)">
    <div v-if="!quiz" class="titelzeile">
      <div>
        <div class="titelzeile__fach">{{ runde.fachName }}<template v-if="vertiefen"> · Vertiefen</template><template v-else-if="uebung"> · Fehler üben</template><template v-else-if="runde.istBonus"> · Bonusrunde</template></div>
        <h1 class="titelzeile__thema">{{ runde.themaName }}</h1>
      </div>
      <FortschrittsLeiste v-if="runde.fortschritt !== 'weg'" class="titelzeile__stand" :verlauf="verlauf" :stufe="runde.stufe" :ohne-level="runde.istMix || runde.istBonus || vertiefen" :position="phase === 'ende' ? runde.aufgaben.length : nr">
        <span v-if="boosterChip" class="booster-chip"><BoosterBild :faktor="boosterChip.faktor" :size="26" schild />noch {{ boosterChip.rest }}</span>
      </FortschrittsLeiste>
      <button v-if="plakatZiel" type="button" class="beenden plakat-knopf" :class="{ 'plakat-knopf--an': plakatOffen }" :aria-expanded="plakatOffen" aria-controls="lern-plakat" @click="plakatOffen = !plakatOffen">Zusammenfassung<span class="plakat-knopf__lang">&nbsp;{{ plakatOffen ? 'schliessen' : 'ansehen' }}</span></button>
      <button v-if="tonKnopf" type="button" class="beenden ton-knopf" :aria-label="stumm ? 'Töne einschalten' : 'Töne ausschalten'" :title="stumm ? 'Töne einschalten' : 'Töne ausschalten'" @click="stummUmschalten">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9.5h4l5-4v13l-5-4H3z" fill="currentColor" /><path v-if="stumm" d="M16.5 9.5l5 5M21.5 9.5l-5 5" /><path v-else d="M16 9a4.5 4.5 0 0 1 0 6M18.7 6.2a8.5 8.5 0 0 1 0 11.6" /></svg>
      </button>
      <button type="button" class="beenden" :class="{ 'beenden--kurz': tonKnopf }" aria-label="Beenden" @click="beenden">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" /></svg>
        <span class="beenden__text">Beenden</span>
      </button>
    </div>
    <h2 v-if="vertiefenZiel" class="vertiefen-ziel"><small>Du übst gerade</small>{{ vertiefenZiel }}</h2>

    <span v-if="boosterChip && runde.fortschritt === 'weg'" class="booster-chip booster-chip--weg"><BoosterBild :faktor="boosterChip.faktor" :size="26" schild />noch {{ boosterChip.rest }}</span>
    <AufgabeBuehne v-if="!quiz && runde.fortschritt === 'weg'" :verlauf="verlauf" :stufe="runde.stufe" :ohne-level="runde.istMix || runde.istBonus || vertiefen" :figur="runde.figur" :hintergrund="runde.hintergrund" :position="phase === 'ende' ? runde.aufgaben.length : nr" />
    <DuellLeiste v-if="duell && phase !== 'ende'" :gegner-name="duell.gegnerName" :meine="meinePunkte" :gegner="gegnerPunkte" :einsatz="duell.einsatz" :rest="zeitRest" :zeit="DUELL_ZEIT" :laeuft="phase === 'frage'" />

    <!-- Frage und Antworten -->
    <section v-if="phase !== 'ende' && aufgabe" class="karte" aria-live="polite">
      <div class="kopf" :class="{ 'kopf--bild': bildUrl, 'kopf--eingabe': aufgabe.eingabe || aufgabe.freieZahl, 'kopf--zwei': aufgabe.eingabe2, 'kopf--menge': aufgabe.zahl, 'kopf--breit': aufgabe.bild?.breit }">
        <h2 class="frage" :style="{ '--faktor': frageFaktor }"><BruchText :text="aufgabe.frage" /></h2>
        <button v-if="bildUrl" type="button" class="bild" :class="{ 'bild--zoom': zoom }" aria-label="Bild noch grösser anzeigen" @click="zoomOeffnen(bildUrl, aufgabe.bild?.alt ?? '', $event.currentTarget as HTMLElement)">
          <BruchHinweisBild v-if="aufgabe.hinweisBild && bildModus > 0" :key="`hb${aufgabe.id}-${bildModus}-${versuch}`" :bild="aufgabe.hinweisBild" :hinweise="bildModus" class="hbild-gross" />
          <img v-else :src="bildUrl" :alt="aufgabe.bild?.alt ?? ''" />
        </button>
      </div>

      <SchachtelBild v-if="aufgabe.schachtelBild && !aufgabe.zahl" :anzahl="aufgabe.schachtelBild.anzahl" :lose="aufgabe.schachtelBild.lose" still class="wahl-folge" />
      <HoelzchenFolge v-if="aufgabe.folge && !aufgabe.zahl && !aufgabe.legen && !aufgabe.teile" :folge="aufgabe.folge" ohne-gesucht :hell="folgeHell" class="wahl-folge" />

      <PlaettchenFolge v-if="aufgabe.plaettchenFolge && !aufgabe.zahl" :folge="aufgabe.plaettchenFolge" class="wahl-folge" />

      <div v-if="aufgabe.eigeneArt" class="eingabe eingabe--art">
        <ArtAufgabe :key="`${aufgabe.id}-${nr}-${artStandNr}`" :art="aufgabe.eigeneArt.art" :stand="artStand" :inhalt="aufgabe.eigeneArt.inhalt" :bild="aufgabe.eigeneArt.bild" @abgeben="eigeneAbgabe" />
      </div>

      <div v-else-if="aufgabe.tabelleFehler" class="eingabe eingabe--tabelle">
        <HoelzchenStrahl v-if="strahlHinweis" :key="`st${aufgabe.id}`" :strahl="strahlHinweis" class="zahl-strahl" />
        <p v-if="phase === 'frage'" class="faerbe-hilfe">{{ fehlTeil === 1 ? 'Tippe auf die Zahl, die nicht stimmt.' : `Wie viele Hölzchen hat Figur ${aufgabe.tabelleFehler.figuren[aufgabe.tabelleFehler.fehler]} wirklich? Tippe die richtige Zahl ein.` }}</p>
        <TabelleFinden :figuren="aufgabe.tabelleFehler.figuren" :angezeigt="aufgabe.tabelleFehler.angezeigt" :marken="fehlMarken" :tippbar="phase === 'frage' && fehlTeil === 1" :eingabe-nr="fehlTeil === 2 ? aufgabe.tabelleFehler.fehler : null" :eingabe="fehlEin" :gesperrt="phase !== 'frage'" @tippen="fehlerTippen" @eingabe="fehlerEingabe" @enter="pruefenFehler(null)" />
        <button v-if="phase === 'frage' && fehlTeil === 2" type="button" class="knopf pruefen" :disabled="fehlEin === ''" @pointerup="tippe($event, pruefenFehler)" @click="tippe($event, pruefenFehler)">{{ pruefWort }}</button>
      </div>

      <div v-else-if="aufgabe.tabelle" class="eingabe eingabe--tabelle">
        <HoelzchenStrahl v-if="strahlHinweis" :key="`st${aufgabe.id}`" :strahl="strahlHinweis" class="zahl-strahl" />
        <TabelleEingabe :figuren="aufgabe.tabelle.figuren" :werte="aufgabe.tabelle.werte" :gegeben="aufgabe.tabelle.gegeben" :eingaben="tabEin" :marken="tabMarken" :gesperrt="phase !== 'frage'" @eingabe="tabelleTippen" @enter="pruefenTabelle(null)" />
        <button v-if="phase === 'frage'" type="button" class="knopf pruefen" :disabled="!tabBereit" @pointerup="tippe($event, pruefenTabelle)" @click="tippe($event, pruefenTabelle)">{{ pruefWort }}</button>
      </div>

      <div v-else-if="aufgabe.teile" class="eingabe eingabe--teile">
        <HoelzchenFolge v-if="aufgabe.folge" :folge="aufgabe.folge" :hell="folgeHell" class="zahl-folge" />
        <TeileAufgabe :key="aufgabe.id" :teile="aufgabe.teile" :gesperrt="phase !== 'frage'" :start="teileStand" @stand="teileStand = $event" @fertig="teileFertig" />
      </div>

      <div v-else-if="aufgabe.spiel" class="eingabe eingabe--spiel">
        <AlltagSpiel v-if="istAlltag(aufgabe.spiel)" :key="aufgabe.id" :spiel="aufgabe.spiel" :ein="spielEin" :marken="spielMarken" :gesperrt="phase !== 'frage'" @aendern="spielAendern" @pruefen="pruefenSpiel(null)" />
        <RechteckSpiel v-else-if="istRechteck(aufgabe.spiel)" :key="aufgabe.id" :spiel="aufgabe.spiel" :ein="spielEin" :marken="spielMarken" :gesperrt="phase !== 'frage'" @aendern="spielAendern" @pruefen="pruefenSpiel(null)" />
        <UmformSpiel v-else-if="istUmform(aufgabe.spiel)" :key="aufgabe.id" :spiel="aufgabe.spiel" :ein="spielEin" :marken="spielMarken" :gesperrt="phase !== 'frage'" @aendern="spielAendern" @pruefen="pruefenSpiel(null)" />
        <SpracheSpiel v-else-if="istSprache(aufgabe.spiel)" :key="aufgabe.id" :spiel="aufgabe.spiel" :ein="spielEin" :marken="spielMarken" :gesperrt="phase !== 'frage'" @aendern="spielAendern" @pruefen="pruefenSpiel(null)" />
        <WinkelSpiel v-else-if="istWinkel(aufgabe.spiel)" :key="aufgabe.id" :spiel="aufgabe.spiel" :ein="spielEin" :marken="spielMarken" :gesperrt="phase !== 'frage'" @aendern="spielAendern" @pruefen="pruefenSpiel(null)" />
        <WurzelSpiel v-else-if="istWurzel(aufgabe.spiel)" :key="aufgabe.id" :spiel="aufgabe.spiel" :ein="spielEin" :marken="spielMarken" :gesperrt="phase !== 'frage'" @aendern="spielAendern" @pruefen="pruefenSpiel(null)" />
        <GleichungSpiel v-else-if="istGleichung(aufgabe.spiel)" :key="aufgabe.id" :spiel="aufgabe.spiel" :ein="spielEin" :marken="spielMarken" :gesperrt="phase !== 'frage'" @aendern="spielAendern" @pruefen="pruefenSpiel(null)" />
        <DezimalSpiel v-else-if="istDezimal(aufgabe.spiel)" :key="aufgabe.id" :spiel="aufgabe.spiel" :ein="spielEin" :marken="spielMarken" :gesperrt="phase !== 'frage'" @aendern="spielAendern" @pruefen="pruefenSpiel(null)" />
        <TeilerSpiel v-else-if="istTeiler(aufgabe.spiel)" :key="aufgabe.id" :spiel="aufgabe.spiel" :ein="spielEin" :marken="spielMarken" :gesperrt="phase !== 'frage'" @aendern="spielAendern" @pruefen="pruefenSpiel(null)" />
        <NegativSpiel v-else-if="istNegativ(aufgabe.spiel)" :key="aufgabe.id" :spiel="aufgabe.spiel" :ein="spielEin" :marken="spielMarken" :gesperrt="phase !== 'frage'" @aendern="spielAendern" @pruefen="pruefenSpiel(null)" />
        <FlaechenSpiel v-else-if="istFlaechen(aufgabe.spiel)" :key="aufgabe.id" :spiel="aufgabe.spiel" :ein="spielEin" :marken="spielMarken" :gesperrt="phase !== 'frage'" @aendern="spielAendern" @pruefen="pruefenSpiel(null)" />
        <GrundSpiel v-else-if="istStufe1(aufgabe.spiel)" :key="aufgabe.id" :spiel="aufgabe.spiel" :ein="spielEin" :marken="spielMarken" :gesperrt="phase !== 'frage'" @aendern="spielAendern" @pruefen="pruefenSpiel(null)" />
        <GrundSpiel3 v-else-if="istStufe3(aufgabe.spiel)" :key="aufgabe.id" :spiel="aufgabe.spiel" :ein="spielEin" :marken="spielMarken" :gesperrt="phase !== 'frage'" @aendern="spielAendern" @pruefen="pruefenSpiel(null)" />
        <GrundSpiel4 v-else-if="istStufe4(aufgabe.spiel)" :key="aufgabe.id" :spiel="aufgabe.spiel" :ein="spielEin" :marken="spielMarken" :gesperrt="phase !== 'frage'" @aendern="spielAendern" @pruefen="pruefenSpiel(null)" />
        <GrundSpiel5 v-else-if="istStufe5(aufgabe.spiel)" :key="aufgabe.id" :spiel="aufgabe.spiel" :ein="spielEin" :marken="spielMarken" :gesperrt="phase !== 'frage'" @aendern="spielAendern" @pruefen="pruefenSpiel(null)" />
        <GrundSpiel6 v-else-if="istStufe6(aufgabe.spiel)" :key="aufgabe.id" :spiel="aufgabe.spiel" :ein="spielEin" :marken="spielMarken" :gesperrt="phase !== 'frage'" @aendern="spielAendern" @pruefen="pruefenSpiel(null)" />
        <GrundSpiel7 v-else-if="istStufe7(aufgabe.spiel)" :key="aufgabe.id" :spiel="aufgabe.spiel" :ein="spielEin" :marken="spielMarken" :gesperrt="phase !== 'frage'" @aendern="spielAendern" @pruefen="pruefenSpiel(null)" />
        <GrundSpiel2 v-else :key="aufgabe.id" :spiel="aufgabe.spiel" :ein="spielEin" :marken="spielMarken" :gesperrt="phase !== 'frage'" @aendern="spielAendern" @pruefen="pruefenSpiel(null)" />
        <button v-if="phase === 'frage'" type="button" class="knopf pruefen" :disabled="!spielBereit(aufgabe.spiel, spielEin)" @pointerup="tippe($event, pruefenSpiel)" @click="tippe($event, pruefenSpiel)">{{ pruefWort }}</button>
      </div>

      <div v-else-if="aufgabe.eingabe2" class="eingabe eingabe--zwei">
        <div v-for="(br, k) in [aufgabe.eingabe2.a, aufgabe.eingabe2.b]" :key="k" class="paar">
          <span class="paar__vorher"><BruchText :text="`{${br.z}|${br.n}}`" /></span>
          <span class="paar__gleich" aria-hidden="true">=</span>
          <span class="bruchfeld bruchfeld--klein">
            <input class="feld" :class="feld4[2 * k] ? `feld--${feld4[2 * k]}` : ''" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="2" autocomplete="off" :value="ein4[2 * k]" :disabled="phase !== 'frage'" :aria-label="`Zähler (oben) des ${k === 0 ? 'ersten' : 'zweiten'} Bruchs`" @input="nurZiffern4($event, 2 * k)" />
            <span class="bruchfeld__strich" aria-hidden="true" />
            <input class="feld" :class="feld4[2 * k + 1] ? `feld--${feld4[2 * k + 1]}` : ''" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="2" autocomplete="off" :value="ein4[2 * k + 1]" :disabled="phase !== 'frage'" :aria-label="`Nenner (unten) des ${k === 0 ? 'ersten' : 'zweiten'} Bruchs`" @input="nurZiffern4($event, 2 * k + 1)" />
          </span>
        </div>
        <button v-if="phase === 'frage'" type="button" class="knopf pruefen" :disabled="!eingabeBereit" @pointerup="tippe($event, pruefenZwei)" @click="tippe($event, pruefenZwei)">{{ pruefWort }}</button>
      </div>

      <div v-else-if="aufgabe.eingabe" class="eingabe">
        <div class="bruchfeld">
          <label class="bruchfeld__zeile">
            <input class="feld" :class="[feldZ ? `feld--${feldZ}` : '', { 'feld--vorgabe': aufgabe.eingabe.vorgabe === 'zaehler' }]" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="2" autocomplete="off" :value="eingabeZaehler" :disabled="phase !== 'frage' || aufgabe.eingabe.vorgabe === 'zaehler'" aria-label="Zähler (oben)" @input="nurZiffern($event, 'z')" />
            <span class="bruchfeld__name">Zähler</span>
          </label>
          <span class="bruchfeld__strich" aria-hidden="true" />
          <label class="bruchfeld__zeile">
            <input class="feld" :class="[feldN ? `feld--${feldN}` : '', { 'feld--vorgabe': aufgabe.eingabe.vorgabe === 'nenner' }]" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="2" autocomplete="off" :value="eingabeNenner" :disabled="phase !== 'frage' || aufgabe.eingabe.vorgabe === 'nenner'" aria-label="Nenner (unten)" @input="nurZiffern($event, 'n')" />
            <span class="bruchfeld__name">Nenner</span>
          </label>
        </div>
        <button v-if="phase === 'frage'" type="button" class="knopf pruefen" :disabled="!eingabeBereit" @pointerup="tippe($event, pruefen)" @click="tippe($event, pruefen)">{{ pruefWort }}</button>
      </div>

      <div v-else-if="aufgabe.zahl" class="eingabe eingabe--zahl" :class="{ 'eingabe--folge': aufgabe.folge || aufgabe.plaettchenFolge }">
        <HoelzchenFolge v-if="aufgabe.folge" :folge="aufgabe.folge" :hell="folgeHell" class="zahl-folge" />
        <PlaettchenFolge v-if="aufgabe.plaettchenFolge" :folge="aufgabe.plaettchenFolge" class="zahl-folge" />
        <HoelzchenStrahl v-if="strahlHinweis" :key="`st${aufgabe.id}`" :strahl="strahlHinweis" class="zahl-strahl" />
        <div v-if="aufgabe.zahl.schachtel" class="zahl-reihe"><SchachtelBild :anzahl="aufgabe.zahl.schachtel.anzahl" :schild="aufgabe.zahl.schachtel.schild" :stifte="aufgabe.zahl.schachtel.stifte" :offen="!!aufgabe.zahl.schachtel.stifte" :lose="aufgabe.zahl.schachtel.lose" still /></div>
        <div v-if="aufgabe.zahl.vergleich" class="zahl-reihe"><FolgenTabelle :a="aufgabe.zahl.vergleich.a" :b="aufgabe.zahl.vergleich.b" :anzahl="vergleichSpalten" :treffer="phase !== 'frage' ? aufgabe.zahl.vergleich.antwort : undefined" /></div>
        <div v-if="aufgabe.zahl.reihe" class="zahl-reihe"><ZahlenReihe :zahlen="aufgabe.zahl.reihe.zahlen" :luecke="aufgabe.zahl.reihe.luecke" :sprung="aufgabe.zahl.reihe.sprung" :bogen="reiheBogen" :geloest="phase !== 'frage'" /></div>
        <div v-if="bruchTerm()" class="bruchfeld bruchfeld--term">
          <label class="bruchfeld__zeile">
            <input class="feld feld--bt" :class="feldZahl ? `feld--${feldZahl}` : ''" type="text" inputmode="text" maxlength="10" autocomplete="off" autocapitalize="off" spellcheck="false" :value="bruchZ" :disabled="phase !== 'frage'" aria-label="Zähler (oben)" @input="bruchTippen($event, 'z')" />
          </label>
          <span class="bruchfeld__strich" aria-hidden="true" />
          <label class="bruchfeld__zeile">
            <input class="feld feld--bt" :class="feldZahl ? `feld--${feldZahl}` : ''" type="text" :inputmode="nennerMitBuchstabe ? 'text' : 'numeric'" :pattern="nennerMitBuchstabe ? undefined : '[0-9]*'" :maxlength="nennerMitBuchstabe ? 6 : 2" autocomplete="off" autocapitalize="off" spellcheck="false" :value="bruchN" :disabled="phase !== 'frage'" aria-label="Nenner (unten)" @input="bruchTippen($event, 'n')" />
          </label>
        </div>
        <label v-else class="zahlfeld" :class="{ 'zahlfeld--rechnung': aufgabe.zahl.rechnung, 'zahlfeld--lang': aufgabe.zahl.term && maxTermLaenge > 14 }">
          <span v-if="aufgabe.zahl.rechnung" class="rechnung__teil">{{ aufgabe.zahl.rechnung.vor }}</span>
          <span v-else class="bruchfeld__name">{{ aufgabe.zahl.etikett ?? 'Anzahl:' }}</span>
          <input class="feld" :class="[feldZahl ? `feld--${feldZahl}` : '', { 'feld--term': aufgabe.zahl.term }]" type="text" :inputmode="aufgabe.zahl.term ? 'text' : 'numeric'" :pattern="aufgabe.zahl.term ? undefined : '[0-9]*'" :maxlength="aufgabe.zahl.term ? maxTermLaenge : (aufgabe.zahl.stellen ?? 2)" autocomplete="off" autocapitalize="off" spellcheck="false" :value="eingabeZahl" :disabled="phase !== 'frage'" :aria-label="aufgabe.zahl.etikett ?? 'Anzahl'" @input="nurZiffernZahl" />
          <template v-if="aufgabe.zahl.term && formel() && formelKnoepfe.length">
            <span class="umbruch" aria-hidden="true" />
            <button v-for="h in formelKnoepfe" :key="h" type="button" class="hoch2" :aria-label="`Zeichen ${h} schreiben`" :disabled="phase !== 'frage'" @click.prevent="setzeFormelZeichen($event, h)">{{ h }}</button>
          </template>
          <template v-if="aufgabe.zahl.term && aufgabe.vorlage?.startsWith('mehr-buchstaben')">
            <span class="umbruch" aria-hidden="true" />
            <button v-for="h in ['a', 'b']" :key="h" type="button" class="hoch2" :aria-label="`Buchstabe ${h} schreiben`" :disabled="phase !== 'frage'" @click.prevent="setzeHoch2($event, h)">{{ h }}</button>
          </template>
          <span v-if="aufgabe.zahl.rechnung" class="rechnung__teil">{{ aufgabe.zahl.rechnung.nach }}</span>
        </label>
        <button v-if="phase === 'frage'" type="button" class="knopf pruefen" :disabled="eingabeZahl === ''" @pointerup="tippe($event, pruefenZahl)" @click="tippe($event, pruefenZahl)">{{ pruefWort }}</button>
        <p v-if="hochzahlHinweis && phase === 'frage'" class="hochzahl-hinweis">{{ hochzahlHinweis }}</p>
      </div>

      <div v-else-if="aufgabe.freieZahl" class="eingabe eingabe--frei">
        <label class="zahlfeld">
          <input class="feld feld--frei" :class="feldFrei ? `feld--${feldFrei}` : ''" type="text" inputmode="decimal" autocomplete="off" maxlength="12" :value="eingabeFrei" :disabled="phase !== 'frage'" aria-label="Deine Zahl" @input="nurZahlZeichen" @keydown.enter.prevent="freiEnter" />
          <span v-if="aufgabe.freieZahl.einheit" class="einheit">{{ aufgabe.freieZahl.einheit }}</span>
        </label>
        <button v-if="phase === 'frage'" type="button" class="knopf pruefen" :disabled="eingabeFrei === ''" @pointerup="tippe($event, pruefenFrei)" @click="tippe($event, pruefenFrei)">{{ pruefWort }}</button>
        <p v-if="freiMeldung" class="frei-meldung" role="alert">{{ freiMeldung }}</p>
      </div>

      <div v-else-if="aufgabe.ordnen" class="eingabe eingabe--ordnen">
        <OrdnenWahl
          :karten="aufgabe.ordnen.karten"
          :wahl="ordnenWahl"
          :gesperrt="phase !== 'frage'"
          :marken="ordnenMarken"
          :loesung="phase === 'antwort' && !richtigGewaehlt ? aufgabe.ordnen.reihenfolge : null"
          @aendere="ordnenGeaendert"
          @zug="(a) => { ordnenZug = a; if (!a && !ordnenFertig) ordnenWartet = false }"
        />
        <div class="ordnen-seite">
          <p v-if="phase === 'frage'" class="faerbe-hilfe">Ziehe die Karten auf die Plätze. Die kleinste kommt zuerst. Ziehe eine gelegte Karte nach unten, um sie zurückzulegen.</p>
          <button v-if="phase === 'frage'" type="button" class="knopf pruefen" :disabled="!ordnenFertig && !ordnenZug" @pointerup="tippe($event, ordnenKlick)" @click="tippe($event, ordnenKlick)">{{ pruefWort }}</button>
        </div>
      </div>

      <div v-else-if="aufgabe.strahl" class="eingabe eingabe--strahl">
        <div class="strahlbild">
          <StrahlWahl :n="aufgabe.strahl.n" :wahl="strahlWahl" :loesung="phase === 'antwort' && !richtigGewaehlt ? aufgabe.strahl.z : null" :gruen="phase === 'antwort' && richtigGewaehlt" :mitte="!!aufgabe.strahl.mitte" :skala="aufgabe.strahl.skala" :gesperrt="phase !== 'frage'" @waehle="(i) => (strahlWahl = i)" />
        </div>
        <div class="faerbe-seite">
          <p v-if="phase === 'frage'" class="faerbe-hilfe">{{ aufgabe.strahl.skala ? 'Ziehe den Punkt auf die richtige Zahl.' : 'Ziehe den Punkt auf die richtige Stelle.' }}</p>
          <button v-if="phase === 'frage'" type="button" class="knopf pruefen" :disabled="strahlWahl === null" @pointerup="tippe($event, pruefenStrahl)" @click="tippe($event, pruefenStrahl)">{{ pruefWort }}</button>
        </div>
      </div>

      <div v-else-if="aufgabe.legen" class="eingabe eingabe--legen">
        <HoelzchenFolge :folge="aufgabe.legen" />
        <section class="legen-teil legen-teil--feld" aria-label="Dein Feld">
          <h4 class="legen-kopf">Lege hier Figur {{ aufgabe.legen.n }}</h4>
          <div class="legen-bild">
            <HoelzchenRaster :form="aufgabe.legen.form" :m="aufgabe.legen.n + 1" :gelegt="gelegt" :gesperrt="phase !== 'frage'" :hell="legenHell" :falsch="gelegtFalsch" @setzen="legenSetzen" />
          </div>
          <p class="faerbe-hilfe">Tippe auf einen Platz oder streiche darüber, um Hölzchen zu legen. Streiche über Hölzchen, um sie wegzunehmen.</p>
        </section>
        <div class="legen-fuss">
          <button v-if="phase === 'frage'" type="button" class="knopf pruefen" :disabled="gelegtAnzahl === 0" @pointerup="tippe($event, pruefenLegen)" @click="tippe($event, pruefenLegen)">{{ pruefWort }}</button>
        </div>
      </div>

      <div v-else-if="aufgabe.faerben" class="eingabe eingabe--faerben">
        <div class="faerbebild">
          <FaerbeBild :art="aufgabe.faerben.form" :n="aufgabe.faerben.n" :fest="aufgabe.faerben.fest" :gefaerbt="gefaerbt" :gesperrt="phase !== 'frage'" @umschalten="faerbeUmschalten" @setzen="faerbeSetzen" />
        </div>
        <div class="faerbe-seite">
          <p class="faerbe-hilfe">Tippe auf die Teile oder streiche darüber, um zu färben. {{ aufgabe.faerben.fest ? 'Deine Farbe kannst du wieder wegnehmen.' : 'Streiche über gefärbte Teile, um die Farbe wegzunehmen.' }}</p>
          <button v-if="phase === 'frage'" type="button" class="knopf pruefen" :disabled="gefaerbtAnzahl === (aufgabe.faerben.fest ?? 0)" @pointerup="tippe($event, pruefenFaerben)" @click="tippe($event, pruefenFaerben)">{{ pruefWort }}</button>
        </div>
      </div>

      <div v-else class="antworten" :class="{ 'antworten--bilder': bilderAntworten }" :style="bilderAntworten ? { '--spalten': aufgabe.vorlage === 'grund-rechnung' ? 2 : Math.min(4, aufgabe.antworten.length) } : undefined">
        <div v-for="(antwort, i) in aufgabe.antworten" :key="i" class="antwort-huelle" :class="{ 'antwort-huelle--blass': (phase === 'antwort' || (quizGesperrt && gewaehlt !== null)) && i !== gewaehlt && !(phase === 'antwort' && i === aufgabe.richtig) }">
          <button
            type="button"
            class="antwort"
            :class="[`antwort--${buchstaben[i].toLowerCase()}`, { 'antwort--richtig': phase === 'antwort' && i === aufgabe.richtig, 'antwort--falsch': phase === 'antwort' && i === gewaehlt && i !== aufgabe.richtig }]"
            :disabled="phase !== 'frage'"
            @click="antworten(i, $event.currentTarget as HTMLElement)"
          >
            <span class="antwort__buchstabe">{{ buchstaben[i] }}</span>
            <img v-if="antwort.svg" class="antwort__bild" :src="svgUrl(antwort.svg)" :alt="antwort.alt ?? ''" />
            <span v-if="antwort.svg && antwort.text" class="antwort__text antwort__beschriftung"><BruchText :text="antwort.text" /></span>
            <span v-else-if="!antwort.svg" class="antwort__text"><BruchText :text="antwort.text" /></span>
          </button>
          <span v-if="phase === 'antwort' && i === aufgabe.richtig" class="marke marke--richtig">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7" /></svg>
          </span>
          <span v-else-if="phase === 'antwort' && i === gewaehlt" class="marke marke--falsch">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </span>
        </div>
      </div>

      <!-- Unten: Hinweis oder Rückmeldung -->
      <div v-if="!quiz" ref="untenEl" class="unten">
        <div v-if="phase === 'frage'" class="leiste leiste--frage">
          <p v-if="versuchRueck" class="versuch" :class="{ 'versuch--fast': versuchFast }" role="status"><b>Noch nicht ganz.</b> <BruchText :text="versuchRueck" /><template v-if="!/noch ?(einmal|mal)/i.test(versuchRueck)"> Versuche es noch einmal.</template></p>
          <p v-if="keinSternMehr && !vertiefen" class="kein-stern" role="status">In dieser Runde gibt es keinen Stern mehr.</p>
          <ul class="hinweise" aria-label="Gekaufte Hinweise">
            <li v-for="(h, i) in gekaufteHinweise" :key="i" class="hinweis">
              <span class="hinweis__glut" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z" /></svg>
              </span>
              <span class="hinweis__inhalt">
                <span class="hinweis__etikett">Hinweis {{ i + 1 }}</span>
                <span class="hinweis__text" :style="{ '--f': hinweisFaktor(h) }"><BruchText :text="h" /></span>
              </span>
            </li>
          </ul>
          <button v-if="chatAktiv || chatProbe" type="button" class="hinweis-knopf fragen-knopf" @click="lehrpersonFragen">
            <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 18H5a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h14a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3h-8l-5 4Z" fill="currentColor" /></svg>
            <span class="hinweis-knopf__text"><b>Lehrperson fragen</b></span>
          </button>
          <button v-if="naechsterHinweis" type="button" class="hinweis-knopf" :class="{ 'hinweis-knopf--leer': kontostand < hinweisPreis, 'hinweis-knopf--warnung': hinweisKostetStern && kontostand >= hinweisPreis, 'hinweis-knopf--sicher': hinweisWarnung }" :disabled="kontostand < hinweisPreis" @click="hinweisKaufen">
            <span class="hinweis-knopf__symbol" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z" /></svg>
            </span>
            <span class="hinweis-knopf__text">
              <b>{{ vertiefen ? 'Hinweis' : kontostand < hinweisPreis ? 'Zu wenig Coins' : hinweisWarnung ? 'Wirklich?' : 'Hinweis kaufen' }}</b>
              <small v-if="!vertiefen">{{ kontostand < hinweisPreis ? `Kostet ${hinweisPreis} ${hinweisPreis === 1 ? 'Coin' : 'Coins'}` : uebung ? 'Nur zum Üben, ohne Stern' : hinweisKostetStern ? (hinweisWarnung ? 'Nochmal tippen: Dann gibt es keinen Stern' : 'Dann gibt es keinen Stern') : sternMoeglich ? 'Stern noch möglich' : `Kostet ${hinweisPreis} ${hinweisPreis === 1 ? 'Coin' : 'Coins'}` }}</small>
            </span>
            <span v-if="!vertiefen" class="hinweis-knopf__preis"><MuenzeSymbol :size="22" />{{ tausender(hinweisPreis) }}</span>
          </button>
        </div>

        <div v-else class="leiste" :class="[richtigGewaehlt ? 'leiste--richtig' : 'leiste--falsch']">
          <span class="leiste__kreis">
            <svg v-if="richtigGewaehlt" width="29" height="29" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7" /></svg>
            <svg v-else width="29" height="29" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </span>
          <div class="leiste__titel">{{ richtigGewaehlt ? 'Richtig!' : 'Nicht ganz' }}</div>
          <div class="leiste__lob">
            <span v-if="richtigGewaehlt && serie >= 3 && !vertiefen" :key="serie" class="serienchip" :class="{ 'serienchip--stark': serie >= 5, 'serienchip--max': serie >= 10 }"><img v-if="symbolBilder.streak" :src="symbolBilder.streak" alt="" />{{ serie }} in Folge!<small v-if="bonusDiesmal > 0" class="serienchip__bonus">+{{ bonusDiesmal }} Bonus</small></span>
            <span v-if="richtigGewaehlt && duell" class="coinchip">+ {{ tausender(punkteDiesmal) }} Punkte</span>
            <span v-if="richtigGewaehlt && !duell && !vorschauDaten?.stand && !vertiefen" class="coinchip"><MuenzeSymbol :size="32" />+ {{ tausender(coinsDiesmal) }} {{ coinsDiesmal === 1 ? 'Coin' : 'Coins' }}<BoosterBild v-if="mal === 2 || mal === 3" :faktor="mal" :size="30" schild /><small v-if="zweiterVersuch" class="coinchip__zusatz">2. Versuch</small></span>
          </div>
          <div class="leiste__text">
            <span v-if="feedbackText" class="leiste__feedback" :style="{ fontSize: `${feedbackFaktor}em` }"><BruchText :text="feedbackText" /></span>
            <!-- Ein einziges Stück, sonst setzt die Leiste Abstände zwischen Wörter und Punkt -->
            <span v-else-if="richtigGewaehlt">Das stimmt<template v-if="aufgabe.antworten[aufgabe.richtig].text">: <BruchText :text="aufgabe.antworten[aufgabe.richtig].text" /></template>.</span>
            <span v-else>Richtig ist <template v-if="aufgabe.antworten[aufgabe.richtig].text"><BruchText :text="aufgabe.antworten[aufgabe.richtig].text" /></template><template v-else>Antwort {{ buchstaben[aufgabe.richtig] }}</template>.</span>
          </div>
          <div class="leiste__rechts">
            <button v-if="(chatAktiv || chatProbe) && !duell && !richtigGewaehlt" type="button" class="knopf fragen-kurz" @click="lehrpersonFragen">Lehrperson fragen</button>
            <button v-if="!duell && zeigtErklaerung" type="button" class="erklaerung-knopf" :class="{ 'erklaerung-knopf--offen': erklaerungNoetig }" @click="erklaerungOffen = true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z" /></svg>
              Erklärung ansehen
            </button>
            <!-- Ist die Erklärung Pflicht, kommt «Weiter» erst danach -->
            <button v-if="!erklaerungNoetig" type="button" class="knopf" @click="weiter">
              Weiter
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </button>
          </div>
        </div>
      </div>

      <!-- Erklärung nach einer falschen Antwort. Im body, damit die untere Menüleiste (Handy) sie nicht überdeckt und Tipps nicht auf die Seite dahinter fallen. -->
      <Teleport to="body">
        <div v-if="erklaerungOffen && zeigtErklaerung" class="erklaerungsdialog" role="dialog" aria-modal="true" aria-label="Erklärung">
          <div class="erklaerungsdialog__fenster erklaerung-kompakt" @mousedown="knopfOhneFokusWechsel" @pointerdown="tippBeginn" @pointerup="tippEnde" @click.capture="tippAngekommen">
            <button v-if="!erklaerungNoetig" type="button" class="erklaerungsdialog__schliessen" aria-label="Erklärung schliessen" title="Schliessen (Esc)" @click="erklaerungOffen = false">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
            <AufgabenErklaerung v-if="mitmachErklaerung" :key="aufgabe.id" :aufgabe="aufgabe" @fertig="verstanden" />
            <ErklaerungsKarten v-else :erklaerung="aufgabe.erklaerung" :faktor="runde.erklaerungFaktor" :kurz="erklaerungKurz" :ohne-sperre="!erklaerungNoetig" @fertig="verstanden" />
          </div>
        </div>
      </Teleport>
    </section>

    <!-- Ende des Duells -->
    <DuellEnde v-else-if="phase === 'ende' && duellErgebnis && duell" :ergebnis="duellErgebnis" :gegner-name="duell.gegnerName" :gegner-ausruestung="kameradenAusruestung(duell.gegnerId)" :einsatz="duell.einsatz" @revanche="revanche" @fertig="beenden" />

    <!-- Live-Duell: ich bin fertig, der andere spielt noch -->
    <section v-else-if="phase === 'ende' && liveId && !duellErgebnis" class="live-wartet" aria-live="polite">
      <template v-if="liveMeldung">
        <h2>{{ liveMeldung }}</h2>
        <button type="button" class="knopf" @click="beenden">Zurück zum Fach</button>
      </template>
      <template v-else>
        <h2>Du bist fertig!</h2>
        <p>Du hast {{ tausender(meinePunkte) }} Punkte. Wir warten auf {{ duell?.gegnerName }} …</p>
      </template>
    </section>

    <BelohnungsFeier v-if="belohnungsFeier && ergebnis" :rang="ergebnis.neuerRang" :abzeichen="ergebnis.neueAbzeichen" @fertig="feierFertig" />

    <!-- Ende der Runde -->
    <section v-else-if="phase === 'ende' && ergebnis" class="karte karte--ende" aria-live="polite">
      <!-- Oben die Karte in der Farbe des Fachs: Ergebnis und Sterne. Im dunklen Fuss steht, was es gegeben hat. -->
      <div class="stein ende-held">
        <div class="stein__feld ende-feld">
          <div class="ende-kopf">
            <h2 class="ende-titel">{{ aufstieg ? (geschafftesLevel ? `Level ${geschafftesLevel} geschafft!` : `Level ${ergebnis.neueStufe} erreicht!`) : bonusGeholt ? 'Bonusstern geholt!' : titelAbschluss }}</h2>
            <div class="ende-klein">{{ ergebnis.richtig }} von {{ ergebnis.gesamt }} richtig</div>
            <p v-if="!aufstieg" class="ende-text">
              <template v-if="uebung">Das war nur Übung. Dein Stern und dein Level bleiben, wie sie sind.</template>
              <template v-else-if="bonusGeholt">In einer Woche kannst du hier den nächsten Bonusstern holen.</template>
              <template v-else-if="runde.bonusIn">{{ runde.sterneMax === 1 ? 'Du hast den Stern hier schon.' : `Du hast hier schon alle ${runde.sterneMax ?? 7} Sterne.` }} Den nächsten Bonusstern gibt es {{ runde.bonusIn === 1 ? 'morgen' : `in ${runde.bonusIn} Tagen` }}.</template>
              <template v-else-if="runde.istMix">Diese Runde gibt Coins, aber keine Sterne. Für Sterne übst du ein einzelnes Thema.</template>
              <template v-else-if="ergebnis.hinweise > runde.hinweiseFrei && ergebnis.prozent >= runde.sternAb">Du hast bei zu vielen Fragen Hinweise gebraucht. Für den Stern darfst du Hinweise nur bei {{ runde.hinweiseFrei }} Frage nutzen, und dort höchstens 2.</template>
              <template v-else-if="ergebnis.nachtraeglich > 0 && ergebnis.prozent >= runde.sternAb">Bei {{ ergebnis.nachtraeglich }} {{ ergebnis.nachtraeglich === 1 ? 'Aufgabe' : 'Aufgaben' }} brauchtest du den zweiten Versuch. Für den Stern müssen alle {{ ergebnis.gesamt }} Aufgaben gleich beim ersten Versuch richtig sein.</template>
              <template v-else-if="runde.istBonus">Für den Bonusstern müssen alle {{ ergebnis.gesamt }} Aufgaben richtig sein. Du kannst es gleich nochmals versuchen.</template>
              <template v-else>Für den Stern müssen alle {{ ergebnis.gesamt }} Aufgaben richtig sein.</template>
            </p>
          </div>
          <SternReihe v-if="endeSterne !== null" class="ende-sterne" :sterne="endeSterne" :max="runde.sterneMax ?? 7" />
        </div>
        <ul class="stein__fuss ende-lohn">
          <li v-if="aufstieg || bonusGeholt"><img :src="symbolBilder.stern" alt="" /><b>+ 1</b> {{ bonusGeholt ? 'Bonusstern' : 'Stern' }}</li>
          <li><MuenzeSymbol :size="38" /><b>+ {{ tausender(ergebnis.coins) }}</b> {{ ergebnis.coins === 1 ? 'Coin' : 'Coins' }}</li>
          <li v-if="aufstieg && ergebnis.neuerRang"><img :src="rangBilder[ergebnis.neuerRang.rang.toLowerCase()]" alt="" /><b>{{ ergebnis.neuerRang.rang }}</b> in {{ ergebnis.neuerRang.fachName }}</li>
        </ul>
      </div>

      <!-- Was heute noch läuft: gleiche Karten wie auf der Startseite -->
      <div v-if="flamme || naechsteQuest" class="ende-ziele">
        <div v-if="naechsteQuest" class="ziel">
          <small>Quest von heute</small>
          <span class="ziel__lohn"><MuenzeSymbol :size="26" />{{ QUEST_COINS }}</span>
          <span class="ziel__text">{{ questText(naechsteQuest) }}</span>
          <span class="ziel__balken"><span :style="{ width: `${(naechsteQuest.stand / naechsteQuest.ziel) * 100}%` }" /><b>{{ naechsteQuest.stand }} von {{ naechsteQuest.ziel }}</b></span>
        </div>
        <div v-if="flamme" class="ziel">
          <small>Deine Flamme</small>
          <span class="ziel__lohn ziel__flamme"><FlammenBild :stufe="Math.max(flammeHeute >= ZIEL_AUFGABEN ? 1 : 0, flammenStufe(flamme.wochen))" ruhig /></span>
          <span class="ziel__text">{{ flammeHeute >= ZIEL_AUFGABEN ? 'Für heute geschafft!' : `Löse heute ${ZIEL_AUFGABEN} Aufgaben richtig.` }}</span>
          <span class="ziel__balken"><span :style="{ width: `${Math.min(100, (flammeHeute / ZIEL_AUFGABEN) * 100)}%` }" /><b>{{ Math.min(flammeHeute, ZIEL_AUFGABEN) }} von {{ ZIEL_AUFGABEN }}</b></span>
        </div>
      </div>

      <BoosterLeiste v-if="!vertiefen && !vorschau && !duell && booster && (booster.aktiv || booster.bereit.length > 0)" :stand="booster" :schueler-id="testSchuelerId" @gestartet="booster = $event" />
      <TruhenLeiste v-if="truhen.length > 0" :truhen="truhen" @oeffnen="truhenOffen = true" />
      <TruhenOeffnen v-if="truhenOffen" :truhen="truhen" :schueler-id="testSchuelerId" @stand="setzeKontostand" @zu="truhenZu" />

      <!-- Immer zuerst weiterüben: nach dem Stern gleich im nächsten Level, sonst noch eine Runde -->
      <div class="ende-knoepfe">
        <p v-if="geschafftesLevel" class="ende-bald">{{ eigenerKurs ? 'Du hast hier alles geschafft. Probier ein anderes Thema.' : `Level ${geschafftesLevel + 1} kommt bald. Probier solange ein anderes Thema.` }}</p>
        <button v-else type="button" class="knopf knopf--gross" @click="naechsteRunde">
          {{ aufstieg ? `Weiter in Level ${ergebnis.neueStufe}` : runde.istBonus && !bonusGeholt && !uebung ? 'Nochmals versuchen' : 'Noch eine Runde' }}
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
        </button>
        <div class="ende-zweit">
          <button v-if="fehlerAnzahl > 0" type="button" class="knopf knopf--zweit" @click="startUebung">Fehler üben ({{ fehlerAnzahl }})</button>
          <button type="button" class="knopf knopf--zweit" @click="beenden">Zurück zum Fach</button>
        </div>
      </div>
    </section>

    <div v-if="plakatZiel && plakatOffen" class="plakat-spalte"><LernPlakatSeite :key="plakatZiel" :lernziel="plakatZiel" niveau="mittel" :theorien="[undefined]" @zu="plakatOffen = false" /></div>
  </div>

  <template v-for="m in meldungen.slice(0, 1)" :key="m.nr">
    <FlammenMeldung v-if="'flamme' in m" :flamme="m.flamme" @fertig="meldungen.shift()" />
    <QuestMeldung v-else :quest="m.quest" :booster="m.booster" @fertig="meldungen.shift()" />
  </template>

  <!-- Duell: 3, 2, 1 -->
  <div v-if="duell && duellZaehler > 0 && phase === 'frage'" class="duell-start" role="status" aria-live="assertive">
    <div class="duell-start__box">
      <div class="duell-start__klein">Duell gegen {{ duell.gegnerName }}</div>
      <div :key="duellZaehler" class="duell-start__zahl">{{ duellZaehler }}</div>
    </div>
  </div>

  <!-- Bild vergrössert: Klick, Esc oder × schliesst es wieder -->
  <Teleport to="body">
    <div v-if="zoom" class="zoom" role="dialog" aria-modal="true" aria-label="Bild vergrössert" @click="zoomSchliessen">
      <div ref="zoomHintergrund" class="zoom__hinten" />
      <div ref="zoomKarte" class="zoom__karte" :style="{ width: `${zoom.breite}px`, height: `${zoom.hoehe}px` }">
        <img :src="zoom.url" :alt="zoom.alt" />
      </div>
      <button type="button" class="zoom__zu" aria-label="Bild verkleinern" title="Verkleinern (Esc)" @click.stop="zoomSchliessen">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
      </button>
    </div>
  </Teleport>
</template>

<style scoped>
.aufgabe {
  /* mindestens so hoch wie das Fenster; wird der Inhalt länger, wächst die Seite und man scrollt */
  min-height: calc(100vh - var(--hoehe-kopf) - 48px);
  flex: none;
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-height: 0;
}
/* Live-Quiz: nur die Aufgabe, der Rahmen kommt von der Quizseite */
.aufgabe--quiz .karte { padding: 0; background: none; box-shadow: none; }
.aufgabe--zu .pruefen, .aufgabe--zu .faerbe-hilfe { display: none; }
.titelzeile {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px 32px;
}
/* Der Fortschritt steht in derselben Zeile wie Titel und «Beenden» */
.titelzeile__stand { flex: 1; min-width: 0; }
.aufgabe--plakat .titelzeile, .aufgabe--chat .titelzeile { flex-wrap: wrap; }
.aufgabe--plakat .titelzeile { column-gap: 14px; }
.aufgabe--plakat .beenden { padding: 0 14px; font-size: 16px; }
.aufgabe--plakat .titelzeile__stand, .aufgabe--chat .titelzeile__stand { order: 5; flex-basis: 100%; }
.vertiefen-ziel {
  margin: 10px 0 0;
  padding: 10px 14px;
  border-left: 4px solid var(--k1, var(--aufg-fach));
  border-radius: 8px;
  font-size: 20px;
  font-weight: 700;
  line-height: 1.3;
  color: var(--aufg-frage-text);
  background: var(--aufg-faerbe-leer);
}
.vertiefen-ziel small {
  display: block;
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--k1, var(--aufg-fach));
}
.titelzeile__fach {
  font-size: 15px;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--k1, var(--aufg-fach));
}
.titelzeile__thema {
  margin: 2px 0 0;
  font-size: 34px;
  font-weight: 700;
  letter-spacing: -0.01em;
  color: var(--aufg-frage-text);
}
.beenden {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 46px;
  padding: 0 22px;
  border-radius: 10px;
  border: 0;
  background: var(--knopf-kopf-flaeche);
  box-shadow: var(--knopf-kopf-schatten);
  color: var(--aufg-beenden-text);
  font: inherit;
  font-size: 18px;
  font-weight: 600;
  cursor: pointer;
}
.beenden.ton-knopf { margin: 0 10px 0 auto; padding: 0 12px; }
.plakat-knopf { gap: 0; margin-left: auto; white-space: nowrap; }
.plakat-knopf--an { color: var(--aufg-gold-1); }
.plakat-knopf + .beenden.ton-knopf { margin-left: 0; }
/* Vertiefen mit offener Zusammenfassung: Sie steht als Spalte rechts, alles andere rückt zusammen */
@media (min-width: 761px) {
  .aufgabe--plakat { position: relative; min-height: 780px; padding-right: 564px; }
  /* Die Spalte ist so hoch wie die Seite: So bleibt das Plakat beim Scrollen stehen */
  .plakat-spalte { position: absolute; inset: 0 0 0 auto; width: 540px; --plakat-hoehe: 790px; }
}
@media (max-width: 760px) {
  /* Handy: eigene Zeile unter Titel und «Beenden» */
  .titelzeile:has(.plakat-knopf) { flex-wrap: wrap; }
  .titelzeile:has(.plakat-knopf) > div:first-child { flex: 1 1 0; }
  .plakat-knopf { order: 1; flex: 1 0 100%; justify-content: center; font-size: 16px; }
  .plakat-knopf__lang { display: none; }
  .aufgabe--plakat { padding-bottom: 48dvh; }
}

.karte {
  position: relative;
  flex: 1 0 auto;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  padding: 24px 32px 28px;
  border-radius: var(--stein-radius);
  background: var(--aufg-karte);
  box-shadow: var(--aufg-buehne-schatten);
}

.frage {
  margin: 0;
  display: flex;
  align-items: center;
  min-height: 68px;
  font-size: max(26px, calc(var(--text-aufg-frage) * var(--faktor, 1)));
  font-weight: 700;
  line-height: 1.2;
  text-wrap: pretty;
  color: var(--aufg-frage-text);
}
.hinweise {
  flex: 1 1 100%;
  min-width: 0;
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.hinweise:empty { display: none; }
.hinweis {
  flex: 0 0 auto;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 14px;
  min-height: 76px;
  box-sizing: border-box;
  padding: 10px 20px 10px 14px;
  border-radius: 14px;
  background: var(--aufg-hinweis-karte);
  box-shadow: inset 7px 0 0 var(--aufg-gold-1);
  animation: hinweis-rein 0.5s cubic-bezier(0.2, 0.9, 0.3, 1.2);
}
.hinweis__glut {
  flex: none;
  width: 54px;
  height: 54px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--aufg-gold-flaeche);
  box-shadow: 0 3px 0 var(--aufg-gold-kante);
  color: var(--aufg-aufstieg-zahl);
}
.hinweis__inhalt { min-width: 0; display: flex; flex-direction: column; gap: 3px; }
.hinweis__etikett { font-size: 14px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: var(--aufg-hinweis-etikett); }
.hinweis__text { font-size: calc(25px * var(--f, 1)); font-weight: 600; line-height: 1.25; text-wrap: pretty; color: var(--aufg-frage-text); }
@keyframes hinweis-rein { from { opacity: 0; transform: translateY(14px) scale(0.97); } to { opacity: 1; transform: none; } }

.antworten {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px 24px;
  margin-top: 22px;
}
.antwort-huelle { position: relative; }
/* Bei 3 oder 5 Antworten steht die letzte allein in der Mitte, gleich breit wie die anderen */
.antwort-huelle:last-child:nth-child(odd) { grid-column: 1 / -1; justify-self: center; width: calc(50% - 12px); }
.kopf { display: flex; flex-direction: column; }
.kopf--bild { flex-direction: row; align-items: center; justify-content: space-between; gap: 20px; margin-bottom: 8px; }
.kopf--bild .frage { flex: 1; min-width: 0; }
.bild { position: relative; flex: none; margin: 0; padding: 12px; border-radius: 12px; background: var(--aufg-zweit-flaeche); border: 1px solid var(--aufg-chip-rand); cursor: zoom-in; transition: transform 0.18s ease, box-shadow 0.18s ease; }

.bild--zoom { visibility: hidden; }
.zoom { position: fixed; inset: 0; z-index: 2000; display: flex; align-items: center; justify-content: center; cursor: zoom-out; }
.zoom__hinten { position: absolute; inset: 0; background: var(--aufg-schleier); }
.zoom__karte { will-change: transform; position: relative; box-sizing: border-box; padding: 3%; border-radius: 16px; background: var(--aufg-karte); box-shadow: 0 24px 60px var(--aufg-schatten-dunkel); }
.zoom__karte img { display: block; width: 100%; height: 100%; object-fit: contain; }
.zoom__zu { position: absolute; top: 18px; right: 18px; display: inline-flex; align-items: center; justify-content: center; width: 52px; height: 52px; border: 0; border-radius: 50%; background: var(--aufg-schatten-mittel); color: var(--aufg-frage-text); cursor: pointer; }
.bild img { display: block; max-height: 250px; width: auto; max-width: 340px; object-fit: contain; }
.bild .hbild-gross { height: 250px; width: 250px; }
.leiste__feedback { text-wrap: pretty; line-height: 1.2; }
.antworten--bilder { grid-template-columns: repeat(var(--spalten, 4), 1fr); gap: 16px; }
.antwort__beschriftung { align-self: center; font-size: 2em; font-weight: 800; line-height: 1; padding: 4px 0 2px; }
.antworten--bilder .antwort-huelle:last-child:nth-child(odd) { grid-column: auto; }
.antworten--bilder .antwort { height: 100%; flex-direction: column; align-items: stretch; gap: 8px; padding: 10px 12px 12px; }
.antworten--bilder .antwort__buchstabe { align-self: flex-start; }
/* Bei Bildern sitzt das Zeichen oben in der Ecke, damit es das Bild nicht verdeckt */
.antworten--bilder .marke { top: 10px; transform: none; }
.antwort__bild { display: block; width: 100%; height: auto; max-height: 210px; margin: auto; object-fit: contain; padding: 6px; box-sizing: border-box; border-radius: 10px; background: var(--aufg-karte); }
.antwort-huelle--blass { opacity: 0.3; }
.antwort {
  --a1: var(--aufg-antwort-a-1);
  --a2: var(--aufg-antwort-a-2);
  --kante: var(--aufg-antwort-a-kante);
  --bu: var(--aufg-antwort-a-buchstabe);
  width: 100%;
  display: flex;
  align-items: center;
  gap: 18px;
  height: var(--hoehe-aufg-antwort);
  box-sizing: border-box;
  /* Rechts bleibt Platz für das Häkchen oder Kreuz */
  padding: 0 72px 0 22px;
  border: 0;
  border-radius: 12px;
  /* Der ganze Knopf ist farbig, das Buchstabenfeld weiss; schräges Licht und dicke Kante wie auf der ganzen Seite (stein.css) */
  background: linear-gradient(var(--stein-winkel), color-mix(in srgb, var(--a1) 40%, var(--a2)) 0 57%, var(--a2) 57.2%);
  box-shadow: 0 var(--stein-kante) 0 var(--kante);
  text-shadow: var(--stein-text-schatten);
  color: var(--aufg-frage-text);
  font: inherit;
  font-size: var(--text-aufg-antwort);
  font-weight: 700;
  text-align: left;
  cursor: pointer;
  transition: transform 0.12s ease, filter 0.12s ease;
}
.antwort--b { --a1: var(--aufg-antwort-b-1); --a2: var(--aufg-antwort-b-2); --kante: var(--aufg-antwort-b-kante); --bu: var(--aufg-antwort-b-buchstabe); }
.antwort--c { --a1: var(--aufg-antwort-c-1); --a2: var(--aufg-antwort-c-2); --kante: var(--aufg-antwort-c-kante); --bu: var(--aufg-antwort-c-buchstabe); }
.antwort--e { --a1: var(--aufg-antwort-e-licht); --a2: var(--aufg-antwort-e-2); --kante: var(--aufg-antwort-e-kante); --bu: var(--aufg-antwort-e-buchstabe); }
.antwort--f { --a1: var(--aufg-antwort-f-1); --a2: var(--aufg-antwort-f-2); --kante: var(--aufg-antwort-f-kante); --bu: var(--aufg-antwort-f-buchstabe); }
.antwort--d { --a1: var(--aufg-antwort-d-1); --a2: var(--aufg-antwort-d-2); --kante: var(--aufg-antwort-d-kante); --bu: var(--aufg-antwort-d-buchstabe); }
.antwort:not(:disabled):hover { filter: brightness(1.08); }
.antwort:not(:disabled):active { transform: translateY(var(--stein-kante)); box-shadow: 0 0 0 var(--kante); }
.antwort:disabled { cursor: default; }
.antwort--richtig { animation: richtig-pop 0.5s cubic-bezier(0.2, 1.5, 0.4, 1); box-shadow: none; outline: 5px solid var(--aufg-richtig-ring); outline-offset: 3px; }
.antwort--falsch { animation: wackeln 0.45s ease-in-out; box-shadow: none; outline: 5px solid var(--aufg-falsch-ring); outline-offset: 3px; }
.antwort__buchstabe {
  flex: none;
  width: 46px;
  height: 46px;
  border-radius: 11px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  background: var(--aufg-buchstabe-flaeche);
  color: var(--bu);
  text-shadow: none;
}
.antwort__text { display: block; flex: 0 1 auto; min-width: 0; text-align: left; line-height: 1.15; overflow-wrap: anywhere; }
.marke {
  position: absolute;
  right: 16px;
  top: 50%;
  transform: translateY(-50%);
  display: inline-flex;
  padding: 3px;
  border-radius: 50%;
  background: var(--aufg-frage-text);
  box-shadow: 0 2px 6px var(--aufg-schatten-mittel);
}
.marke svg {
  box-sizing: content-box;
  padding: 9px;
  border-radius: 50%;
  color: var(--aufg-frage-text);
}
.marke--richtig svg { background: linear-gradient(180deg, var(--aufg-richtig-1), var(--aufg-richtig-2)); }
.marke--falsch svg { background: linear-gradient(180deg, var(--aufg-falsch-1), var(--aufg-falsch-2)); }

.unten { margin-top: auto; padding-top: 24px; }
/* Rückmeldung: Zeichen, Titel mit Belohnung, darunter der Text, rechts die Knöpfe. Flach mit dicker Kante wie alles andere. */
.leiste {
  display: grid;
  grid-template: 'kreis titel lob rechts' auto 'kreis text text rechts' auto / auto auto 1fr auto;
  align-items: center;
  gap: 4px 20px;
  min-height: 104px;
  box-sizing: border-box;
  padding: 14px 18px 14px 20px;
  border-radius: var(--stein-radius);
}
.leiste--frage { display: flex; justify-content: flex-end; align-items: center; gap: 16px; min-height: 100px; flex-wrap: wrap; padding: 0; }
.leiste__hinweis { font-size: 20px; font-weight: 600; color: var(--aufg-falsch); }
.leiste:not(.leiste--frage) { animation: rein 0.35s ease-out; }
.leiste--richtig { background: var(--aufg-richtig-hinter); box-shadow: 0 var(--stein-kante) 0 var(--aufg-richtig-kante); }
.leiste--falsch { background: var(--aufg-falsch-hinter); box-shadow: 0 var(--stein-kante) 0 var(--aufg-falsch-kante); }
.leiste__kreis {
  grid-area: kreis;
  width: 62px;
  height: 62px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--aufg-frage-text);
}
.leiste--richtig .leiste__kreis { background: linear-gradient(180deg, var(--aufg-richtig-1), var(--aufg-richtig-2)); box-shadow: 0 4px 0 var(--aufg-richtig-kante); }
.leiste--falsch .leiste__kreis { background: linear-gradient(180deg, var(--aufg-falsch-1), var(--aufg-falsch-2)); box-shadow: 0 4px 0 var(--aufg-falsch-kante); }
.leiste__titel { grid-area: titel; font-size: 32px; font-weight: 700; line-height: 1; white-space: nowrap; }
.leiste--richtig .leiste__titel { color: var(--aufg-richtig); }
.leiste--falsch .leiste__titel { color: var(--aufg-falsch); }
.leiste__lob { grid-area: lob; display: flex; align-items: center; gap: 18px; min-width: 0; }
.leiste__text { grid-area: text; min-width: 0; display: flex; align-items: center; gap: 6px; font-size: 24px; line-height: 1.25; font-weight: 600; color: var(--aufg-leiste-text); }
.leiste__rechts { grid-area: rechts; display: flex; align-items: center; gap: 12px; }

.booster-chip { display: inline-flex; align-items: center; gap: 8px; font-size: 15px; font-weight: 700; line-height: 1; color: var(--aufg-frage-text); white-space: nowrap; }
.booster-chip--weg { align-self: flex-end; }
.coinchip {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-size: 24px;
  font-weight: 700;
  color: var(--aufg-frage-text);
  white-space: nowrap;
}
.serienchip {
  display: inline-flex; align-items: center; gap: 6px;
  font-size: 24px; font-weight: 700; white-space: nowrap; color: var(--aufg-gold-text);
  animation: serie-pop 0.5s ease-out;
}
@keyframes serie-pop { 0% { transform: scale(0.5); opacity: 0; } 60% { transform: scale(1.12); opacity: 1; } 100% { transform: scale(1); } }
.serienchip__bonus, .coinchip__zusatz { display: inline; font-size: 0.55em; font-weight: 600; line-height: 1.1; opacity: 0.85; }
.serienchip img { flex: none; height: 30px; width: auto; display: block; }
.serienchip--max { color: var(--aufg-gold-1); }

.knopf {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  width: 260px;
  height: 66px;
  border-radius: var(--radius);
  border: 0;
  background: var(--aufg-knopf-flaeche);
  box-shadow: var(--aufg-knopf-schatten);
  color: var(--aufg-knopf-text);
  font: inherit;
  font-size: 23px;
  font-weight: 700;
  cursor: pointer;
}
.knopf:hover:not(:disabled) { filter: brightness(1.04); }
.knopf:disabled { opacity: 0.4; cursor: not-allowed; box-shadow: none; }
.knopf--zweit {
  width: 260px;
  border: 0;
  background: var(--knopf-kopf-flaeche);
  box-shadow: var(--knopf-kopf-schatten);
  color: var(--aufg-chip-text);
}
.erklaerung-knopf {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  height: 66px;
  padding: 0 24px;
  border-radius: 12px;
  border: 0;
  background: var(--knopf-kopf-flaeche);
  box-shadow: var(--knopf-kopf-schatten);
  color: var(--aufg-gold-text);
  font: inherit;
  font-size: 22px;
  font-weight: 700;
  white-space: nowrap;
  cursor: pointer;
}
.erklaerung-knopf--offen { background: var(--aufg-gold-flaeche); box-shadow: 0 5px 0 var(--aufg-gold-kante); color: var(--aufg-aufstieg-zahl); }
.hinweis-knopf {
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: 16px;
  height: 88px;
  box-sizing: border-box;
  padding: 0 12px 0 14px;
  border-radius: 14px;
  border: 0;
  background: var(--aufg-gold-flaeche);
  box-shadow: 0 5px 0 var(--aufg-gold-kante);
  color: var(--aufg-aufstieg-zahl);
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition: transform 0.12s ease, filter 0.12s ease;
}
.hinweis-knopf:not(:disabled):hover { transform: translateY(-2px); filter: brightness(1.05); }
.hinweis-knopf:not(:disabled):active { transform: translateY(2px); box-shadow: 0 2px 0 var(--aufg-gold-kante); }
.hinweis-knopf__symbol {
  width: 46px;
  height: 46px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--aufg-hinweis-knopf-symbol);
  color: var(--aufg-gold-1);
}
.hinweis-knopf__text { display: flex; flex-direction: column; gap: 2px; }
.hinweis-knopf__text b { font-size: 24px; font-weight: 700; line-height: 1.1; }
.hinweis-knopf__text small { font-size: 15px; font-weight: 600; opacity: 0.75; }
.hinweis-knopf__preis {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 56px;
  padding: 0 16px 0 12px;
  border-radius: 12px;
  background: var(--aufg-hinweis-knopf-symbol);
  color: var(--aufg-frage-text);
  font-size: 28px;
  font-weight: 700;
}
.hinweis-knopf--warnung .hinweis-knopf__text small { opacity: 1; font-weight: 800; color: var(--aufg-falsch-kante); }
.hinweis-knopf--warnung .hinweis-knopf__symbol { background: var(--aufg-falsch-kante); color: var(--aufg-frage-text); }
.fragen-kurz { width: auto; min-width: 0; padding: 0 var(--abstand-5); color: var(--aufg-frage-text); background: var(--knopf-kopf-flaeche); box-shadow: var(--knopf-kopf-schatten); }
.fragen-knopf { gap: 12px; height: 60px; margin-right: auto; padding: 0 22px 0 18px; color: var(--aufg-frage-text); background: var(--knopf-kopf-flaeche); box-shadow: var(--knopf-kopf-schatten); }
.fragen-knopf .hinweis-knopf__text b { font-size: 20px; }
.fragen-knopf svg { flex: none; color: var(--knopf-kopf-symbol); }
.fragen-knopf:not(:disabled):active { box-shadow: none; }
.hinweis-knopf--sicher { outline: 2px solid var(--aufg-falsch-ring); outline-offset: 3px; }
.hinweis-knopf--leer {
  background: var(--aufg-zweit-flaeche);
  border: 1px solid var(--aufg-zweit-rand);
  box-shadow: none;
  color: var(--aufg-text-leise);
  cursor: not-allowed;
}
.hinweis-knopf--leer .hinweis-knopf__symbol { color: var(--aufg-text-klein); }
.hinweis-knopf--leer .hinweis-knopf__preis { color: var(--aufg-text-leise); }


/* Eingabe von Zähler und Nenner */
.kopf--eingabe .bild img { height: 190px; max-width: 280px; }
.kopf--eingabe .bild .hbild-gross { height: 190px; width: 190px; }
.eingabe { display: flex; align-items: center; justify-content: center; gap: 28px; margin-top: 0; flex-wrap: wrap; }
.bruchfeld:has(.bruchfeld__name) { margin-right: 86px; }
.bruchfeld { display: flex; flex-direction: column; align-items: center; gap: 6px; }
.bruchfeld__zeile { position: relative; display: flex; align-items: center; gap: 16px; }
/* Das Feld steht genau in der Mitte, der Name daneben zählt nicht mit */
.bruchfeld .bruchfeld__name { position: absolute; left: calc(100% + 16px); }
.bruchfeld__name { width: 86px; font-size: 18px; font-weight: 700; color: var(--aufg-gold-1); }
.bruchfeld__strich { width: 114px; height: 4px; border-radius: var(--radius-rund); background: var(--aufg-frage-text); }
.feld {
  width: 98px; height: 60px; box-sizing: border-box; text-align: center; font: inherit; font-size: 36px; font-weight: 700;
  color: var(--aufg-frage-text); background: var(--aufg-zweit-flaeche); border: 3px solid var(--aufg-gold-rand); border-radius: 12px;
  padding: 0 4px;
}
.feld:focus { outline: 3px solid var(--aufg-gold-1); outline-offset: 2px; }
.feld.feld--term { width: 200px; }
.feld.feld--bt { width: 200px; }
.bruchfeld--term .bruchfeld__strich { width: 200px; }
.hoch2 { height: 56px; min-width: 64px; padding: 0 12px; border-radius: 12px; border: 3px solid var(--aufg-gold-rand); background: var(--aufg-zweit-flaeche); color: var(--aufg-frage-text); font: inherit; font-size: 26px; font-weight: 800; cursor: pointer; }
/* Auf dem Handy stehen die Tasten für Zeichen zusammen in einer eigenen Zeile */
.umbruch { display: none; }
.hoch2:disabled { opacity: 0.5; cursor: not-allowed; }
.eingabe--zahl:has(.hochzahl-hinweis) { flex-wrap: wrap; justify-content: center; }
.hochzahl-hinweis { flex: 1 1 100%; width: 100%; margin: 0; text-align: center; font-size: 15px; color: var(--aufg-text-klein); }
.eingabe--spiel { flex-direction: column; flex-wrap: nowrap; gap: var(--abstand-4); margin-top: var(--abstand-4); }
.eingabe--zwei { gap: 20px 56px; }
.eingabe--frei { gap: 16px 28px; }
/* Die 8 weiteren Aufgabenarten: dunkle Farben der Kinderseite für den gemeinsamen Baustein */
.eingabe--art {
  display: block;
  margin-top: 12px;
  --art-text: var(--aufg-frage-text);
  --art-leise: rgba(255, 255, 255, 0.72);
  --art-flaeche: rgba(255, 255, 255, 0.08);
  --art-rand: rgba(255, 255, 255, 0.4);
  --art-akzent: #47d1b2;
  --art-auf-akzent: #05241c;
  --art-ok: #2fe06b;
  --art-fehler: #ff6b75;
  --art-schrift: 22px;
  --art-haken: 30px;
  --art-marke: 30px;
  --art-punkt: 22px;
  --art-bild-hoehe: 340px;
  --art-gruppe-hoehe: 120px;
  --art-platz: 120px;
}
.eingabe--art :deep(.pruefen) { min-height: 52px; font-size: 22px; }
.eingabe--art :deep(.karte), .eingabe--art :deep(.wahl) { min-height: 52px; font-size: 22px; }
.eingabe--art :deep(.feld), .eingabe--art :deep(.luecke--feld) { font-size: 22px; }
.feld--frei { width: 220px; }
.einheit { margin-left: 12px; font-size: 30px; font-weight: 700; color: var(--aufg-frage-text); }
.frei-meldung { flex-basis: 100%; margin: 0; text-align: center; font-size: 18px; font-weight: 700; color: var(--aufg-falsch-ring); }
.paar { display: flex; align-items: center; gap: 16px; }
.paar__vorher { font-size: 40px; font-weight: 800; color: var(--aufg-frage-text); }
.paar__gleich { font-size: 40px; font-weight: 800; color: var(--aufg-gold-1); }
.bruchfeld--klein { gap: 6px; }
.bruchfeld--klein .feld { width: 86px; }
.bruchfeld--klein .bruchfeld__strich { width: 100px; }
.feld--vorgabe, .feld--vorgabe:disabled { border-style: dashed; border-color: var(--aufg-gold-rand); opacity: 1; }
.feld--falsch { border-color: var(--aufg-falsch-ring); animation: wackeln 0.45s ease-in-out; }
.feld--fast { border-color: var(--aufg-fast-ring); background: var(--aufg-fast-flaeche); }
.feld--richtig { border-color: var(--aufg-richtig-ring); background: rgba(47, 224, 107, 0.16); }
.feld:disabled { opacity: 0.8; }
.eingabe .pruefen { width: 210px; height: 60px; font-size: 22px; }
.pruefen:disabled { opacity: 0.45; cursor: not-allowed; }
.versuch { flex: 1 1 100%; margin: 0 0 8px; padding: 10px 14px; border-radius: 12px; border: 2px solid var(--aufg-falsch-ring); background: var(--aufg-falsch-hinter); font-size: 20px; line-height: 1.3; }
.kein-stern { flex: 1 1 100%; margin: 0 0 8px; font-size: 18px; color: var(--farbe-text-leise); }
.versuch--fast { border-color: var(--aufg-fast-ring); background: var(--aufg-fast-flaeche); }

.zahlfeld .bruchfeld__name { width: auto; font-size: 22px; }
.zahlfeld { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 14px; }
.zahl-reihe { flex: 1 1 100%; width: 100%; margin: 4px 0 0; }
.zahlfeld.zahlfeld--lang { flex-direction: column; gap: var(--abstand-2); max-width: 100%; }
.zahlfeld--lang .feld.feld--term { width: 18ch; max-width: 100%; font-size: var(--text-titel); }
.zahlfeld--rechnung { flex-wrap: wrap; justify-content: center; gap: 6px; }
.rechnung__teil { font-size: 38px; font-weight: 800; color: var(--aufg-frage-text); white-space: pre; }
.eingabe--tabelle { flex-direction: column; align-items: center; gap: 18px; margin-top: 12px; }
.eingabe--zahl.eingabe--folge { flex-wrap: wrap; justify-content: center; }
.zahl-folge { flex: 1 1 100%; }
.zahl-strahl { flex: 1 1 100%; }
.eingabe--zahl:has(.zahl-strahl) { flex-wrap: wrap; justify-content: center; }
.eingabe--folge .zahlfeld .feld { font-size: 40px; }
.eingabe--zahl { justify-content: center; flex-wrap: nowrap; gap: 22px; margin-top: 18px; }
.eingabe--zahl:has(.zahl-reihe) { flex-wrap: wrap; justify-content: center; gap: 14px 18px; }
.eingabe--zahl:has(.zahl-reihe) .zahlfeld { flex: 0 0 auto; width: auto; margin: 0; }
.kopf--menge .bild img { height: auto; width: 300px; max-width: 100%; }
/* Breite Bilder (zum Beispiel ein Geodreieck): gross unter der Frage */
.kopf.kopf--breit { flex-direction: column; align-items: stretch; gap: 10px; }
.kopf.kopf--breit .bild { align-self: center; }
.kopf.kopf--breit .bild img { width: var(--breite-aufg-breitbild); height: auto; max-width: 100%; }
/* Brüche ordnen */
.eingabe--ordnen { flex-direction: column; align-items: stretch; gap: 14px; margin-top: 4px; }
.ordnen-seite { display: flex; align-items: center; justify-content: space-between; gap: 20px; width: 100%; }
.ordnen-seite .faerbe-hilfe { max-width: 460px; }
@media (max-width: 720px) { .ordnen-seite { flex-direction: column; align-items: stretch; gap: 10px; } }
/* Zahlenstrahl zum Antippen */
.eingabe--strahl { gap: 36px; flex-wrap: nowrap; margin-top: 4px; }
.strahlbild { flex: none; width: min(520px, 52vw); padding: 14px 18px; box-sizing: border-box; border-radius: 12px; background: var(--aufg-zweit-flaeche); border: 1px solid var(--aufg-chip-rand); }

/* Färbe-Aufgabe */
/* Kein Flex: Sonst wird das Feld zu niedrig und die Hölzchen ragen hinaus */
.eingabe--legen { display: block; margin-top: 4px; }
.eingabe--legen > * + * { margin-top: 14px; }
.wahl-folge { margin: 16px auto 14px; }
.legen-teil { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 12px 14px; border-radius: 16px; background: transparent; border: 2px dashed var(--aufg-gold-rand); }
.legen-bild { width: min(640px, 100%); padding: 6px 10px; box-sizing: border-box; }
.legen-fuss { display: flex; align-items: center; justify-content: center; gap: 24px; }
.legen-zaehler { margin: 0; display: inline-flex; align-items: center; gap: 12px; white-space: nowrap; font-size: 20px; font-weight: 700; color: var(--aufg-text-klein); }
.legen-zaehler b { min-width: 64px; padding: 2px 16px; border-radius: 14px; text-align: center; font-size: 42px; line-height: 1.2; font-weight: 800; color: var(--aufg-gold-text); background: var(--aufg-gold-hinter); border: 2px solid var(--aufg-gold-rand); font-variant-numeric: tabular-nums; }
.eingabe--faerben { gap: 36px; flex-wrap: nowrap; margin-top: 4px; }
.faerbebild { flex: none; width: min(340px, 34vh); height: min(340px, 34vh); min-width: 240px; min-height: 240px; padding: 14px; box-sizing: border-box; }
.faerbe-seite { display: flex; flex-direction: column; align-items: flex-start; gap: 14px; max-width: 300px; }
.faerbe-hilfe { margin: 0; font-size: 17px; line-height: 1.35; color: var(--aufg-text-klein); }

/* Ende: eine Karte in der Mitte, alles zentriert */
.karte--ende { flex: none; padding: 0; gap: 26px; background: none; box-shadow: none; }
.ende-feld { flex-direction: row; align-items: center; justify-content: space-between; gap: 28px 40px; min-height: 236px; box-sizing: border-box; padding: 28px 52px 28px 44px; }
.ende-kopf { display: flex; flex-direction: column; align-items: flex-start; gap: 14px; min-width: 0; }
.ende-titel { margin: 0; font-size: 62px; font-weight: 700; line-height: 1.05; text-shadow: var(--stein-text-schatten); }
.ende-klein { font-size: 26px; line-height: 1.1; }
.ende-sterne { --stern-hoehe: 76px; --stern-abstand: 7px; }
/* Hier zählt, was das Kind hat: Der nächste Stern blinkt nicht, sonst sähe er schon verdient aus */
.ende-sterne :deep(.ruft) { display: none; }
.ende-text { margin: 0; max-width: 540px; font-size: 19px; font-weight: 600; line-height: 1.35; text-wrap: balance; }
.ende-lohn { flex-wrap: wrap; gap: 10px 40px; min-height: 78px; margin: 0; padding: 10px 44px; list-style: none; font-size: 21px; }
.ende-lohn li { display: flex; align-items: center; gap: 10px; }
.ende-lohn img { height: 40px; width: auto; }
.ende-lohn b { font-size: 30px; line-height: 1; }
.ende-ziele { display: flex; gap: 20px; }
.ende-ziele .ziel { flex: 1 1 0; }
.ziel { display: grid; grid-template: auto 1fr auto / minmax(0, 1fr) auto; gap: 4px 14px; padding: 16px 20px 18px; border-radius: var(--stein-radius); background: linear-gradient(var(--stein-winkel), var(--quest-hell) 0 57%, var(--quest-dunkel) 57.2%); box-shadow: 0 var(--stein-kante) 0 var(--quest-kante); color: var(--farbe-text-hell); }
.ziel small { font-size: 15px; font-weight: 600; color: var(--quest-text); }
.ziel__lohn { grid-column: 2; grid-row: 1 / 3; align-self: center; display: inline-flex; align-items: center; gap: 6px; font-size: 22px; font-weight: 800; color: var(--muenze-text); }
.ziel__flamme { width: 34px; }
.ziel__text { font-size: 19px; font-weight: 700; line-height: 1.25; }
.ziel__balken { grid-column: 1 / -1; position: relative; display: grid; place-items: center; height: 28px; margin-top: 8px; border-radius: 9px; background: var(--quest-rille); overflow: hidden; }
.ziel__balken > span { position: absolute; inset: 0 auto 0 0; border-radius: inherit; background: var(--quest-balken); animation: fuellen 0.9s ease-out; }
.ziel__balken b { position: relative; font-size: 16px; font-weight: 800; text-shadow: var(--quest-zahl-schatten); }
.ende-bald { margin: 0; font-size: var(--text-gross); text-align: center; }
.ende-knoepfe { display: flex; flex-flow: row-reverse wrap; align-items: center; justify-content: center; gap: 16px; }
.knopf--gross { width: 340px; height: 66px; font-size: 24px; }
.ende-zweit { display: flex; flex-wrap: wrap; justify-content: center; gap: 16px; }
.ende-zweit .knopf--zweit { width: 230px; height: 66px; font-size: 20px; }

@keyframes rein { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
@keyframes richtig-pop { 0% { transform: scale(1); } 45% { transform: scale(1.04); } 100% { transform: scale(1); } }
@keyframes wackeln { 0%, 100% { transform: translateX(0); } 20% { transform: translateX(-9px); } 40% { transform: translateX(8px); } 60% { transform: translateX(-5px); } 80% { transform: translateX(3px); } }
.ziel, .ende-knoepfe { animation: rein 0.5s 0.25s ease-out backwards; }
@keyframes fuellen { from { width: 0; } }

@media (max-width: 760px) {
  .aufgabe { height: auto; gap: 12px; }
  .titelzeile { flex-wrap: wrap; gap: 8px 14px; }
  .titelzeile__stand { order: 5; flex-basis: 100%; }
  .titelzeile__thema { font-size: 26px; }
  .titelzeile__fach { font-size: 13px; }
  .beenden { height: 44px; padding: 0 16px; font-size: 16px; }
  /* Mit dem Ton-Knopf daneben reicht der Platz auf dem Handy nur für das Kreuz */
  .beenden--kurz .beenden__text { display: none; }
  .karte { padding: 16px 14px 14px; }
  .frage { font-size: max(20px, calc(28px * var(--faktor, 1))); max-height: none; overflow: visible; min-height: 0; margin-bottom: 6px; flex-wrap: wrap; row-gap: 4px; }
  .antworten { grid-template-columns: 1fr; gap: 12px; margin-top: 8px; }
  .antwort-huelle:last-child:nth-child(odd) { width: auto; justify-self: stretch; }
  .kopf--bild { flex-direction: column; align-items: stretch; gap: 10px; }
  .bild { align-self: center; }
  .bild img { max-height: min(62vw, 250px); max-width: 100%; }
  .bild .hbild-gross { height: min(62vw, 250px); width: min(62vw, 250px); }
  .eingabe { gap: 14px; }
  .umbruch { display: block; flex-basis: 100%; }
  .legen-bild { padding: 2px 0; }
  .eingabe--faerben { flex-direction: column; align-items: stretch; gap: 12px; }
  .eingabe--strahl { flex-direction: column; align-items: stretch; gap: 12px; }
  .eingabe--zahl { flex-wrap: wrap; justify-content: center; }
  .eingabe--zahl .zahlfeld { width: 100%; justify-content: center; }
  .rechnung__teil { font-size: 26px; }
  .strahlbild { align-self: center; width: 100%; padding: 10px 12px; }
  .faerbebild { align-self: center; width: min(88vw, 340px); height: min(88vw, 340px); }
  .faerbe-seite { max-width: none; align-items: stretch; }
  .kopf--eingabe .bild img { max-height: min(40vw, 150px); }
  .kopf--eingabe .bild .hbild-gross { height: min(40vw, 150px); width: min(40vw, 150px); }
  .feld { width: 80px; height: 50px; font-size: 28px; }
  .feld.feld--term { width: 150px; }
  .feld.feld--bt { width: 150px; }
  .bruchfeld--term .bruchfeld__strich { width: 150px; }
  .eingabe--folge .zahlfeld .feld { width: 96px; height: 56px; font-size: 32px; }
  .eingabe .pruefen { width: 100%; height: 52px; }
  .bruchfeld__strich { width: 100px; }
  .bruchfeld:has(.bruchfeld__name) { margin-right: 0; }
  .antwort { height: auto; min-height: 64px; padding: 8px 56px 8px 14px; gap: 12px; font-size: 22px; }
  .antworten--bilder { grid-template-columns: 1fr 1fr; gap: 10px; }
  .antworten--bilder .antwort { height: 100%; padding: 8px; }
  .antwort__bild { max-height: min(36vw, 150px); }
  .antwort__buchstabe { width: 40px; height: 40px; font-size: 21px; }
  .marke { right: 10px; }
  .marke svg { padding: 6px; width: 20px; height: 20px; }
  .antwort--richtig, .antwort--falsch { outline-width: 4px; outline-offset: 2px; }
  /* Unten: Nach der Antwort scrollt die Seite von selbst zur Rückmeldung */
  .unten { padding-top: 16px; scroll-margin-bottom: 16px; }
  .leiste { grid-template: 'kreis titel' auto 'text text' auto 'lob lob' auto 'rechts rechts' auto / auto 1fr; gap: 10px 12px; min-height: 0; padding: 12px 12px 14px; }
  .leiste__lob:empty { display: none; }
  .leiste__kreis { width: 48px; height: 48px; }
  .leiste__kreis svg { width: 24px; height: 24px; }
  .leiste__titel { font-size: 28px; }
  .leiste__text { font-size: 20px; }
  .leiste__rechts { flex-wrap: wrap; gap: 14px 10px; }
  .leiste .serienchip, .leiste .coinchip { font-size: 19px; }
  .leiste .fragen-kurz { order: 2; }
  .leiste .knopf, .leiste .erklaerung-knopf { flex: 1 1 100%; width: auto; height: 56px; font-size: 20px; }
  .leiste--frage { height: auto; min-height: 0; flex-direction: column; align-items: stretch; gap: 10px; padding: 0; overflow: visible; background: none; }
  .hinweise { flex: none; flex-direction: column; gap: 10px; overflow: visible; max-height: none; }
  .hinweis { flex: none; height: auto; min-height: 72px; padding: 12px 16px 12px 12px; gap: 14px; align-items: center; }
  .hinweis__inhalt { gap: 4px; }
  .hinweis__etikett { font-size: 13px; }
  .hinweis__glut { width: 42px; height: 42px; }
  .hinweis__text { font-size: calc(21px * var(--f, 1)); line-height: 1.3; }
  .hinweis-knopf { width: 100%; height: 72px; }
  .fragen-knopf { order: 1; height: 54px; margin: 0; justify-content: center; }
  .hinweis-knopf__text { flex: 1; }
  .fragen-knopf .hinweis-knopf__text { flex: none; }
  .hinweis-knopf__text b { font-size: 21px; white-space: nowrap; }
  .hinweis-knopf__text small { font-size: 13px; }
  .hinweis-knopf__preis { font-size: 24px; }
  .knopf { width: 100%; height: 58px; font-size: 21px; }
  .knopf--zweit { width: 100%; }
  .erklaerung-knopf { height: 56px; padding: 0 16px; font-size: 20px; justify-content: center; }
  /* Ende der Runde */
  .karte--ende { padding: 0; gap: 18px; }
  .ende-feld { flex-direction: column; align-items: flex-start; gap: 16px; min-height: 0; padding: 20px 16px 20px; }
  .ende-kopf { gap: 9px; }
  .ende-titel { font-size: 36px; }
  .ende-klein { font-size: 19px; }
  .ende-sterne { --stern-hoehe: 43px; --stern-abstand: 2px; }
  .ende-text { font-size: 16px; }
  .ende-lohn { gap: 8px 22px; min-height: 58px; padding: 8px 16px; font-size: 17px; }
  .ende-lohn img { height: 30px; }
  .ende-lohn b { font-size: 23px; }
  .ende-ziele { flex-direction: column; gap: 14px; }
  .ziel { padding: 11px 14px 13px; }
  .ziel small { font-size: 14px; }
  .ziel__text { font-size: 16px; }
  .ziel__lohn { font-size: 18px; }
  .ziel__flamme { width: 26px; }
  .ziel__balken { height: 22px; margin-top: 5px; }
  .ziel__balken b { font-size: 14px; }
  .ende-knoepfe { flex-direction: column; align-items: stretch; gap: 16px; }
  .knopf--gross { width: 100%; height: 60px; font-size: 21px; }
  .ende-zweit { flex-wrap: nowrap; gap: 12px; }
  .ende-zweit .knopf--zweit { flex: 1; width: auto; height: 52px; padding: 0 8px; font-size: 16px; }
}

.live-wartet { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-3); padding: var(--abstand-7, var(--abstand-6)) var(--abstand-5); text-align: center; color: var(--farbe-text-hell); }
.live-wartet h2 { margin: 0; font-size: var(--text-titel); }
.live-wartet p { margin: 0; font-size: var(--text-gross); }
.duell-start { position: fixed; inset: 0; z-index: 50; display: grid; place-items: center; background: var(--aufg-schleier); }
.duell-start__box { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-3); color: var(--farbe-text-hell); }
.duell-start__klein { font-size: var(--text-gross); font-weight: 600; }
.duell-start__zahl { font-size: calc(var(--text-seite) * 4); font-weight: 800; line-height: 1; }
</style>
