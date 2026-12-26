<script setup lang="ts">
/* Plättchen in der Stellentafel verschieben (ohne «vorrat») oder verteilen (mit «vorrat»). Ziehen und Antippen gehen beide. */
import { computed, ref } from 'vue'
import type { SpielMarke } from '../../api'
import { PLAETTCHEN_MAX, STELLEN } from '../../api/dezimalSpiel'
import { handStil, useZiehen } from './ziehen'

const props = defineProps<{ /** Eingaben der drei Spalten */ ein: string[]; marken: SpielMarke[]; /** So viele Plättchen gibt es zum Verteilen */ vorrat?: number; gesperrt?: boolean }>()
const emit = defineEmits<{ aendern: [ein: string[]] }>()
const namen = STELLEN.slice(0, 3)
const da = (s: number) => Number(props.ein[s] || 0)
const rest = computed(() => (props.vorrat ?? 0) - da(0) - da(1) - da(2))
const marke = (i: number) => (props.marken[i] ? `dl-${props.marken[i]}` : '')
/** Beim Verschieben: zuerst die Spalte antippen, aus der ein Plättchen weggeht */
const von = ref(-1)
/** −1: Vorrat */
function verschiebe(a: number, b: number) {
  von.value = -1
  if (props.gesperrt || a === b || (a >= 0 ? !da(a) : rest.value < 1) || (b >= 0 && da(b) >= PLAETTCHEN_MAX) || (b < 0 && props.vorrat === undefined)) return
  emit('aendern', props.ein.map((x, i) => (i === a ? String(da(i) - 1 || '') : i === b ? String(da(i) + 1) : x)))
}
let fallen = 0
const { zug, greif, schieb, lassLos } = useZiehen<number>({ darf: () => !props.gesperrt, fallen: (a, ziel) => { fallen = Date.now(); if (ziel !== null || props.vorrat !== undefined) verschiebe(a, ziel === null ? -1 : Number(ziel)) } })
/** Gleich nach dem Ziehen kommt je nach Browser noch ein Klick: der zählt nicht */
function tippe(s: number) {
  if (props.gesperrt || Date.now() - fallen < 80) return
  if (props.vorrat !== undefined) verschiebe(-1, s)
  else if (von.value < 0) { if (da(s)) von.value = s } else verschiebe(von.value, s)
}
const inHand = (s: number, i: number) => !!zug.value?.aktiv && zug.value.teil === s && i === (s < 0 ? rest.value : da(s))
const hinweis = computed(() => (props.vorrat !== undefined ? 'Ziehe die Plättchen in die Spalten oder tippe eine Spalte an.' : von.value < 0 ? 'Ziehe ein Plättchen in eine andere Spalte. Oder tippe zuerst die Spalte an, aus der es weggeht.' : 'Tippe jetzt die Spalte an, in die das Plättchen kommt.'))
</script>

<template>
  <div class="dl" @pointermove="schieb" @pointerup="lassLos" @pointercancel="lassLos">
    <div class="dl-tafel">
      <div v-for="(name, s) in namen" :key="name" class="dl-spalte" :class="[marke(s), { 'dl-ueber': (zug?.aktiv && zug.ueber === String(s)) || von === s }]" :data-ziel="s" @click="tippe(s)">
        <button type="button" class="dl-name" :disabled="gesperrt" :aria-label="`${name}: ${da(s)} Plättchen${vorrat !== undefined ? ', eines dazulegen' : von < 0 ? ', eines wegnehmen' : ', hierher schieben'}`">{{ name }}</button>
        <div class="dl-steine"><button v-for="i in da(s)" :key="i" type="button" class="dl-stein" :class="{ 'dl-weg': inHand(s, i) }" :disabled="gesperrt" tabindex="-1" aria-hidden="true" @pointerdown="greif($event, s)" /></div>
        <button v-if="vorrat !== undefined" type="button" class="dl-minus" :class="{ 'dl-weg': gesperrt }" :disabled="gesperrt || !da(s)" :aria-label="`${name}: Plättchen wegnehmen`" @click.stop="verschiebe(s, -1)">−</button>
      </div>
      <i class="dl-punkt" aria-hidden="true" />
    </div>
    <div v-if="vorrat !== undefined" class="dl-vorrat" :aria-label="`Noch ${rest} Plättchen zu verteilen`" role="group"><button v-for="i in Math.max(0, rest)" :key="i" type="button" class="dl-stein" :class="{ 'dl-weg': inHand(-1, i) }" :disabled="gesperrt" tabindex="-1" aria-hidden="true" @pointerdown="greif($event, -1)" /></div>
    <p class="dl-hinweis" :class="{ 'dl-weg': gesperrt }">{{ hinweis }}</p>
    <Teleport to="body"><div v-if="zug?.aktiv" class="dl-stein dl-hand" data-thema="schueler" :style="handStil(zug)" aria-hidden="true" /></Teleport>
  </div>
</template>

<style scoped>
.dl { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-3); width: 100%; }
button { font: inherit; color: inherit; }
.dl-tafel { position: relative; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--abstand-2); width: min(100%, 480px); }
.dl-spalte { display: flex; flex-direction: column; background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-chip-rand); border-radius: var(--radius-klein); cursor: pointer; }
.dl-ueber { border-color: var(--aufg-gold-1); }
.dl-name { padding: var(--abstand-2) 0; font-size: var(--text-normal); font-weight: var(--gewicht-fett); background: none; border: 0; border-bottom: var(--linie-mittel) solid var(--aufg-chip-rand); }
.dl-name:disabled { opacity: 1; }
/* Zwei Spalten zu fünf Plättchen, damit man die Fünf sieht */
.dl-steine { display: grid; grid-auto-flow: column; grid-template-rows: repeat(5, 32px); grid-auto-columns: 32px; justify-content: center; gap: 6px; padding: var(--abstand-2) 0; }
.dl-minus { height: 40px; margin: 0 var(--abstand-2) var(--abstand-2); font-size: var(--text-gross); font-weight: var(--gewicht-fett); background: transparent; border: var(--linie-mittel) solid var(--aufg-chip-rand); border-radius: var(--radius-klein); }
.dl-minus:disabled { opacity: .4; }
/* Der Punkt nach den Einern */
.dl-punkt { position: absolute; left: calc(33.333% - 6px); bottom: 14px; width: 12px; height: 12px; background: var(--aufg-frage-text); border-radius: 50%; pointer-events: none; }
.dl-stein { flex: none; box-sizing: border-box; width: 32px; height: 32px; padding: 0; background: var(--aufg-bild-blau); border: 0; border-radius: 50%; touch-action: none; user-select: none; -webkit-user-select: none; }
.dl-stein:disabled { opacity: 1; }
.dl-hand { position: fixed; left: 0; top: 0; z-index: 50; pointer-events: none; }
.dl-weg { visibility: hidden; }
.dl-vorrat { display: flex; justify-content: center; gap: 6px; min-height: 32px; }
.dl-hinweis { max-width: 480px; min-height: 2.8em; margin: 0; text-align: center; font-size: var(--text-normal); line-height: 1.4; }
.dl-richtig { border-color: var(--aufg-richtig); }
.dl-fast { border-color: var(--aufg-fast-ring); }
.dl-loesung { border-color: var(--aufg-richtig); border-style: dashed; }
</style>
