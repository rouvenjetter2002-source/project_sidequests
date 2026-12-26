<script setup lang="ts">
/* Hinauszoomen: Jedes Bild ist 10-mal so breit wie das davor. Das alte Bild wird zum kleinen Rahmen in der Mitte.
   Gezeichnet sind immer drei Bilder ineinander, «stand» darf auch zwischen zwei Bildern liegen. */
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { tausender } from '../../api/zahlAnzeige'
import { sanft } from './wurzelUhr'

const props = defineProps<{ /** Dieses Bild ist zu sehen, ab 1 */ nr: number; /** Auch bei den weiteren Bildern steht die Breite */ breiten?: boolean }>()
const stand = ref(props.nr)
const ruhig = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
let uhr = 0
watch(() => props.nr, (ziel) => {
  cancelAnimationFrame(uhr)
  const ab = stand.value, dauer = Math.min(2400, 1000 * Math.max(1, Math.abs(ziel - ab)))
  if (ruhig) { stand.value = ziel; return }
  let t0 = 0
  const schritt = (t: number) => { t0 ||= t; const w = Math.min(1, (t - t0) / dauer); stand.value = ab + (ziel - ab) * sanft(w); if (w < 1) uhr = requestAnimationFrame(schritt) }
  uhr = requestAnimationFrame(schritt)
})
onBeforeUnmount(() => cancelAnimationFrame(uhr))
const S = 260
/** Alle Bilder, die gerade zu sehen sind, das grösste zuerst */
const bilder = computed(() => {
  const l = []
  for (let n = Math.min(8, Math.ceil(stand.value)); n >= Math.max(1, Math.floor(stand.value) - 1); n--) l.push({ n, g: 10 ** (n - stand.value) })
  return l
})
const breite = computed(() => (props.nr === 1 || props.breiten ? `${tausender(10 ** props.nr)} m breit` : ''))
</script>

