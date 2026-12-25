<script setup lang="ts">
/* n Stück liegen als Haufen oben und wandern in Schachteln zu k Stück. «frei»: Das Kind füllt eine Schachtel nach der anderen. */
import { computed, ref } from 'vue'

const props = defineProps<{ name: string; n: number; k: number; /** So viele Schachteln sind voll */ voll?: number; frei?: boolean; gesperrt?: boolean }>()
const B = 360, D = 14, PRO = 4
const FARBE: Record<string, string> = { Eier: 'gelb', Farbstifte: 'blau', Pralinen: 'violett', Tennisbälle: 'gruen', Muffins: 'orange' }
const selbst = ref(0)
const max = computed(() => Math.floor(props.n / props.k)), anzahl = computed(() => (props.frei ? (props.gesperrt ? max.value : selbst.value) : props.voll ?? 0))
/** Platz für alle Schachteln ist von Anfang an da, darum springt nichts */
const mass = computed(() => { const reihe = Math.min(5, props.k), hoch = Math.ceil(props.k / 5) * D + 12; return { oben: 34 + Math.ceil(props.n / 10) * D + 12, breit: reihe * D + 10, hoch, ganz: 34 + Math.ceil(props.n / 10) * D + 12 + Math.ceil((props.n / props.k + 0.01) / PRO) * (hoch + 8) } })
const ecke = (i: number) => ({ x: ((i % PRO) + 0.5) * (B / PRO) - mass.value.breit / 2, y: mass.value.oben + Math.floor(i / PRO) * (mass.value.hoch + 8) })
const dinge = computed(() => Array.from({ length: props.n }, (_, i) => {
  const j = props.n - 1 - i, s = Math.floor(j / props.k), p = j % props.k
  if (s < anzahl.value) { const e = ecke(s); return { x: e.x + 5 + ((p % 5) + 0.5) * D, y: e.y + 6 + (Math.floor(p / 5) + 0.5) * D } }
  return { x: B / 2 + ((i % 10) - 4.7 + (i % 10 > 4 ? 0.4 : 0)) * D, y: 34 + (Math.floor(i / 10) + 0.5) * D }
}))
</script>

<template>
  <div class="ty">
    <svg :viewBox="`0 0 ${B} ${mass.ganz}`" class="ty-bild" role="img" :aria-label="`${n - anzahl * k} ${name} liegen noch da, ${anzahl} Schachteln sind voll`">
      <text x="180" y="20" class="ty-text">Noch da: {{ n - anzahl * k }}</text>
      <rect v-for="i in max" :key="i" :x="ecke(i - 1).x" :y="ecke(i - 1).y" :width="mass.breit" :height="mass.hoch" rx="5" class="ty-box" :class="{ 'ty-zu': i > anzahl }" />
      <circle v-for="(d, i) in dinge" :key="i" r="5.6" :class="`ty-${FARBE[name] ?? 'blau'}`" :style="{ transform: `translate(${d.x}px, ${d.y}px)` }" />
    </svg>
    <div v-if="frei" class="ty-knoepfe" :class="{ 'ty-weg': gesperrt }">
      <button type="button" :disabled="gesperrt || !selbst" aria-label="Eine Schachtel leeren" @click="selbst--">−</button><span>{{ anzahl }} {{ anzahl === 1 ? 'Schachtel' : 'Schachteln' }}</span><button type="button" :disabled="gesperrt || n - selbst * k < k" aria-label="Eine Schachtel füllen" @click="selbst++">+</button>
    </div>
  </div>
</template>

<style scoped>
.ty { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-3); width: 100%; }
.ty-bild { display: block; width: min(100%, 440px); }
.ty-text { fill: var(--aufg-frage-text); font-size: 17px; font-weight: 700; text-anchor: middle; }
.ty-box { fill: var(--aufg-zweit-flaeche); stroke: var(--aufg-bild-rot); stroke-width: 2.5; transition: opacity 0.4s; }
.ty-zu { opacity: 0; }
circle { transition: transform 0.7s ease-in-out; }
.ty-gelb { fill: var(--aufg-bild-gelb); }
.ty-blau { fill: var(--aufg-bild-blau); }
.ty-violett { fill: var(--aufg-bild-violett); }
.ty-gruen { fill: var(--aufg-bild-gruen); }
.ty-orange { fill: var(--aufg-bild-orange); }
.ty-knoepfe { display: flex; align-items: center; gap: var(--abstand-3); font-weight: var(--gewicht-fett); }
.ty-knoepfe span { min-width: 7em; text-align: center; }
.ty-knoepfe button { width: 48px; height: 48px; font: inherit; color: inherit; background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); }
.ty-knoepfe button:disabled { opacity: 0.45; }
.ty-weg { visibility: hidden; }
@media (prefers-reduced-motion: reduce) { circle, .ty-box { transition: none; } }
</style>
