<script setup lang="ts">
/* Die Erklärung zum Durchklicken: eine Karte pro Schritt, am Ende der Merksatz.
   «Weiter» ist gesperrt, bis der Kreis-Countdown abgelaufen ist (nur beim ersten Mal pro Karte). */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { Erklaerung } from '../../api'
import '../../styles/erklaerungen.css'
import BruchText from './BruchText.vue'
import ErklaerungsBild from './ErklaerungsBild.vue'
import BruchSchreibenErklaerung from './BruchSchreibenErklaerung.vue'
import VergleichErklaerung from './VergleichErklaerung.vue'
import ZahlenstrahlErklaerung from './ZahlenstrahlErklaerung.vue'
import GeschichteErklaerung from './GeschichteErklaerung.vue'
import GrundStrategieErklaerung from './GrundStrategieErklaerung.vue'
import GrundMaschineErklaerung from './GrundMaschineErklaerung.vue'
import GrundWegeErklaerung from './GrundWegeErklaerung.vue'
import GrundUmformungErklaerung from './GrundUmformungErklaerung.vue'
import GrundReihenfolgeErklaerung from './GrundReihenfolgeErklaerung.vue'
import ZerlegungErklaerung from './ZerlegungErklaerung.vue'
import AusgleichErklaerung from './AusgleichErklaerung.vue'
import GrundErklaerung from './GrundErklaerung.vue'
import MengeErklaerung from './MengeErklaerung.vue'
import ErweiternErklaerung from './ErweiternErklaerung.vue'
import AddierenErklaerung from './AddierenErklaerung.vue'
import SchnittErklaerung from './SchnittErklaerung.vue'
import FlaecheErklaerung from './FlaecheErklaerung.vue'
import WahlErklaerung from './WahlErklaerung.vue'
import HoelzchenErklaerung from './HoelzchenErklaerung.vue'
import HoelzchenDazuErklaerung from './HoelzchenDazuErklaerung.vue'
import HoelzchenWeiterErklaerung from './HoelzchenWeiterErklaerung.vue'
import HoelzchenRueckErklaerung from './HoelzchenRueckErklaerung.vue'
import HoelzchenRegelErklaerung from './HoelzchenRegelErklaerung.vue'
import HoelzchenTabelleErklaerung from './HoelzchenTabelleErklaerung.vue'
import HoelzchenFehlerErklaerung from './HoelzchenFehlerErklaerung.vue'
import HoelzchenRechnungErklaerung from './HoelzchenRechnungErklaerung.vue'
import HoelzchenWachstumErklaerung from './HoelzchenWachstumErklaerung.vue'
import HoelzchenZahlenreiheErklaerung from './HoelzchenZahlenreiheErklaerung.vue'
import TermLesenErklaerung from './TermLesenErklaerung.vue'
import SatzTermErklaerung from './SatzTermErklaerung.vue'
import EinsetzenErklaerung from './EinsetzenErklaerung.vue'
import WeitFigurErklaerung from './WeitFigurErklaerung.vue'
import TermEntwickelnErklaerung from './TermEntwickelnErklaerung.vue'
import TermRechnenErklaerung from './TermRechnenErklaerung.vue'
import GraphErklaerung from './GraphErklaerung.vue'
import SituationErklaerung from './SituationErklaerung.vue'
import AngebotErklaerung from './AngebotErklaerung.vue'
import GleichwertigErklaerung from './GleichwertigErklaerung.vue'
import ZusammenErklaerung from './ZusammenErklaerung.vue'
import StreckeErklaerung from './StreckeErklaerung.vue'
import KlammerErklaerung from './KlammerErklaerung.vue'
import RechteckErklaerung from './RechteckErklaerung.vue'
import ReihenfolgeErklaerung from './ReihenfolgeErklaerung.vue'
import FigurErklaerung from './FigurErklaerung.vue'
import FormelErklaerung from './FormelErklaerung.vue'
import FaktorErklaerung from './FaktorErklaerung.vue'
import QuadratErklaerung from './QuadratErklaerung.vue'
import BinomErklaerung from './BinomErklaerung.vue'
import FlaechenTermErklaerung from './FlaechenTermErklaerung.vue'
import BesondereFolgenErklaerung from './BesondereFolgenErklaerung.vue'
import BeweisErklaerung from './BeweisErklaerung.vue'
import HochzahlErklaerung from './HochzahlErklaerung.vue'
import PotenzErklaerung from './PotenzErklaerung.vue'
import MehrBuchstabenErklaerung from './MehrBuchstabenErklaerung.vue'
import UmstellenErklaerung from './UmstellenErklaerung.vue'
import BruchTermErklaerung from './BruchTermErklaerung.vue'
import SchachtelErklaerung from './SchachtelErklaerung.vue'
import HoelzchenVergleichErklaerung from './HoelzchenVergleichErklaerung.vue'
import HoelzchenMiaErklaerung from './HoelzchenMiaErklaerung.vue'
import HoelzchenZweiAngabenErklaerung from './HoelzchenZweiAngabenErklaerung.vue'
import UmwandelnErklaerung from './UmwandelnErklaerung.vue'
import TeilenBruchErklaerung from './TeilenBruchErklaerung.vue'
import VergleichsBild from './VergleichsBild.vue'
import ZahlenstrahlBild from './ZahlenstrahlBild.vue'
import MengenBild from './MengenBild.vue'
import ErweiternBild from './ErweiternBild.vue'
import KuerzenKette from './KuerzenKette.vue'
import GleichnennerBild from './GleichnennerBild.vue'
import AddierenBild from './AddierenBild.vue'
import RechenBild from './RechenBild.vue'
import BruchReihe from './BruchReihe.vue'
import TermMaschine from './TermMaschine.vue'
import TermMerke from './TermMerke.vue'
import TermGeschichte from './TermGeschichte.vue'
import TermPlatzhalter from './TermPlatzhalter.vue'
import TermReihenfolge from './TermReihenfolge.vue'
import HoelzchenBild from './HoelzchenBild.vue'
import { MINDESTENS, bildDauer, erweiternDauer, addierenDauer, rechnenDauer, gleichnennerDauer, ketteDauer, mengeDauer, vergleichDauer, zahlenstrahlDauer } from './erklaerungsZeit'

