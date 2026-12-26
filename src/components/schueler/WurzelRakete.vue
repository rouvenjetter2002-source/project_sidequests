<script setup lang="ts">
/* Nullen-Rakete: Sie startet bei der Zahl 1. Jede gezündete Stufe hebt sie höher und hängt eine Null an. */
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { tausender } from '../../api/zahlAnzeige'
import { STUFEN_MAX } from '../../api/wurzelSpiel'
import { sanft } from './wurzelUhr'

const props = defineProps<{ /** So viele Stufen sind gezündet */ stufen: number; /** Marke der Zahl */ marke?: string }>()
/* Höhe der Rakete, sie fliegt der Anzahl Stufen nach */
const hoehe = ref(props.stufen)
const ruhig = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
let uhr = 0
const flug = ref(0)
watch(() => props.stufen, (ziel) => {
  cancelAnimationFrame(uhr)
  const ab = hoehe.value
  if (ruhig) { hoehe.value = ziel; return }
  let t0 = 0
  const schritt = (t: number) => { t0 ||= t; const w = Math.min(1, (t - t0) / 700); hoehe.value = ab + (ziel - ab) * sanft(w); flug.value = ziel > ab ? Math.sin(Math.PI * w) : 0; if (w < 1) uhr = requestAnimationFrame(schritt) }
  uhr = requestAnimationFrame(schritt)
})
onBeforeUnmount(() => cancelAnimationFrame(uhr))
const B = 440, H = 250, BODEN = 222
const y = computed(() => BODEN - 62 - hoehe.value * 14.5)
const zahl = computed(() => tausender(10 ** props.stufen))
const STERNE = [[40, 34], [96, 80], [372, 46], [410, 108], [330, 18], [66, 140], [390, 172], [140, 24]]
</script>

<template>
  <div class="wr">
    <svg :viewBox="`0 0 ${B} ${H}`" class="wr-bild" role="img" :aria-label="`Rakete nach ${stufen} ${stufen === 1 ? 'Stufe' : 'Stufen'}`">
      <circle v-for="(s, i) in STERNE" :key="i" :cx="s[0]" :cy="s[1]" r="2" class="wr-stern" />
      <path :d="`M0 ${BODEN}h${B}v${H - BODEN}h-${B}z`" class="wr-boden" />
      <path v-for="i in STUFEN_MAX" :key="i" :d="`M${B / 2 + 58} ${BODEN - i * 14.5}h${i <= stufen ? 26 : 14}`" class="wr-strich" :class="{ 'wr-strich--an': i <= stufen }" />
      <g :transform="`translate(${B / 2} ${y})`">
        <path v-if="flug > 0.02" :d="`M-9 62q9 ${20 + 34 * flug} 9 ${26 + 40 * flug}q0 ${-6 - 6 * flug} 9 ${-26 - 40 * flug}z`" class="wr-feuer" />
        <path d="M-14 40l-12 20v6l12 -6zM14 40l12 20v6l-12 -6z" class="wr-fluegel" />
        <path d="M0 -6c14 12 16 30 14 66h-28c-2 -36 0 -54 14 -66z" class="wr-rumpf" />
        <circle cx="0" cy="24" r="6.5" class="wr-fenster" />
      </g>
    </svg>
    <p class="wr-zahl" :class="marke" aria-live="polite">{{ zahl }}</p>
  </div>
</template>

<style scoped>
.wr { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-2); width: 100%; }
.wr-bild { display: block; width: min(100%, 440px); }
.wr-zahl { margin: 0; min-width: 11em; text-align: center; font-size: 28px; line-height: 1.4; font-weight: var(--gewicht-fett); font-variant-numeric: tabular-nums; border: var(--linie-mittel) solid transparent; border-radius: var(--radius-klein); }
.wr-zahl.pw-richtig, .wr-zahl.pw-loesung { border-color: var(--aufg-richtig); }
.wr-zahl.pw-loesung { border-style: dashed; }
.wr-zahl.pw-fast { border-color: var(--aufg-fast-ring); background: var(--aufg-fast-flaeche); }
.wr-stern { fill: var(--aufg-frage-text); opacity: 0.6; }
.wr-boden { fill: var(--aufg-bild-blau); opacity: 0.35; }
.wr-strich { stroke: var(--aufg-text-klein); stroke-width: 2; opacity: 0.5; }
.wr-strich--an { stroke: var(--aufg-bild-orange); stroke-width: 4; opacity: 1; }
.wr-feuer { fill: var(--aufg-bild-orange); }
.wr-fluegel { fill: var(--aufg-bild-rot); }
.wr-rumpf { fill: var(--aufg-frage-text); }
.wr-fenster { fill: var(--aufg-bild-blau); }
</style>
