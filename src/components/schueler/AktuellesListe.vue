<script setup lang="ts">
/* «Aktuelles» auf der Startseite: Termine der Lehrperson (mit Fach-Farbe) und ihre neuesten Mitteilungen. */
import { computed } from 'vue'
import { mitteilungDatumText, terminAbstandText, terminDatumText, type AktuellesFuerKind } from '../../api'

const props = defineProps<{ eintraege: AktuellesFuerKind[] }>()

const termine = computed(() => props.eintraege.filter((e) => e.art === 'termin'))
const mitteilungen = computed(() => props.eintraege.filter((e) => e.art === 'mitteilung'))
/** Den Klassennamen zeigen wir nur, wenn das Kind in mehreren Klassen ist */
const mehrereKlassen = computed(() => new Set(props.eintraege.map((e) => e.klasse)).size > 1)
</script>

<template>
  <div class="liste">
    <ul v-if="termine.length" class="termine" aria-label="Termine">
      <li v-for="t in termine" :key="t.id" class="termin" :style="{ '--akzent': t.fachFarbe ? `var(--kurs-${t.fachFarbe}-2)` : 'var(--leer-rand)' }">
        <div class="termin__tag">
          <strong>{{ t.datum ? terminAbstandText(t.datum) : '' }}</strong>
          <span>{{ t.datum ? terminDatumText(t.datum) : '' }}</span>
        </div>
        <div class="termin__text">
          <span v-if="!t.gesehen" class="neu">Neu</span>
          <span v-if="t.fachName" class="fach">{{ t.fachName }}</span>
          <span>{{ t.text }}</span>
          <span v-if="mehrereKlassen" class="klasse">{{ t.klasse }}</span>
        </div>
      </li>
    </ul>
    <ul v-if="mitteilungen.length" class="mitteilungen" aria-label="Mitteilungen">
      <li v-for="m in mitteilungen" :key="m.id" class="mitteilung">
        <span class="mitteilung__datum"><span v-if="!m.gesehen" class="neu">Neu</span>{{ mitteilungDatumText(m.erstelltAm) }}<template v-if="mehrereKlassen"> · {{ m.klasse }}</template></span>
        <span>{{ m.text }}</span>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.liste { display: flex; flex-direction: column; gap: 12px; min-height: var(--hoehe-karte); }
ul { display: flex; flex-direction: column; gap: 8px; margin: 0; padding: 0; list-style: none; }
.termin { display: flex; align-items: center; gap: 14px; padding: 8px 14px; border-radius: var(--radius-karte); border: 1px solid var(--karte-rand); border-left: 6px solid var(--akzent); background: var(--karte-flaeche); box-shadow: var(--karte-schatten); }
.termin__tag { display: flex; flex-direction: column; min-width: 86px; font-size: 14px; color: var(--farbe-text-leise); }
.termin__tag strong { font-size: 18px; color: var(--farbe-text); }
.termin__text { display: flex; flex-direction: column; gap: 2px; min-width: 0; overflow-wrap: anywhere; font-weight: 600; }
.fach { align-self: flex-start; padding: 1px 10px; border-radius: 999px; background: var(--akzent); color: var(--farbe-text); font-size: 13px; font-weight: 700; }
.neu { align-self: flex-start; display: inline-block; margin-right: 8px; padding: 1px 10px; border-radius: 999px; background: var(--farbe-akzent); color: var(--aufg-knopf-text); font-size: 12px; font-weight: 800; }
.klasse { color: var(--farbe-text-leise); font-size: 13px; font-weight: 500; }
.mitteilung { display: flex; flex-direction: column; gap: 2px; padding: 8px 14px; border-radius: var(--radius-karte); border: 1px solid var(--karte-rand); background: var(--karte-flaeche); overflow-wrap: anywhere; }
.mitteilung__datum { color: var(--farbe-text-leise); font-size: 13px; font-weight: 600; }
</style>