/** faktor: 1 = Countdown so lang wie die Animation der Karte (später pro Klasse einstellbar) */
/** kurz: nur die Merke-Karte (für Kinder, die die Erklärung dieser Aufgabenart schon kennen) */
/** modus «tafel»: Die Lehrperson klickt weiter und meldet die Karte. «zuschauer»: nur ansehen, die Karte kommt von aussen (karteExtern). */
/** ohneSperre: «Weiter» ist nicht gesperrt (zum Beispiel wenn das Kind die Erklärung freiwillig ansieht) */
const props = defineProps<{ erklaerung: Erklaerung; faktor: number; kurz?: boolean; modus?: 'tafel' | 'zuschauer'; karteExtern?: number; ohneSperre?: boolean }>()
const emit = defineEmits<{ fertig: []; karte: [nr: number] }>()

/** Erklärung zum Mitmachen (Kinder in der Aufgabe). Tafel, Zuschauer und «kurz» zeigen weiter nur den Merksatz. */
const grundAktiv = computed(() => !!(props.erklaerung.grundStrategieMitmach || props.erklaerung.grundMaschineMitmach || props.erklaerung.grundWegeMitmach || props.erklaerung.grundUmformungMitmach || props.erklaerung.grundReihenfolgeMitmach || props.erklaerung.zerlegungMitmach || props.erklaerung.ausgleichMitmach || props.erklaerung.grundMitmach || props.erklaerung.geschichteMitmach) && !props.modus)
const mitmachen = computed(() => grundAktiv.value || (!!props.erklaerung.hoelzchenMitmach || !!props.erklaerung.hoelzchenDazuMitmach || !!props.erklaerung.hoelzchenWeiterMitmach || !!props.erklaerung.hoelzchenRueckMitmach || !!props.erklaerung.hoelzchenRegelMitmach || !!props.erklaerung.hoelzchenTabelleMitmach || !!props.erklaerung.hoelzchenFehlerMitmach || !!props.erklaerung.hoelzchenRechnungMitmach || !!props.erklaerung.hoelzchenWachstumMitmach || !!props.erklaerung.zahlenreiheMitmach || !!props.erklaerung.zweiAngabenMitmach || !!props.erklaerung.miaMitmach || !!props.erklaerung.vergleichMitmach || !!props.erklaerung.schachtelMitmach || !!props.erklaerung.termMitmach || !!props.erklaerung.satzTermMitmach || !!props.erklaerung.einsetzenMitmach || !!props.erklaerung.weitFigurMitmach || !!props.erklaerung.termEntwickelnMitmach || !!props.erklaerung.termRechnenMitmach || !!props.erklaerung.graphMitmach || !!props.erklaerung.situationMitmach || !!props.erklaerung.angebotMitmach || !!props.erklaerung.gleichwertigMitmach || !!props.erklaerung.zusammenMitmach || !!props.erklaerung.streckeMitmach || !!props.erklaerung.klammerMitmach || !!props.erklaerung.rechteckMitmach || !!props.erklaerung.reihenfolgeMitmach || !!props.erklaerung.figurMitmach || !!props.erklaerung.formelMitmach || !!props.erklaerung.faktorMitmach || !!props.erklaerung.quadratMitmach || !!props.erklaerung.binomMitmach || !!props.erklaerung.flaechenTermMitmach || !!props.erklaerung.besondereFolgenMitmach || !!props.erklaerung.beweisMitmach || !!props.erklaerung.hochzahlMitmach || !!props.erklaerung.potenzMitmach || !!props.erklaerung.mehrBuchstabenMitmach || !!props.erklaerung.umstellenMitmach || !!props.erklaerung.bruchTermMitmach || !!props.erklaerung.bruchSchreiben || !!props.erklaerung.mitmachVergleich || !!props.erklaerung.strahlMitmach || !!props.erklaerung.mengeMitmach || !!props.erklaerung.erweiternMitmach || !!props.erklaerung.rechnenMitmach || !!props.erklaerung.flaecheMitmach || !!props.erklaerung.teilenMitmach || !!props.erklaerung.wahlMitmach || !!props.erklaerung.umwandelnMitmach) && !props.kurz && !props.modus)
const merkeKarte = computed(() => ({ titel: props.erklaerung.merkeTitel ?? 'Merke dir', text: props.erklaerung.merke, bild: props.erklaerung.merkeBild, vergleich: props.erklaerung.merkeVergleich, zahlenstrahl: props.erklaerung.merkeZahlenstrahl, menge: props.erklaerung.merkeMenge, erweitern: props.erklaerung.merkeErweitern, kette: props.erklaerung.merkeKette, gleichnenner: props.erklaerung.merkeGleichnenner, addieren: props.erklaerung.merkeAddieren, rechnen: props.erklaerung.merkeRechnen, reihe: props.erklaerung.merkeReihe, maschine: props.erklaerung.merkeMaschine, geschichte: props.erklaerung.merkeGeschichte, platzhalter: props.erklaerung.merkePlatzhalter, reihenfolge: props.erklaerung.merkeReihenfolge, hoelzchen: props.erklaerung.merkeHoelzchen, foto: props.erklaerung.merkeFoto, merke: true }))
const karten = computed(() => [
  ...(props.kurz ? [] : props.erklaerung.schritte.map((s) => ({ titel: s.titel, text: s.text, bild: s.bild, vergleich: s.vergleich, zahlenstrahl: s.zahlenstrahl, menge: s.menge, erweitern: s.erweitern, kette: s.kette, gleichnenner: s.gleichnenner, addieren: s.addieren, rechnen: s.rechnen, reihe: s.reihe, maschine: s.maschine, geschichte: s.geschichte, platzhalter: s.platzhalter, reihenfolge: s.reihenfolge, hoelzchen: s.hoelzchen, foto: undefined, merke: false }))),
  merkeKarte.value,
])
const karte = ref(0)
const aktuell = computed(() => karten.value[karte.value])
const letzte = computed(() => karte.value === karten.value.length - 1)
const zuschauer = computed(() => props.modus === 'zuschauer')
watch(() => props.karteExtern, (v) => { if (zuschauer.value && typeof v === 'number') karte.value = Math.max(0, Math.min(v, karten.value.length - 1)) }, { immediate: true })
watch(karte, (k) => { if (props.modus === 'tafel') emit('karte', k) })

