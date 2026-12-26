<script setup lang="ts">
/* Karten auf Plätze legen: Temperaturen ordnen oder eine Zahl aus Minus und Ziffern bauen.
   Antippen legt eine Karte auf den nächsten freien Platz, eine gelegte Karte kommt wieder zurück. Ziehen geht auch. */
import { computed } from 'vue'
import { vorlesen } from '../../api/dezimalSpiel'
import BruchText from './BruchText.vue'
import { handStil, useZiehen } from './ziehen'

const props = defineProps<{ karten: string[]; einheit?: string; /** Kleine Karten nebeneinander, auch ohne Einheit */ reihe?: boolean; /** Text unter jedem Platz */ plaetze: string[]; ein: string[]; marken: string[]; gesperrt?: boolean; /** Auf den ersten Platz passt nur die Minuskarte */ vorzeichen?: boolean; /** Rechenzeichen zwischen den Plätzen */ op?: string; hilfe: string }>()
const emit = defineEmits<{ aendern: [ein: string[]] }>()
const klein = computed(() => !!props.einheit || !!props.reihe)
const passt = (k: string, i: number) => !props.vorzeichen || (k === '−') === (i === 0)
const text = (k: string) => (props.einheit ? `${k}\u00a0${props.einheit}` : k)
/** Nach einem Rechenzeichen steht eine negative Zahl in Klammern */
const imPlatz = (k: string, i: number) => (props.op && i && k.startsWith('−') ? `(${k})` : text(k))
const liegt = computed(() => new Set(props.ein.filter(Boolean)))
const { zug, greif, schieb, lassLos, getippt } = useZiehen<string>({ darf: () => !props.gesperrt, fallen: (k, ziel) => (ziel === null ? weg(k) : lege(k, Number(ziel))) })
function weg(k: string) { if (!props.gesperrt && liegt.value.has(k)) emit('aendern', props.ein.map((x) => (x === k ? '' : x))) }
/** Liegt dort schon eine Karte, tauschen die zwei ihren Platz */
function lege(k: string, i: number) {
  if (props.gesperrt || !passt(k, i)) return
  const alt = props.ein[i], her = props.ein.indexOf(k)
  emit('aendern', props.ein.map((x, j) => (j === i ? k : j === her ? alt : x)))
}
function tippe(k: string) { const i = props.ein.findIndex((x, j) => !x && passt(k, j)); if (i >= 0) lege(k, i) }
</script>

<template>
  <div class="nk2" @pointermove="schieb" @pointerup="lassLos" @pointercancel="lassLos">
    <div class="nk2-vorrat" role="group" aria-label="Karten">
      <button v-for="k in karten" :key="k" type="button" class="nk2-karte" :class="{ 'nk2-unsichtbar': liegt.has(k) || (zug?.aktiv && zug.teil === k), 'nk2-karte--klein': klein, 'nk2-karte--schmal': klein && !einheit, 'nk2-karte--lang': klein && karten.some((x) => x.length > 7 && !x.includes('{')) }" :disabled="gesperrt || liegt.has(k)" :aria-label="k === '−' ? 'Minuskarte' : vorlesen(text(k))" @pointerdown="greif($event, k)" @click="getippt(() => tippe(k))"><BruchText v-if="k.includes('{')" :text="k" /><template v-else>{{ text(k) }}</template></button>
    </div>
    <ol class="nk2-plaetze" :class="{ 'nk2-plaetze--reihe': klein, 'nk2-plaetze--op': op }" :style="{ '--n': plaetze.length }">
      <li v-for="(p, i) in plaetze" :key="i" :data-ziel="i" class="nk2-platz" :class="{ 'nk2-platz--ueber': zug?.aktiv && zug.ueber === String(i) && passt(zug.teil, i) }">
        <span v-if="op && i" class="nk2-op">{{ op }}</span>
        <button v-if="ein[i]" type="button" class="nk2-karte" :class="[marken[i], { 'nk2-karte--klein': klein, 'nk2-blass': zug?.aktiv && zug.teil === ein[i] }]" :disabled="gesperrt" :aria-label="`${ein[i] === '−' ? 'Minus' : vorlesen(text(ein[i]))} auf Platz ${i + 1}, wegnehmen`" @pointerdown="greif($event, ein[i])" @click="getippt(() => weg(ein[i]))"><BruchText v-if="ein[i].includes('{')" :text="ein[i]" /><template v-else>{{ imPlatz(ein[i], i) }}</template></button>
        <span v-else class="nk2-leer" :class="marken[i]" aria-label="Leerer Platz" role="img" />
        <span v-if="!op" class="nk2-name">{{ p }}</span>
      </li>
    </ol>
    <p class="nk2-hilfe" :class="{ 'nk2-unsichtbar': gesperrt }">{{ hilfe }}</p>
    <Teleport to="body"><div v-if="zug?.aktiv" data-thema="schueler" class="nk2-karte nk2-geist" :class="{ 'nk2-karte--klein': klein }" :style="{ ...handStil(zug, 0), width: `${zug.breite}px` }" aria-hidden="true"><BruchText v-if="zug.teil.includes('{')" :text="zug.teil" /><template v-else>{{ text(zug.teil) }}</template></div></Teleport>
  </div>
