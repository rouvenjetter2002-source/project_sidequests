<script setup lang="ts">
/* Anzeige im Duell: Punkte von dir und vom Gegner, dazu die Zeit für die Aufgabe. */
import { computed } from 'vue'
import MuenzeSymbol from './MuenzeSymbol.vue'

const props = defineProps<{
  gegnerName: string
  meine: number
  gegner: number
  einsatz: number
  /** Übrige Sekunden und Gesamtzeit der Aufgabe */
  rest: number
  zeit: number
  /** Der Gegner hat bei dieser Aufgabe schon geantwortet */
  gegnerFertig: boolean
  /** Läuft die Zeit gerade? (Nicht nach der Antwort) */
  laeuft: boolean
}>()

const anteil = computed(() => Math.max(0, Math.min(1, props.rest / props.zeit)))
const knapp = computed(() => props.laeuft && props.rest <= 8)
const vorn = computed(() => (props.meine === props.gegner ? 'gleich' : props.meine > props.gegner ? 'ich' : 'er'))
</script>

<template>
  <div class="duell" role="group" :aria-label="`Duell gegen ${gegnerName}. Du hast ${meine} Punkte, ${gegnerName} hat ${gegner} Punkte.`">
    <div class="punkte">
      <span class="seite" :class="{ 'seite--vorn': vorn === 'ich' }">
        <span class="seite__name">Du</span>
        <b class="seite__zahl">{{ meine }}</b>
      </span>
      <span class="einsatz"><MuenzeSymbol :size="18" />{{ einsatz }}</span>
      <span class="seite seite--rechts" :class="{ 'seite--vorn': vorn === 'er' }">
        <span class="seite__name">{{ gegnerName }}<span v-if="gegnerFertig" class="fertig" title="Hat geantwortet"> ✓</span></span>
        <b class="seite__zahl">{{ gegner }}</b>
      </span>
    </div>
    <div class="zeit" role="img" :aria-label="`Noch ${Math.ceil(Math.max(0, rest))} Sekunden`">
      <div class="zeit__fuellung" :class="{ 'zeit__fuellung--knapp': knapp }" :style="{ width: `${anteil * 100}%` }" />
    </div>
  </div>
</template>

<style scoped>
.duell { display: flex; flex-direction: column; gap: var(--abstand-2); padding: var(--abstand-3) var(--abstand-4); border-radius: var(--radius-gross); border: 2px solid var(--thema-rand); background: var(--thema-flaeche); color: var(--farbe-text-hell); }
.punkte { display: flex; align-items: center; justify-content: space-between; gap: var(--abstand-3); }
.seite { display: flex; flex-direction: column; min-width: 0; }
.seite--rechts { align-items: flex-end; text-align: right; }
.seite__name { font-size: var(--text-klein); color: var(--thema-stufe); font-weight: 600; overflow-wrap: anywhere; }
.seite__zahl { font-size: var(--text-gross); font-variant-numeric: tabular-nums; }
.seite--vorn .seite__zahl { color: var(--k1); }
.fertig { color: var(--k1); }
.einsatz { display: inline-flex; align-items: center; gap: var(--abstand-1); font-weight: 700; font-size: var(--text-normal); }
.zeit { height: 8px; border-radius: var(--radius-rund); background: var(--thema-rand); overflow: hidden; }
.zeit__fuellung { height: 100%; border-radius: var(--radius-rund); background: var(--k1); transition: width 0.25s linear; }
.zeit__fuellung--knapp { background: var(--kurs-gold-1); }
@media (prefers-reduced-motion: reduce) { .zeit__fuellung { transition: none; } }
</style>
