<script setup lang="ts">
/* Sortiermaschine: Zahlen in drei Kisten legen. Ziehen, oder zuerst die Zahl und dann die Kiste antippen. */
import { computed, ref } from 'vue'
import type { SpielMarke } from '../../api'
import { KISTEN } from '../../api/teilerSpiel'
import { handStil, useZiehen } from './ziehen'

const props = defineProps<{ zahlen: number[]; ein: string[]; marken: SpielMarke[]; gesperrt?: boolean }>()
const emit = defineEmits<{ setze: [i: number, wert: string] }>()
const gewaehlt = ref<number | null>(null)
const inKiste = computed(() => KISTEN.map((_, k) => props.zahlen.flatMap((_z, i) => (props.ein[i] === String(k) ? [i] : []))))
function lege(i: number, k: string) { if (props.gesperrt) return; gewaehlt.value = null; emit('setze', i, k) }
const { zug, greif, schieb, lassLos, getippt } = useZiehen<number>({ darf: () => !props.gesperrt, fallen: (i, ziel) => lege(i, ziel ?? '') })
const inHand = (i: number) => !!zug.value?.aktiv && zug.value.teil === i
</script>

<template>
  <div class="tk" @pointermove="schieb" @pointerup="lassLos" @pointercancel="lassLos">
    <div class="tk-vorrat" role="group" aria-label="Zahlen">
      <button
        v-for="(z, i) in zahlen" :key="z" type="button" class="tk-karte" :class="{ 'tk-karte--an': gewaehlt === i, 'tk-weg': !!ein[i] || inHand(i) }" :disabled="gesperrt || !!ein[i]" :aria-pressed="gewaehlt === i"
        @pointerdown="greif($event, i)" @click="getippt(() => { gewaehlt = gewaehlt === i ? null : i })"
      >{{ z }}</button>
    </div>
    <div class="tk-kisten">
      <div v-for="(name, k) in KISTEN" :key="name" class="tk-kiste" :class="{ 'tk-kiste--ueber': zug?.aktiv && zug.ueber === String(k), 'tk-kiste--offen': gewaehlt !== null }" :data-ziel="k" @click="gewaehlt !== null && getippt(() => lege(gewaehlt!, String(k)))">
        <button type="button" class="tk-name" :disabled="gesperrt || gewaehlt === null" :aria-label="`In die Kiste ${name} legen`">{{ name }}</button>
        <div class="tk-inhalt">
          <button v-for="i in inKiste[k]" :key="i" type="button" class="tk-karte" :class="[marken[i] ? `tk-${marken[i]}` : '', { 'tk-weg': inHand(i) }]" :disabled="gesperrt" :aria-label="`${zahlen[i]} wieder herausnehmen`" @pointerdown="greif($event, i)" @click.stop="getippt(() => (gewaehlt === null ? lege(i, '') : lege(gewaehlt, String(k))))">{{ zahlen[i] }}</button>
        </div>
      </div>
    </div>
    <p class="tk-klein" :class="{ 'tk-weg': gesperrt }">Ziehe jede Zahl in eine Kiste. Oder tippe zuerst die Zahl und dann die Kiste an.</p>
    <Teleport to="body"><div v-if="zug?.aktiv" class="tk-karte tk-hand" data-thema="schueler" :style="{ ...handStil(zug), width: `${zug.breite}px`, height: `${zug.hoehe}px` }" aria-hidden="true">{{ zahlen[zug.teil] }}</div></Teleport>
  </div>
</template>

<style scoped>
.tk { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-4); width: 100%; }
.tk p { margin: 0; }
button { font: inherit; color: inherit; }
.tk-vorrat { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--abstand-2); }
.tk-karte { box-sizing: border-box; display: flex; align-items: center; justify-content: center; width: 64px; height: 52px; padding: 0; font-weight: var(--gewicht-fett); color: var(--aufg-frage-text); background: var(--aufg-antwort-a-kante); border: var(--linie-mittel) solid var(--aufg-antwort-a-1); border-radius: var(--radius-klein); touch-action: none; user-select: none; -webkit-user-select: none; }
.tk-karte:disabled { opacity: 1; }
.tk-karte--an { outline: var(--linie-aktiv) solid var(--aufg-gold-1); outline-offset: 2px; }
.tk-weg { visibility: hidden; }
.tk-kisten { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--abstand-3); width: min(100%, 660px); }
.tk-kiste { display: flex; flex-direction: column; background: var(--aufg-zweit-flaeche); border: var(--linie-aktiv) solid var(--aufg-chip-rand); border-top-style: dashed; border-radius: var(--radius-klein); }
.tk-kiste--offen { border-color: var(--aufg-gold-rand); cursor: pointer; }
.tk-kiste--ueber { border-color: var(--aufg-gold-1); }
.tk-name { display: flex; align-items: center; justify-content: center; min-height: 3.2em; padding: var(--abstand-1); font-size: var(--text-normal); font-weight: var(--gewicht-fett); background: none; border: 0; border-bottom: var(--linie-mittel) solid var(--aufg-chip-rand); }
.tk-name:disabled { opacity: 1; }
.tk-inhalt { display: flex; flex-wrap: wrap; align-content: flex-start; justify-content: center; gap: var(--abstand-2); min-height: 132px; padding: var(--abstand-2); }
.tk-klein { text-align: center; font-size: var(--text-normal); }
.tk-hand { position: fixed; left: 0; top: 0; z-index: 50; pointer-events: none; font-size: var(--spiel-geschichte); }
.tk-richtig { border-color: var(--aufg-richtig); }
.tk-fast { border-color: var(--aufg-fast-ring); background: var(--aufg-fast-flaeche); }
.tk-loesung { border-color: var(--aufg-richtig); border-style: dashed; }
@media (max-width: 600px) { .tk-kisten { gap: var(--abstand-2); } .tk-name { min-height: 4.8em; } .tk-inhalt { min-height: 188px; } }
</style>
