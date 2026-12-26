<script setup lang="ts">
/* Erklärung zum Mitmachen für «Terme und Variablen», «Grundoperationen» und «Brüche»: erklärt genau die Aufgabe, die das Kind gerade gemacht hat.
   Jede Karte: etwas tun (antippen oder eintippen). Zwei Versuche: 1. Fehler = Tipp mit den Zahlen, 2. Fehler = die Lösung wird gezeigt.
   Die letzte Karte ist eine neue Aufgabe mit neuen Zahlen. */
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { istAlltag, istRechteck, istUmform, istWinkel, istFlaechen, istNegativ, istTeiler, istDezimal, istGleichung, istWurzel, istSprache, istStufe1, istStufe2, istStufe3, istStufe4, istStufe5, istStufe6, istStufe7, pruefeSpiel, spielBereit, spielLoesung, spielStart, type Aufgabe, type SpielMarke } from '../../api'
import { schluessel } from '../../api/erklaerungGrund1'
import { eingabeStimmt, erklaerungFuer, type ErkBild } from '../../api/erklaerungAufgabe'
import { hoelzchenMasse, hoelzchenPlaetze } from '../../api/hoelzchen'
import HoelzchenFigur from './HoelzchenFigur.vue'
import PlaettchenFigur from './PlaettchenFigur.vue'
import SchachtelBild from './SchachtelBild.vue'
import HoelzchenFolge from './HoelzchenFolge.vue'
import PlaettchenFolge from './PlaettchenFolge.vue'
import ZahlenReihe from './ZahlenReihe.vue'
import HoelzchenStrahl from './HoelzchenStrahl.vue'
import GrundErkBild from './GrundErkBild.vue'
import GrundErkBild2 from './GrundErkBild2.vue'
import GrundErkBild3 from './GrundErkBild3.vue'
import GrundErkBild4 from './GrundErkBild4.vue'
import GrundErkBild5 from './GrundErkBild5.vue'
import GrundErkBild6 from './GrundErkBild6.vue'
import GrundErkBild7 from './GrundErkBild7.vue'
import BruchErkBild from './BruchErkBild.vue'
import KopfErkBild from './KopfErkBild.vue'
import HeftErkBild from './HeftErkBild.vue'
import BruchFeldEingabe from './BruchFeldEingabe.vue'
import BruchEingabe from './BruchEingabe.vue'
import { istBruchTerm } from '../../api/bruchTerm'
import BruchText from './BruchText.vue'
import GrundSpiel from './GrundSpiel.vue'
import GrundSpiel2 from './GrundSpiel2.vue'
import GrundSpiel3 from './GrundSpiel3.vue'
import GrundSpiel4 from './GrundSpiel4.vue'
import GrundSpiel5 from './GrundSpiel5.vue'
import GrundSpiel6 from './GrundSpiel6.vue'
import GrundSpiel7 from './GrundSpiel7.vue'
import { tausender } from '../../api/zahlAnzeige'
import RechteckSpiel from './RechteckSpiel.vue'
import UmformSpiel from './UmformSpiel.vue'
import SpracheSpiel from './SpracheSpiel.vue'
import WortprobeBild from './WortprobeBild.vue'
import BausteinBild from './BausteinBild.vue'
import FamilieBild from './FamilieBild.vue'
import BedeutungBild from './BedeutungBild.vue'
import OrdnenBild from './OrdnenBild.vue'
import ZweiBild from './ZweiBild.vue'
import GliederBild from './GliederBild.vue'
import AufzaehlungBild from './AufzaehlungBild.vue'
import TeilsatzBild from './TeilsatzBild.vue'
import WortBauBild from './WortBauBild.vue'
import WortteileBild from './WortteileBild.vue'
import SatzErkBild from './SatzErkBild.vue'
import WinkelSpiel from './WinkelSpiel.vue'
import FlaechenSpiel from './FlaechenSpiel.vue'
import FlaechenBild from './FlaechenBild.vue'
import WurzelSpiel from './WurzelSpiel.vue'
import WurzelBild from './WurzelBild.vue'
import GleichungSpiel from './GleichungSpiel.vue'
import GleichungBild from './GleichungBild.vue'
import DezimalSpiel from './DezimalSpiel.vue'
import DezimalBild from './DezimalBild.vue'
import TeilerSpiel from './TeilerSpiel.vue'
import TeilerBild from './TeilerBild.vue'
import NegativSpiel from './NegativSpiel.vue'
import NegativBild from './NegativBild.vue'
import VorzeichenKnopf from './VorzeichenKnopf.vue'
import AlltagSpiel from './AlltagSpiel.vue'
import RechteckErklaerungBild from './RechteckErklaerungBild.vue'
import UmformErklaerungBild from './UmformErklaerungBild.vue'
import AlltagErklaerungBild from './AlltagErklaerungBild.vue'

const props = defineProps<{ aufgabe: Aufgabe }>()
const HOCHZAHL = 'Eine Hochzahl tippst du mit ^, zum Beispiel x^2 für x².'
const emit = defineEmits<{ fertig: [] }>()

const ablauf = computed(() => erklaerungFuer(props.aufgabe))
const karten = computed(() => ablauf.value?.karten ?? [])
const nr = ref(0)
const karte = computed(() => karten.value[nr.value])
const letzte = computed(() => nr.value === karten.value.length - 1)

type Stand = { eingabe: string; fehler: number; ausgang: 'offen' | 'richtig' | 'loesung'; getippt: number[]; meldung: string; ein: string[]; marken: SpielMarke[]; tipp: string }
const stand = reactive<Stand[]>([])
function neuerStand(): Stand { return { eingabe: '', fehler: 0, ausgang: 'offen', getippt: [], meldung: '', ein: [], marken: [], tipp: '' } }
karten.value.forEach((k) => stand.push({ ...neuerStand(), ein: k.spiel ? spielStart(k.spiel) : [] }))
const jetzt = computed(() => stand[nr.value])

