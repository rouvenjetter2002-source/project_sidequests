<script setup lang="ts">
/* Vorzeichen-Krimi: Spuren lesen, dann für jede verdeckte Karte das Vorzeichen wählen. Eingaben: pro Karte «+», «−» oder «?». */
import { spurText, type NSpur } from '../../api/negativSpiel'

const props = defineProps<{ farben: string[]; spuren: NSpur[]; unsicher?: boolean; ein: string[]; marken: string[]; gesperrt?: boolean }>()
defineEmits<{ setze: [karte: number, zeichen: string] }>()
const WAHL = [['+', 'positiv'], ['−', 'negativ'], ['?', 'nicht sicher']]
const ton = (f: string) => ({ '--ton': `var(--aufg-bild-${{ Rot: 'rot', Blau: 'blau', Grün: 'gruen', Gelb: 'gelb' }[f]})` })
const zeichen = (i: number) => (props.ein[i] && props.ein[i] !== '?' ? props.ein[i] : '?')
</script>

<template>
  <div class="nkr">
    <ol class="nkr-spuren">
      <li v-for="(s, i) in spuren" :key="i"><b>Spur {{ i + 1 }}:</b> {{ spurText(s, farben) }}</li>
    </ol>
    <div v-for="(f, i) in farben" :key="f" class="nkr-reihe">
      <span class="nkr-karte" :style="ton(f)"><span class="nkr-zeichen" aria-hidden="true">{{ zeichen(i) }}</span>{{ f }}</span>
      <span class="wahlgruppe nkr-wahl" role="group" :aria-label="`Vorzeichen von ${f}`">
        <button v-for="([z, t], k) in unsicher ? WAHL : WAHL.slice(0, 2)" :key="z" type="button" class="wahlknopf nkr-knopf" :class="[{ 'wahlknopf--b': k === 1, 'wahlknopf--c': k === 2, 'wahlknopf--an': ein[i] === z }, ein[i] === z ? marken[i] : '']" :disabled="gesperrt" :aria-pressed="ein[i] === z" @click="$emit('setze', i, z)">{{ t }}</button>
      </span>
    </div>
  </div>
</template>

<style scoped>
.nkr { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-4); width: 100%; }
.nkr-spuren { box-sizing: border-box; display: flex; flex-direction: column; gap: var(--abstand-2); width: min(100%, 460px); margin: 0; padding: var(--abstand-3) var(--abstand-4); list-style: none; background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-chip-rand); border-radius: var(--radius-klein); }
.nkr-spuren b { color: var(--aufg-gold-1); }
.nkr-reihe { display: flex; align-items: center; justify-content: center; gap: var(--abstand-4); }
.nkr-karte { box-sizing: border-box; flex: none; display: flex; flex-direction: column; align-items: center; justify-content: center; width: 68px; height: 72px; font-size: var(--text-normal); font-weight: var(--gewicht-fett); line-height: 1.2; color: var(--ton); background: var(--aufg-zweit-flaeche); border: var(--linie-aktiv) solid var(--ton); border-radius: var(--radius-klein); }
.nkr-zeichen { font-size: 28px; line-height: 1; }
.nkr-wahl { display: flex; gap: var(--abstand-3); }
.nkr-knopf { min-width: 104px; min-height: 52px; padding: 0 var(--abstand-2); font: inherit; font-size: var(--text-normal); }
@media (max-width: 600px) {
  .nkr-reihe { gap: var(--abstand-3); width: 100%; }
  .nkr-wahl { flex: 1; gap: 10px; }
  .nkr-knopf { flex: 1 1 0; min-width: 0; padding: 0 2px; }
}
</style>
