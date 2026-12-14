<script setup lang="ts">
/* Station «Was kommt dazu?»: Die Lehrperson spricht (das Kind klickt selbst auf «Weiter»), das Kind tippt die neuen Plättchen an,
   bestimmt den Zuwachs und wendet ihn an. Zwei Versuche pro Teil: 1. Fehler = Tipp, 2. Fehler = Lösung. */
import { computed, nextTick, onBeforeUnmount, ref } from 'vue'
import type { Zuwachs } from '../../api/lernenL1'
import PlaettchenFigur from './PlaettchenFigur.vue'
import { standLesen, standMelden, type StandDaten } from '../../composables/stationStand'

const props = defineProps<{ daten: Zuwachs; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const z = <T,>(n: string, v: T) => standLesen(props.start, n, v)

const rede = ref(z('rede', 1))
const getippt = ref<number[]>(z('getippt', []))
const tippen = ref<'offen' | 'richtig' | 'loesung'>(z('tippen', 'offen'))
const versuch = ref(z('versuch', 0))
const tipp = ref(z('tipp', ''))
const hinweisNr = ref(z('hinweisNr', 0))
const hinweiseBenutzt = ref(z('hinweiseBenutzt', 0))
const zeiten: number[] = []
onBeforeUnmount(() => zeiten.forEach((t) => window.clearTimeout(t)))

/** Nummern der neuen Plättchen der grossen Figur (die letzte Gruppe) */
const neue = computed(() => (props.daten.modus === 'fest'
  ? Array.from({ length: props.daten.s }, (_, j) => j)
  : Array.from({ length: props.daten.k }, (_, j) => props.daten.s + (props.daten.n - 1) * props.daten.k + j)))

function umschalten(i: number) {
  if (tippen.value !== 'offen' || rede.value < 2) return
  getippt.value = getippt.value.includes(i) ? getippt.value.filter((x) => x !== i) : [...getippt.value, i].sort((a, b) => a - b)
  tipp.value = ''
}
function hinweis() {
  if (hinweisNr.value < props.daten.hinweise.length) { hinweisNr.value += 1; hinweiseBenutzt.value += 1 }
}
const falschGetippt = computed(() => (tippen.value === 'loesung' ? getippt.value.filter((i) => !neue.value.includes(i)) : []))
function pruefenTippen() {
  if (tippen.value !== 'offen' || getippt.value.length === 0) return
  const fehlt = neue.value.filter((i) => !getippt.value.includes(i)).length
  const zuViel = getippt.value.filter((i) => !neue.value.includes(i)).length
  if (fehlt === 0 && zuViel === 0) { tippen.value = 'richtig'; nextTick(() => feld.value?.focus()); return }
  versuch.value += 1
  if (versuch.value >= 2) { tippen.value = 'loesung'; tipp.value = ''; nextTick(() => feld.value?.focus()); return }
  const fest = props.daten.modus === 'fest'
  tipp.value = fehlt > 0 && zuViel > 0
    ? (fest ? 'Einige Plättchen gehören nicht zum Startstück, und es fehlen noch welche. Vergleiche die drei Figuren.' : 'Einige Plättchen sind nicht neu, und es fehlen noch neue. Vergleiche mit der kleinen Figur.')
    : fehlt > 0 ? (fest ? 'Es fehlen noch Plättchen vom Startstück.' : 'Es fehlen noch neue Plättchen.')
    : (fest ? 'Dieses Plättchen kommt erst später dazu. Tippe es noch einmal an, um es abzuwählen.' : 'Ein Plättchen war schon bei der Figur davor da. Tippe es noch einmal an, um es abzuwählen.')
}

/* Zahlfragen */
const qNr = ref(z('qNr', 0))
const qAusgang = ref<('offen' | 'richtig' | 'loesung')[]>(z('qAusgang', props.daten.fragen.map(() => 'offen' as const)))
const qGegeben = ref<string[]>(z('qGegeben', props.daten.fragen.map(() => '')))
const eingabe = ref(z('eingabe', ''))
const qVersuch = ref(z('qVersuch', 0))
const qTipp = ref(z('qTipp', ''))
const qHinweis = ref(z('qHinweis', 0))
const wackeln = ref(false)
const feld = ref<HTMLInputElement | null>(null)
const fertigGemeldet = ref(false)
const frage = computed(() => props.daten.fragen[qNr.value])
const alleFragen = computed(() => qNr.value >= props.daten.fragen.length)
const norm = (s: string) => s.trim().replace(',', '.').replace(/\s+/g, '')
function eintippen(e: Event) {
  const el = e.target as HTMLInputElement
  el.value = el.value.replace(/[^0-9.,]/g, '').slice(0, 4)
  eingabe.value = el.value
  qTipp.value = ''
}
function hinweisFrage() {
  if (qHinweis.value < (frage.value?.hinweise.length ?? 0)) { qHinweis.value += 1; hinweiseBenutzt.value += 1 }
}
function pruefenFrage() {
  const f = frage.value
  if (!f || eingabe.value.trim() === '') return
  qGegeben.value[qNr.value] = eingabe.value.trim()
  if (norm(eingabe.value) === String(f.richtig)) { qAusgang.value[qNr.value] = 'richtig'; weiterFrage(900); return }
  qVersuch.value += 1
  wackeln.value = false
  requestAnimationFrame(() => { wackeln.value = true; window.setTimeout(() => { wackeln.value = false }, 500) })
  if (qVersuch.value >= 2) { qAusgang.value[qNr.value] = 'loesung'; weiterFrage(2200); return }
  qTipp.value = f.fehler.find((x) => norm(x.antwort) === norm(eingabe.value))?.text ?? f.tipp
}
function weiterFrage(ms: number) {
  zeiten.push(window.setTimeout(() => {
    qNr.value += 1
    eingabe.value = ''
    qVersuch.value = 0
    qTipp.value = ''
    qHinweis.value = 0
    if (qNr.value >= props.daten.fragen.length) {
      if (!fertigGemeldet.value) { fertigGemeldet.value = true; emit('fertig', tippen.value === 'richtig' && versuch.value === 0 && qAusgang.value.every((a) => a === 'richtig'), hinweiseBenutzt.value) }
    } else nextTick(() => feld.value?.focus())
  }, ms))
}

/** Eine Frage, die vor dem Schliessen schon beantwortet war, gilt als erledigt: es geht bei der nächsten weiter */
if (props.start) {
  if (qNr.value < props.daten.fragen.length && qAusgang.value[qNr.value] !== 'offen') { qNr.value += 1; eingabe.value = ''; qVersuch.value = 0; qTipp.value = ''; qHinweis.value = 0 }
  if (tippen.value !== 'offen' && qNr.value >= props.daten.fragen.length) {
    fertigGemeldet.value = true
    nextTick(() => emit('fertig', tippen.value === 'richtig' && versuch.value === 0 && qAusgang.value.every((a) => a === 'richtig'), hinweiseBenutzt.value))
  }
}
standMelden(() => ({ rede: rede.value, getippt: getippt.value, tippen: tippen.value, versuch: versuch.value, tipp: tipp.value, hinweisNr: hinweisNr.value, hinweiseBenutzt: hinweiseBenutzt.value, qNr: qNr.value, qAusgang: qAusgang.value, qGegeben: qGegeben.value, eingabe: eingabe.value, qVersuch: qVersuch.value, qTipp: qTipp.value, qHinweis: qHinweis.value }), (s) => emit('stand', s))

/** Für die Lehrperson: wählt die neuen Plättchen aus beziehungsweise trägt die richtige Zahl ein (Prüfen drückt sie selbst) */
function richtigEinsetzen() {
  if (tippen.value === 'offen') { rede.value = 2; getippt.value = [...neue.value]; tipp.value = '' }
  else if (frage.value) { eingabe.value = String(frage.value.richtig); qTipp.value = '' }
}
defineExpose({ richtigEinsetzen })
</script>

<template>
  <div class="zs">
    <div class="zs__rede" aria-live="polite">
      <p class="zs__zeile zs__zeile--da">{{ daten.rede }}</p>
      <p class="zs__zeile zs__zeile--auftrag" :class="{ 'zs__zeile--da': rede >= 2 }">{{ daten.auftrag }}</p>
    </div>
    <button v-if="rede < 2" type="button" class="zs__weiter" @click="rede = 2">Weiter</button>

    <section v-if="rede >= 2" class="zs__figuren" :aria-label="daten.bildText">
      <div v-if="daten.modus === 'fest'" class="zs__vorreihe">
        <div v-for="m in [1, 2]" :key="m" class="zs__vorfig">
          <div class="zs__name">Figur {{ m }}</div>
          <PlaettchenFigur :p="{ s: daten.s, k: daten.k }" :n="m" :einfarbig="daten.einfarbig" klein />
        </div>
      </div>
      <div v-else class="zs__vor">
        <div class="zs__name">Figur {{ daten.n - 1 }}</div>
        <PlaettchenFigur :p="{ s: daten.s, k: daten.k }" :n="daten.n - 1" klein />
      </div>
      <div class="zs__gross">
        <div class="zs__name">Figur {{ daten.n }} <span v-if="tippen === 'offen'" class="zs__klein">· {{ daten.tippLabel ?? 'Tippe die neuen Plättchen an' }}</span></div>
        <PlaettchenFigur
          :p="{ s: daten.s, k: daten.k }" :n="daten.n" :einfarbig="daten.einfarbig" :tippbar="tippen === 'offen'" :markiert="tippen === 'offen' ? getippt : []"
          :loesung="tippen === 'loesung' ? neue : tippen === 'richtig' ? neue : []" :falsch="falschGetippt" @tippen="umschalten"
        />
      </div>
      <p v-if="hinweisNr > 0 && tippen === 'offen'" class="zs__hinweis">{{ daten.hinweise.slice(0, hinweisNr).join(' ') }}</p>
      <p v-if="tipp && tippen === 'offen'" :key="tipp + versuch" class="zs__tipp">{{ tipp }}</p>
      <div v-if="tippen === 'offen'" class="zs__knoepfe">
        <button type="button" class="zs__pruefen" :disabled="getippt.length === 0" @click="pruefenTippen">Prüfen</button>
        <button type="button" class="zs__hinweisknopf" :disabled="hinweisNr >= daten.hinweise.length" @click="hinweis">Hinweis</button>
      </div>
      <p v-else class="zs__schluss" :class="`zs__schluss--${tippen}`">{{ tippen === 'richtig' ? daten.tippLob : daten.tippLoesung }}</p>
    </section>

    <template v-if="tippen !== 'offen'">
      <section v-for="(f, i) in daten.fragen" v-show="i <= qNr" :key="i" class="zs__frage" :class="{ 'zs__frage--ok': qAusgang[i] === 'richtig', 'zs__frage--loesung': qAusgang[i] === 'loesung', 'zs__frage--aktiv': i === qNr }">
        <p class="zs__text">{{ f.text }}</p>
        <p v-if="qAusgang[i] === 'richtig'" class="zs__antwort">{{ qGegeben[i] }} ✓</p>
        <p v-else-if="qAusgang[i] === 'loesung'" class="zs__antwort">Richtig ist: <b>{{ f.richtig }}</b></p>
        <form v-else-if="i === qNr" class="zs__eingabe" @submit.prevent="pruefenFrage">
          <label class="zs__etikett" :for="`zs-${i}`">{{ f.etikett }}</label>
          <input :id="`zs-${i}`" :ref="(el) => { if (i === qNr) feld = el as HTMLInputElement | null }" class="zs__zahl" :class="{ 'zs__zahl--falsch': wackeln }" type="text" inputmode="decimal" autocomplete="off" :value="eingabe" @input="eintippen" />
          <button type="submit" class="zs__pruefen" :disabled="eingabe.trim() === ''">Prüfen</button>
          <button type="button" class="zs__hinweisknopf" :disabled="qHinweis >= f.hinweise.length" @click="hinweisFrage">Hinweis</button>
        </form>
        <p v-if="i === qNr && qHinweis > 0 && qAusgang[i] === 'offen'" class="zs__hinweis">{{ f.hinweise.slice(0, qHinweis).join(' ') }}</p>
        <p v-if="i === qNr && qTipp" :key="qTipp + qVersuch" class="zs__tipp">{{ qTipp }}</p>
        <p v-if="qAusgang[i] !== 'offen' && f.danach" class="zs__schluss zs__schluss--richtig">{{ f.danach }}</p>
      </section>
      <p v-if="alleFragen" class="zs__schluss zs__schluss--richtig">{{ daten.lob }}</p>
    </template>
  </div>
</template>

<style scoped>
.zs { width: min(900px, 100%); margin: 0 auto; display: flex; flex-direction: column; gap: 14px; }
.zs__rede { display: flex; flex-direction: column; gap: 10px; }
.zs__zeile { margin: 0; padding: 12px 18px; border-radius: 16px; background: var(--aufg-zweit-flaeche); border: 2px solid var(--aufg-gold-rand); font-size: 21px; font-weight: 600; line-height: 1.4; display: none; }
.zs__zeile--da { display: block; animation: zs-rein 0.45s ease-out; }
.zs__zeile--auftrag { border-color: var(--aufg-gold-1); font-weight: 700; }
.zs__weiter { align-self: flex-start; height: 50px; min-width: 130px; padding: 0 22px; border: 0; border-radius: 12px; font: inherit; font-size: 20px; font-weight: 700; cursor: pointer; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-gold-1), var(--aufg-gold-2)); box-shadow: 0 4px 0 var(--aufg-gold-rand); }
.zs__figuren { display: flex; flex-direction: column; gap: 14px; padding: 14px; border-radius: var(--radius-kachel); border: 2px solid var(--aufg-gold-rand); background: var(--aufg-zweit-flaeche); animation: zs-rein 0.45s ease-out; }
.zs__vor { max-width: 360px; width: 100%; margin: 0 auto; }
.zs__vorreihe { display: flex; gap: 24px; justify-content: center; align-items: flex-end; }
.zs__vorfig { flex: 1 1 0; max-width: 240px; min-width: 0; }
.zs__gross { max-width: 560px; width: 100%; margin: 0 auto; }
.zs__name { font-size: 18px; font-weight: 700; color: var(--aufg-gold-text); text-align: center; margin-bottom: 4px; }
.zs__klein { font-weight: 500; opacity: 0.85; }
.zs__knoepfe { display: flex; gap: 10px; flex-wrap: wrap; }
.zs__pruefen { height: 54px; min-width: 140px; padding: 0 24px; border: 0; border-radius: 12px; font: inherit; font-size: 20px; font-weight: 700; cursor: pointer; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-antwort-a-1), var(--aufg-antwort-a-2)); box-shadow: 0 4px 0 var(--aufg-antwort-a-kante); }
.zs__pruefen:disabled { opacity: 0.45; cursor: not-allowed; }
.zs__hinweisknopf { height: 54px; padding: 0 18px; border-radius: 12px; border: 3px solid var(--aufg-gold-rand); background: transparent; color: var(--aufg-frage-text); font: inherit; font-size: 18px; font-weight: 700; cursor: pointer; }
.zs__hinweisknopf:disabled { opacity: 0.4; cursor: default; }
.zs__hinweis, .zs__tipp { margin: 0; padding: 8px 12px; border-radius: 10px; border: 2px solid var(--aufg-gold-rand); background: var(--aufg-zweit-flaeche); font-size: 19px; font-weight: 600; }
.zs__tipp { border-color: var(--aufg-falsch-rand); background: var(--aufg-falsch-hinter); animation: zs-rein 0.3s ease-out; }
.zs__schluss { margin: 0; padding: 12px 18px; border-radius: 16px; font-size: 21px; font-weight: 600; line-height: 1.4; border: 2px solid; animation: zs-rein 0.4s ease-out; }
.zs__schluss--richtig { border-color: var(--aufg-richtig); background: color-mix(in srgb, var(--aufg-richtig) 16%, transparent); }
.zs__schluss--loesung { border-color: var(--aufg-falsch-rand); background: var(--aufg-falsch-hinter); }
.zs__frage { display: flex; flex-direction: column; gap: 10px; padding: 12px 16px; border-radius: var(--radius-kachel); border: 2px solid var(--aufg-gold-rand); animation: zs-rein 0.4s ease-out; }
.zs__frage--aktiv { border-color: var(--aufg-gold-1); }
.zs__frage--ok { border-color: var(--aufg-richtig); }
.zs__frage--loesung { border-color: var(--aufg-falsch-rand); }
.zs__text { margin: 0; font-size: 22px; font-weight: 600; line-height: 1.35; }
.zs__antwort { margin: 0; font-size: 22px; font-weight: 700; color: var(--aufg-gold-text); }
.zs__eingabe { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
.zs__etikett { font-size: 20px; font-weight: 700; color: var(--aufg-gold-text); }
.zs__zahl { width: 120px; height: 54px; box-sizing: border-box; text-align: center; font: inherit; font-size: 28px; font-weight: 800; color: var(--aufg-frage-text); background: var(--aufg-faerbe-leer); border: 3px solid var(--aufg-gold-rand); border-radius: 12px; outline: none; padding: 0; }
.zs__zahl:focus { border-color: var(--aufg-antwort-e-1); box-shadow: 0 0 0 4px var(--aufg-faerbe-hover); }
.zs__zahl--falsch { border-color: var(--aufg-falsch); animation: zs-wackeln 0.45s ease-in-out; }
@keyframes zs-rein { from { opacity: 0; transform: translateY(8px); } }
@keyframes zs-wackeln { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
@media (max-width: 760px) {
  .zs__zeile, .zs__schluss, .zs__text { font-size: 18px; }
  .zs__zahl { width: 100px; font-size: 24px; }
}
@media (prefers-reduced-motion: reduce) { .zs__zeile, .zs__figuren, .zs__tipp, .zs__schluss, .zs__frage, .zs__zahl--falsch { animation: none; } }
</style>