/* ---------- Antippen der neuen Hölzchen (nur Karte «Was kommt dazu?») ---------- */
const neuIndizes = computed(() => {
  const t = karte.value?.tippen
  if (!t) return [] as number[]
  return hoelzchenPlaetze(t.form, t.von + 1).map((p, i) => ({ p, i })).filter((e) => e.p.fig === t.von + 1).map((e) => e.i)
})
/* Neuer Rand eines Quadrats: Im grösseren Quadrat (Seite m+1) sind die oberste Reihe und die rechte Spalte neu */
const randAnzahl = computed(() => (karte.value?.tippenRand ? 2 * karte.value.tippenRand + 1 : 0))
function randTippen(i: number) {
  const m = karte.value?.tippenRand
  if (!m || tippenFertig.value || jetzt.value.getippt.includes(i)) return
  if (Math.floor(i / (m + 1)) !== m && i % (m + 1) !== m) { jetzt.value.meldung = 'Dieses Plättchen war schon im kleinen Quadrat.'; return }
  jetzt.value.meldung = ''
  jetzt.value.getippt = [...jetzt.value.getippt, i]
}
const braucht = computed(() => (karte.value?.tippen ? neuIndizes.value.length : randAnzahl.value))
const tippenFertig = computed(() => jetzt.value.getippt.length >= braucht.value)
const falschNr = ref(-1)
function tippen(i: number, fig: number, wisch = false) {
  const t = karte.value?.tippen
  if (!t || tippenFertig.value) return
  if (fig !== t.von + 1) {
    if (wisch) return
    jetzt.value.meldung = `Dieses Hölzchen liegt schon in Figur ${t.von}.`
    falschNr.value = -1
    nextTick(() => { falschNr.value = i })
    setTimeout(() => { if (falschNr.value === i) falschNr.value = -1 }, 700)
    return
  }
  if (jetzt.value.getippt.includes(i)) return
  jetzt.value.meldung = ''
  jetzt.value.getippt = [...jetzt.value.getippt, i]
}

