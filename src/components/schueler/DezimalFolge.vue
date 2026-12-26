<script setup lang="ts">
/* Zähler läuft: Die ersten Zahlen stehen da, die nächsten tippt das Kind ein. Bei «rollt» ist der Zähler zu sehen und läuft auf Knopfdruck von der ersten bis zur dritten Zahl. */
import { computed, onBeforeUnmount, ref } from 'vue'
import type { SpielMarke } from '../../api'
import { dez, nachPunkt, nurDezimal, type DezimalSpiel } from '../../api/dezimalSpiel'
import DezimalZaehler from './DezimalZaehler.vue'

const props = defineProps<{ spiel: Extract<DezimalSpiel, { art: 'dFolge' }>; ein: string[]; marken: SpielMarke[]; gesperrt?: boolean }>()
const emit = defineEmits<{ aendern: [ein: string[]] }>()
function zahl(e: Event, i: number) { const el = e.target as HTMLInputElement; el.value = nurDezimal(el.value); if (!props.gesperrt) emit('aendern', props.ein.map((x, k) => (k === i ? el.value : x))) }
const stellen = computed(() => Math.max(1, ...props.spiel.da.map(nachPunkt)))
const stand = ref(props.spiel.da[0]), laeuft = ref(false)
let uhr = 0
/** Rollt von Zahl zu Zahl und macht bei jeder eine kurze Pause */
function los() {
  const { da } = props.spiel
  cancelAnimationFrame(uhr); laeuft.value = true
  let t0 = 0
  const schritt = (t: number) => {
    t0 ||= t
    const k = Math.min(da.length - 1, (t - t0) / 1500), i = Math.min(da.length - 2, Math.floor(k)), a = Math.min(1, Math.max(0, (k - i) * 1.5 - 0.4))
    stand.value = da[i] + (da[i + 1] - da[i]) * a
    if (k < da.length - 1) uhr = requestAnimationFrame(schritt)
    else { stand.value = da[da.length - 1]; laeuft.value = false }
  }
  uhr = requestAnimationFrame(schritt)
}
onBeforeUnmount(() => cancelAnimationFrame(uhr))
</script>

<template>
  <div class="df">
    <template v-if="spiel.rollt">
      <DezimalZaehler :wert="stand" :stellen="stellen" class="df-zaehler" />
      <button type="button" class="df-knopf" :disabled="laeuft" @click="los">Zähler laufen lassen</button>
    </template>
    <div class="df-reihe">
      <span v-for="d in spiel.da" :key="d" class="df-zahl">{{ dez(d) }}</span>
      <input v-for="(x, i) in ein" :key="`e${i}`" type="text" inputmode="decimal" autocomplete="off" :value="x" :disabled="gesperrt" :aria-label="`${spiel.da.length + i + 1}. Zahl`" :class="marken[i] ? `df-${marken[i]}` : ''" @input="zahl($event, i)" />
    </div>
  </div>
</template>

<style scoped>
.df { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-4); width: 100%; }
.df-knopf { min-height: 44px; padding: 0 var(--abstand-4); font: inherit; font-size: var(--text-normal); font-weight: var(--gewicht-fett); color: inherit; background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); }
.df-knopf:disabled { opacity: 0.5; }
.df-reihe { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--abstand-2); font-weight: var(--gewicht-fett); }
.df-zahl, input { box-sizing: border-box; display: flex; align-items: center; justify-content: center; width: 96px; height: 56px; border-radius: var(--radius-klein); }
.df-zahl { background: var(--aufg-zweit-flaeche); }
input { padding: 0; text-align: center; font: inherit; color: inherit; background: var(--aufg-zweit-flaeche); border: var(--linie-aktiv) solid var(--aufg-gold-rand); }
input:focus { outline: var(--linie-aktiv) solid var(--aufg-gold-1); outline-offset: var(--fokus-abstand); }
input:disabled { opacity: 1; -webkit-text-fill-color: currentColor; }
.df-richtig { border-color: var(--aufg-richtig); }
.df-fast { border-color: var(--aufg-fast-ring); background: var(--aufg-fast-flaeche); }
.df-loesung { border-color: var(--aufg-richtig); border-style: dashed; }
</style>
