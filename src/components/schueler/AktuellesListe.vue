<script setup lang="ts">
/* «Aktuelles» auf der Startseite: Termine der Lehrperson (mit Fach-Farbe) und ihre neuesten Mitteilungen. */
import { computed } from 'vue'
import { mitteilungDatumText, terminAbstandText, terminDatumText, type AktuellesFuerKind, farbPunkt } from '../../api'

const props = defineProps<{ eintraege: AktuellesFuerKind[] }>()

const termine = computed(() => props.eintraege.filter((e) => e.art === 'termin'))
const mitteilungen = computed(() => props.eintraege.filter((e) => e.art === 'mitteilung'))
/** Den Klassennamen zeigen wir nur, wenn das Kind in mehreren Klassen ist */
const mehrereKlassen = computed(() => new Set(props.eintraege.map((e) => e.klasse)).size > 1)
</script>

<template>
  <div class="liste">
    <ul v-if="termine.length" class="termine" aria-label="Termine">
      <li v-for="t in termine" :key="t.id" class="termin" :style="{ '--akzent': t.fachFarbe ? farbPunkt(t.fachFarbe) : 'var(--leer-rand)' }">
        <div class="termin__tag">
          <strong>{{ t.datum ? terminAbstandText(t.datum) : '' }}</strong>
          <span>{{ t.datum ? terminDatumText(t.datum) : '' }}</span>
        </div>
        <div class="termin__text">
          <span v-if="!t.gesehen" class="neu">Neu</span>
          <span v-if="t.fachName" class="fach">{{ t.fachName }}</span>
          <span class="voll">{{ t.text }}</span>
          <span v-if="mehrereKlassen" class="klasse">{{ t.klasse }}</span>
        </div>
      </li>
    </ul>
    <ul v-if="mitteilungen.length" class="mitteilungen" aria-label="Mitteilungen">
      <li v-for="m in mitteilungen" :key="m.id" class="mitteilung">
        <span class="mitteilung__datum"><span v-if="!m.gesehen" class="neu">Neu</span>{{ mitteilungDatumText(m.erstelltAm) }}<template v-if="mehrereKlassen"> · {{ m.klasse }}</template></span>
        <span class="voll">{{ m.text }}</span>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.liste { display: flex; flex-direction: column; gap: 12px; min-height: var(--hoehe-karte); }
ul { display: flex; flex-direction: column; gap: 10px; margin: 0; padding: 0; list-style: none; }
.termin, .mitteilung {
  position: relative;
  border-radius: var(--radius-kachel);
  border: 2px solid var(--thema-rand);
  background: var(--thema-flaeche);
  box-shadow: var(--thema-schatten);
  overflow: hidden;
}
.termin { display: flex; align-items: center; gap: 16px; padding: 12px 16px 12px 20px; }
.termin::before { content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 6px; background: var(--akzent); }
.termin__tag { display: flex; flex-direction: column; min-width: 92px; font-size: 15px; font-weight: 500; color: var(--thema-stufe); }
.termin__tag strong { white-space: nowrap; font-size: 20px; font-weight: 700; color: var(--farbe-text-hell); }
.termin__text { display: flex; flex-direction: column; gap: 4px; min-width: 0; overflow-wrap: anywhere; font-size: 18px; font-weight: 700; color: var(--farbe-text-hell); }
.fach { align-self: flex-start; padding: 1px 10px; border-radius: 999px; background: var(--akzent); color: var(--farbe-text-hell); font-size: 13px; font-weight: 700; }
.voll { white-space: pre-line; }
.klasse { color: var(--thema-stufe); font-size: 14px; font-weight: 500; }
.mitteilung { display: flex; flex-direction: column; gap: 4px; padding: 12px 16px; overflow-wrap: anywhere; font-size: 17px; font-weight: 500; color: var(--farbe-text-hell); }
.mitteilung__datum { color: var(--thema-stufe); font-size: 14px; font-weight: 700; }
.neu { align-self: flex-start; display: inline-block; margin-right: 8px; padding: 1px 10px; border-radius: 999px; background: var(--farbe-akzent); color: var(--aufg-knopf-text); font-size: 12px; font-weight: 800; }
@media (max-width: 760px) {
  .termin { gap: 12px; padding: 10px 12px 10px 16px; }
  .termin__tag { min-width: 0; flex: none; }
  .termin__tag strong { font-size: 18px; }
  .termin__text { font-size: 16px; }
  .mitteilung { font-size: 16px; }
}
</style>
