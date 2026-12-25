<script setup lang="ts">
/* Primbausteine: als Reihe zum Anschauen («steine») oder zum Bauen. Antippen legt einen Baustein dazu oder nimmt ihn weg, Ziehen geht auch. */
import { computed } from 'vue'
import type { SpielMarke } from '../../api'
import { STEINE_MAX } from '../../api/teilerSpiel'
import { handStil, useZiehen } from './ziehen'

const props = defineProps<{ steine?: number[]; karten?: number[]; ein?: string[]; marken?: SpielMarke[]; gesperrt?: boolean }>()
const emit = defineEmits<{ aendern: [ein: string[]] }>()
const farbe = (k: number) => `tq-${[2, 3, 5, 7, 11].includes(k) ? k : 'x'}`
/** Die gelegten Bausteine: Nummer der Karte */
const liegt = computed(() => (props.ein ?? []).flatMap((n, i) => Array.from({ length: Number(n || 0) }, () => i)))
function aendere(i: number, um: number) {
  if (props.gesperrt || (um > 0 && liegt.value.length >= STEINE_MAX)) return
  emit('aendern', (props.ein ?? []).map((x, k) => (k === i ? String(Number(x || 0) + um || '') : x)))
}
/* teil: Nummer der Karte, vom Bau mit 100 dazu */
let fallen = 0
const { zug, greif, schieb, lassLos } = useZiehen<number>({ darf: () => !props.gesperrt, fallen: (t, ziel) => { fallen = Date.now(); if (t < 100 && ziel === 'bau') aendere(t, 1); else if (t >= 100 && ziel !== 'bau') aendere(t - 100, -1) } })
/** Gleich nach dem Ziehen kommt je nach Browser noch ein Klick: der zählt nicht */
function tippe(i: number, um: number) { if (Date.now() - fallen > 80) aendere(i, um) }
const hand = computed(() => (zug.value ? props.karten?.[zug.value.teil % 100] ?? 0 : 0))
</script>

<template>
  <div v-if="steine" class="tq-reihe" role="img" :aria-label="`Bausteine ${steine.join(', ')}`">
    <template v-for="(k, i) in steine" :key="i"><span v-if="i" class="tq-mal">⋅</span><span class="tq-stein" :class="farbe(k)">{{ k }}</span></template>
  </div>
  <div v-else class="tq" @pointermove="schieb" @pointerup="lassLos" @pointercancel="lassLos">
    <div class="tq-bau" :class="{ 'tq-ueber': zug?.aktiv && zug.ueber === 'bau' }" data-ziel="bau" role="group" aria-label="Deine Bausteine">
      <template v-for="(i, k) in liegt" :key="k"><span v-if="k" class="tq-mal">⋅</span><button type="button" class="tq-stein" :class="[farbe(karten![i]), marken?.[i] ? `tq-${marken[i]}` : '']" :disabled="gesperrt" :aria-label="`Baustein ${karten![i]} wegnehmen`" @pointerdown="greif($event, 100 + i)" @click="tippe(i, -1)">{{ karten![i] }}</button></template>
      <span v-if="!liegt.length" class="tq-leer">Tippe Bausteine an oder ziehe sie hierher.</span>
    </div>
    <div class="tq-reihe" :class="{ 'tq-weg': gesperrt }" role="group" aria-label="Vorrat">
      <button v-for="(k, i) in karten" :key="k" type="button" class="tq-stein" :class="farbe(k)" :disabled="gesperrt || liegt.length >= STEINE_MAX" :aria-label="`Baustein ${k} dazulegen`" @pointerdown="greif($event, i)" @click="tippe(i, 1)">{{ k }}</button>
    </div>
    <Teleport to="body"><div v-if="zug?.aktiv" class="tq-stein tq-hand" :class="farbe(hand)" data-thema="schueler" :style="handStil(zug)" aria-hidden="true">{{ hand }}</div></Teleport>
  </div>
</template>

<style scoped>
.tq { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-4); width: 100%; }
.tq-reihe { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: var(--abstand-2); }
.tq-bau { box-sizing: border-box; display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 6px 4px; width: min(100%, 460px); min-height: 76px; padding: var(--abstand-2); border: var(--linie-mittel) dashed var(--aufg-gold-rand); border-radius: var(--radius-klein); }
.tq-ueber { border-color: var(--aufg-gold-1); border-style: solid; }
.tq-leer { text-align: center; font-size: var(--text-normal); }
.tq-mal { font-size: var(--text-gross); font-weight: var(--gewicht-fett); }
.tq-stein { --t1: var(--aufg-antwort-f-1); --t2: var(--aufg-antwort-f-kante); box-sizing: border-box; display: flex; align-items: center; justify-content: center; width: 52px; height: 52px; padding: 0; font: inherit; font-size: var(--text-gross); font-weight: var(--gewicht-fett); color: var(--aufg-frage-text); background: var(--t2); border: var(--linie-aktiv) solid var(--t1); border-radius: var(--radius-klein); touch-action: none; user-select: none; -webkit-user-select: none; }
.tq-stein:disabled { opacity: 1; }
.tq-2 { --t1: var(--aufg-antwort-a-1); --t2: var(--aufg-antwort-a-kante); }
.tq-3 { --t1: var(--aufg-antwort-b-1); --t2: var(--aufg-antwort-b-kante); }
.tq-5 { --t1: var(--aufg-antwort-c-1); --t2: var(--aufg-antwort-c-kante); }
.tq-7 { --t1: var(--aufg-antwort-d-1); --t2: var(--aufg-antwort-d-kante); }
.tq-11 { --t1: var(--aufg-antwort-e-2); --t2: var(--aufg-antwort-e-kante); }
.tq-hand { position: fixed; left: 0; top: 0; z-index: 50; pointer-events: none; }
.tq-weg { visibility: hidden; }
.tq-richtig { border-color: var(--aufg-richtig); }
.tq-fast { border-color: var(--aufg-fast-ring); }
.tq-loesung { border-color: var(--aufg-richtig); border-style: dashed; }
</style>
