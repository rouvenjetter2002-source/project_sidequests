<script setup lang="ts">
/* Eine Zahl mit Plättchen in die Stellentafel legen: Spalte antippen legt eines dazu, «−» nimmt eines weg.
   Ziehen geht auch: vom Vorrat in eine Spalte, von Spalte zu Spalte oder hinaus. */
import { computed } from 'vue'
import type { SpielMarke } from '../../api'
import { nurZiffern, SPALTE_MAX, SPALTEN } from '../../api/teilerSpiel'
import { handStil, useZiehen } from './ziehen'

const props = defineProps<{ teiler: number; ein: string[]; marken: SpielMarke[]; gesperrt?: boolean }>()
const emit = defineEmits<{ aendern: [ein: string[]] }>()
const n = computed(() => props.ein.length - 2)
const namen = computed(() => SPALTEN.slice(SPALTEN.length - n.value))
const da = (s: number) => Number(props.ein[s] || 0)
const marke = (i: number) => (props.marken[i] ? `tg-${props.marken[i]}` : '')
const setze = (i: number, wert: string) => { if (!props.gesperrt) emit('aendern', props.ein.map((x, k) => (k === i ? wert : x))) }
/** von −1: aus dem Vorrat. nach −1: hinaus */
function verschiebe(von: number, nach: number) {
  if (props.gesperrt || von === nach || (nach >= 0 && da(nach) >= SPALTE_MAX)) return
  emit('aendern', props.ein.map((x, i) => (i === von ? String(da(i) - 1 || '') : i === nach ? String(da(i) + 1) : x)))
}
let fallen = 0
const { zug, greif, schieb, lassLos } = useZiehen<number>({ darf: () => !props.gesperrt, fallen: (von, ziel) => { fallen = Date.now(); verschiebe(von, ziel === null ? -1 : Number(ziel)) } })
/** Gleich nach dem Ziehen kommt je nach Browser noch ein Klick: der zählt nicht */
function tippe(s: number) { if (Date.now() - fallen > 80) verschiebe(-1, s) }
const inHand = (s: number, i: number) => !!zug.value?.aktiv && zug.value.teil === s && i === da(s)
function anzahl(e: Event) { const el = e.target as HTMLInputElement; el.value = nurZiffern(el.value); setze(n.value, el.value) }
</script>

<template>
  <div class="tg" @pointermove="schieb" @pointerup="lassLos" @pointercancel="lassLos">
    <div class="tg-tafel" :style="{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }">
      <div v-for="(name, s) in namen" :key="name" class="tg-spalte" :class="[marke(s), { 'tg-ueber': zug?.aktiv && zug.ueber === String(s) }]" :data-ziel="s" @click="tippe(s)">
        <button type="button" class="tg-name" :disabled="gesperrt" :aria-label="`${name}: Plättchen dazulegen, jetzt ${da(s)}`">{{ name }}</button>
        <div class="tg-steine"><button v-for="i in da(s)" :key="i" type="button" class="tg-stein" :class="{ 'tg-weg': inHand(s, i) }" :disabled="gesperrt" tabindex="-1" aria-hidden="true" @pointerdown="greif($event, s)" /></div>
        <button type="button" class="tg-minus" :class="{ 'tg-weg': gesperrt }" :disabled="gesperrt || !da(s)" :aria-label="`${name}: Plättchen wegnehmen`" @click.stop="verschiebe(s, -1)">−</button>
      </div>
    </div>
    <div class="tg-vorrat" :class="{ 'tg-weg': gesperrt }"><button type="button" class="tg-stein" tabindex="-1" aria-hidden="true" @pointerdown="greif($event, -1)" /><span>Tippe in eine Spalte oder ziehe Plättchen hinein. Mit − nimmst du eines weg.</span></div>
    <div class="tg-antwort"><label for="tg-anzahl">Plättchen:</label><input id="tg-anzahl" type="text" inputmode="numeric" autocomplete="off" :value="ein[n]" :disabled="gesperrt" :class="marke(n)" @input="anzahl" /></div>
    <div class="wahlgruppe tg-wahl" role="group" :aria-label="`Ist die Zahl durch ${teiler} teilbar?`">
      <button v-for="[w, t] in [['ja', 'teilbar'], ['nein', 'nicht teilbar']]" :key="w" type="button" class="wahlknopf" :class="[{ 'wahlknopf--b': w === 'nein', 'wahlknopf--an': ein[n + 1] === w }, ein[n + 1] === w ? marke(n + 1) : '']" :disabled="gesperrt" :aria-pressed="ein[n + 1] === w" @click="setze(n + 1, w)">{{ t }}</button>
    </div>
    <Teleport to="body"><div v-if="zug?.aktiv" class="tg-stein tg-hand" data-thema="schueler" :style="handStil(zug)" aria-hidden="true" /></Teleport>
  </div>
