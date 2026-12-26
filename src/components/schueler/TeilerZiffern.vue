<script setup lang="ts">
/* Ziffernkarten legen: Antippen legt die Karte auf den nächsten freien Platz, Ziehen auf einen bestimmten. */
import { computed } from 'vue'
import type { SpielMarke } from '../../api'
import { handStil, useZiehen } from './ziehen'

const props = defineProps<{ karten: number[]; ein: string[]; marken: SpielMarke[]; gesperrt?: boolean; /** Nach dem ersten Platz steht ein Dezimalpunkt */ punkt?: boolean }>()
const emit = defineEmits<{ aendern: [ein: string[]] }>()
const liegt = computed(() => new Set(props.ein.filter(Boolean)))
/** Die Karte auf einen Platz legen. Liegt sie schon, tauschen die zwei */
function lege(k: string, ziel: number | null) {
  if (props.gesperrt) return
  const alt = props.ein.indexOf(k), weg = ziel === null ? '' : props.ein[ziel]
  emit('aendern', props.ein.map((x, i) => (i === ziel ? k : i === alt ? weg : x)))
}
const tippe = (k: number) => { const frei = props.ein.indexOf(''); if (frei >= 0) lege(String(k), frei) }
const { zug, greif, schieb, lassLos, getippt } = useZiehen<string>({ darf: () => !props.gesperrt, fallen: (k, ziel) => lege(k, ziel === null ? null : Number(ziel)) })
const inHand = (k: string) => !!k && !!zug.value?.aktiv && zug.value.teil === k
</script>

<template>
  <div class="tz" @pointermove="schieb" @pointerup="lassLos" @pointercancel="lassLos">
    <div class="tz-reihe" role="group" aria-label="Deine Zahl">
      <div v-for="(x, i) in ein" :key="i" class="tz-platz" :class="{ 'tz-platz--ueber': zug?.aktiv && zug.ueber === String(i), 'tz-platz--punkt': punkt && !i }" :data-ziel="i">
        <button v-if="x" type="button" class="tz-karte" :class="[marken[i] ? `tz-${marken[i]}` : '', { 'tz-weg': inHand(x) }]" :disabled="gesperrt" :aria-label="`Ziffer ${x} wieder wegnehmen`" @pointerdown="greif($event, x)" @click="getippt(() => lege(x, null))">{{ x }}</button>
      </div>
    </div>
    <div class="tz-reihe" role="group" aria-label="Karten">
      <button v-for="k in karten" :key="k" type="button" class="tz-karte" :class="{ 'tz-weg': liegt.has(String(k)) || inHand(String(k)) }" :disabled="gesperrt || liegt.has(String(k))" @pointerdown="greif($event, String(k))" @click="getippt(() => tippe(k))">{{ k }}</button>
    </div>
    <Teleport to="body"><div v-if="zug?.aktiv" class="tz-karte tz-hand" data-thema="schueler" :style="{ ...handStil(zug), width: `${zug.breite}px`, height: `${zug.hoehe}px` }" aria-hidden="true">{{ zug.teil }}</div></Teleport>
  </div>
</template>

<style scoped>
.tz { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-5); width: 100%; }
.tz-reihe { display: flex; justify-content: center; gap: var(--abstand-3); }
.tz-platz { box-sizing: content-box; width: 60px; height: 72px; border: var(--linie-mittel) dashed var(--aufg-gold-rand); border-radius: var(--radius-klein); }
.tz-platz--punkt { position: relative; margin-right: var(--abstand-4); }
.tz-platz--punkt::after { content: '.'; position: absolute; left: 100%; bottom: 0; width: calc(var(--abstand-4) + var(--abstand-3)); text-align: center; font-size: 44px; line-height: 1; font-weight: var(--gewicht-fett); }
.tz-platz--ueber { border-color: var(--aufg-gold-1); border-style: solid; }
.tz-karte { box-sizing: border-box; display: flex; align-items: center; justify-content: center; width: 60px; height: 72px; padding: 0; font: inherit; font-size: 30px; font-weight: var(--gewicht-fett); color: var(--aufg-frage-text); background: var(--aufg-antwort-a-kante); border: var(--linie-mittel) solid var(--aufg-antwort-a-1); border-radius: var(--radius-klein); touch-action: none; user-select: none; -webkit-user-select: none; }
.tz-karte:disabled { opacity: 1; }
.tz-weg { visibility: hidden; }
.tz-hand { position: fixed; left: 0; top: 0; z-index: 50; pointer-events: none; }
.tz-richtig { border-color: var(--aufg-richtig); }
.tz-fast { border-color: var(--aufg-fast-ring); background: var(--aufg-fast-flaeche); }
.tz-loesung { border-color: var(--aufg-richtig); border-style: dashed; }
</style>
