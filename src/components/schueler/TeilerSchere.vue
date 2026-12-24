<script setup lang="ts">
/* Eine Zahl mit der Schere durchschneiden. Das hintere Stück leuchtet, danach entscheidet das Kind: teilbar oder nicht. */
import { computed } from 'vue'
import type { SpielMarke } from '../../api'

const props = defineProps<{ zahl: number; ein: string[]; marken: SpielMarke[]; gesperrt?: boolean }>()
const emit = defineEmits<{ setze: [i: number, wert: string] }>()
const ziffern = computed(() => String(props.zahl).split(''))
/** So viele Ziffern liegen hinter dem Schnitt nach der Ziffer i */
const hinter = (i: number) => ziffern.value.length - 1 - i
const schnitt = computed(() => Number(props.ein[0] || 0))
const marke = (i: number) => (props.marken[i] ? `ts-${props.marken[i]}` : '')
</script>

<template>
  <div class="tc">
    <div class="tc-zahl" role="group" :aria-label="`Die Zahl ${zahl} zerschneiden`">
      <template v-for="(z, i) in ziffern" :key="i">
        <span class="tc-ziffer" :class="[{ 'tc-hinten': schnitt > hinter(i) }, schnitt > hinter(i) ? marke(0) : '']">{{ z }}</span>
        <button v-if="hinter(i) > 0" type="button" class="tc-schere" :class="{ 'tc-schere--an': schnitt === hinter(i) }" :disabled="gesperrt" :aria-pressed="schnitt === hinter(i)" :aria-label="`Vor den letzten ${hinter(i)} Ziffern schneiden`" @click="emit('setze', 0, String(hinter(i)))">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="7" cy="19" r="3" /><circle cx="17" cy="19" r="3" /><path d="M8.6 16.4L17 3M15.4 16.4L7 3" /></svg>
        </button>
      </template>
    </div>
    <div class="wahlgruppe tc-wahl" role="group" aria-label="Ist die Zahl durch 4 teilbar?">
      <button type="button" class="wahlknopf" :class="[{ 'wahlknopf--an': ein[1] === 'ja' }, ein[1] === 'ja' ? marke(1) : '']" :disabled="gesperrt" :aria-pressed="ein[1] === 'ja'" @click="emit('setze', 1, 'ja')">teilbar</button>
      <button type="button" class="wahlknopf wahlknopf--b" :class="[{ 'wahlknopf--an': ein[1] === 'nein' }, ein[1] === 'nein' ? marke(1) : '']" :disabled="gesperrt" :aria-pressed="ein[1] === 'nein'" @click="emit('setze', 1, 'nein')">nicht teilbar</button>
    </div>
  </div>
</template>

<style scoped>
.tc { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-5); width: 100%; }
.tc-zahl { display: flex; align-items: center; }
.tc-ziffer { box-sizing: border-box; display: flex; align-items: center; justify-content: center; width: 48px; height: 66px; font-size: 32px; font-weight: var(--gewicht-fett); background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-chip-rand); border-radius: var(--radius-klein); transition: background 0.3s, border-color 0.3s; }
.tc-hinten { background: var(--aufg-antwort-a-kante); border-color: var(--aufg-antwort-a-1); }
.tc-schere { display: flex; align-items: center; justify-content: center; width: 40px; height: 66px; padding: 0; background: none; border: 0; transition: width 0.3s; }
.tc-schere svg { width: 26px; height: 26px; fill: none; stroke: var(--aufg-gold-1); stroke-width: 2; stroke-linecap: round; opacity: 0.55; }
.tc-schere--an { width: 58px; }
.tc-schere--an svg { opacity: 1; }
.tc-wahl { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--abstand-4); }
.tc-wahl button { min-height: 56px; padding: 0 var(--abstand-5); font: inherit; font-weight: var(--gewicht-fett); }
.ts-richtig, .ts-loesung { border-color: var(--aufg-richtig); }
.ts-fast { border-color: var(--aufg-fast-ring); }
@media (max-width: 600px) { .tc-schere { width: 34px; } .tc-schere--an { width: 46px; } }
@media (prefers-reduced-motion: reduce) { .tc-ziffer, .tc-schere { transition: none; } }
</style>