</template>

<style scoped>
.nk2 { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-4); width: 100%; }
.nk2-vorrat { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--abstand-3); }
.nk2-karte {
  box-sizing: border-box; display: flex; align-items: center; justify-content: center; width: 72px; height: 72px; padding: 0; font: inherit; font-size: 30px; font-weight: var(--gewicht-fett); color: var(--aufg-frage-text);
  background: var(--aufg-antwort-a-kante); border: var(--linie-mittel) solid var(--aufg-antwort-a-1); border-radius: var(--radius-klein); touch-action: none; user-select: none; -webkit-user-select: none;
}
.nk2-karte:not(:disabled) { cursor: grab; }
.nk2-karte:disabled { opacity: 1; }
.nk2-karte--klein { width: 84px; height: 60px; font-size: 20px; }
.nk2-plaetze { display: grid; grid-template-columns: repeat(var(--n), minmax(0, auto)); justify-content: center; gap: var(--abstand-3); margin: 0; padding: 0; list-style: none; }
.nk2-platz { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-1); min-width: 0; border-radius: var(--radius-klein); }
.nk2-platz--ueber { background: var(--aufg-gold-hinter); }
.nk2-leer { box-sizing: border-box; width: 72px; height: 72px; border: var(--linie-mittel) dashed var(--aufg-chip-rand); border-radius: var(--radius-klein); }
.nk2-plaetze--reihe .nk2-leer { width: 84px; height: 60px; }
.nk2-name { min-height: 1.3em; font-size: var(--text-normal); color: var(--aufg-text-klein); text-align: center; }
.nk2-plaetze--op { gap: var(--abstand-5); }
.nk2-plaetze--op .nk2-platz { position: relative; }
.nk2-op { position: absolute; right: 100%; top: 0; display: flex; align-items: center; justify-content: center; width: var(--abstand-5); height: 60px; font-size: 24px; font-weight: var(--gewicht-fett); }
.nk2-hilfe { margin: 0; text-align: center; font-size: var(--text-normal); color: var(--aufg-text-klein); }
.nk2-unsichtbar { visibility: hidden; }
.nk2-blass { opacity: 0.35; }
.nk2-geist { position: fixed; left: 0; top: 0; z-index: var(--ebene-hand); pointer-events: none; }
.nk2-karte.ns-richtig, .nk2-leer.ns-loesung { border-color: var(--aufg-richtig); }
.nk2-karte.ns-fast, .nk2-leer.ns-fast { border-color: var(--aufg-fast-ring); background: var(--aufg-fast-flaeche); }
.nk2-karte.ns-loesung { border-color: var(--aufg-richtig); border-style: dashed; }
@media (max-width: 600px) {
  /* Vier Zahlen ohne Einheit haben nebeneinander Platz */
  .nk2-vorrat:has(.nk2-karte--schmal) { gap: var(--abstand-2); }
  .nk2-vorrat .nk2-karte--schmal { width: 72px; }
  .nk2-plaetze--reihe { grid-template-columns: repeat(var(--n), minmax(0, 1fr)); gap: var(--abstand-1); width: 100%; }
  .nk2-plaetze--reihe .nk2-leer, .nk2-plaetze--reihe .nk2-karte { width: 100%; font-size: 15px; }
  .nk2-plaetze--op { grid-template-columns: repeat(var(--n), minmax(0, 84px)); gap: var(--abstand-5); }
  .nk2-plaetze--op .nk2-karte { font-size: 20px; }
  .nk2-plaetze--reihe .nk2-name { font-size: var(--text-klein); }
  .nk2-vorrat .nk2-karte--lang { font-size: 16px; }
}
</style>
