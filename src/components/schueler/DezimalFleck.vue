<script setup lang="ts">
/* Resultatblatt: Auf Platz 2 ist eine Ziffer verschmiert. Das Kind tippt alle Ziffern an, die passen. */
import type { SpielMarke } from '../../api'
import { dez, type DezimalSpiel } from '../../api/dezimalSpiel'

const props = defineProps<{ spiel: Extract<DezimalSpiel, { art: 'dFleck' }>; ein: string[]; marken: SpielMarke[]; gesperrt?: boolean }>()
const emit = defineEmits<{ aendern: [ein: string[]] }>()
const tippe = (i: number) => { if (!props.gesperrt) emit('aendern', props.ein.map((x, k) => (k === i ? (x ? '' : '1') : x))) }
</script>

<template>
  <div class="dv">
    <ol class="dv-blatt" aria-label="Resultate">
      <li><span>Platz 1</span><b>{{ dez(spiel.oben) }} m</b></li>
      <li><span>Platz 2</span><b>{{ spiel.vor }}<svg viewBox="0 0 30 34" class="dv-fleck" role="img" aria-label="verschmierte Ziffer"><path d="M5 9c3-7 9-3 12-6s8 1 9 7-1 7 1 12-3 9-8 8-6 3-11 1-6-6-4-10-2-7 1-12z" /></svg>{{ spiel.nach }} m</b></li>
      <li><span>Platz 3</span><b>{{ dez(spiel.unten) }} m</b></li>
    </ol>
    <p class="dv-klein">Tippe alle Ziffern an, die passen.</p>
    <div class="dv-ziffern" role="group" aria-label="Ziffern">
      <button v-for="(x, i) in ein" :key="i" type="button" :aria-pressed="!!x" :class="[{ 'dv-an': x }, x && marken[i] ? `dv-${marken[i]}` : '']" :disabled="gesperrt" @click="tippe(i)">{{ i }}</button>
    </div>
  </div>
</template>

<style scoped>
.dv { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-3); width: 100%; }
.dv-blatt { box-sizing: border-box; display: flex; flex-direction: column; width: min(100%, 300px); margin: 0; padding: var(--abstand-1) var(--abstand-4); list-style: none; background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-chip-rand); border-radius: var(--radius-klein); }
.dv-blatt li { display: flex; align-items: center; justify-content: space-between; min-height: 46px; }
.dv-blatt li + li { border-top: var(--linie-mittel) solid var(--aufg-chip-rand); }
.dv-blatt b { display: flex; align-items: center; font-variant-numeric: tabular-nums; white-space: pre; }
.dv-fleck { width: 1.2em; height: 1.4em; fill: var(--aufg-bild-blau); }
.dv .dv-klein { margin: 0; font-size: var(--text-normal); }
.dv-ziffern { display: grid; grid-template-columns: repeat(5, 56px); gap: var(--abstand-2); }
.dv-ziffern button { height: 52px; padding: 0; font: inherit; font-weight: var(--gewicht-fett); color: inherit; background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-chip-rand); border-radius: var(--radius-klein); }
.dv-ziffern button:disabled { opacity: 1; }
.dv-ziffern .dv-an { background: var(--aufg-antwort-a-kante); border-color: var(--aufg-gold-1); }
.dv-ziffern .dv-richtig { border-color: var(--aufg-richtig); }
.dv-ziffern .dv-fast { border-color: var(--aufg-fast-ring); background: var(--aufg-fast-flaeche); }
.dv-ziffern .dv-loesung { border-color: var(--aufg-richtig); border-style: dashed; }
</style>
