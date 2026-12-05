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
</script>

<template>
  <div class="ordnen">
    <div class="ordnen__reihe" role="list" aria-label="Plätze vom kleinsten zum grössten Bruch">
      <div v-for="(_, p) in karten" :key="p" class="ordnen__platz" role="listitem">
        <button
          v-if="plaetze[p] !== undefined"
          type="button"
          class="karte karte--gelegt"
          :class="[`karte--f${plaetze[p] % 5}`, { 'karte--richtig': marken?.[p] === true || loesung !== null, 'karte--falsch': marken?.[p] === false }]"
          :disabled="gesperrt"
          :aria-label="`Platz ${p + 1}: ${karten[plaetze[p]].z} von ${karten[plaetze[p]].n}. Antippen legt die Karte zurück.`"
          @click="zurueck(p)"
        >
          <BruchText :text="bruch(plaetze[p])" />
        </button>
        <span v-else class="ordnen__leer" aria-hidden="true" />
        <span class="ordnen__nr" :class="{ 'ordnen__nr--da': plaetze[p] !== undefined }" aria-hidden="true">{{ p + 1 }}</span>
      </div>
    </div>
    <div class="ordnen__ablage" :class="{ 'ordnen__ablage--leer': frei.length === 0 }" aria-label="Karten zum Antippen">
      <TransitionGroup name="karte">
        <button
          v-for="i in frei"
          :key="i"
          type="button"
          class="karte karte--ablage"
          :class="`karte--f${i % 5}`"
          :style="{ '--dreh': `${[-4, 3, -2, 4, -3][i % 5]}deg` }"
          :disabled="gesperrt"
          :aria-label="`${karten[i].z} von ${karten[i].n}. Antippen legt die Karte auf den nächsten freien Platz.`"
          @click="legen(i)"
        >
          <BruchText :text="bruch(i)" />
        </button>
      </TransitionGroup>
    </div>
  </div>
</template>

<style scoped>
.ordnen { display: flex; flex-direction: column; gap: 26px; align-items: flex-start; width: 100%; }
.ordnen__reihe { display: flex; align-items: flex-start; gap: 14px; flex-wrap: wrap; }
.ordnen__platz { position: relative; }
.ordnen__leer { display: block; width: 112px; height: 84px; box-sizing: border-box; border-radius: 14px; border: 2px dashed var(--aufg-faerbe-linie); background: var(--aufg-chip-flaeche); }
.ordnen__nr { position: absolute; top: -8px; left: -8px; width: 24px; height: 24px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 800; background: var(--aufg-chip-flaeche); border: 1px solid var(--aufg-chip-rand); color: var(--aufg-chip-text); pointer-events: none; }
.ordnen__nr--da { background: var(--aufg-buchstabe-flaeche); border-color: transparent; color: var(--aufg-knopf-text); }
.ordnen__ablage { position: relative; display: flex; gap: 16px; flex-wrap: wrap; min-height: 100px; padding-left: 4px; }
.ordnen__ablage--leer { min-height: 0; }
.karte {
  --a1: var(--aufg-antwort-a-1);
  --a2: var(--aufg-antwort-a-2);
  --kante: var(--aufg-antwort-a-kante);
  width: 112px;
  height: 84px;
  box-sizing: border-box;
  border: 0;
  border-radius: 14px;
  background: linear-gradient(180deg, var(--a1), var(--a2));
  box-shadow: 0 5px 0 var(--kante);
  color: var(--aufg-frage-text);
  font: inherit;
  font-size: 30px;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transform: rotate(var(--dreh, 0deg));
  transition: transform 0.15s ease, filter 0.15s ease, box-shadow 0.15s ease, opacity 0.2s ease;
}
.karte--f0 { --a1: var(--aufg-antwort-a-1); --a2: var(--aufg-antwort-a-2); --kante: var(--aufg-antwort-a-kante); }
.karte--f1 { --a1: var(--aufg-antwort-b-1); --a2: var(--aufg-antwort-b-2); --kante: var(--aufg-antwort-b-kante); }
.karte--f2 { --a1: var(--aufg-antwort-c-1); --a2: var(--aufg-antwort-c-2); --kante: var(--aufg-antwort-c-kante); }
.karte--f3 { --a1: var(--aufg-antwort-d-1); --a2: var(--aufg-antwort-d-2); --kante: var(--aufg-antwort-d-kante); }
.karte--f4 { --a1: var(--aufg-antwort-e-1); --a2: var(--aufg-antwort-e-2); --kante: var(--aufg-antwort-e-kante); }
.karte:not(:disabled):hover { transform: rotate(var(--dreh, 0deg)) translateY(-3px); filter: brightness(1.06); }
.karte:not(:disabled):active { transform: rotate(0deg) translateY(2px); box-shadow: 0 2px 0 var(--kante); }
.karte:disabled { cursor: default; }
.karte:focus-visible { outline: 3px solid var(--aufg-gold-1); outline-offset: 3px; }
.karte--richtig { --a1: var(--aufg-richtig-1); --a2: var(--aufg-richtig-2); --kante: var(--aufg-richtig-kante); }
.karte--falsch { --a1: var(--aufg-falsch-1); --a2: var(--aufg-falsch-2); --kante: var(--aufg-falsch-kante); }
.karte-enter-active, .karte-leave-active { transition: opacity 0.18s ease, transform 0.18s ease; }
.karte-enter-from, .karte-leave-to { opacity: 0; transform: scale(0.85); }
.karte-leave-active { position: absolute; }
.karte-move { transition: transform 0.2s ease; }
@media (max-width: 720px) {
  .ordnen { gap: 22px; }
  .ordnen__reihe { gap: 8px; flex-wrap: nowrap; }
  .ordnen__leer, .karte { width: 74px; height: 66px; font-size: 22px; }
  .ordnen__ablage { gap: 10px; }
  .ordnen__nr { width: 20px; height: 20px; font-size: 11px; top: -7px; left: -7px; }
}
@media (prefers-reduced-motion: reduce) { .karte, .karte-enter-active, .karte-leave-active, .karte-move { transition: none; } }
</style>