/* Countdown: zählt nur Zeit, in der die Seite sichtbar ist */
const fortschritt = ref(0)
const freiBis = ref(-1)
const frei = computed(() => !!props.ohneSperre || fortschritt.value >= 1)
/** Gemessene Länge der Animationen auf der Karte (Sekunden). Der Countdown endet genau, wenn die letzte Animation fertig ist. */
const kartenElement = ref<HTMLElement | null>(null)
const gemessen = ref<number | null>(null)
function messen() {
  const el = kartenElement.value
  if (!el || typeof el.getAnimations !== 'function') return
  let ende = 0
  for (const a of el.getAnimations({ subtree: true })) {
    const t = a.effect?.getComputedTiming()
    if (t && Number.isFinite(t.endTime)) ende = Math.max(ende, Number(t.endTime))
  }
  gemessen.value = Math.max(MINDESTENS, ende / 1000 + 0.15)
}
const dauer = computed(() => gemessen.value !== null ? gemessen.value * props.faktor : (aktuell.value.reihe ? (aktuell.value.reihe.ruhig ? 1.5 : 1.4 + aktuell.value.reihe.faelle.length * 0.45) : aktuell.value.rechnen ? rechnenDauer(aktuell.value.rechnen) : aktuell.value.addieren ? addierenDauer(aktuell.value.addieren) : aktuell.value.gleichnenner ? gleichnennerDauer(aktuell.value.gleichnenner) : aktuell.value.kette ? ketteDauer(aktuell.value.kette) : aktuell.value.erweitern ? erweiternDauer(aktuell.value.erweitern) : aktuell.value.menge ? mengeDauer(aktuell.value.menge) : aktuell.value.zahlenstrahl ? zahlenstrahlDauer(aktuell.value.zahlenstrahl) : aktuell.value.vergleich ? vergleichDauer(aktuell.value.vergleich) : bildDauer(aktuell.value.bild)) * props.faktor)
const rest = computed(() => Math.max(1, Math.ceil((1 - fortschritt.value) * dauer.value)))
let raf = 0

function starte() {
  cancelAnimationFrame(raf)
  if (karte.value <= freiBis.value) {
    fortschritt.value = 1
    return
  }
  fortschritt.value = 0
  let zuletzt = 0
  let verstrichen = 0
  const schritt = (t: number) => {
    if (zuletzt) verstrichen += Math.min(t - zuletzt, 100)
    zuletzt = t
    fortschritt.value = Math.min(1, verstrichen / (dauer.value * 1000))
    if (fortschritt.value >= 1) {
      freiBis.value = Math.max(freiBis.value, karte.value)
      return
    }
    raf = requestAnimationFrame(schritt)
  }
  raf = requestAnimationFrame(schritt)
}
watch(karte, () => {
  gemessen.value = null
  starte()
  nextTick(() => requestAnimationFrame(() => requestAnimationFrame(messen)))
}, { immediate: true })
onMounted(() => nextTick(() => requestAnimationFrame(() => requestAnimationFrame(messen))))

