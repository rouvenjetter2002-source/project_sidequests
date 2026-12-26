<script setup lang="ts">
/* Zahlenstrahl zum Hineinzoomen: Das Stück zwischen a und b wird gross und bekommt 10 neue Teile. Ist die Aufgabe fertig, steht die Marke bei der Zahl. */
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { dez } from '../../api/dezimalSpiel'

const props = defineProps<{ a: number; b: number; /** Zahl in Tausendsteln, NaN ohne Marke */ marke: number }>()
const nah = ref(0), offen = ref(false)
let uhr = 0
function zoome(ziel: number) {
  cancelAnimationFrame(uhr); offen.value = ziel === 1
  const von = nah.value
  let t0 = 0
  const schritt = (t: number) => { t0 ||= t; const k = Math.min(1, (t - t0) / 700); nah.value = von + (ziel - von) * k * k * (3 - 2 * k); if (k < 1) uhr = requestAnimationFrame(schritt) }
  uhr = requestAnimationFrame(schritt)
}
onBeforeUnmount(() => cancelAnimationFrame(uhr))
watch(() => props.marke, (m) => { if (!Number.isNaN(m) && !offen.value) zoome(1) }, { immediate: true })
/** Ein Teil von a bis b ist zuerst 120, dann 380 breit */
const breit = computed(() => 120 + 260 * nah.value)
const x = (w: number) => 240 + ((w - (props.a + props.b) / 2) / (props.b - props.a)) * breit.value
const gross = computed(() => [-1, 0, 1, 2].map((i) => props.a + i * (props.b - props.a)).map((w) => ({ x: x(w), t: dez(w) })).filter((s) => s.x > 5 && s.x < 475))
const fein = computed(() => Array.from({ length: 9 }, (_, i) => x(props.a + ((i + 1) * (props.b - props.a)) / 10)))
</script>

<template>
  <div class="do">
    <svg viewBox="0 0 480 104" class="do-svg" role="img" :aria-label="`Zahlenstrahl mit ${dez(a)} und ${dez(b)}${offen ? ', dazwischen 10 gleiche Teile' : ''}`">
      <rect :x="x(a)" y="50" :width="breit" height="8" class="do-stueck" />
      <path d="M5 58h470" class="do-linie" /><path v-for="s in gross" :key="s.t" :d="`M${s.x} 58v-26`" class="do-linie" />
      <path v-for="(f, i) in fein" :key="i" :d="`M${f} 58v${-16 * nah}`" class="do-fein" />
      <text v-for="s in gross" :key="`t${s.t}`" :x="s.x" y="88" class="do-text">{{ s.t }}</text>
      <path v-if="!Number.isNaN(marke)" :d="`M${x(marke)} 34l-8 -20h16z`" class="do-marke" />
    </svg>
    <button type="button" class="do-knopf" @click="zoome(offen ? 0 : 1)">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="`M16 16l6 6M10 3a7 7 0 1 0 .01 0M7 10h6${offen ? '' : 'M10 7v6'}`" /></svg>{{ offen ? 'Herauszoomen' : 'Hineinzoomen' }}
    </button>
  </div>
</template>

<style scoped>
.do { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-3); width: 100%; }
.do-svg { display: block; width: min(100%, 520px); }
.do-stueck { fill: var(--aufg-bild-blau); opacity: 0.6; }
.do-linie { stroke: var(--aufg-frage-text); stroke-width: 3; }
.do-fein { stroke: var(--aufg-frage-text); stroke-width: 2.5; }
.do-text { fill: var(--aufg-frage-text); font-size: 23px; font-weight: 700; text-anchor: middle; }
.do-marke { fill: var(--aufg-bild-orange); }
.do-knopf { display: flex; align-items: center; justify-content: center; gap: var(--abstand-2); width: 200px; min-height: 44px; font: inherit; font-size: var(--text-normal); font-weight: var(--gewicht-fett); color: inherit; background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); }
.do-knopf svg { width: 22px; height: 22px; fill: none; stroke: currentColor; stroke-width: 2.4; stroke-linecap: round; }
</style>
