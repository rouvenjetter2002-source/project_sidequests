<script setup lang="ts">
/* Schlichte Fortschrittsanzeige für die Aufgabenseite: Nummer der Aufgabe, ein Feld pro Aufgabe (grün = richtig, rot = Fehler,
   umrandet = jetzt dran) und darunter die Zählung. Gehört zur Basis, der «Weg» mit Figur ist die Alternative. */
import { computed } from 'vue'

const props = defineProps<{
  /** Pro Aufgabe: richtig, falsch oder noch offen */
  verlauf: ('richtig' | 'falsch' | null)[]
  stufe: number
  /** Bei welcher Aufgabe (0 beginnend) das Kind gerade ist */
  position: number
}>()

const anzahl = computed(() => props.verlauf.length)
const nummer = computed(() => Math.min(props.position + 1, anzahl.value))
const richtig = computed(() => props.verlauf.filter((v) => v === 'richtig').length)
const fehler = computed(() => props.verlauf.filter((v) => v === 'falsch').length)
const beschreibung = computed(() => `Aufgabe ${nummer.value} von ${anzahl.value}, ${richtig.value} richtig, ${fehler.value} Fehler`)
</script>

<template>
  <section class="leiste" role="img" :aria-label="beschreibung">
    <div class="nummer">
      <span class="nummer__zahl">{{ nummer }}<span class="nummer__von">/{{ anzahl }}</span></span>
      <span class="nummer__name">Aufgaben</span>
    </div>
    <div class="mitte">
      <div class="felder">
        <span
          v-for="(v, i) in verlauf"
          :key="i"
          class="feld"
          :class="{ 'feld--richtig': v === 'richtig', 'feld--falsch': v === 'falsch', 'feld--jetzt': v === null && i === position }"
        />
      </div>
      <div class="zaehlung">
        <span><b class="zaehlung__richtig">{{ richtig }}</b> richtig</span>
        <span><b class="zaehlung__fehler">{{ fehler }}</b> Fehler</span>
        <span class="zaehlung__regel">Level {{ stufe }} · Stern bei {{ anzahl }} von {{ anzahl }} direkt richtig</span>
      </div>
    </div>
  </section>
</template>

<style scoped>
.leiste {
  display: flex;
  align-items: center;
  gap: 28px;
  box-sizing: border-box;
  padding: 22px 28px;
  border-radius: var(--radius-held);
  background: var(--aufg-chip-flaeche);
  border: 1px solid var(--aufg-chip-rand);
  color: var(--aufg-chip-text);
  flex-shrink: 0;
}
.nummer { display: flex; flex-direction: column; gap: 2px; min-width: 96px; }
.nummer__zahl { font-size: 48px; font-weight: 600; line-height: 1; color: var(--aufg-frage-text); }
.nummer__von { font-size: 26px; font-weight: 500; color: var(--aufg-text-klein); }
.nummer__name { font-size: 14px; color: var(--aufg-text-klein); }
.mitte { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 12px; }
.felder { display: flex; gap: 8px; }
.feld { flex: 1; height: 14px; border-radius: 4px; background: var(--aufg-chip-rand); border: 1.5px solid transparent; box-sizing: border-box; transition: background 0.25s ease, border-color 0.25s ease; }
.feld--richtig { background: var(--aufg-richtig-1); }
.feld--falsch { background: var(--aufg-falsch-1); }
.feld--jetzt { background: transparent; border-color: var(--aufg-richtig-1); }
.zaehlung { display: flex; align-items: baseline; gap: 22px; font-size: 15px; color: var(--aufg-text-klein); }
.zaehlung b { font-weight: 700; margin-right: 4px; }
.zaehlung__richtig { color: var(--aufg-richtig-1); }
.zaehlung__fehler { color: var(--aufg-falsch-1); }
.zaehlung__regel { margin-left: auto; font-size: 14px; }
@media (prefers-reduced-motion: reduce) { .feld { transition: none; } }
@media (max-width: 760px) {
  .leiste { flex-direction: column; align-items: stretch; gap: 14px; padding: 16px; }
  .nummer { flex-direction: row; align-items: baseline; gap: 10px; }
  .nummer__zahl { font-size: 36px; }
  .felder { gap: 5px; }
  .zaehlung { flex-wrap: wrap; gap: 6px 16px; }
  .zaehlung__regel { margin-left: 0; flex-basis: 100%; }
}
</style>
