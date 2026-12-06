<script setup lang="ts">
/* Das Bild einer Erklärungs-Karte zum Kürzen in mehreren Schritten: {12|18} = {6|9} = {2|3}.
   Zwischen den Brüchen steht je ein Pfeil oben (Zähler) und unten (Nenner) mit «: Zahl». Der letzte Pfeil wird gezeichnet, dann blendet der neue Bruch ein.
   Die Animation startet, sobald die Karte neu gezeigt wird (die Elternkomponente setzt dafür einen neuen :key). */
import { computed } from 'vue'
import type { ErklaerungsKette } from '../../api'
import { pfeilSpitze } from './pfeil'

const props = defineProps<{ kette: ErklaerungsKette }>()

const BREITE = 64
const ABSTAND = 80
const mitte = (i: number) => BREITE / 2 + i * (BREITE + ABSTAND)
const gesamt = computed(() => mitte(props.kette.brueche.length - 1) + BREITE / 2)
const schritt = computed(() => (props.kette.ruhig ? props.kette.teiler.length : props.kette.schritt))
/* Sichtbarer Teil: nur bis zum aktuellen Bruch. So steht ein einzelner Bruch mittig und das Bild ist nur so breit wie sein Inhalt. */
const sicht = computed(() => mitte(schritt.value) + BREITE / 2)
const breite = computed(() => `${(sicht.value / gesamt.value) * 100}%`)
const animiert = computed(() => !props.kette.ruhig && props.kette.schritt > 0)
const beschreibung = computed(() => props.kette.brueche.map((b) => `${b.z} von ${b.n}`).join(', gekürzt zu '))
</script>

<template>
  <svg class="kette" :class="{ 'kette--ruhig': !animiert }" :style="{ width: breite }" :viewBox="`0 -16 ${sicht} 192`" role="img" :aria-label="beschreibung">
    <g v-for="(b, i) in kette.brueche" :key="`b${i}`" class="bruch" :class="{ 'bruch--aus': i > schritt, 'bruch--neu': animiert && i === schritt, 'bruch--ziel': kette.ruhig && i === kette.brueche.length - 1 }">
      <text :x="mitte(i)" y="72" text-anchor="middle" class="zahl">{{ b.z }}</text>
      <line :x1="mitte(i) - 26" :x2="mitte(i) + 26" y1="83" y2="83" class="strich" />
      <text :x="mitte(i)" y="114" text-anchor="middle" class="zahl">{{ b.n }}</text>
    </g>
    <g v-for="(t, i) in kette.teiler" :key="`p${i}`" class="pfeil" :class="{ 'pfeil--aus': i >= schritt, 'pfeil--neu': animiert && i === schritt - 1 }">
      <text :x="mitte(i) + (BREITE + ABSTAND) / 2" y="83" text-anchor="middle" class="ist">=</text>
      <path :d="`M${mitte(i) + 30} 44 Q${mitte(i) + (BREITE + ABSTAND) / 2} -6 ${mitte(i + 1) - 30} 44`" pathLength="1" class="bogen" />
      <path :d="pfeilSpitze(mitte(i + 1) - 30, 44, mitte(i) + (BREITE + ABSTAND) / 2, -6)" class="spitze" />
      <text :x="mitte(i) + (BREITE + ABSTAND) / 2" y="9" text-anchor="middle" class="mal">: {{ t }}</text>
      <path :d="`M${mitte(i) + 30} 122 Q${mitte(i) + (BREITE + ABSTAND) / 2} 172 ${mitte(i + 1) - 30} 122`" pathLength="1" class="bogen" />
      <path :d="pfeilSpitze(mitte(i + 1) - 30, 122, mitte(i) + (BREITE + ABSTAND) / 2, 172)" class="spitze" />
      <text :x="mitte(i) + (BREITE + ABSTAND) / 2" y="172" text-anchor="middle" class="mal">: {{ t }}</text>
    </g>
  </svg>
</template>

<style scoped>
.kette { width: 100%; max-width: 340px; height: auto; overflow: visible; display: block; margin: 0 auto; }
.zahl { fill: var(--aufg-frage-text); font-size: 38px; font-weight: 800; font-family: inherit; }
.strich { stroke: var(--aufg-frage-text); stroke-width: 5; stroke-linecap: round; }
.ist { fill: var(--aufg-frage-text); font-size: 38px; font-weight: 800; font-family: inherit; dominant-baseline: middle; }
.bogen, .spitze { fill: none; stroke: var(--aufg-gold-text); stroke-width: 3.5; stroke-linecap: round; stroke-linejoin: round; }
.mal { fill: var(--aufg-gold-text); font-size: 24px; font-weight: 800; font-family: inherit; }
.bruch--aus, .pfeil--aus { visibility: hidden; }
.bruch--ziel .zahl { fill: var(--aufg-gold-text); }
.bruch--ziel .strich { stroke: var(--aufg-gold-text); }
.pfeil--neu .bogen { stroke-dasharray: 1; animation: zeichnen 0.45s ease-out 0.1s both; }
.pfeil--neu .spitze, .pfeil--neu .mal, .pfeil--neu .ist { animation: einblenden 0.2s ease-out 0.45s both; }
.bruch--neu { animation: einblenden 0.3s ease-out 0.6s both; }
@keyframes zeichnen { from { stroke-dashoffset: 1; } }
@keyframes einblenden { from { opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .kette * { animation: none !important; } }
</style>
