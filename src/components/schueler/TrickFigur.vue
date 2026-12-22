<script setup lang="ts">
/* Ein Zahlentrick als Tabelle: links die Anweisungen, daneben Zahlen, Beutel mit Kugeln und Terme. Alle Zeilen stehen von Anfang an da, nur der Inhalt kommt dazu. */
import { computed } from 'vue'
import { schrittKurz, standTerm, trickStaende, type TrickSchritt } from '../../api/lernenL5'
import BeutelBild from './BeutelBild.vue'

const props = defineProps<{ schritte: TrickSchritt[]; /** Zwischenergebnisse, eine oder mehrere Spalten */ werte?: string[]; mehrWerte?: string[][]; bilder?: number; terme?: number; hell?: number; mitBild?: boolean; /** Auf dem Handy niedrigere Zeilen, wenn darunter noch viel Platz haben muss */ knapp?: boolean; /** Diese Zeile zeigt ein Fragezeichen statt der Zahl */ luecke?: number }>()
const staende = computed(() => trickStaende(props.schritte))
const spalten = computed(() => props.mehrWerte ?? (props.werte ? [props.werte] : []))
/** Spalten der Tabelle: nur die, die es gibt (sonst rutscht der Inhalt untereinander) */
const raster = computed(() => [props.mitBild ? '1.1fr' : '1.5fr', ...spalten.value.map(() => (props.mitBild ? '0.5fr' : '0.8fr')), ...(props.mitBild ? ['1.7fr'] : []), ...(props.terme === undefined ? [] : [props.mitBild ? '0.8fr' : '1fr'])].map((x) => `minmax(0, ${x})`).join(' '))
const anweisung = (i: number) => (i === 0 ? 'Deine Zahl' : props.luecke === i - 1 ? `${schrittKurz(props.schritte[i - 1]).slice(0, 1)} ?` : schrittKurz(props.schritte[i - 1]))
</script>

<template>
  <div class="tf" :class="{ 'tf--bild': mitBild, 'tf--knapp': knapp }" :style="{ '--sp': raster }">
    <div v-for="(s, i) in staende" :key="i" class="tf__zeile" :class="{ 'tf__zeile--hell': hell === i }">
      <span class="tf__an">{{ anweisung(i) }}</span>
      <span v-for="(w, k) in spalten" :key="k" class="tf__zahl"><Transition name="tf"><b v-if="w[i] !== undefined">{{ w[i] }}</b></Transition></span>
      <span v-if="mitBild" class="tf__bild"><Transition name="tf"><BeutelBild v-if="(bilder ?? 0) > i" :a="s.a" :b="s.b" /></Transition></span>
      <span v-if="terme !== undefined" class="tf__term"><Transition name="tf"><b v-if="terme > i">{{ standTerm(s) }}</b></Transition></span>
    </div>
  </div>
</template>

<style scoped>
.tf { display: flex; flex-direction: column; gap: 6px; width: min(100%, 560px); margin: 0 auto; }
.tf__zeile { display: grid; grid-template-columns: var(--sp); align-items: center; gap: 8px; min-height: 46px; box-sizing: border-box; padding: 3px 12px; border: 2px solid var(--aufg-chip-rand); border-radius: 10px; background: var(--st-tafel); transition: border-color 0.3s; }
.tf--bild .tf__zeile { min-height: 52px; }
.tf__zeile--hell { border-color: var(--aufg-gold-1); }
.tf__an { font-size: 19px; font-weight: 700; color: var(--aufg-text-leise); }
.tf__zahl, .tf__term { display: grid; justify-items: center; font-size: 21px; font-weight: 800; color: var(--aufg-frage-text); white-space: nowrap; }
.tf__term { color: var(--aufg-gold-text); }
.tf__bild { --bb-mass: 1.1px; }
.tf-enter-active { transition: opacity 0.45s, transform 0.45s; }
.tf-enter-from { opacity: 0; transform: translateY(-8px); }
@media (max-width: 760px) { .tf__zeile, .tf--bild .tf__zeile { gap: 4px; padding: 3px 7px; } .tf--knapp { gap: 3px; } .tf--knapp .tf__zeile { min-height: 34px; padding: 0 7px; } .tf__an { font-size: 15px; } .tf__zahl, .tf__term { font-size: 17px; } .tf__bild { --bb-mass: 0.85px; } }
@media (prefers-reduced-motion: reduce) { .tf-enter-active { transition: none; } }
</style>