</template>

<style scoped>
.tg { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-4); width: 100%; }
button { font: inherit; color: inherit; }
.tg-tafel { display: grid; gap: var(--abstand-2); width: min(100%, 480px); }
.tg-spalte { display: flex; flex-direction: column; background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-chip-rand); border-radius: var(--radius-klein); cursor: pointer; }
.tg-ueber { border-color: var(--aufg-gold-1); }
.tg-name { padding: var(--abstand-2) 0; font-size: var(--text-normal); font-weight: var(--gewicht-fett); background: none; border: 0; border-bottom: var(--linie-mittel) solid var(--aufg-chip-rand); }
.tg-name:disabled { opacity: 1; }
/* Zwei Spalten zu fünf Plättchen, damit man die Fünf sieht */
.tg-steine { display: grid; grid-auto-flow: column; grid-template-rows: repeat(5, 32px); grid-auto-columns: 32px; justify-content: center; gap: 6px; padding: var(--abstand-2) 0; }
.tg-minus { height: 40px; margin: 0 var(--abstand-2) var(--abstand-2); font-size: var(--text-gross); font-weight: var(--gewicht-fett); background: var(--aufg-chip-flaeche, transparent); border: var(--linie-mittel) solid var(--aufg-chip-rand); border-radius: var(--radius-klein); }
.tg-minus:disabled { opacity: .4; }
.tg-stein { flex: none; box-sizing: border-box; width: 32px; height: 32px; padding: 0; background: var(--aufg-bild-blau); border: 0; border-radius: 50%; touch-action: none; user-select: none; -webkit-user-select: none; }
.tg-stein:disabled { opacity: 1; }
.tg-hand { position: fixed; left: 0; top: 0; z-index: 50; pointer-events: none; }
.tg-weg { visibility: hidden; }
.tg-vorrat { display: flex; align-items: center; gap: var(--abstand-3); max-width: 480px; font-size: var(--text-normal); }
.tg-antwort { display: flex; align-items: center; gap: var(--abstand-2); font-weight: var(--gewicht-fett); }
input { box-sizing: border-box; width: 4em; height: 2.3em; padding: 0; text-align: center; font: inherit; font-weight: var(--gewicht-fett); color: inherit; background: var(--aufg-zweit-flaeche); border: var(--linie-aktiv) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); }
input:focus { outline: var(--linie-aktiv) solid var(--aufg-gold-1); outline-offset: var(--fokus-abstand); }
input:disabled { opacity: 1; -webkit-text-fill-color: currentColor; }
.tg-wahl { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--abstand-4); }
.tg-wahl button { min-height: 56px; padding: 0 var(--abstand-5); font-weight: var(--gewicht-fett); }
.tg-richtig { border-color: var(--aufg-richtig); }
.tg-fast { border-color: var(--aufg-fast-ring); }
.tg-loesung { border-color: var(--aufg-richtig); border-style: dashed; }
</style>
