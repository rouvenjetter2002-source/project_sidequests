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
  /** Läuft die Zeit gerade? (Nicht nach der Antwort) */
  laeuft: boolean
}>()

const anteil = computed(() => Math.max(0, Math.min(1, props.rest / props.zeit)))
const knapp = computed(() => props.laeuft && props.rest <= 8)
const anteilIch = computed(() => (props.meine + props.gegner > 0 ? props.meine / (props.meine + props.gegner) : 0.5))
const vorn = computed(() => (props.meine === props.gegner ? 'gleich' : props.meine > props.gegner ? 'ich' : 'er'))
</script>

<template>
  <div class="duell" :class="`duell--${vorn}`" role="group" :aria-label="`Duell gegen ${gegnerName}. Du hast ${meine} Punkte, ${gegnerName} hat ${gegner} Punkte.`">
    <div class="punkte">
      <span class="seite" :class="{ 'seite--vorn': vorn === 'ich' }">
        <span class="seite__name">Du</span>
        <b class="seite__zahl">{{ meine }}</b>
      </span>
      <span class="mitte">
        <span class="einsatz"><MuenzeSymbol :size="20" />{{ einsatz }}</span>
        <span class="stand">{{ vorn === 'ich' ? 'Du liegst vorn' : vorn === 'er' ? `${gegnerName} liegt vorn` : 'Gleichstand' }}</span>
      </span>
      <span class="seite seite--rechts" :class="{ 'seite--vorn': vorn === 'er' }">
        <span class="seite__name">{{ gegnerName }}</span>
        <b class="seite__zahl">{{ gegner }}</b>
      </span>
    </div>
    <div class="kampf" aria-hidden="true">
      <span class="kampf__ich" :style="{ width: `${anteilIch * 100}%` }" />
      <span class="kampf__er" />
    </div>
    <div class="zeit" role="img" :aria-label="`Noch ${Math.ceil(Math.max(0, rest))} Sekunden`">
      <div class="zeit__fuellung" :class="{ 'zeit__fuellung--knapp': knapp }" :style="{ width: `${anteil * 100}%` }" />
    </div>
  </div>
</template>

<style scoped>
.duell { display: flex; flex-direction: column; gap: var(--abstand-3); padding: var(--abstand-4) var(--abstand-5); border-radius: var(--radius-gross); border: 2px solid var(--thema-rand); background: var(--thema-flaeche); color: var(--farbe-text-hell); }
.punkte { display: grid; grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr); align-items: center; gap: var(--abstand-4); }
.seite { display: flex; flex-direction: column; min-width: 0; line-height: 1.05; }
.seite--rechts { align-items: flex-end; text-align: right; }
.seite__name { font-size: var(--text-klein); color: var(--thema-stufe); font-weight: 700; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.seite__zahl { font-size: var(--text-seite); font-weight: 800; font-variant-numeric: tabular-nums; }
.mitte { display: flex; flex-direction: column; align-items: center; gap: 2px; }
.einsatz { display: inline-flex; align-items: center; gap: var(--abstand-1); font-weight: 800; font-size: var(--text-gross); color: var(--kurs-gold-1); }
.stand { font-size: var(--text-klein); color: var(--thema-stufe); font-weight: 600; text-align: center; }
.kampf { display: flex; height: 12px; border-radius: var(--radius-rund); overflow: hidden; background: var(--kurse-balken-leer); }
.kampf__ich { height: 100%; background: var(--k1); transition: width 0.5s ease; }
.kampf__er { flex: 1; height: 100%; background: var(--kurs-gold-2); }
.zeit { height: 6px; border-radius: var(--radius-rund); background: var(--thema-rand); overflow: hidden; }
.zeit__fuellung { height: 100%; border-radius: var(--radius-rund); background: var(--thema-stufe); transition: width 0.25s linear; }
.zeit__fuellung--knapp { background: var(--fort-ueben); }
@media (max-width: 700px) {
  .duell { padding: var(--abstand-3) var(--abstand-4); }
  .stand { display: none; }
}
@media (prefers-reduced-motion: reduce) { .zeit__fuellung, .kampf__ich { transition: none; } }
</style>