/* ---------- Eingabe ---------- */
const eingabeFeld = ref<HTMLInputElement | null>(null)
const wackeln = ref(false)
/** Grosse Zahlen mit Apostroph */
const schoen = (x: string) => (/^\d{4,}$/.test(x.trim()) ? tausender(Number(x)) : x.trim().replace(/^[-–](?=\d+$)/, '−'))
function pruefen() {
  const k = karte.value
  const s = jetzt.value
  if (!k || s.ausgang !== 'offen' || s.eingabe.trim() === '') return
  if (eingabeStimmt(k, s.eingabe)) { s.ausgang = 'richtig'; if (k.art === 'zahl') s.eingabe = schoen(s.eingabe); return }
  s.tipp = k.tippZu?.(s.eingabe) ?? k.tipp
  s.fehler += 1
  if (s.fehler >= 2) { s.ausgang = 'loesung'; s.eingabe = schoen(k.richtig); if (k.bild?.art === 'bruch') s.getippt = bruchLoesung(k.richtig, k.bild.b.nurAnzahl, k.bild.b.malen ? k.bild.b.figuren[0].k : 0); return }
  wackeln.value = false
  nextTick(() => { wackeln.value = true; eingabeFeld.value?.focus() })
}
/* Teile im Bild antippen (Karten, Zahlen am Rand): nochmals antippen nimmt sie wieder weg */
function teilTippen(i: number) {
  const s = jetzt.value
  if (karte.value?.art !== 'mehr' || s.ausgang !== 'offen') return
  const b = karte.value.bild
  /* In der Liste und bei den Ziffernkarten ist genau eine gesucht: Die neue ersetzt die alte */
  if (b?.art === 'heft' || b?.art === 'grund2' || b?.art === 'grund4' || (b?.art === 'grund5' && b.g.art !== 'kasse') || (b?.art === 'grund6' && b.g.art === 'symbole') || (b?.art === 'grund3' && b.g.art === 'legen')) s.getippt = [i]
  else s.getippt = s.getippt.includes(i) ? s.getippt.filter((x) => x !== i) : [...s.getippt, i]
  s.eingabe = schluessel(s.getippt)
}
/* Brüche: Teile zählen (jedes bekommt seine Nummer), Bilder oder eine Zahl im Bruch antippen */
const bruchLoesung = (richtig: string, anzahl?: number, ab = 0) => (anzahl && anzahl > 0 ? Array.from({ length: anzahl }, (_, i) => i + ab) : /^[\d,]+$/.test(richtig) ? richtig.split(',').map(Number) : [])
function bruchSetzen(i: number, an: boolean) {
  const s = jetzt.value
  const b = karte.value?.bild
  if (b?.art !== 'bruch' || s.ausgang !== 'offen') return
  s.getippt = an ? [...(b.b.einzeln ? [] : s.getippt.filter((x) => x !== i)), i] : s.getippt.filter((x) => x !== i)
  s.eingabe = !s.getippt.length ? '' : b.b.nurAnzahl ? String(s.getippt.length) : schluessel(s.getippt)
}
const bruchBereit = computed(() => { const f = karte.value?.bruchFeld; const [z, n] = (jetzt.value?.eingabe ?? '').split('|'); return !!f && !!n && (f.z === 'leer' || !!z) })
/* Das Spiel der Aufgabe selbst: gleiche Prüfung wie auf der Aufgabenseite */
const spielFertig = computed(() => !!karte.value?.spiel && spielBereit(karte.value.spiel, jetzt.value.ein))
function spielAendern(ein: string[]) { jetzt.value.ein = ein; jetzt.value.marken = [] }
function spielPruefen() {
  const k = karte.value
  const s = jetzt.value
  if (!k?.spiel || s.ausgang !== 'offen' || !spielFertig.value) return
  const p = pruefeSpiel(k.spiel, s.ein)
  s.marken = p.marken
  if (p.richtig) { s.ausgang = 'richtig'; return }
  s.fehler += 1
  s.tipp = istAlltag(k.spiel) || istUmform(k.spiel) || istRechteck(k.spiel) ? p.rueck : k.tipp || p.rueck
  if (s.fehler < 2) return
  s.ausgang = 'loesung'
  const vorher = s.ein
  s.ein = spielLoesung(k.spiel)
  s.marken = s.ein.map((x, i): SpielMarke => (istAlltag(k.spiel!) || istUmform(k.spiel!) || istRechteck(k.spiel!) || (x && x !== vorher[i]) ? 'loesung' : ''))
}
function weiter() {
  if (letzte.value) { emit('fertig'); return }
  nr.value += 1
  nextTick(() => eingabeFeld.value?.focus())
}
/* Kurze Antworten der Grundoperationen stehen nebeneinander */
const kurzeWahl = computed(() => ['grund', 'grund2', 'grund3', 'grund4', 'grund5', 'grund6', 'grund7', 'bruch', 'heft', 'flaechen', 'negativ', 'teiler', 'dezimal', 'gleichung', 'wurzel', 'wortprobe', 'wortteile', 'wortbau', 'bausteine', 'familie', 'bedeutung', 'dach', 'treppe', 'merkmale', 'zweige', 'zweisatz', 'wende', 'decke', 'glieder', 'teilsaetze', 'aufzaehlung', 'satz', 'umdrehen', 'bruecke', 'zusammen', 'tausch', 'ohne'].includes(karte.value?.bild?.art ?? 'ohne') && !!karte.value?.wahl?.every((w) => w.length <= (karte.value?.bild?.art === 'negativ' && karte.value.wahl!.length > 2 ? 7 : ['dezimal', 'wurzel'].includes(karte.value?.bild?.art ?? '') ? 11 : karte.value?.bild?.art === 'gleichung' ? 14 : 10) && (karte.value?.bild?.art !== 'aufzaehlung' || w.split(' ').every((t) => t.length <= 8))))
const fertigeKarte = computed(() => jetzt.value?.ausgang !== 'offen')
function waehlen(w: string) {
  if (jetzt.value.ausgang !== 'offen') return
  jetzt.value.eingabe = w
  pruefen()
}
/* Nach der Lösung leuchtet der neue Rand auf */
const randLoesung = computed(() => {
  const m = karte.value?.tippenRand
  if (!m || jetzt.value.ausgang === 'offen') return undefined
  return Array.from({ length: (m + 1) * (m + 1) }, (_, i) => i).filter((i) => Math.floor(i / (m + 1)) === m || i % (m + 1) === m)
})
/* Stifte fliegen kurz nach dem Erscheinen der Karte in die Schachteln */
const verteilt = ref(false)
function stifteStarten() { verteilt.value = false; setTimeout(() => { verteilt.value = true }, 450) }
watch(nr, stifteStarten)
/* Term: wächst Stück für Stück (zuerst «2n», dann «+1») */
const termTeile = computed(() => {
  const k = karte.value
  if (!k || k.art !== 'term' || istBruchTerm(k.richtig)) return [] as string[]
  const m = k.richtig.match(/^([^+−]+)(.*)$/)
  return m && m[2] ? [m[1], m[2]] : [k.richtig]
})
const strahl = computed(() => {
  const b = bild.value
  if (!b || b.art !== 'strahl') return null
  const fertig = jetzt.value.ausgang !== 'offen'
  return { von: b.von, schritt: b.schritt, vonFigur: b.vonFigur, anzahl: b.anzahl, ...(fertig ? {} : { verdeckt: 'wert' as const }), kurz: b.anzahl > 3 }
})
/* Das Fenster wird nie niedriger als die höchste Karte bisher: kein Hüpfen beim Weiterklicken (auf dem Computer reserviert CSS schon die übliche Höhe) */
const wurzel = ref<HTMLElement | null>(null)
const mindesthoehe = ref(0)
let beobachter: ResizeObserver | null = null
onMounted(() => {
  eingabeFeld.value?.focus(); stifteStarten()
  if (wurzel.value && typeof ResizeObserver !== 'undefined') {
    beobachter = new ResizeObserver(() => { const h = wurzel.value?.offsetHeight ?? 0; if (h > mindesthoehe.value) mindesthoehe.value = h })
    beobachter.observe(wurzel.value)
  }
})
onBeforeUnmount(() => beobachter?.disconnect())

/* ---------- Bilder ---------- */
const breiteFenster = ref(typeof window !== 'undefined' ? window.innerWidth : 700)
if (typeof window !== 'undefined') window.addEventListener('resize', () => { breiteFenster.value = window.innerWidth })
const platz = computed(() => Math.min(560, breiteFenster.value - 96))
/* Auf dem Handy stehen die Figuren untereinander, damit sie gross genug zum Antippen sind */
const gestapelt = computed(() => breiteFenster.value < 600)
function figurBreiten(b: Extract<ErkBild, { art: 'figuren' }>): number[] {
  const m = b.figuren.map((f) => hoelzchenMasse(b.form, f))
  const w = m.map((x) => x.b * 64 + 36)
  const h = m.map((x) => x.h * 64 + 36)
  if (gestapelt.value) {
    const sk = Math.min(1.6, platz.value / Math.max(...w), 104 / Math.max(...h))
    return w.map((x) => Math.round(x * sk))
  }
  const sk = Math.min(1.6, (platz.value - 24 * (w.length - 1)) / w.reduce((a, c) => a + c, 0), 160 / Math.max(...h))
  return w.map((x) => Math.round(x * sk))
}
const bild = computed(() => karte.value?.bild ?? null)
const figuren = computed(() => (bild.value?.art === 'figuren' ? bild.value : null))
const breiten = computed(() => (figuren.value ? figurBreiten(figuren.value) : []))
</script>

