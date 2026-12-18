<script setup lang="ts">
/* Station «Rückwärts denken»: Aus der Plättchenzahl die Figurnummer finden. Danach führt ein Rechenweg zum Mitmachen
   (Startstück abziehen, in Gruppen teilen). Zwei Versuche pro Frage: 1. Fehler = Tipp, 2. Fehler = Lösung. */
import { computed, nextTick, onBeforeUnmount, ref } from 'vue'
import type { Rueckwaerts } from '../../api/lernenL1'
import { standLesen, standMelden, type StandDaten } from '../../composables/stationStand'
import PlaettchenFigur from './PlaettchenFigur.vue'
import StationFortschritt from './StationFortschritt.vue'
import { useEinstieg } from './einstieg'

const props = defineProps<{ daten: Rueckwaerts; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const z = <T,>(n: string, v: T) => standLesen(props.start, n, v)

const st = computed(() => ({ s: props.daten.s, k: props.daten.k }))
const rede = ref(z('rede', 1))
const { saetze, sichtbar, weiterSatz } = useEinstieg(() => props.daten.rede, rede)
const hinweiseBenutzt = ref(z('hinweiseBenutzt', 0))
const zeiten: number[] = []
onBeforeUnmount(() => zeiten.forEach((t) => window.clearTimeout(t)))

const qNr = ref(z('qNr', 0))
const qAusgang = ref<('offen' | 'richtig' | 'loesung')[]>(z('qAusgang', props.daten.fragen.map(() => 'offen' as const)))
const qGegeben = ref<string[]>(z('qGegeben', props.daten.fragen.map(() => '')))
const eingabe = ref(z('eingabe', ''))
const auswahl = ref<number | null>(z<number | null>('auswahl', null))
const qVersuch = ref(z('qVersuch', 0))
const qTipp = ref(z('qTipp', ''))
const qHinweis = ref(z('qHinweis', 0))
const wackeln = ref(false)
const feld = ref<HTMLInputElement | null>(null)
const fertigGemeldet = ref(false)
const frage = computed(() => props.daten.fragen[qNr.value])
const alleFragen = computed(() => qNr.value >= props.daten.fragen.length)
const norm = (s: string) => s.trim().replace(',', '.').replace(/\s+/g, '')

/* Das Bild «Startstück + Gruppen» erscheint nach der ersten Antwort; das Startstück wird beim Abziehen ausgegraut,
   die Gruppen werden beim Teilen nacheinander durchgezählt */
const beantwortet = (i: number) => qAusgang.value[i] !== 'offen'
const bildDa = computed(() => beantwortet(0))
const abgezogen = computed(() => props.daten.fragen.some((f, i) => f.effekt === 'abziehen' && beantwortet(i)))
const gezaehlt = computed(() => props.daten.fragen.some((f, i) => f.effekt === 'gruppen' && beantwortet(i)))

function eintippen(e: Event) {
  const el = e.target as HTMLInputElement
  el.value = el.value.replace(/[^0-9.,]/g, '').slice(0, 4)
  eingabe.value = el.value
  qTipp.value = ''
}
function waehleAntwort(i: number) {
  if (beantwortet(qNr.value)) return
  auswahl.value = i
  qTipp.value = ''
}
function hinweisFrage() {
  if (qHinweis.value < (frage.value?.hinweise.length ?? 0)) { qHinweis.value += 1; hinweiseBenutzt.value += 1; qTipp.value = '' }
}
const kannPruefen = computed(() => (frage.value?.art === 'wahl' ? auswahl.value !== null : eingabe.value.trim() !== ''))
function pruefenFrage() {
  const f = frage.value
  if (!f || !kannPruefen.value || rede.value < 2) return
  const gegeben = f.art === 'wahl' ? String(auswahl.value) : eingabe.value
  qGegeben.value[qNr.value] = f.art === 'wahl' ? (f.optionen?.[auswahl.value ?? 0] ?? '') : eingabe.value.trim()
  if (norm(gegeben) === String(f.richtig)) { qAusgang.value[qNr.value] = 'richtig'; weiterFrage(f.effekt ? 1800 : 1000); return }
  qVersuch.value += 1
  wackeln.value = false
  requestAnimationFrame(() => { wackeln.value = true; window.setTimeout(() => { wackeln.value = false }, 500) })
  if (qVersuch.value >= 2) { qAusgang.value[qNr.value] = 'loesung'; weiterFrage(f.effekt ? 2800 : 2400); return }
  qTipp.value = f.fehler.find((x) => norm(x.antwort) === norm(gegeben))?.text ?? f.tipp
}
function weiterFrage(ms: number) {
  zeiten.push(window.setTimeout(() => {
    qNr.value += 1
    eingabe.value = ''
    auswahl.value = null
    qVersuch.value = 0
    qTipp.value = ''
    qHinweis.value = 0
    if (qNr.value >= props.daten.fragen.length) {
      if (!fertigGemeldet.value) { fertigGemeldet.value = true; emit('fertig', qAusgang.value.every((a) => a === 'richtig'), hinweiseBenutzt.value) }
    } else nextTick(() => feld.value?.focus())
  }, ms))
}

/** Eine Frage, die vor dem Schliessen schon beantwortet war, gilt als erledigt: es geht bei der nächsten weiter */
if (props.start) {
  if (qNr.value < props.daten.fragen.length && qAusgang.value[qNr.value] !== 'offen') { qNr.value += 1; eingabe.value = ''; auswahl.value = null; qVersuch.value = 0; qTipp.value = ''; qHinweis.value = 0 }
  if (qNr.value >= props.daten.fragen.length) {
    fertigGemeldet.value = true
    nextTick(() => emit('fertig', qAusgang.value.every((a) => a === 'richtig'), hinweiseBenutzt.value))
  }
}
standMelden(() => ({ rede: rede.value, hinweiseBenutzt: hinweiseBenutzt.value, qNr: qNr.value, qAusgang: qAusgang.value, qGegeben: qGegeben.value, eingabe: eingabe.value, auswahl: auswahl.value, qVersuch: qVersuch.value, qTipp: qTipp.value, qHinweis: qHinweis.value }), (s) => emit('stand', s))

/** Für die Lehrperson: trägt die richtige Antwort ein (Prüfen drückt sie selbst) */
function richtigEinsetzen() {
  if (rede.value < 2) { rede.value = 2; return }
  const f = frage.value
  if (!f) return
  if (f.art === 'wahl') auswahl.value = f.richtig
  else eingabe.value = String(f.richtig)
  qTipp.value = ''
}
defineExpose({ richtigEinsetzen })
</script>

<template>
  <div class="st rs">
    <div class="st-rede" aria-live="polite">
      <p v-for="(t, k) in saetze" :key="k" :class="{ 'st-spaeter': !sichtbar(k) }">{{ t }}</p>
    </div>
    <section class="st-bild rs__kasten rs__vorn" :aria-label="daten.bildText">
      <div v-for="m in [1, 2, 3]" :key="m" class="rs__fig">
        <div class="rs__name">Figur {{ m }}</div>
        <PlaettchenFigur :p="st" :n="m" :platz-n="3" klein />
      </div>
    </section>
    <button v-if="rede < 2" type="button" class="st-knopf" @click="weiterSatz">Weiter</button>

    <template v-if="rede >= 2">

      <section class="st-bild rs__kasten rs__bild" :class="{ 'rs__bild--da': bildDa }" aria-label="Startstück und Gruppen">
        <p class="rs__bildtext">{{ bildDa ? `Figur ${daten.n} besteht aus dem Startstück und ${daten.n} Gruppen:` : 'Hier erscheint gleich ein Bild zur Figur.' }}</p>
        <div class="rs__boxen" aria-hidden="true">
          <div class="rs__box rs__box--start" :class="{ 'rs__box--weg': abgezogen }">{{ daten.s }}</div>
          <div v-for="i in daten.n" :key="i" class="rs__box rs__box--gruppe" :class="{ 'rs__box--gezaehlt': gezaehlt }" :style="{ animationDelay: `${i * 90}ms` }">
            <span class="rs__nr">{{ gezaehlt ? i : '' }}</span>{{ daten.k }}
          </div>
        </div>
      </section>

      <section v-for="(f, i) in daten.fragen" v-show="i <= qNr" :key="i" class="st-aufgabe" :class="{ 'st-aufgabe--aktiv': i === qNr, 'st-aufgabe--fertig': !(i === qNr), 'st-aufgabe--loesung': qAusgang[i] === 'loesung' }">
        <p v-if="i === qNr" class="st-auftrag st-auftrag--karte">{{ daten.auftrag }}</p>
        <p class="st-satz">{{ f.text }}</p>
        <p v-if="qAusgang[i] === 'richtig'" class="rs__antwort">{{ qGegeben[i] }} ✓</p>
        <p v-else-if="qAusgang[i] === 'loesung'" class="rs__antwort">Richtig ist: <b>{{ f.art === 'wahl' ? f.optionen?.[f.richtig] : f.richtig }}</b></p>
        <form v-else-if="i === qNr" class="rs__eingabe" @submit.prevent="pruefenFrage">
          <div v-if="f.art === 'wahl'" class="rs__optionen" role="radiogroup">
            <button v-for="(o, j) in f.optionen" :key="j" type="button" class="rs__option" :class="{ 'rs__option--an': auswahl === j }" role="radio" :aria-checked="auswahl === j" @click="waehleAntwort(j)">{{ o }}</button>
          </div>
          <template v-else>
            <label class="rs__etikett" :for="`rs-${i}`">{{ f.etikett }}</label>
            <input :id="`rs-${i}`" :ref="(el) => { if (i === qNr) feld = el as HTMLInputElement | null }" class="st-eingabe" :class="{ 'st-eingabe--falsch': wackeln }" type="text" inputmode="numeric" autocomplete="off" :value="eingabe" @input="eintippen" />
          </template>
          <div class="st-knoepfe">
            <button type="submit" class="st-knopf" :disabled="!kannPruefen">Prüfen</button>
            <button type="button" class="st-knopf st-knopf--zweit" :disabled="qHinweis >= f.hinweise.length" @click="hinweisFrage">Hinweis</button>
          </div>
        </form>
        <p v-if="i === qNr && qHinweis > 0 && qAusgang[i] === 'offen'" class="st-meldung st-meldung--hinweis">{{ f.hinweise.slice(0, qHinweis).join(' ') }}</p>
        <p v-if="i === qNr && qTipp" :key="qTipp + qVersuch" class="st-meldung st-meldung--tipp">{{ qTipp }}</p>
      </section>
      <p v-if="alleFragen" class="st-meldung st-meldung--lob">{{ daten.lob }}</p>
    </template>
    <StationFortschritt :schritte="qAusgang" :nr="qNr" :vorher="rede < 2" />
  </div>
</template>

<style scoped>
.rs__vorn { display: flex; gap: 20px; justify-content: center; align-items: flex-end; }
.rs__fig { flex: 1 1 0; max-width: 200px; min-width: 0; }
.rs__name { font-size: 18px; font-weight: 700; color: var(--aufg-gold-text); text-align: center; margin-bottom: 4px; }
.rs__bild { min-height: var(--st-bild-hoehe); display: grid; align-items: end; }
.rs__bild--da { opacity: 1; }
.rs__bildtext { margin: 0; font-size: 19px; font-weight: 700; text-align: center; }
.rs__boxen { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; min-height: 56px; }
.rs__box { position: relative; min-width: 46px; height: 46px; padding: 0 8px; box-sizing: border-box; display: flex; align-items: center; justify-content: center; border-radius: 10px; font-size: 22px; font-weight: 800; border: 2px solid var(--aufg-gold-rand); }
.rs__box--start { background: color-mix(in srgb, var(--aufg-weg-grau) 55%, transparent); transition: opacity 0.6s, border-style 0.6s; }
.rs__box--weg { opacity: 0.25; border-style: dashed; text-decoration: line-through; }
.rs__box--gruppe { background: color-mix(in srgb, var(--aufg-antwort-a-1) 30%, transparent); }
.rs__box--gezaehlt { animation: rs-zaehl 0.5s ease-out both; }
.rs__nr { position: absolute; top: -9px; left: 4px; font-size: 12px; font-weight: 700; color: var(--aufg-gold-text); }
.rs__eingabe { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
.rs__etikett { font-size: 20px; font-weight: 700; color: var(--aufg-gold-text); }
.rs__antwort { margin: 0; font-size: 22px; font-weight: 700; color: var(--aufg-gold-text); }
.rs__optionen { display: flex; flex-direction: column; gap: 8px; width: 100%; }
.rs__option { text-align: left; padding: 12px 16px; border-radius: 12px; border: 3px solid var(--aufg-gold-rand); background: transparent; color: var(--aufg-frage-text); font: inherit; font-size: 20px; font-weight: 600; cursor: pointer; transition: border-color 0.3s, background 0.3s; }
.rs__option:hover { border-color: var(--aufg-gold-1); }
.rs__option--an { border-color: var(--aufg-gold-1); background: color-mix(in srgb, var(--aufg-gold-1) 22%, transparent); }
@keyframes rs-zaehl { from { opacity: 0.3; transform: scale(0.85); } }
@media (max-width: 760px) {
  .rs__option { font-size: 17px; }
  .rs__box { min-width: 38px; height: 38px; font-size: 18px; }
}
</style>