function weiter() {
  if (zuschauer.value || !frei.value) return
  if (letzte.value) { if (props.modus !== 'tafel') emit('fertig') }
  else karte.value += 1
}
function zurueck() {
  if (!zuschauer.value && karte.value > 0) karte.value -= 1
}

/* Tastatur: Enter oder Pfeil rechts = weiter, Pfeil links = zurück */
function taste(e: KeyboardEvent) {
  if (mitmachen.value || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return
  if (e.key === 'Enter' || e.key === 'ArrowRight') {
    e.preventDefault()
    weiter()
  } else if (e.key === 'ArrowLeft') {
    e.preventDefault()
    zurueck()
  }
}
onMounted(() => window.addEventListener('keydown', taste))
onBeforeUnmount(() => {
  window.removeEventListener('keydown', taste)
  cancelAnimationFrame(raf)
})

const UMFANG = 2 * Math.PI * 15
</script>

<template>
  <GrundStrategieErklaerung v-if="grundAktiv && erklaerung.grundStrategieMitmach" :daten="erklaerung.grundStrategieMitmach" :ohne-sperre="ohneSperre" @fertig="emit('fertig')" />
  <GrundMaschineErklaerung v-else-if="grundAktiv && erklaerung.grundMaschineMitmach" :daten="erklaerung.grundMaschineMitmach" :ohne-sperre="ohneSperre" @fertig="emit('fertig')" />
  <GrundWegeErklaerung v-else-if="grundAktiv && erklaerung.grundWegeMitmach" :daten="erklaerung.grundWegeMitmach" :ohne-sperre="ohneSperre" @fertig="emit('fertig')" />
  <GrundUmformungErklaerung v-else-if="grundAktiv && erklaerung.grundUmformungMitmach" :daten="erklaerung.grundUmformungMitmach" :ohne-sperre="ohneSperre" @fertig="emit('fertig')" />
  <GrundReihenfolgeErklaerung v-else-if="grundAktiv && erklaerung.grundReihenfolgeMitmach" :daten="erklaerung.grundReihenfolgeMitmach" :ohne-sperre="ohneSperre" @fertig="emit('fertig')" />
  <ZerlegungErklaerung v-else-if="grundAktiv && erklaerung.zerlegungMitmach" :daten="erklaerung.zerlegungMitmach" :ohne-sperre="ohneSperre" @fertig="emit('fertig')" />
  <AusgleichErklaerung v-else-if="grundAktiv && erklaerung.ausgleichMitmach" :daten="erklaerung.ausgleichMitmach" :ohne-sperre="ohneSperre" @fertig="emit('fertig')" />
  <GeschichteErklaerung v-else-if="grundAktiv && erklaerung.geschichteMitmach" :daten="erklaerung.geschichteMitmach" :ohne-sperre="ohneSperre" @fertig="emit('fertig')" />
  <GrundErklaerung v-else-if="grundAktiv && erklaerung.grundMitmach" :daten="erklaerung.grundMitmach" :ohne-sperre="ohneSperre" @fertig="emit('fertig')" />
  <HoelzchenErklaerung v-else-if="mitmachen && erklaerung.hoelzchenMitmach" :daten="erklaerung.hoelzchenMitmach" :ohne-sperre="ohneSperre" @fertig="emit('fertig')" />
  <HoelzchenDazuErklaerung v-else-if="mitmachen && erklaerung.hoelzchenDazuMitmach" :daten="erklaerung.hoelzchenDazuMitmach" :ohne-sperre="ohneSperre" @fertig="emit('fertig')" />
  <HoelzchenWeiterErklaerung v-else-if="mitmachen && erklaerung.hoelzchenWeiterMitmach" :daten="erklaerung.hoelzchenWeiterMitmach" :ohne-sperre="ohneSperre" @fertig="emit('fertig')" />
  <HoelzchenRueckErklaerung v-else-if="mitmachen && erklaerung.hoelzchenRueckMitmach" :daten="erklaerung.hoelzchenRueckMitmach" :ohne-sperre="ohneSperre" @fertig="emit('fertig')" />
  <HoelzchenRegelErklaerung v-else-if="mitmachen && erklaerung.hoelzchenRegelMitmach" :daten="erklaerung.hoelzchenRegelMitmach" :ohne-sperre="ohneSperre" @fertig="emit('fertig')" />
  <TermLesenErklaerung v-else-if="mitmachen && erklaerung.termMitmach" :daten="erklaerung.termMitmach" :ohne-sperre="ohneSperre" @fertig="emit('fertig')" />
  <SatzTermErklaerung v-else-if="mitmachen && erklaerung.satzTermMitmach" :daten="erklaerung.satzTermMitmach" :ohne-sperre="ohneSperre" @fertig="emit('fertig')" />
  <GraphErklaerung v-else-if="mitmachen && erklaerung.graphMitmach" :daten="erklaerung.graphMitmach" :ohne-sperre="ohneSperre" @fertig="emit('fertig')" />
  <SituationErklaerung v-else-if="mitmachen && erklaerung.situationMitmach" :daten="erklaerung.situationMitmach" :ohne-sperre="ohneSperre" @fertig="emit('fertig')" />
  <AngebotErklaerung v-else-if="mitmachen && erklaerung.angebotMitmach" :daten="erklaerung.angebotMitmach" :ohne-sperre="ohneSperre" @fertig="emit('fertig')" />


  <GleichwertigErklaerung v-else-if="mitmachen && erklaerung.gleichwertigMitmach" :daten="erklaerung.gleichwertigMitmach" :ohne-sperre="ohneSperre" @fertig="emit('fertig')" />

  <ZusammenErklaerung v-else-if="mitmachen && erklaerung.zusammenMitmach" :daten="erklaerung.zusammenMitmach" :ohne-sperre="ohneSperre" @fertig="emit('fertig')" />
  <StreckeErklaerung v-else-if="mitmachen && erklaerung.streckeMitmach" :daten="erklaerung.streckeMitmach" :ohne-sperre="ohneSperre" @fertig="emit('fertig')" />
  <KlammerErklaerung v-else-if="mitmachen && erklaerung.klammerMitmach" :daten="erklaerung.klammerMitmach" :ohne-sperre="ohneSperre" @fertig="emit('fertig')" />
  <UmstellenErklaerung v-else-if="mitmachen && erklaerung.umstellenMitmach" :daten="erklaerung.umstellenMitmach" :ohne-sperre="ohneSperre" @fertig="emit('fertig')" />
  <BruchTermErklaerung v-else-if="mitmachen && erklaerung.bruchTermMitmach" :daten="erklaerung.bruchTermMitmach" :ohne-sperre="ohneSperre" @fertig="emit('fertig')" />
  <MehrBuchstabenErklaerung v-else-if="mitmachen && erklaerung.mehrBuchstabenMitmach" :daten="erklaerung.mehrBuchstabenMitmach" :ohne-sperre="ohneSperre" @fertig="emit('fertig')" />
  <PotenzErklaerung v-else-if="mitmachen && erklaerung.potenzMitmach" :daten="erklaerung.potenzMitmach" :ohne-sperre="ohneSperre" @fertig="emit('fertig')" />
  <HochzahlErklaerung v-else-if="mitmachen && erklaerung.hochzahlMitmach" :daten="erklaerung.hochzahlMitmach" :ohne-sperre="ohneSperre" @fertig="emit('fertig')" />
  <BeweisErklaerung v-else-if="mitmachen && erklaerung.beweisMitmach" :daten="erklaerung.beweisMitmach" :ohne-sperre="ohneSperre" @fertig="emit('fertig')" />
  <BesondereFolgenErklaerung v-else-if="mitmachen && erklaerung.besondereFolgenMitmach" :daten="erklaerung.besondereFolgenMitmach" :ohne-sperre="ohneSperre" @fertig="emit('fertig')" />
  <FlaechenTermErklaerung v-else-if="mitmachen && erklaerung.flaechenTermMitmach" :daten="erklaerung.flaechenTermMitmach" :ohne-sperre="ohneSperre" @fertig="emit('fertig')" />
  <BinomErklaerung v-else-if="mitmachen && erklaerung.binomMitmach" :daten="erklaerung.binomMitmach" :ohne-sperre="ohneSperre" @fertig="emit('fertig')" />
  <QuadratErklaerung v-else-if="mitmachen && erklaerung.quadratMitmach" :daten="erklaerung.quadratMitmach" :ohne-sperre="ohneSperre" @fertig="emit('fertig')" />
  <FaktorErklaerung v-else-if="mitmachen && erklaerung.faktorMitmach" :daten="erklaerung.faktorMitmach" :ohne-sperre="ohneSperre" @fertig="emit('fertig')" />
  <FormelErklaerung v-else-if="mitmachen && erklaerung.formelMitmach" :daten="erklaerung.formelMitmach" :ohne-sperre="ohneSperre" @fertig="emit('fertig')" />
  <FigurErklaerung v-else-if="mitmachen && erklaerung.figurMitmach" :daten="erklaerung.figurMitmach" :ohne-sperre="ohneSperre" @fertig="emit('fertig')" />
  <ReihenfolgeErklaerung v-else-if="mitmachen && erklaerung.reihenfolgeMitmach" :daten="erklaerung.reihenfolgeMitmach" :ohne-sperre="ohneSperre" @fertig="emit('fertig')" />
  <RechteckErklaerung v-else-if="mitmachen && erklaerung.rechteckMitmach" :daten="erklaerung.rechteckMitmach" :ohne-sperre="ohneSperre" @fertig="emit('fertig')" />
  <TermRechnenErklaerung v-else-if="mitmachen && erklaerung.termRechnenMitmach" :daten="erklaerung.termRechnenMitmach" :ohne-sperre="ohneSperre" @fertig="emit('fertig')" />
  <TermEntwickelnErklaerung v-else-if="mitmachen && erklaerung.termEntwickelnMitmach" :daten="erklaerung.termEntwickelnMitmach" :ohne-sperre="ohneSperre" @fertig="emit('fertig')" />
  <WeitFigurErklaerung v-else-if="mitmachen && erklaerung.weitFigurMitmach" :daten="erklaerung.weitFigurMitmach" :ohne-sperre="ohneSperre" @fertig="emit('fertig')" />
  <EinsetzenErklaerung v-else-if="mitmachen && erklaerung.einsetzenMitmach" :daten="erklaerung.einsetzenMitmach" :ohne-sperre="ohneSperre" @fertig="emit('fertig')" />
  <SchachtelErklaerung v-else-if="mitmachen && erklaerung.schachtelMitmach" :daten="erklaerung.schachtelMitmach" :ohne-sperre="ohneSperre" @fertig="emit('fertig')" />
  <HoelzchenVergleichErklaerung v-else-if="mitmachen && erklaerung.vergleichMitmach" :daten="erklaerung.vergleichMitmach" :ohne-sperre="ohneSperre" @fertig="emit('fertig')" />
  <HoelzchenMiaErklaerung v-else-if="mitmachen && erklaerung.miaMitmach" :daten="erklaerung.miaMitmach" :ohne-sperre="ohneSperre" @fertig="emit('fertig')" />
  <HoelzchenZweiAngabenErklaerung v-else-if="mitmachen && erklaerung.zweiAngabenMitmach" :daten="erklaerung.zweiAngabenMitmach" :ohne-sperre="ohneSperre" @fertig="emit('fertig')" />
  <HoelzchenZahlenreiheErklaerung v-else-if="mitmachen && erklaerung.zahlenreiheMitmach" :daten="erklaerung.zahlenreiheMitmach" :ohne-sperre="ohneSperre" @fertig="emit('fertig')" />
  <HoelzchenWachstumErklaerung v-else-if="mitmachen && erklaerung.hoelzchenWachstumMitmach" :daten="erklaerung.hoelzchenWachstumMitmach" :ohne-sperre="ohneSperre" @fertig="emit('fertig')" />
  <HoelzchenRechnungErklaerung v-else-if="mitmachen && erklaerung.hoelzchenRechnungMitmach" :daten="erklaerung.hoelzchenRechnungMitmach" :ohne-sperre="ohneSperre" @fertig="emit('fertig')" />
  <HoelzchenFehlerErklaerung v-else-if="mitmachen && erklaerung.hoelzchenFehlerMitmach" :daten="erklaerung.hoelzchenFehlerMitmach" :ohne-sperre="ohneSperre" @fertig="emit('fertig')" />
  <HoelzchenTabelleErklaerung v-else-if="mitmachen && erklaerung.hoelzchenTabelleMitmach" :daten="erklaerung.hoelzchenTabelleMitmach" :ohne-sperre="ohneSperre" @fertig="emit('fertig')" />
  <BruchSchreibenErklaerung v-else-if="mitmachen && erklaerung.bruchSchreiben" :daten="erklaerung.bruchSchreiben" :ohne-sperre="ohneSperre" @fertig="emit('fertig')" />
  <VergleichErklaerung v-else-if="mitmachen && erklaerung.mitmachVergleich" :daten="erklaerung.mitmachVergleich" :ohne-sperre="ohneSperre" @fertig="emit('fertig')" />
  <ZahlenstrahlErklaerung v-else-if="mitmachen && erklaerung.strahlMitmach" :daten="erklaerung.strahlMitmach" :ohne-sperre="ohneSperre" @fertig="emit('fertig')" />
  <MengeErklaerung v-else-if="mitmachen && erklaerung.mengeMitmach" :daten="erklaerung.mengeMitmach" :ohne-sperre="ohneSperre" @fertig="emit('fertig')" />
  <ErweiternErklaerung v-else-if="mitmachen && erklaerung.erweiternMitmach" :daten="erklaerung.erweiternMitmach" :ohne-sperre="ohneSperre" @fertig="emit('fertig')" />
  <TeilenBruchErklaerung v-else-if="mitmachen && erklaerung.teilenMitmach" :daten="erklaerung.teilenMitmach" :ohne-sperre="ohneSperre" @fertig="emit('fertig')" />
  <UmwandelnErklaerung v-else-if="mitmachen && erklaerung.umwandelnMitmach" :daten="erklaerung.umwandelnMitmach" :ohne-sperre="ohneSperre" @fertig="emit('fertig')" />
  <WahlErklaerung v-else-if="mitmachen && erklaerung.wahlMitmach" :daten="erklaerung.wahlMitmach" :ohne-sperre="ohneSperre" @fertig="emit('fertig')" />
  <FlaecheErklaerung v-else-if="mitmachen && erklaerung.flaecheMitmach" :daten="erklaerung.flaecheMitmach" :ohne-sperre="ohneSperre" @fertig="emit('fertig')" />
  <SchnittErklaerung v-else-if="mitmachen && erklaerung.rechnenMitmach?.op === 'schnitt'" :daten="erklaerung.rechnenMitmach" :ohne-sperre="ohneSperre" @fertig="emit('fertig')" />
  <AddierenErklaerung v-else-if="mitmachen && erklaerung.rechnenMitmach" :daten="erklaerung.rechnenMitmach" :ohne-sperre="ohneSperre" @fertig="emit('fertig')" />
  <div v-else class="erk">
    <div class="erk__kopf">
      <h3 id="erklaerung-titel">Erklärung</h3>
      <ol class="punkte" :aria-label="`Schritt ${karte + 1} von ${karten.length}`">
        <li v-for="(_, i) in karten" :key="i" class="punkt" :class="{ 'punkt--jetzt': i === karte, 'punkt--da': i < karte }" />
      </ol>
    </div>

    <div :key="karte" ref="kartenElement" class="erk__karte" :class="{ 'erk__karte--merke': aktuell.merke }" aria-live="polite">
      <HoelzchenBild v-if="aktuell.hoelzchen" :key="`h${karte}`" :hoelzchen="aktuell.hoelzchen" class="erk__bild" />
      <TermReihenfolge v-else-if="aktuell.reihenfolge" :key="`tr${karte}`" :reihenfolge="aktuell.reihenfolge" class="erk__bild" />
      <TermPlatzhalter v-else-if="aktuell.platzhalter" :key="`tp${karte}`" :platzhalter="aktuell.platzhalter" class="erk__bild" />
      <TermGeschichte v-else-if="aktuell.geschichte" :key="`tg${karte}`" :geschichte="aktuell.geschichte" class="erk__bild" />
      <TermMerke v-else-if="aktuell.merke && aktuell.maschine" :key="`tm${karte}`" :maschine="aktuell.maschine" class="erk__bild" />
      <TermMaschine v-else-if="aktuell.maschine" :key="`t${karte}`" :maschine="aktuell.maschine" class="erk__bild" />
      <BruchReihe v-else-if="aktuell.reihe" :key="`f${karte}`" :reihe="aktuell.reihe" class="erk__bild" />
      <RechenBild v-else-if="aktuell.rechnen" :key="`r${karte}`" :rechnen="aktuell.rechnen" class="erk__bild" />
      <AddierenBild v-else-if="aktuell.addieren" :key="`a${karte}`" :addieren="aktuell.addieren" class="erk__bild" />
      <GleichnennerBild v-else-if="aktuell.gleichnenner" :key="`g${karte}`" :gleichnenner="aktuell.gleichnenner" class="erk__bild" />
      <KuerzenKette v-else-if="aktuell.kette" :key="`k${karte}`" :kette="aktuell.kette" class="erk__bild" />
      <ErweiternBild v-else-if="aktuell.erweitern" :key="`e${karte}`" :erweitern="aktuell.erweitern" class="erk__bild" />
      <MengenBild v-else-if="aktuell.menge" :key="`m${karte}`" :menge="aktuell.menge" class="erk__bild" />
      <ZahlenstrahlBild v-else-if="aktuell.zahlenstrahl" :key="`z${karte}`" :zahlenstrahl="aktuell.zahlenstrahl" class="erk__bild" />
      <VergleichsBild v-else-if="aktuell.vergleich" :key="`v${karte}`" :vergleich="aktuell.vergleich" class="erk__bild" />
      <ErklaerungsBild v-else-if="aktuell.bild" :key="`b${karte}`" :bild="aktuell.bild" class="erk__bild" />
      <img v-else-if="aktuell.foto" :key="`p${karte}`" :src="aktuell.foto.url" :alt="aktuell.foto.alt" class="erk__bild erk__foto" />
      <div class="erk__text" :class="{ 'erk__text--merke': aktuell.merke }">
        <div class="erk__titel"><span v-if="!aktuell.merke" class="nr">{{ karte + 1 }}</span><BruchText :text="aktuell.titel" /></div>
        <p><BruchText :text="aktuell.text" /></p>
        <p v-if="aktuell.merke && erklaerung.kontrolle" class="erk__kontrolle"><BruchText :text="erklaerung.kontrolle" /></p>
      </div>
    </div>

    <div v-if="!zuschauer" class="erk__fuss">
      <button v-if="karte > 0" type="button" class="zurueck" @click="zurueck">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
        Zurück
      </button>
      <button v-if="!(modus === 'tafel' && letzte)" type="button" class="weiter" :class="{ 'weiter--frei': frei }" :disabled="!frei" :aria-label="frei ? (letzte ? 'Verstanden' : 'Weiter') : `Weiter, noch ${rest} Sekunden`" @click="weiter">
        <span class="ring" aria-hidden="true">
          <svg viewBox="0 0 36 36">
            <circle class="ring__bahn" cx="18" cy="18" r="15" />
            <circle class="ring__fuell" cx="18" cy="18" r="15" :stroke-dasharray="UMFANG" :stroke-dashoffset="UMFANG * (1 - fortschritt)" transform="rotate(-90 18 18)" />
          </svg>
          <span v-if="!frei" class="ring__zahl">{{ rest }}</span>
          <svg v-else class="ring__haken" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
        </span>
        {{ letzte ? 'Verstanden' : 'Weiter' }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.erk { display: flex; flex-direction: column; gap: 10px; width: 100%; }
.erk__kopf { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.erk h3 { margin: 0; font-size: 30px; color: var(--aufg-gold-text); }
.punkte { list-style: none; margin: 0; padding: 0; display: flex; gap: 8px; }
.punkt { width: 12px; height: 12px; border-radius: 50%; background: var(--aufg-gold-hinter); border: 1.5px solid var(--aufg-gold-rand); transition: background 0.2s, transform 0.2s; }
.punkt--da { background: var(--aufg-gold-rand); }
.punkt--jetzt { background: var(--aufg-gold-1); transform: scale(1.25); }

.erk__karte { display: flex; align-items: center; gap: 24px; min-height: 0; padding: 10px 0; animation: karte-rein 0.3s ease-out; }
.erk__bild { flex: none; }
@media (min-width: 900px) { .erk__bild { zoom: 1.2; } }
.erk__karte:has(.erk__bild) { min-height: 250px; }
.erk__karte:has(.erk__bild) { animation: none; }
.erk__karte--merke { gap: 18px; }
@media (min-width: 761px) { .erk__karte, .erk__karte:has(.erk__bild), .erk__karte--merke { min-height: 398px; } }
@media (min-width: 761px) { .erk__karte--merke:has(.erk__bild) { flex-direction: column; justify-content: center; } .erk__karte--merke:has(.erk__bild) .erk__text { align-self: stretch; flex: none; } }
.erk__karte--merke .erk__text p { font-size: 22px; }
.erk__karte--merke .erk__text { padding: 14px 18px; }
.erk__text { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 10px; color: var(--aufg-frage-text); }
.erk__titel { display: flex; align-items: center; gap: 12px; font-size: 26px; font-weight: 700; color: var(--aufg-gold-text); }
.nr { flex: none; width: 36px; height: 36px; display: grid; place-items: center; border-radius: 50%; background: linear-gradient(180deg, var(--aufg-gold-1), var(--aufg-gold-2)); color: var(--aufg-knopf-text); font-size: 20px; font-weight: 800; }
.erk__text p { margin: 0; font-size: 25px; font-weight: 600; line-height: 1.3; text-wrap: balance; white-space: pre-line; }
.erk__text--merke { padding: 16px 20px; border-radius: 14px; background: var(--aufg-gold-hinter); border: 1.5px solid var(--aufg-gold-rand); }
.erk__text p.erk__kontrolle { font-size: 20px; font-weight: 500; opacity: 0.8; }

.erk__fuss { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.zurueck { display: inline-flex; align-items: center; gap: 8px; height: 48px; padding: 0 16px; border: 0; border-radius: 12px; background: transparent; color: var(--aufg-frage-text); font: inherit; font-size: 19px; font-weight: 600; cursor: pointer; opacity: 0.8; }
.zurueck:hover { opacity: 1; background: var(--aufg-zweit-flaeche); }
.weiter { margin-left: auto; display: inline-flex; align-items: center; gap: 12px; height: 58px; padding: 0 24px 0 14px; border: 0; border-radius: 14px; font: inherit; font-size: 22px; font-weight: 700; cursor: not-allowed; color: var(--aufg-frage-text); background: var(--aufg-zweit-flaeche); opacity: 0.95; border: 2px solid var(--aufg-gold-rand); transition: background 0.25s, color 0.25s, opacity 0.25s; }
.weiter--frei { border-color: transparent; cursor: pointer; opacity: 1; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-gold-1), var(--aufg-gold-2)); box-shadow: 0 4px 0 var(--aufg-gold-kante); animation: bereit 0.4s ease-out; }
.ring { position: relative; flex: none; width: 38px; height: 38px; display: grid; place-items: center; }
.ring svg:first-child { position: absolute; inset: 0; width: 100%; height: 100%; }
.ring__bahn { fill: none; stroke: var(--aufg-gold-rand); stroke-opacity: 0.35; stroke-width: 4; }
.ring__fuell { fill: none; stroke: var(--aufg-gold-1); stroke-width: 4; stroke-linecap: round; }
.weiter--frei .ring__bahn { stroke: rgba(0, 0, 0, 0.18); }
.weiter--frei .ring__fuell { stroke: var(--aufg-knopf-text); }
.ring__zahl { position: relative; font-size: 17px; font-weight: 700; color: var(--aufg-gold-text); }
.ring__haken { position: relative; }

@keyframes karte-rein { from { opacity: 0; } }
@keyframes bereit { 0% { transform: scale(0.94); } 60% { transform: scale(1.04); } }

@media (max-width: 760px) {
  .erk h3 { font-size: 24px; }
  .erk__karte--merke { flex-direction: column; align-items: stretch; gap: 12px; }
  .erk__karte--merke:has(.erk__bild) .erk__text { flex: none; }
  .erk__karte--merke .erk__bild { align-self: center; }
  .erk__karte--merke .erk__text p { font-size: 19px; }
  .erk__karte { flex-direction: column; align-items: stretch; justify-content: center; gap: 14px; min-height: 340px; }
  .erk__karte--merke, .erk__karte:not(:has(.erk__bild)) { justify-content: flex-start; min-height: 0; }
  .erk__bild { align-self: center; }
  .erk__titel { font-size: 22px; }
  .nr { width: 30px; height: 30px; font-size: 17px; }
  .erk__text p { font-size: 21px; }
  .erk__text--merke { padding: 12px 14px; }
  .erk__text p.erk__kontrolle { font-size: 16px; }
  .weiter { height: 56px; font-size: 20px; flex: 1; justify-content: center; }
  .zurueck { height: 56px; }
}
/* Hochgeladenes Bild der Lehrperson */
.erk__foto { max-width: 100%; max-height: var(--bild-vorschau-hoehe); object-fit: contain; border-radius: var(--radius-klein); }
</style>
