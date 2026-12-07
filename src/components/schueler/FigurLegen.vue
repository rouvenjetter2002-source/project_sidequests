<script setup lang="ts">
/* Eine Figur selbst legen: die Säulen der vorigen Figur liegen schon, rechts daneben tippt das Kind die neue Säule zusammen. */
import { computed } from 'vue'
import { saeulenVon } from './figuren'

const props = defineProps<{ form: 'quadrat' | 'dreieck'; zahlen: number[]; figur: number; belegt: number; gesperrt?: boolean }>()
const emit = defineEmits<{ belegt: [number] }>()
/** Die Säulen der vorigen Figur (die schon daliegen) */
const vorhanden = computed(() => saeulenVon(props.zahlen, props.zahlen.length - 1))
const FELDER = 3
const gelegt = (i: number) => (props.belegt & (1 << i)) !== 0
function tippen(i: number) {
  if (!props.gesperrt) emit('belegt', props.belegt ^ (1 << i))
}
</script>

<template>
  <div class="fl">
    <div class="fl__bild">
      <span v-for="(h, k) in vorhanden" :key="k" class="fl__saeule">
        <span v-for="t in h" :key="t" class="fl__teil" :class="`fl__teil--${form}`" />
      </span>
      <span class="fl__saeule fl__saeule--neu">
        <button v-for="i in FELDER" :key="i" type="button" class="fl__teil fl__feld" :class="[`fl__teil--${form}`, { 'fl__feld--gelegt': gelegt(i - 1) }]" :disabled="gesperrt" :aria-pressed="gelegt(i - 1)" :aria-label="`Feld ${i}`" @click="tippen(i - 1)" />
      </span>
    </div>
    <span class="fl__name">Figur {{ figur }}</span>
  </div>
</template>

<style scoped>
.fl { --zelle: clamp(18px, 4.6vw, 34px); display: flex; flex-direction: column; align-items: center; gap: 12px; }
.fl__bild { display: flex; align-items: flex-end; gap: 5px; height: calc(var(--zelle) * 3 + 10px); }
.fl__saeule { display: flex; flex-direction: column-reverse; gap: 5px; }
.fl__saeule--neu { margin-left: 8px; }
.fl__teil { display: block; width: var(--zelle); height: var(--zelle); padding: 0; background: var(--aufg-chip-akzent); }
.fl__teil--quadrat { border-radius: 5px; }
.fl__teil--dreieck { clip-path: polygon(50% 6%, 100% 94%, 0 94%); }
/* Freie Felder: leer und anklickbar, gelegt = gold */
.fl__feld { box-sizing: border-box; border: 2px dashed var(--aufg-gold-rand); background: var(--aufg-faerbe-leer); cursor: pointer; transition: background 0.15s ease, transform 0.1s ease; }
.fl__teil--dreieck.fl__feld { border: 0; background: var(--aufg-faerbe-hover); }
.fl__feld:hover:not(:disabled) { background: var(--aufg-faerbe-hover); transform: translateY(-1px); }
.fl__feld--gelegt, .fl__feld--gelegt:hover:not(:disabled) { background: var(--aufg-gold-text); border-style: solid; border-color: var(--aufg-gold-text); }
.fl__feld:disabled { cursor: default; }
.fl__name { font-size: 18px; font-weight: 700; color: var(--aufg-text-klein); }
</style>
