<script setup lang="ts">
/* Brüche ordnen: Unten liegen die Karten, oben sind die Plätze «kleinster» bis «grösster».
   Eine Karte antippen legt sie auf den nächsten freien Platz. Eine gelegte Karte antippen legt sie zurück. */
import { computed } from 'vue'
import BruchText from './BruchText.vue'

const props = defineProps<{
  karten: { z: number; n: number }[]
  /** Nummern der gelegten Karten, in der Reihenfolge der Plätze */
  wahl: number[]
  gesperrt: boolean
  /** Nach der Prüfung: pro Platz richtig (true) oder falsch (false). Sonst null. */
  marken: boolean[] | null
  /** Die richtige Reihenfolge, wird nach dem zweiten Fehler gezeigt */
  loesung: number[] | null
}>()
const emit = defineEmits<{ (e: 'aendere', wahl: number[]): void }>()

const plaetze = computed(() => (props.loesung ?? props.wahl))
const frei = computed(() => props.karten.map((_, i) => i).filter((i) => !props.wahl.includes(i)))
const bruch = (i: number) => `{${props.karten[i].z}|${props.karten[i].n}}`

function legen(i: number) {
  if (props.gesperrt || props.wahl.length >= props.karten.length) return
  emit('aendere', [...props.wahl, i])
}
function zurueck(platz: number) {
  if (props.gesperrt) return
  emit('aendere', props.wahl.filter((_, p) => p !== platz))
}
const rolle = (p: number) => (p === 0 ? 'kleinster' : p === props.karten.length - 1 ? 'grösster' : '')
</script>

<template>
  <div class="ordnen">
    <div class="ordnen__reihe" role="list" aria-label="Plätze vom kleinsten zum grössten Bruch">
      <template v-for="(_, p) in karten" :key="p">
        <span v-if="p > 0" class="ordnen__kleiner" aria-hidden="true">&lt;</span>
        <div class="ordnen__platz" role="listitem">
          <button
            v-if="plaetze[p] !== undefined"
            type="button"
            class="karte karte--gelegt"
            :class="{ 'karte--richtig': marken?.[p] === true || loesung !== null, 'karte--falsch': marken?.[p] === false }"
            :disabled="gesperrt"
            :aria-label="`Platz ${p + 1}: ${karten[plaetze[p]].z} von ${karten[plaetze[p]].n}. Antippen legt die Karte zurück.`"
            @click="zurueck(p)"
          >
            <BruchText :text="bruch(plaetze[p])" />
          </button>
          <span v-else class="ordnen__leer" aria-hidden="true">{{ p + 1 }}</span>
          <span class="ordnen__name">{{ rolle(p) }}</span>
        </div>
      </template>
    </div>
    <div class="ordnen__ablage" :class="{ 'ordnen__ablage--leer': frei.length === 0 }" aria-label="Karten zum Antippen">
      <TransitionGroup name="karte">
        <button v-for="i in frei" :key="i" type="button" class="karte" :disabled="gesperrt" :aria-label="`${karten[i].z} von ${karten[i].n}. Antippen legt die Karte auf den nächsten freien Platz.`" @click="legen(i)">
          <BruchText :text="bruch(i)" />
        </button>
      </TransitionGroup>
    </div>
  </div>
</template>

<style scoped>
.ordnen { display: flex; flex-direction: column; gap: 22px; align-items: center; width: 100%; }
.ordnen__reihe { display: flex; align-items: flex-start; justify-content: center; gap: 10px; flex-wrap: nowrap; }
.ordnen__platz { display: flex; flex-direction: column; align-items: center; gap: 6px; }
.ordnen__kleiner { margin-top: 28px; font-size: 28px; font-weight: 800; color: var(--aufg-text-klein); }
.ordnen__leer { display: flex; align-items: center; justify-content: center; width: 96px; height: 96px; box-sizing: border-box; border-radius: 14px; border: 3px dashed var(--aufg-faerbe-linie); background: var(--aufg-faerbe-leer); color: var(--aufg-text-klein); font-size: 24px; font-weight: 800; }
.ordnen__name { min-height: 18px; font-size: 15px; font-weight: 700; color: var(--aufg-text-klein); }
.ordnen__ablage { position: relative; display: flex; justify-content: center; gap: 12px; flex-wrap: wrap; min-height: 100px; }
.ordnen__ablage--leer { min-height: 0; }
.karte {
  --a1: var(--aufg-antwort-a-1);
  --a2: var(--aufg-antwort-a-2);
  --kante: var(--aufg-antwort-a-kante);
  width: 96px;
  height: 96px;
  box-sizing: border-box;
  border: 0;
  border-radius: 14px;
  background: linear-gradient(180deg, var(--a1), var(--a2));
  box-shadow: 0 4px 0 var(--kante);
  color: var(--aufg-frage-text);
  font: inherit;
  font-size: 30px;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: transform 0.15s ease, filter 0.15s ease, box-shadow 0.15s ease, opacity 0.2s ease;
}
.karte:not(:disabled):hover { transform: translateY(-2px); filter: brightness(1.05); }
.karte:not(:disabled):active { transform: translateY(2px); box-shadow: 0 2px 0 var(--kante); }
.karte:disabled { cursor: default; }
.karte:focus-visible { outline: 3px solid var(--aufg-gold-1); outline-offset: 3px; }
.karte--gelegt { --a1: var(--aufg-antwort-b-1); --a2: var(--aufg-antwort-b-2); --kante: var(--aufg-antwort-b-kante); }
.karte--richtig { --a1: var(--aufg-richtig-1); --a2: var(--aufg-richtig-2); --kante: var(--aufg-richtig-kante); }
.karte--falsch { --a1: var(--aufg-falsch-1); --a2: var(--aufg-falsch-2); --kante: var(--aufg-falsch-kante); }
.karte-enter-active, .karte-leave-active { transition: opacity 0.18s ease, transform 0.18s ease; }
.karte-enter-from, .karte-leave-to { opacity: 0; transform: scale(0.85); }
.karte-leave-active { position: absolute; }
.karte-move { transition: transform 0.2s ease; }
@media (max-width: 720px) {
  .ordnen__reihe { gap: 6px; }
  .ordnen__leer, .karte { width: 64px; height: 64px; font-size: 22px; }
  .ordnen__kleiner { margin-top: 20px; font-size: 22px; }
  .ordnen__name { font-size: 12px; }
}
@media (prefers-reduced-motion: reduce) { .karte, .karte-enter-active, .karte-leave-active, .karte-move { transition: none; } }
</style>
