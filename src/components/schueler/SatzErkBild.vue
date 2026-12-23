<script setup lang="ts">
/* Erklärung «Wortarten im Satz»: Der Satz der Aufgabe auf Wortkarten, nach der Antwort färbt sich das geprüfte Wort.
   Oder das Verb als Karte, die sich in ihre zwei Teile trennt. */
import { computed } from 'vue'
import type { SpielMarke } from '../../api'
import type { ErkBild } from '../../api/erklaerungKarte'
import SpracheSpiel from './SpracheSpiel.vue'

const props = defineProps<{ bild: Extract<ErkBild, { art: 'satz' | 'verbteilen' }>; fertig: boolean }>()
const marken = computed((): SpielMarke[] => { const b = props.bild; return b.art === 'satz' && props.fertig ? b.nachher.map((x, i) => (x !== b.vorher[i] ? 'richtig' : '')) : [] })
</script>

<template>
  <SpracheSpiel v-if="bild.art === 'satz'" :spiel="bild.spiel" :ein="fertig ? bild.nachher : bild.vorher" :marken="marken" gesperrt bild />
  <p v-else class="vt" :class="{ 'vt--trennt': bild.teile }"><template v-if="bild.teile"><span>{{ bild.teile[0] }}</span><span>{{ bild.teile[1] }}</span></template><span v-else>{{ bild.ganz }}</span></p>
</template>

<style scoped>
.vt { display: flex; align-items: center; justify-content: center; min-height: 72px; margin: auto 0; font-size: var(--spiel-schrift); font-weight: var(--gewicht-fett); }
.vt span { padding: var(--abstand-2) var(--abstand-3); color: var(--aufg-knopf-text); background: var(--wort-verb); border-radius: var(--radius-klein); }
.vt--trennt span:first-child { padding-right: 2px; animation: vt-links 0.6s ease-in-out 0.8s both; }
.vt--trennt span:last-child { padding-left: 2px; animation: vt-rechts 0.6s ease-in-out 0.8s both; }
@keyframes vt-links { from { border-radius: var(--radius-klein) 0 0 var(--radius-klein); } to { padding-right: var(--abstand-3); transform: translateX(-18px); } }
@keyframes vt-rechts { from { border-radius: 0 var(--radius-klein) var(--radius-klein) 0; } to { padding-left: var(--abstand-3); transform: translateX(18px); } }
@media (prefers-reduced-motion: reduce) { .vt span { animation-duration: 1ms !important; animation-delay: 0s !important; } }
</style>
