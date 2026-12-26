<script setup lang="ts">
/* Pfeilkette: oben die Schritte von x zum Ergebnis, unten die Umkehrungen zurück. In einem Feld mit «platz» liegt eine Karte, antippen nimmt sie weg. */
import type { SpielMarke } from '../../api'

export interface KettenPfeil { text: string; /** Nummer des Felds, in das eine Karte kommt */ platz?: number; marke?: SpielMarke; /** noch nicht da */ zu?: boolean }
defineProps<{ werte: string[]; oben: KettenPfeil[]; unten: KettenPfeil[]; /** Diese Zahl rückt gerade von rechts nach */ neu?: number; gesperrt?: boolean }>()
const emit = defineEmits<{ nimm: [platz: number] }>()
</script>

<template>
  <div class="gk" :style="{ '--gk-n': oben.length }">
    <div v-for="(reihe, r) in [oben, unten]" :key="r" class="gk-pfeile" :class="{ 'gk-unten': r }">
      <div v-for="(p, i) in reihe" :key="i" class="gk-pfeil" :class="{ 'gk-zu': p.zu }" :style="{ transitionDelay: `${(r ? reihe.length - 1 - i : i) * 350}ms` }">
        <button v-if="p.platz !== undefined" type="button" class="gk-karte gk-platz" :class="[{ 'gk-voll': p.text }, p.marke ? `gk-${p.marke}` : '']" :disabled="gesperrt || !p.text" :aria-label="p.text ? `Feld ${p.platz + 1}: ${p.text}, wegnehmen` : `Feld ${p.platz + 1}, leer`" @click="emit('nimm', p.platz)">{{ p.text || `${p.platz + 1}.` }}</button>
        <span v-else class="gk-karte">{{ p.text }}</span>
        <svg viewBox="0 0 120 26" aria-hidden="true"><path :d="r ? 'M112 3C96 28 28 28 12 7M10 19L11 6L24 8' : 'M8 23C24 -2 92 -2 108 19M110 7L109 20L96 18'" /></svg>
      </div>
    </div>
    <div class="gk-werte"><span v-for="(w, i) in werte" :key="`${i}${w}`" class="gk-wert" :class="{ 'gk-leer': !w, 'gk-x': w === 'x', 'gk-neu': neu === i }">{{ w }}</span></div>
  </div>
</template>

<style scoped>
.gk { --gk-feld: 54px; display: grid; gap: var(--abstand-1); width: min(100%, 460px); container-type: inline-size; font-weight: var(--gewicht-fett); color: var(--aufg-frage-text); }
.gk-pfeile { grid-row: 1; display: grid; grid-template-columns: repeat(var(--gk-n), minmax(0, 1fr)); padding: 0 calc(var(--gk-feld) / 2); }
.gk-unten { grid-row: 3; }
.gk-werte { grid-row: 2; display: flex; justify-content: space-between; }
.gk-pfeil { display: flex; flex-direction: column; align-items: center; gap: 2px; transition: opacity 0.4s; }
.gk-unten .gk-pfeil { flex-direction: column-reverse; }
.gk-pfeil svg { display: block; width: min(100%, 170px); }
.gk-pfeil path { fill: none; stroke: var(--aufg-bild-gelb); stroke-width: 4; stroke-linecap: round; stroke-linejoin: round; }
.gk-unten path { stroke: var(--aufg-bild-orange); }
.gk-karte { box-sizing: border-box; display: grid; place-items: center; min-width: 64px; height: 44px; padding: 0 var(--abstand-2); font: inherit; font-size: 21px; color: inherit; white-space: nowrap; }
.gk-platz { background: var(--aufg-zweit-flaeche); border: var(--linie-aktiv) dashed var(--aufg-chip-rand); border-radius: var(--radius-klein); }
.gk-platz:disabled { cursor: default; opacity: 1; }
.gk-voll { border-style: solid; border-color: var(--aufg-gold-rand); }
.gk-richtig { border-color: var(--aufg-richtig); }
.gk-fast { border-color: var(--aufg-fast-ring); background: var(--aufg-fast-flaeche); }
.gk-loesung { border-color: var(--aufg-richtig); border-style: dashed; }
.gk-zu { opacity: 0; }
.gk-wert { box-sizing: border-box; display: grid; place-items: center; width: var(--gk-feld); height: 48px; font-size: 24px; background: var(--aufg-zweit-flaeche); border: var(--linie-aktiv) solid var(--aufg-chip-rand); border-radius: var(--radius-klein); }
.gk-x { color: var(--farbe-auf-signal); background: var(--aufg-bild-orange); border-color: var(--aufg-bild-orange); }
.gk-leer { border-style: dashed; }
.gk-neu { animation: gk-rueckt 0.9s ease-in-out; }
@keyframes gk-rueckt { from { transform: translateX(calc((100cqw - var(--gk-feld)) / var(--gk-n))); opacity: 0.3; } }
@media (prefers-reduced-motion: reduce) { .gk-pfeil { transition: none; } .gk-neu { animation: none; } }
</style>