<template>
  <div v-if="ablauf && karte" ref="wurzel" class="ae" :style="{ minHeight: mindesthoehe ? `${mindesthoehe}px` : undefined }" role="group" aria-label="Erklärung">
    <header class="ae__kopf">
      <ol class="ae__punkte" aria-hidden="true">
        <li v-for="i in karten.length" :key="i" class="ae__punkt" :class="{ 'ae__punkt--jetzt': i - 1 === nr, 'ae__punkt--fertig': i - 1 < nr }" />
      </ol>
      <p class="ae__etikett">{{ karte.neu ? 'Jetzt du' : `Schritt ${nr + 1} von ${karten.length - 1}` }}</p>
      <h3 class="ae__titel">{{ karte.titel }}</h3>
    </header>

    <div class="ae__karte" :key="nr">
      <p class="st-auftrag--karte ae__auftrag"><BruchText :text="karte.auftrag" /></p>

      <UmformErklaerungBild v-if="bild?.art === 'umform'" :bild="bild.u" :vorher="karten[nr - 1]?.bild ?? null" :fertig="jetzt.ausgang !== 'offen'" />
      <RechteckErklaerungBild v-else-if="bild?.art === 'recht'" :bild="bild.r" :fertig="jetzt.ausgang !== 'offen'" />
      <AlltagErklaerungBild v-else-if="bild && (bild.art === 'zettel' || bild.art === 'turm' || bild.art === 'maschine' || bild.art === 'balken')" :bild="bild" :vorher="karten[nr - 1]?.bild ?? null" :fertig="jetzt.ausgang !== 'offen'" />
      <div v-else-if="bild" class="ae__bild st-bild">
        <ul v-if="figuren" class="ae__figuren" :class="{ 'ae__figuren--stapel': gestapelt }" :aria-label="`Figur ${figuren.figuren.join(' und Figur ')}`">
          <li v-for="(f, i) in figuren.figuren" :key="f" class="ae__figur" :style="{ animationDelay: `${i * 0.25}s` }">
            <HoelzchenFigur
              :form="figuren.form" :figur="f" :breite="breiten[i]"
              :neu-fig="karte.tippen ? undefined : figuren.neu" :animiert="!karte.tippen && figuren.neu === f"
              :tippbar="!!karte.tippen && i === 1 && !tippenFertig"
              :getippt="karte.tippen && i === 1 ? jetzt.getippt : undefined"
              :falsch-nr="karte.tippen && i === 1 ? falschNr : undefined"
              @tippen="tippen"
            />
            <span class="ae__figurname">Figur {{ f }}</span>
          </li>
        </ul>
        <ul v-else-if="bild.art === 'quadrat'" class="ae__quadrate">
          <li v-for="(q, i) in bild.seiten" :key="q" class="ae__figur ae__quadrat" :style="{ animationDelay: `${i * 0.25}s`, flexGrow: q, maxWidth: `${q * 30 + 20}px` }">
            <PlaettchenFigur
              :p="{ s: 0, k: q }" :n="q" einfarbig ein :loesung="karte.tippenRand && i === 1 ? randLoesung : undefined"
              :tippbar="!!karte.tippenRand && i === 1 && !tippenFertig"
              :markiert="karte.tippenRand && i === 1 ? jetzt.getippt : undefined"
              @tippen="randTippen"
            />
          </li>
        </ul>
        <HoelzchenFolge v-else-if="bild.art === 'hfolge'" :folge="bild.folge" :ohne-gesucht="bild.ohneGesucht" class="ae__folge" />
        <PlaettchenFolge v-else-if="bild.art === 'pfolge'" :folge="bild.folge" class="ae__folge" />
        <div v-else-if="bild.art === 'reihe'" class="ae__folge"><ZahlenReihe :zahlen="bild.zahlen" :luecke="bild.luecke" :sprung="bild.sprung" :geloest="jetzt.ausgang !== 'offen'" /></div>
        <ul v-else-if="bild.art === 'zahlen'" class="ae__zahlen">
          <template v-for="(z, i) in bild.zahlen" :key="i">
            <li v-if="bild.pille && i > 0" class="ae__pille" :style="{ animationDelay: `${(i - 1) * 0.35 + 0.3}s` }" aria-hidden="true">{{ bild.pille }}</li>
            <li class="ae__zahl" :style="{ animationDelay: `${i * 0.35}s` }">
              <span class="ae__zahlwert">{{ z ?? '?' }}</span>
              <span class="ae__figurname">{{ bild.namen?.[i] ?? `Figur ${(bild.ersteFigur ?? 1) + i}` }}</span>
            </li>
          </template>
        </ul>
        <HoelzchenStrahl v-else-if="strahl" :key="`${nr}-${jetzt.ausgang === 'offen'}`" :strahl="strahl" class="ae__strahl" />
        <GrundErkBild v-else-if="bild.art === 'grund'" :bild="bild.g" :fertig="fertigeKarte" :getippt="jetzt.getippt" @tippen="teilTippen" />
        <GrundErkBild2 v-else-if="bild.art === 'grund2'" :bild="bild.g" :fertig="fertigeKarte" :getippt="jetzt.getippt" @tippen="teilTippen" />
        <GrundErkBild3 v-else-if="bild.art === 'grund3'" :bild="bild.g" :fertig="fertigeKarte" :getippt="jetzt.getippt" @tippen="teilTippen" />
        <GrundErkBild4 v-else-if="bild.art === 'grund4'" :bild="bild.g" :fertig="fertigeKarte" :getippt="jetzt.getippt" @tippen="teilTippen" />
        <GrundErkBild5 v-else-if="bild.art === 'grund5'" :bild="bild.g" :fertig="fertigeKarte" :getippt="jetzt.getippt" @tippen="teilTippen" />
        <GrundErkBild6 v-else-if="bild.art === 'grund6'" :bild="bild.g" :fertig="fertigeKarte" :getippt="jetzt.getippt" @tippen="teilTippen" />
        <GrundErkBild7 v-else-if="bild.art === 'grund7'" :bild="bild.g" :fertig="fertigeKarte" :getippt="jetzt.getippt" @tippen="teilTippen" />
        <BruchErkBild v-else-if="bild.art === 'bruch'" :bild="bild.b" :fertig="fertigeKarte" :getippt="jetzt.getippt" :gewaehlt="jetzt.eingabe" @tippen="(i) => bruchSetzen(i, !jetzt.getippt.includes(i))" @setzen="bruchSetzen" @platz="(wo) => { jetzt.eingabe = wo }" />
        <WortprobeBild v-else-if="bild.art === 'wortprobe'" :bild="bild" :fertig="fertigeKarte" />
        <WortBauBild v-else-if="bild.art === 'wortbau'" :key="nr" :bild="bild" :fertig="fertigeKarte" />
        <FamilieBild v-else-if="bild.art === 'familie'" :key="nr" :bild="bild" :fertig="fertigeKarte" />
        <AufzaehlungBild v-else-if="bild.art === 'aufzaehlung'" :key="nr" :bild="bild" :fertig="fertigeKarte" />
        <TeilsatzBild v-else-if="bild.art === 'teilsaetze'" :key="nr" :bild="bild" :fertig="fertigeKarte" />
        <GliederBild v-else-if="bild.art === 'glieder'" :key="nr" :bild="bild" :fertig="fertigeKarte" />
        <ZweiBild v-else-if="bild.art === 'zweige' || bild.art === 'zweisatz' || bild.art === 'wende' || bild.art === 'decke'" :key="nr" :bild="bild" :fertig="fertigeKarte" />
        <OrdnenBild v-else-if="bild.art === 'dach' || bild.art === 'treppe' || bild.art === 'merkmale'" :key="nr" :bild="bild" :fertig="fertigeKarte" />
        <BedeutungBild v-else-if="bild.art === 'bedeutung'" :key="nr" :bild="bild" :fertig="fertigeKarte" />
        <BausteinBild v-else-if="bild.art === 'bausteine'" :key="nr" :bild="bild" :fertig="fertigeKarte" />
        <WortteileBild v-else-if="bild.art === 'wortteile'" :key="nr" :bild="bild" :fertig="fertigeKarte" />
        <SatzErkBild v-else-if="bild.art === 'satz' || bild.art === 'verbteilen' || bild.art === 'umdrehen' || bild.art === 'tausch' || bild.art === 'bruecke' || bild.art === 'bauplan' || bild.art === 'zusammen' || bild.art === 'zeitstrahl'" :key="nr" :bild="bild" :fertig="fertigeKarte" />
        <KopfErkBild v-else-if="bild.art === 'kopf'" :bild="bild.k" :fertig="fertigeKarte" />
        <WurzelBild v-else-if="bild.art === 'wurzel'" :key="nr" :bild="bild.p" :fertig="fertigeKarte" />
        <GleichungBild v-else-if="bild.art === 'gleichung'" :key="nr" :bild="bild.g" :fertig="fertigeKarte" />
        <DezimalBild v-else-if="bild.art === 'dezimal'" :key="nr" :bild="bild.d" :fertig="fertigeKarte" />
        <TeilerBild v-else-if="bild.art === 'teiler'" :key="nr" :bild="bild.t" :fertig="fertigeKarte" />
        <NegativBild v-else-if="bild.art === 'negativ'" :key="nr" :bild="bild.n" :fertig="fertigeKarte" />
        <FlaechenBild v-else-if="bild.art === 'flaechen'" :key="nr" :bild="bild.f" :fertig="fertigeKarte" />
        <HeftErkBild v-else-if="bild.art === 'heft'" :bild="bild.h" :fertig="fertigeKarte" :getippt="jetzt.getippt" @tippen="teilTippen" />
        <SchachtelBild
          v-else-if="bild.art === 'schachtel'" :anzahl="bild.anzahl" :stifte="bild.stifte" :lose="bild.lose" :schild="bild.schild" flug
          :offen="!bild.verteilen" :verteilen="!!bild.verteilen" :verteilt="verteilt" :reserviere="bild.lose ?? 0"
          :weg="jetzt.ausgang !== 'offen' ? (bild.weg ?? 0) : 0"
        />
      </div>

      <p v-if="karte.tippen || karte.tippenRand" class="st-meldung ae__zaehler" :class="{ 'ae__zaehler--weg': tippenFertig }" aria-live="polite">
        {{ karte.tippenRand ? 'Neue Plättchen' : 'Neue Hölzchen' }}: <strong>{{ jetzt.getippt.length }}</strong>
        <template v-if="jetzt.meldung"> · {{ jetzt.meldung }}</template>
      </p>

      <template v-if="karte.spiel">
        <AlltagSpiel v-if="istAlltag(karte.spiel)" :spiel="karte.spiel" :ein="jetzt.ein" :marken="jetzt.marken" :gesperrt="jetzt.ausgang !== 'offen'" @aendern="spielAendern" @pruefen="spielPruefen" />
        <RechteckSpiel v-else-if="istRechteck(karte.spiel)" :spiel="karte.spiel" :ein="jetzt.ein" :marken="jetzt.marken" :gesperrt="jetzt.ausgang !== 'offen'" @aendern="spielAendern" @pruefen="spielPruefen" />
        <UmformSpiel v-else-if="istUmform(karte.spiel)" :spiel="karte.spiel" :ein="jetzt.ein" :marken="jetzt.marken" :gesperrt="jetzt.ausgang !== 'offen'" @aendern="spielAendern" @pruefen="spielPruefen" />
        <SpracheSpiel v-else-if="istSprache(karte.spiel)" :key="nr" :spiel="karte.spiel" :ein="jetzt.ein" :marken="jetzt.marken" :gesperrt="jetzt.ausgang !== 'offen'" @aendern="spielAendern" @pruefen="spielPruefen" />
        <WinkelSpiel v-else-if="istWinkel(karte.spiel)" :key="nr" :spiel="karte.spiel" :ein="jetzt.ein" :marken="jetzt.marken" :gesperrt="jetzt.ausgang !== 'offen'" @aendern="spielAendern" @pruefen="spielPruefen" />
        <WurzelSpiel v-else-if="istWurzel(karte.spiel)" :key="nr" :spiel="karte.spiel" :ein="jetzt.ein" :marken="jetzt.marken" :gesperrt="jetzt.ausgang !== 'offen'" @aendern="spielAendern" @pruefen="spielPruefen" />
        <GleichungSpiel v-else-if="istGleichung(karte.spiel)" :key="nr" :spiel="karte.spiel" :ein="jetzt.ein" :marken="jetzt.marken" :gesperrt="jetzt.ausgang !== 'offen'" @aendern="spielAendern" @pruefen="spielPruefen" />
        <DezimalSpiel v-else-if="istDezimal(karte.spiel)" :key="nr" :spiel="karte.spiel" :ein="jetzt.ein" :marken="jetzt.marken" :gesperrt="jetzt.ausgang !== 'offen'" @aendern="spielAendern" @pruefen="spielPruefen" />
        <TeilerSpiel v-else-if="istTeiler(karte.spiel)" :key="nr" :spiel="karte.spiel" :ein="jetzt.ein" :marken="jetzt.marken" :gesperrt="jetzt.ausgang !== 'offen'" @aendern="spielAendern" @pruefen="spielPruefen" />
        <NegativSpiel v-else-if="istNegativ(karte.spiel)" :key="nr" :spiel="karte.spiel" :ein="jetzt.ein" :marken="jetzt.marken" :gesperrt="jetzt.ausgang !== 'offen'" @aendern="spielAendern" @pruefen="spielPruefen" />
        <FlaechenSpiel v-else-if="istFlaechen(karte.spiel)" :key="nr" :spiel="karte.spiel" :ein="jetzt.ein" :marken="jetzt.marken" :gesperrt="jetzt.ausgang !== 'offen'" @aendern="spielAendern" @pruefen="spielPruefen" />
        <GrundSpiel v-else-if="istStufe1(karte.spiel)" :spiel="karte.spiel" :ein="jetzt.ein" :marken="jetzt.marken" :gesperrt="jetzt.ausgang !== 'offen'" @aendern="spielAendern" @pruefen="spielPruefen" />
        <GrundSpiel2 v-else-if="istStufe2(karte.spiel)" :spiel="karte.spiel" :ein="jetzt.ein" :marken="jetzt.marken" :gesperrt="jetzt.ausgang !== 'offen'" :zusatz="karte.zusatz" @aendern="spielAendern" @pruefen="spielPruefen" />
        <GrundSpiel3 v-else-if="istStufe3(karte.spiel)" :spiel="karte.spiel" :ein="jetzt.ein" :marken="jetzt.marken" :gesperrt="jetzt.ausgang !== 'offen'" @aendern="spielAendern" @pruefen="spielPruefen" />
        <GrundSpiel4 v-else-if="istStufe4(karte.spiel)" :spiel="karte.spiel" :ein="jetzt.ein" :marken="jetzt.marken" :gesperrt="jetzt.ausgang !== 'offen'" @aendern="spielAendern" @pruefen="spielPruefen" />
        <GrundSpiel5 v-else-if="istStufe5(karte.spiel)" :spiel="karte.spiel" :ein="jetzt.ein" :marken="jetzt.marken" :gesperrt="jetzt.ausgang !== 'offen'" @aendern="spielAendern" @pruefen="spielPruefen" />
        <GrundSpiel6 v-else-if="istStufe6(karte.spiel)" :spiel="karte.spiel" :ein="jetzt.ein" :marken="jetzt.marken" :gesperrt="jetzt.ausgang !== 'offen'" @aendern="spielAendern" @pruefen="spielPruefen" />
        <GrundSpiel7 v-else-if="istStufe7(karte.spiel)" :spiel="karte.spiel" :ein="jetzt.ein" :marken="jetzt.marken" :gesperrt="jetzt.ausgang !== 'offen'" @aendern="spielAendern" @pruefen="spielPruefen" />
        <div v-if="jetzt.ausgang === 'offen' || !(istAlltag(karte.spiel) || istUmform(karte.spiel) || istRechteck(karte.spiel))" class="ae__frage"><button type="button" class="st-knopf" :class="{ 'ae__knopf--weg': jetzt.ausgang !== 'offen' }" :disabled="jetzt.ausgang !== 'offen' || !spielFertig" @click="spielPruefen">Prüfen</button></div>
      </template>
      <div v-else-if="karte.art === 'mehr'" class="ae__frage">
        <button type="button" class="st-knopf" :class="{ 'ae__knopf--weg': jetzt.ausgang !== 'offen' }" :disabled="jetzt.ausgang !== 'offen' || !(jetzt.getippt.length || jetzt.eingabe)" @click="pruefen">Prüfen</button>
      </div>
      <div v-else-if="karte.art === 'wahl'" class="ae__wahl" :class="{ 'ae__wahl--kurz': kurzeWahl }">
        <button
          v-for="w in karte.wahl" :key="w" type="button" class="st-knopf ae__antwort"
          :class="{ 'ae__antwort--richtig': jetzt.ausgang !== 'offen' && w === karte.richtig, 'ae__antwort--falsch': jetzt.eingabe === w && w !== karte.richtig }"
          :disabled="jetzt.ausgang !== 'offen'" @click="waehlen(w)"
        ><BruchText :text="w" /></button>
      </div>
      <div v-else-if="karte.art === 'bruch' && karte.bruchFeld" class="ae__frage">
        <BruchFeldEingabe :key="`f${nr}`" :feld="karte.bruchFeld" :wert="jetzt.eingabe" :gesperrt="fertigeKarte" :falsch="wackeln && jetzt.fehler > 0 && !fertigeKarte" @aendern="(w) => { jetzt.eingabe = w; wackeln = false }" @pruefen="bruchBereit && pruefen()" />
        <button v-if="!fertigeKarte" type="button" class="st-knopf" :disabled="!bruchBereit" @click="pruefen">Prüfen</button>
      </div>
      <div v-else-if="karte.art === 'term' && istBruchTerm(karte.richtig)" class="ae__frage">
        <span class="ae__name">{{ karte.label }}</span>
        <BruchEingabe :key="`t${nr}`" v-model="jetzt.eingabe" :buchstabe-im-nenner="/[a-z]/.test(karte.richtig.split('/')[1])" :gesperrt="jetzt.ausgang !== 'offen'" :falsch="wackeln && jetzt.fehler > 0 && jetzt.ausgang === 'offen'" @enter="pruefen" />
        <button v-if="jetzt.ausgang === 'offen'" type="button" class="st-knopf" :disabled="jetzt.eingabe.trim() === ''" @click="pruefen">Prüfen</button>
      </div>
      <div v-else class="ae__frage" :class="{ 'ae__frage--zu': !tippenFertig }" :aria-hidden="!tippenFertig">
        <label class="ae__name" :for="`ae-eingabe-${nr}`">{{ karte.label }}</label>
        <VorzeichenKnopf v-if="karte.bild?.art === 'negativ'" v-model="jetzt.eingabe" :gesperrt="jetzt.ausgang !== 'offen'" />
        <input
          :id="`ae-eingabe-${nr}`" ref="eingabeFeld" v-model="jetzt.eingabe" class="st-eingabe"
          :class="[karte.art === 'term' || (karte.art === 'zahl' && (karte.auch || karte.richtig.length > 4)) ? 'st-eingabe--breit' : '', karte.art === 'zahl' && karte.richtig.length > 7 ? 'st-eingabe--gross' : '', { 'st-eingabe--falsch': wackeln && jetzt.fehler > 0 && jetzt.ausgang === 'offen' }]"
          type="text" :inputmode="karte.art === 'zahl' && (karte.bild?.art === 'negativ' || !karte.richtig.startsWith('-')) ? karte.richtig.includes('.') ? 'decimal' : 'numeric' : 'text'" autocomplete="off" autocapitalize="off" spellcheck="false"
          :disabled="!tippenFertig || jetzt.ausgang !== 'offen'" :tabindex="tippenFertig ? 0 : -1" @keydown.enter="pruefen"
        />
        <button v-if="jetzt.ausgang === 'offen'" type="button" class="st-knopf" :disabled="!tippenFertig || jetzt.eingabe.trim() === ''" :tabindex="tippenFertig ? 0 : -1" @click="pruefen">Prüfen</button>
      </div>

      <p v-if="karte.art === 'term' && !istBruchTerm(karte.richtig) && /[²³⁴-⁹]/.test(karte.richtig) && jetzt.ausgang === 'offen'" class="ae__hinweis">{{ HOCHZAHL }}</p>

      <div class="ae__rueck" aria-live="polite">
        <p v-if="jetzt.ausgang === 'offen' && jetzt.fehler > 0" class="st-meldung st-meldung--tipp"><BruchText :text="jetzt.tipp" /></p>
        <p v-else-if="jetzt.ausgang === 'richtig'" class="st-meldung st-meldung--lob">
          <span v-if="termTeile.length" class="ae__term"><span v-for="(t, i) in termTeile" :key="i" class="ae__termteil" :style="{ animationDelay: `${i * 0.5}s` }">{{ t }}</span> </span><BruchText :text="karte.lob" />
        </p>
        <p v-else-if="jetzt.ausgang === 'loesung'" class="st-meldung st-meldung--hinweis">
          <span v-if="termTeile.length" class="ae__term"><span v-for="(t, i) in termTeile" :key="i" class="ae__termteil" :style="{ animationDelay: `${i * 0.5}s` }">{{ t }}</span> </span><BruchText :text="karte.loesung" />
        </p>
      </div>
    </div>

    <footer class="ae__fuss">
      <button type="button" class="st-knopf" :disabled="!fertigeKarte" @click="weiter">{{ letzte ? 'Fertig' : 'Weiter' }}</button>
    </footer>
  </div>
