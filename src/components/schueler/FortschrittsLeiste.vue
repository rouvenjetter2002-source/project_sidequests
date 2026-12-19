<script setup lang="ts">
/* Schlichte Fortschrittsanzeige: «1 von 10» und ein schmales Feld pro Aufgabe
   (grün = richtig, orange = erst beim zweiten Versuch, rot = Fehler, heller Rand = jetzt dran). Gehört zur Basis, der «Weg» mit Figur ist die Alternative. */
import { computed } from 'vue'

const props = defineProps<{
  verlauf: ('richtig' | 'spaeter' | 'falsch' | null)[]
  stufe: number
  position: number
  /** Ohne Level (zum Beispiel Check-In) */
  ohneLevel?: boolean
  /** Ohne Ende (Vertiefen): kein «von 10», die Zahl steht in `nummerStart` */
  endlos?: boolean
  nummerStart?: number
  stufeName?: string
}>()

const anzahl = computed(() => props.verlauf.length)
const nummer = computed(() => (props.endlos ? (props.nummerStart ?? 0) + props.position + 1 : Math.min(props.position + 1, anzahl.value)))
const richtig = computed(() => props.verlauf.filter((v) => v === 'richtig').length)
const spaeter = computed(() => props.verlauf.filter((v) => v === 'spaeter').length)
const fehler = computed(() => props.verlauf.filter((v) => v === 'falsch').length)
const beschreibung = computed(() => `Aufgabe ${nummer.value} von ${anzahl.value}, ${richtig.value} richtig, ${spaeter.value} erst beim zweiten Versuch, ${fehler.value} Fehler`)
</script>

<template>
  <div class="leiste" role="img" :aria-label="beschreibung">
    <span class="nummer"><template v-if="!ohneLevel"><b>{{ stufeName ?? 'Level' }} {{ stufe }}</b><i>·</i></template>Aufgabe <b>{{ nummer }}</b><template v-if="!endlos"> von {{ anzahl }}</template></span>
    <span class="felder">
      <span
        v-for="(v, i) in verlauf"
        :key="i"
        class="feld"
        :class="{ 'feld--richtig': v === 'richtig', 'feld--spaeter': v === 'spaeter', 'feld--falsch': v === 'falsch', 'feld--jetzt': v === null && i === position }"
      />
    </span>
  </div>
</template>

<style scoped>
.leiste { display: flex; align-items: center; gap: 16px; flex-shrink: 0; padding: 4px 2px; }
.nummer { font-size: 15px; font-weight: 600; color: var(--aufg-text-klein); white-space: nowrap; }
.nummer i { font-style: normal; margin: 0 8px; opacity: 0.6; }
.nummer b { color: var(--aufg-frage-text); font-weight: 700; }
.felder { flex: 1; display: flex; gap: 6px; }
.feld {
  flex: 1;
  height: 10px;
  border-radius: 10px;
  background: var(--kurse-balken-leer);
  box-shadow: var(--kurse-balken-leer-schatten);
  transition: background 0.25s ease;
}
.feld--richtig { background: var(--aufg-richtig-2); }
.feld--spaeter { background: var(--aufg-spaeter); }
.feld--falsch { background: var(--aufg-falsch-2); }
.feld--jetzt { background: var(--aufg-chip-rand); }
@media (max-width: 760px) { .leiste { flex-wrap: wrap; gap: 10px; } .felder { flex-basis: 100%; gap: 4px; } }
</style>