<template>
  <div class="wz">
    <svg :viewBox="`0 0 ${S} ${S}`" class="wz-bild" role="img" :aria-label="`Bild ${nr}${breite ? `, ${breite}` : ''}`">
      <svg v-for="b in bilder" :key="b.n" :x="S / 2 - 130 * b.g" :y="S / 2 - 130 * b.g" :width="260 * b.g" :height="260 * b.g" viewBox="-130 -130 260 260">
        <!-- 1: Baum. 2: Wiese mit Häusern. 3: Dorf. 4: Berge und See. 5: Land. 6: Küste. 7: Stück der Erde. 8: Erde im Weltall -->
        <template v-if="b.n === 1"><path d="M-130 -130h260v260h-260z" class="wz-wiese" /><path d="M-14 100v-80h28v80z" class="wz-stamm" /><path d="M0 -96a52 52 0 0 1 50 48a46 46 0 0 1 -18 88h-64a46 46 0 0 1 -18 -88a52 52 0 0 1 50 -48z" class="wz-wald" /></template>
        <template v-else-if="b.n === 2"><path d="M-130 -130h260v260h-260z" class="wz-wiese" /><path d="M-130 66h260v24h-260z" class="wz-weg" /><g v-for="p in [[-84, 24], [80, 20], [-74, -74], [70, -80]]" :key="`${p}`"><path :d="`M${p[0] - 22} ${p[1]}h44v28h-44z`" class="wz-haus" /><path :d="`M${p[0] - 28} ${p[1]}l28 -22l28 22z`" class="wz-dach" /></g></template>
        <template v-else-if="b.n === 3"><path d="M-130 -130h260v260h-260z" class="wz-wiese" /><path d="M-130 50C-60 20 60 80 130 34M20 -130C10 -60 60 40 44 130" class="wz-strasse" /><path v-for="p in [[-90, -90], [-54, -70], [-100, -40], [-60, -20], [64, -92], [92, -60], [80, -10], [-86, 84], [-46, 96], [84, 88], [-20, 70], [-20, -90]]" :key="`${p}`" :d="`M${p[0] - 8} ${p[1] - 6}h16v12h-16z`" class="wz-dach" /></template>
        <template v-else-if="b.n === 4"><path d="M-130 -130h260v260h-260z" class="wz-wald" /><path d="M-130 70C-70 30 -40 110 20 80S90 60 130 96V130H-130z" class="wz-wasser" /><path d="M-110 -30l36 -60l36 60zM40 -40l34 -66l36 66zM-6 -66l22 -40l22 40z" class="wz-berg" /><path d="M-86 -70l12 -20l12 20zM64 -87l10 -19l10 19z" class="wz-schnee" /></template>
        <template v-else-if="b.n === 5"><path d="M-130 -130h260v260h-260z" class="wz-wiese" /><path d="M-130 -100C-60 -120 -20 -60 40 -90S110 -120 130 -80V-130H-130z" class="wz-wald" /><path d="M-130 30C-80 60 -50 40 -40 70S40 90 60 60S110 60 130 40" class="wz-fluss" /><path d="M66 -30c20 -10 44 4 36 18s-40 12 -44 0z M-100 90c10 -10 40 -6 36 6s-34 10 -36 -6z" class="wz-wasser" /></template>
        <template v-else-if="b.n === 6"><path d="M-130 -130h260v260h-260z" class="wz-wasser" /><path d="M-130 -60C-90 -90 -60 -50 -30 -84S50 -120 90 -90S110 -20 78 20S40 30 50 70S10 120 -10 80S-40 40 -70 56S-130 30 -130 20z" class="wz-wiese" /><path d="M-30 30c20 -12 50 -10 60 -2s-40 16 -60 2z" class="wz-berg" /></template>
        <template v-else-if="b.n === 7"><path d="M-130 -130h260v260h-260z" class="wz-all" /><circle cx="0" cy="0" r="165" class="wz-wasser" /><path d="M-60 -90C-10 -118 60 -110 84 -72S50 -20 20 -14S-20 22 -44 0S-90 -60 -60 -90zM-34 36C0 20 44 34 40 66S6 122 -14 104S-54 60 -34 36z" class="wz-wiese" /></template>
        <template v-else><path d="M-130 -130h260v260h-260z" class="wz-all" /><circle v-for="p in [[-100, -90], [-60, 70], [84, -100], [104, 40], [50, 100], [-108, 14], [10, -108]]" :key="`${p}`" :cx="p[0]" :cy="p[1]" r="1.6" class="wz-stern" /><circle cx="0" cy="0" r="16.5" class="wz-wasser" /><path d="M-6 -9c6 -3 12 -1 11 3s-8 5 -10 3s-5 -4 -1 -6zM-3 4c4 -2 7 1 5 5s-7 1 -5 -5z" class="wz-wiese" /></template>
        <path d="M-130 -130h260v260h-260z" class="wz-rahmen" vector-effect="non-scaling-stroke" />
      </svg>
      <path :d="`M1.5 1.5h${S - 3}v${S - 3}h-${S - 3}z`" class="wz-rand" />
    </svg>
    <p class="wz-name"><b>Bild {{ nr }}</b><span :class="{ 'wz-weg': !breite }">{{ breite || '10 m breit' }}</span></p>
  </div>
</template>

<style scoped>
.wz { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-2); width: 100%; }
.wz-bild { display: block; width: min(100%, 260px); border-radius: var(--radius-klein); }
.wz-name { display: flex; flex-direction: column; align-items: center; margin: 0; line-height: 1.35; }
.wz-weg { visibility: hidden; }
.wz-rahmen { fill: none; stroke: var(--aufg-bild-orange); stroke-width: 3; }
.wz-rand { fill: none; stroke: var(--aufg-frage-text); stroke-width: 3; }
.wz-wiese { fill: var(--aufg-bild-gruen); }
.wz-wald { fill: var(--aufg-bild-tanne); }
.wz-stamm { fill: var(--aufg-bild-schoko); }
.wz-weg { fill: var(--aufg-text-klein); }
.wz-strasse, .wz-fluss { fill: none; stroke: var(--aufg-frage-text); stroke-width: 8; }
.wz-fluss { stroke: var(--aufg-bild-blau); }
.wz-haus { fill: var(--aufg-bild-gelb); }
.wz-dach { fill: var(--aufg-bild-rot); }
.wz-berg { fill: var(--aufg-bild-schoko); }
.wz-schnee, .wz-stern { fill: var(--aufg-frage-text); }
.wz-wasser { fill: var(--aufg-bild-blau); }
.wz-all { fill: var(--aufg-leiste-grund); }
</style>
