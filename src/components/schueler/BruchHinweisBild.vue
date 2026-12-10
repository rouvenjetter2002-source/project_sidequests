<script setup lang="ts">
/* Das Bild der Aufgabe «Bruch schreiben», wenn ein Hinweis gekauft wurde.
   Hinweis 1: Alle Teile werden nacheinander gezählt. Hinweis 2: Nur die gefärbten Teile werden gezählt.
   Hinweis 3: Das Bild bleibt ruhig, die Zahlen stehen im Text. Ein neuer Hinweis (neuer :key) startet die Animation neu. */
import { computed } from 'vue'
import { zelle } from '../../api'
import type { AufgabeHinweisBild } from '../../api'

const props = defineProps<{ bild: AufgabeHinweisBild; hinweise: number }>()

const R = 86
const punkt = (w: number) => `${(100 + R * Math.sin(w)).toFixed(2)} ${(100 - R * Math.cos(w)).toFixed(2)}`
/** Wie lange ein Teil beim Zählen dauert: bei vielen Teilen kürzer, damit es nie zu lange dauert */
const schritt = computed(() => Math.min(0.3, 3.2 / props.bild.n))

const stuecke = computed(() =>
  Array.from({ length: props.bild.n }, (_, i) => {
    const { form, n, k } = props.bild
    const a0 = (2 * Math.PI * i) / n
    const a1 = (2 * Math.PI * (i + 1)) / n
    const mitte = (a0 + a1) / 2
    const z = form === 'kreis' ? null : zelle(form, n, i)
    const gefaerbt = i < k
    const modus = props.hinweise
    /* Welche Zahl in diesem Teil steht (nur beim Zählen) */
    const zahl = modus === 1 ? i + 1 : modus === 2 && gefaerbt ? i + 1 : null
    return {
      d: z ? `M${z.x} ${z.y} h${z.breite} v${z.hoehe} h${-z.breite} Z` : `M100 100 L${punkt(a0)} A${R} ${R} 0 0 1 ${punkt(a1)} Z`,
      x: z ? z.x + z.breite / 2 : 100 + 56 * Math.sin(mitte),
      y: z ? z.y + z.hoehe / 2 + 8 : 100 - 56 * Math.cos(mitte) + 8,
      gefaerbt,
      zahl,
      verzoegerung: zahl === null ? 0 : (zahl - 1) * schritt.value + 0.1,
    }
  }),
)
const zahlGroesse = computed(() => (props.bild.form === 'kreis' ? 24 : Math.min(24, zelle(props.bild.form, props.bild.n, 0).breite * 0.62)))
const formName = computed(() => ({ kreis: 'Kreis', streifen: 'Streifen', rechteck: 'Rechteck' })[props.bild.form])
</script>

<template>
  <svg class="hbild" viewBox="0 0 200 200" role="img" :aria-label="`${formName} mit ${bild.n} gleich grossen Teilen, ${bild.k} davon gefärbt`">
    <g v-for="(s, i) in stuecke" :key="i" class="teil" :class="{ 'teil--alle': hinweise === 1, 'teil--gefaerbt': hinweise === 2 && s.gefaerbt, 'teil--blass': hinweise === 2 && !s.gefaerbt }" :style="{ '--d': `${s.verzoegerung}s` }">
      <path :d="s.d" class="teil__form" :class="{ 'teil__form--orange': s.gefaerbt }" />
      <text v-if="s.zahl !== null" class="teil__zahl" :x="s.x" :y="s.y" text-anchor="middle" :style="{ fontSize: `${zahlGroesse}px` }">{{ s.zahl }}</text>
    </g>
  </svg>
</template>

<style scoped>
.hbild { display: block; overflow: visible; }
.teil__form { fill: #ffffff; stroke: #26324a; stroke-width: 3.5; stroke-linejoin: round; }
.teil__form--orange { fill: #f5a524; }
.teil__zahl { font-weight: 800; fill: #26324a; pointer-events: none; transform-box: fill-box; transform-origin: center; }

/* Hinweis 1: Teil für Teil blinkt auf und bekommt seine Zahl, am Ende bleibt der Rand blau */
.teil--alle .teil__form { stroke: #1fa3bc; stroke-width: 5.5; animation: zaehlen 0.5s ease-out var(--d) both; }
.teil--alle .teil__zahl { animation: zahl-pop 0.4s ease-out var(--d) both; }
/* Hinweis 2: Die ungefärbten Teile treten zurück, die gefärbten werden nacheinander gezählt */
.teil--blass .teil__form { animation: zurueck 0.6s ease-out both; }
.teil--gefaerbt .teil__form { stroke: #d98200; stroke-width: 5.5; animation: leuchten 0.5s ease-out var(--d) both; }
.teil--gefaerbt .teil__zahl { animation: zahl-pop 0.4s ease-out var(--d) both; }

@keyframes zaehlen { 0% { stroke: #26324a; stroke-width: 3.5; filter: brightness(1); } 40% { filter: brightness(1.08) drop-shadow(0 0 6px #1fa3bc); stroke: #1fa3bc; stroke-width: 7; } 100% { stroke: #1fa3bc; stroke-width: 5.5; filter: brightness(1); } }
@keyframes leuchten { 0% { stroke: #26324a; stroke-width: 3.5; } 40% { filter: drop-shadow(0 0 8px #f5a524); stroke: #d98200; stroke-width: 7.5; } 100% { stroke: #d98200; stroke-width: 5.5; } }
@keyframes zurueck { to { opacity: 0.3; } }
@keyframes zahl-pop { 0% { opacity: 0; transform: scale(0.2); } 65% { opacity: 1; transform: scale(1.35); } 100% { opacity: 1; transform: scale(1); } }

@media (prefers-reduced-motion: reduce) {
  .teil--alle .teil__form, .teil--alle .teil__zahl, .teil--blass .teil__form, .teil--gefaerbt .teil__form, .teil--gefaerbt .teil__zahl { animation: none; }
  .teil--blass .teil__form { opacity: 0.3; }
}
</style>