</template>

<style scoped>
.ae { display: flex; flex-direction: column; gap: 14px; width: 100%; max-width: 640px; margin: 0 auto; box-sizing: border-box; }
@media (min-width: 600px) { .ae { min-height: 580px; } }
.ae__kopf { display: flex; flex-direction: column; align-items: center; gap: 4px; text-align: center; }
.ae__punkte { display: flex; gap: 8px; list-style: none; margin: 0 0 4px; padding: 0; }
.ae__punkt { width: 12px; height: 12px; border-radius: 50%; border: 2px solid var(--aufg-chip-rand); transition: background 0.3s, border-color 0.3s; }
.ae__punkt--fertig { background: var(--aufg-richtig); border-color: var(--aufg-richtig); }
.ae__punkt--jetzt { background: var(--aufg-gold-1); border-color: var(--aufg-gold-1); }
.ae__etikett { margin: 0; font-size: 13px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: var(--aufg-hinweis-etikett); }
.ae__titel { margin: 0; font-size: 26px; line-height: 1.2; color: var(--aufg-frage-text); }
.ae__karte { display: flex; flex-direction: column; gap: 12px; animation: ae-rein 0.35s ease-out; }
.ae__auftrag { text-align: center; }
.ae__bild { display: flex; justify-content: center; align-items: flex-end; min-height: 120px; }
.ae__figuren { display: flex; gap: 24px; list-style: none; margin: 0; padding: 0; align-items: flex-end; justify-content: center; }
.ae__figur { display: flex; flex-direction: column; align-items: center; gap: 6px; }
.ae__quadrate { display: flex; justify-content: center; align-items: flex-end; gap: 24px; width: 100%; list-style: none; margin: 0; padding: 0; }
.ae__quadrat { flex: 1 1 0; min-width: 0; }
.ae__wahl { display: grid; gap: 10px; justify-items: stretch; width: 100%; max-width: 420px; margin: 0 auto; }
.ae__wahl--kurz { display: flex; flex-wrap: wrap; justify-content: center; }
.ae__wahl--kurz .ae__antwort { width: auto; }
.ae__knopf--weg { visibility: hidden; }
/* Gleicher Knopf wie bei den Aufgaben: ganz farbig */
.ae__antwort { width: 100%; height: auto; min-height: 52px; padding-block: 8px; line-height: 1.3; white-space: normal; --a1: var(--aufg-antwort-a-1); --a2: var(--aufg-antwort-a-2); --kante: var(--aufg-antwort-a-kante); color: var(--aufg-frage-text); background: linear-gradient(var(--stein-winkel), color-mix(in srgb, var(--a1) 40%, var(--a2)) 0 57%, var(--a2) 57.2%); border: 0; box-shadow: 0 4px 0 var(--kante); text-shadow: var(--stein-text-schatten); }
/* Gleiche Farben wie die Antworten A bis F der Aufgabe, nur ohne Buchstabe */
.ae__antwort:nth-child(2) { --a1: var(--aufg-antwort-b-1); --a2: var(--aufg-antwort-b-2); --kante: var(--aufg-antwort-b-kante); }
.ae__antwort:nth-child(3) { --a1: var(--aufg-antwort-c-1); --a2: var(--aufg-antwort-c-2); --kante: var(--aufg-antwort-c-kante); }
.ae__antwort:nth-child(4) { --a1: var(--aufg-antwort-d-1); --a2: var(--aufg-antwort-d-2); --kante: var(--aufg-antwort-d-kante); }
.ae__antwort:nth-child(5) { --a1: var(--aufg-antwort-e-licht); --a2: var(--aufg-antwort-e-2); --kante: var(--aufg-antwort-e-kante); }
.ae__antwort:nth-child(6) { --a1: var(--aufg-antwort-f-1); --a2: var(--aufg-antwort-f-2); --kante: var(--aufg-antwort-f-kante); }
.ae__antwort:not(:disabled):hover { filter: brightness(1.08); }
.ae__antwort--richtig:disabled { opacity: 1; filter: none; outline: 4px solid var(--aufg-richtig); }
.ae__antwort--falsch { outline: 3px solid var(--aufg-falsch); }
/* Die Plättchen fallen nacheinander herein; der neue Rand pulsiert, wenn er gelöst ist */
.ae__quadrat :deep(.pf__p--ein) { animation-name: ae-fall; }
.ae__quadrat :deep(.pf__p--loes) { animation: ae-puls 0.7s ease-in-out 2; }
@keyframes ae-fall { from { opacity: 0; transform: translateY(-18px); } }
@keyframes ae-puls { 50% { stroke-width: 7; } }
.ae__folge { width: 100%; }
.ae__hinweis { margin: 0; text-align: center; font-size: 15px; color: var(--aufg-text-klein); }
.ae__figurname { font-size: 15px; font-weight: 700; color: var(--aufg-text-klein); }
.ae__zahlen { display: flex; gap: 10px; list-style: none; margin: 0; padding: 0; justify-content: center; flex-wrap: wrap; }
.ae__zahl { display: flex; flex-direction: column; align-items: center; gap: 6px; }
.ae__zahlwert { display: flex; align-items: center; justify-content: center; min-width: 64px; height: 56px; padding: 0 10px; box-sizing: border-box; border-radius: 12px; font-size: 26px; font-weight: 800; color: var(--aufg-frage-text); background: linear-gradient(180deg, var(--aufg-antwort-a-1), var(--aufg-antwort-a-2)); box-shadow: 0 3px 0 var(--aufg-antwort-a-kante); }
.ae__zaehler { text-align: center; }
.ae__zaehler--weg { display: none; }
.ae__frage--zu { visibility: hidden; }
.ae__rueck { min-height: 76px; display: flex; flex-direction: column; justify-content: flex-start; }
.ae__rueck > p { margin: 0; }
.ae__frage { min-height: 56px; display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 10px; }
.ae__name { font-size: 21px; font-weight: 700; color: var(--aufg-gold-text); }
.ae__fuss { display: flex; justify-content: center; min-height: 56px; }
.ae__figuren--stapel { flex-direction: column; align-items: center; gap: 10px; }
@media (min-width: 601px) { .ae__rueck { min-height: 100px; } }
@media (max-width: 600px) { .ae__titel { font-size: 22px; } }
@keyframes ae-rein { from { opacity: 0; transform: translateY(8px); } }
.ae__figur, .ae__zahl, .ae__pille { animation: ae-rein 0.45s ease-out both; }
.ae__pille { align-self: flex-start; margin-top: 8px; padding: 6px 12px; border-radius: 12px; font-size: 20px; font-weight: 800; color: var(--aufg-aufstieg-zahl); background: var(--aufg-gold-flaeche); box-shadow: 0 3px 0 var(--aufg-gold-kante); }
.ae__zahlen { align-items: flex-start; }
.ae__strahl { max-width: 100%; }
.ae__strahl :deep(.strahl__bogen), .ae__strahl :deep(.strahl__sprung) { animation: ae-rein 0.5s ease-out both; }
.ae__strahl :deep(g:nth-of-type(2) .strahl__bogen), .ae__strahl :deep(g:nth-of-type(2) .strahl__sprung) { animation-delay: 0.4s; }
.ae__strahl :deep(g:nth-of-type(3) .strahl__bogen), .ae__strahl :deep(g:nth-of-type(3) .strahl__sprung) { animation-delay: 0.8s; }
.ae__strahl :deep(g:nth-of-type(n+4) .strahl__bogen), .ae__strahl :deep(g:nth-of-type(n+4) .strahl__sprung) { animation-delay: 1.2s; }
.ae__term { display: inline-flex; margin-right: 8px; font-size: 24px; font-weight: 800; color: var(--aufg-gold-text); }
.ae__termteil { display: inline-block; animation: ae-rein 0.45s ease-out both; }
@media (prefers-reduced-motion: reduce) {
  .ae__quadrat :deep(.pf__p), .ae__karte, .ae__figur, .ae__zahl, .ae__pille, .ae__termteil, .ae__strahl :deep(*) { animation: none !important; }
}
</style>
