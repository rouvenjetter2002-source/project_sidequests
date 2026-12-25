<script setup lang="ts">
/* Zwei Zahnräder, die ineinander greifen. Der Punkt steht am Anfang dort, wo sich die Räder berühren. «stand»: So viele Zähne sind schon vorbei. «frei»: Das Kind dreht mit dem Regler. */
import { computed, ref } from 'vue'

const props = defineProps<{ a: number; b: number; stand: number; frei?: boolean; fest?: boolean }>()
const ZAEHNE_MAX = 72
const selbst = ref(0)
const t = computed(() => (props.frei && !props.fest ? selbst.value : props.stand))
/** Halbmesser im Verhältnis der Zähne, damit alle Zähne gleich gross sind */
const mass = computed(() => { const m = 214 / (props.a + props.b), ra = props.a * m, rb = props.b * m; return { m, ra, rb, h: 2 * rb + 24, xa: 14 + ra + 4, xb: 14 + 2 * ra + rb + 4 } })
function rad(n: number, r: number, versatz: number): string {
  const tief = Math.min(6, r * 0.12), ecke = (w: number, q: number) => `${(q * Math.cos(w)).toFixed(2)} ${(q * Math.sin(w)).toFixed(2)}`, z = (2 * Math.PI) / n
  return `M${Array.from({ length: n }, (_, i) => { const w = (i + versatz) * z; return [ecke(w - z * 0.3, r - tief), ecke(w - z * 0.16, r + tief), ecke(w + z * 0.16, r + tief), ecke(w + z * 0.3, r - tief)].join('L') }).join('L')}Z`
}
const raeder = computed(() => {
  const { ra, rb, xa, xb, h } = mass.value
  /* Beim kleinen Rad zeigt ein Zahn nach rechts, beim grossen eine Lücke nach links */
  const z = 360 / props.b, versatz = ((180 / z) % 1) + 0.5
  return [
    { n: props.a, x: xa, y: h / 2, r: ra, d: rad(props.a, ra, 0), w: (t.value / props.a) * 360, px: ra - 15, oben: t.value % props.a === 0 },
    { n: props.b, x: xb, y: h / 2, r: rb, d: rad(props.b, rb, versatz), w: (-t.value / props.b) * 360, px: 15 - rb, oben: t.value % props.b === 0 },
  ]
})
</script>

<template>
  <div class="tr5">
    <svg :viewBox="`0 0 464 ${mass.h}`" class="tr5-bild" role="img" :aria-label="`Zahnräder mit ${a} und ${b} Zähnen, ${Math.round(t)} Zähne gedreht`">
      <g v-for="(r, i) in raeder" :key="i" :transform="`translate(${r.x} ${r.y})`">
        <g :transform="`rotate(${r.w})`"><path :d="r.d" class="tr5-rad" :class="{ 'tr5-rad--b': i }" /><circle :cx="r.px" cy="0" r="7" class="tr5-punkt" /></g>
        <circle v-if="r.oben" :cx="r.px" cy="0" r="12" class="tr5-ring" /><text y="9" class="tr5-text">{{ r.n }}</text>
      </g>
    </svg>
    <div v-if="frei" class="tr5-regler" :class="{ 'tr5-weg': fest }">
      <button type="button" :disabled="fest || !selbst" aria-label="Einen Zahn zurück" @click="selbst--">−</button>
      <input v-model.number="selbst" type="range" min="0" :max="ZAEHNE_MAX" step="1" :disabled="fest" aria-label="Räder drehen" />
      <button type="button" :disabled="fest || selbst === ZAEHNE_MAX" aria-label="Einen Zahn weiter" @click="selbst++">+</button>
    </div>
    <p v-if="frei" class="tr5-klein">{{ t === 1 ? '1 Zahn' : `${t} Zähne` }} gedreht</p>
  </div>
</template>

<style scoped>
.tr5 { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-3); width: 100%; }
.tr5-bild { display: block; width: min(100%, 480px); }
.tr5-rad { fill: var(--aufg-antwort-a-kante); stroke: var(--aufg-antwort-a-1); stroke-width: 2.5; stroke-linejoin: round; }
.tr5-rad--b { fill: var(--aufg-antwort-c-kante); stroke: var(--aufg-antwort-c-1); }
.tr5-punkt { fill: var(--aufg-bild-gelb); }
.tr5-ring { fill: none; stroke: var(--aufg-bild-gelb); stroke-width: 3; }
.tr5-text { fill: var(--aufg-frage-text); font-size: 26px; font-weight: 700; text-anchor: middle; }
.tr5-regler { display: flex; align-items: center; gap: var(--abstand-3); width: min(100%, 420px); }
.tr5-regler input { flex: 1 1 0; width: 0; min-width: 0; height: 40px; accent-color: var(--aufg-gold-1); cursor: pointer; touch-action: pan-y; }
.tr5-regler button { width: 48px; height: 48px; font: inherit; font-weight: var(--gewicht-fett); color: inherit; background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); }
.tr5-regler button:disabled { opacity: 0.45; }
.tr5-klein { margin: 0; font-size: var(--text-normal); font-weight: var(--gewicht-fett); }
.tr5-weg { visibility: hidden; }
</style>
