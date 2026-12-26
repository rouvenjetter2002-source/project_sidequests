<script setup lang="ts">
/* Domino: Jeder Stein links trägt eine Gleichung, rechts kommt der Stein mit der Lösung daran. */
import type { SpielMarke } from '../../api'
import { zeigZahl } from '../../api/gleichungSpiel'

const props = defineProps<{ gleichungen: string[]; steine: number[]; ein: string[]; marken: SpielMarke[]; gesperrt?: boolean }>()
const emit = defineEmits<{ aendern: [ein: string[]] }>()
const setze = (i: number, t: string) => { if (!props.gesperrt && i >= 0) emit('aendern', props.ein.map((e, k) => (k === i ? t : e))) }
/** Der Stein kommt an die erste freie Stelle, nochmals antippen nimmt ihn weg */
const tippe = (n: number) => { const da = props.ein.indexOf(String(n)); if (da >= 0) setze(da, ''); else setze(props.ein.indexOf(''), String(n)) }
</script>

<template>
  <div class="gd">
    <div v-for="(g, i) in gleichungen" :key="g" class="gd-reihe">
      <span class="gd-stein">{{ g }}</span>
      <button type="button" class="gd-ende" :class="[{ 'gd-voll': ein[i], 'gd-dran': !gesperrt && ein.indexOf('') === i }, marken[i] ? `gd-${marken[i]}` : '']" :disabled="gesperrt || !ein[i]" :aria-label="ein[i] ? `Lösung zu ${g}: ${ein[i]}, wegnehmen` : `Lösung zu ${g}, leer`" @click="setze(i, '')">{{ ein[i] ? zeigZahl(Number(ein[i])) : '?' }}</button>
    </div>
    <div class="gd-steine" role="group" aria-label="Steine mit Lösungen"><button v-for="n in steine" :key="n" type="button" class="gd-lose" :class="{ 'gd-weg': ein.includes(String(n)) }" :aria-pressed="ein.includes(String(n))" :disabled="gesperrt" @click="tippe(n)">{{ n }}</button></div>
    <p :class="{ 'gd-aus': gesperrt }">Tippe einen Stein an: Er kommt zum hellen Feld. Nochmals antippen nimmt ihn weg.</p>
  </div>
</template>

<style scoped>
.gd { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-3); width: 100%; font-weight: var(--gewicht-fett); }
.gd p { margin: 0; text-align: center; font-size: var(--text-normal); font-weight: var(--gewicht-normal); }
.gd-reihe { display: grid; grid-template-columns: 1.7fr 1fr; width: min(100%, 340px); height: 54px; font-size: 23px; }
.gd-stein, .gd-ende { box-sizing: border-box; display: grid; place-items: center; border: var(--linie-aktiv) solid var(--aufg-bild-gelb); }
.gd-stein { background: var(--aufg-bild-schoko-kante); border-right-width: 1px; border-radius: var(--radius-klein) 0 0 var(--radius-klein); }
.gd-ende { padding: 0; font: inherit; color: inherit; background: var(--aufg-zweit-flaeche); border-left-width: 1px; border-style: dashed; border-radius: 0 var(--radius-klein) var(--radius-klein) 0; }
.gd-ende:disabled { opacity: 1; cursor: default; }
.gd-dran { background: var(--aufg-chip-rand); }
.gd-voll { border-style: solid; background: var(--aufg-bild-schoko-kante); animation: gd-legt 0.25s ease-out; }
.gd-richtig { border-color: var(--aufg-richtig); }
.gd-fast { border-color: var(--aufg-fast-ring); background: var(--aufg-fast-flaeche); }
.gd-loesung { border-color: var(--aufg-richtig); border-style: dashed; }
.gd-steine { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: var(--abstand-2); width: min(100%, 400px); margin-top: var(--abstand-2); }
.gd-lose { height: 50px; padding: 0; font: inherit; font-size: 22px; color: inherit; background: var(--aufg-bild-schoko-kante); border: var(--linie-aktiv) solid var(--aufg-bild-gelb); border-radius: var(--radius-klein); cursor: pointer; }
.gd-lose:disabled { cursor: default; }
.gd-weg { opacity: 0.35; }
.gd-aus { visibility: hidden; }
@keyframes gd-legt { from { transform: translateX(24px); opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .gd-voll { animation: none; } }
</style>
