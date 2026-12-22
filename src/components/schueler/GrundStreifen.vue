<script setup lang="ts">
/* Ein Streifen aus Stücken, darunter die Klammer mit dem Ganzen (Erklärungen zu Grundoperationen, Level 5).
   «fertig»: Die gesuchte Zahl erscheint, was weggeht, wird blass. Der Streifen behält seinen Platz. */
import type { Streifen } from '../../api/erklaerungGrund5'
import type { Wechsel } from '../../api/erklaerungGrund3'

const props = defineProps<{ streifen: Streifen; fertig: boolean }>()
const txt = (w: Wechsel) => (props.fertig ? w.d ?? w.t : w.t)
const neu = (w: Wechsel) => props.fertig && w.d !== undefined
</script>

<template>
  <div class="gst" :style="{ width: `${100 / (streifen.platz ?? 1)}%` }">
    <div class="gst__reihe">
      <span v-for="(s, i) in streifen.stuecke" :key="i" class="gst__stueck" :class="[`gst__stueck--${s.f}`, { 'gst__stueck--weg': s.weg && fertig, 'gst__stueck--an': s.t.an, 'gst__stueck--eng': streifen.stuecke.length > 6 }]" :style="{ flexGrow: s.b, animationDelay: `${i * 90}ms` }"><b :key="txt(s.t)" :class="{ gst__neu: neu(s.t) }">{{ txt(s.t) }}</b></span>
    </div>
    <template v-if="streifen.klammer">
      <span class="gst__klammer" aria-hidden="true" />
      <span class="gst__ganz" :class="{ 'gst__ganz--an': streifen.klammer.an }"><b :key="txt(streifen.klammer)" :class="{ gst__neu: neu(streifen.klammer) }">{{ txt(streifen.klammer) }}</b></span>
    </template>
  </div>
</template>

<style scoped>
.gst { transition: width 0.9s ease-in-out; font-size: var(--spiel-geschichte); font-weight: var(--gewicht-fett); }
.gst b { display: inline-block; }
.gst__reihe { display: flex; gap: 3px; height: 2.4em; }
.gst__stueck { box-sizing: border-box; display: grid; place-items: center; flex: 1 1 0; min-width: 0; white-space: nowrap; color: var(--aufg-knopf-text); border: var(--linie-mittel) solid transparent; border-radius: var(--radius-klein); transition: opacity 0.8s, transform 0.8s ease-in, flex-grow 0.9s; animation: gst-auf 0.5s ease-out both; }
.gst__stueck--eng { font-size: 0.82em; }
.gst__stueck--a { background: var(--aufg-antwort-a-1); }
.gst__stueck--b { background: var(--aufg-antwort-b-1); }
.gst__stueck--leer { color: var(--aufg-frage-text); border: var(--linie-mittel) dashed var(--aufg-teil-rand-erk); }
.gst__stueck--leer.gst__stueck--an { border-color: var(--aufg-gold-1); }
.gst__stueck--weg { translate: 0 0.5em; filter: opacity(0.35); }
.gst__klammer { display: block; height: 0.5em; margin-top: 0.25em; border: var(--linie-mittel) solid var(--aufg-teil-rand-erk); border-top: 0; border-radius: 0 0 var(--radius-klein) var(--radius-klein); }
.gst__ganz { display: block; min-height: 1.5em; line-height: 1.5; text-align: center; color: var(--aufg-frage-text); }
.gst__ganz--an { color: var(--aufg-gold-1); }
.gst__neu { animation: gst-neu 0.7s ease-out both; }
@keyframes gst-auf { from { opacity: 0; transform: translateX(-14px); } }
@keyframes gst-neu { 0% { opacity: 0; transform: scale(0.4); } 60% { opacity: 1; transform: scale(1.3); } }
@media (prefers-reduced-motion: reduce) { .gst, .gst * { animation: none !important; transition: none !important; } }
</style>
