<script setup lang="ts">
/* Das Lernplakat neben der Aufgabe: Das Kind liest es, während es rechnet. Es deckt die Aufgabe nie zu.
   Computer und Tablet: eigene Spalte rechts. Handy: untere Hälfte des Bildschirms, die Aufgabe bleibt oben bedienbar. */
import { onMounted } from 'vue'
import type { Theorie } from '../../api/lernenTheorie'
import ZusammenfassungBlatt from './ZusammenfassungBlatt.vue'

defineProps<{ lernziel: string; niveau: string; /** In den Lektionen ist die Theorie eines Schritts sein Plakat */ theorien: (Theorie | undefined)[] }>()
const emit = defineEmits<{ zu: [] }>()
/* Handy: Die Aufgabe rückt in die obere Hälfte, damit beides gleich zu sehen ist */
onMounted(() => {
  if (window.innerWidth > 760) return
  const aufgabe = document.querySelector('.st-aufgabe--aktiv') ?? document.querySelector('.lek__aufgabe, .karte')
  aufgabe?.scrollIntoView({ block: 'start', behavior: 'smooth' })
})
</script>

<template>
  <aside id="lern-plakat" class="ps" aria-label="Zusammenfassung">
    <button type="button" class="ps__zu" @click="emit('zu')">Zusammenfassung schliessen</button>
    <div class="ps__inhalt" tabindex="0">
      <ZusammenfassungBlatt v-for="(t, i) in theorien" :key="`${lernziel}${i}`" :theorie="t" :lernziel="lernziel" :niveau="niveau" />
    </div>
  </aside>
</template>

<style scoped>
.ps { position: sticky; top: var(--st-abstand); align-self: start; min-width: 0; }
.ps__inhalt { display: grid; gap: var(--st-abstand); max-height: var(--plakat-hoehe, 680px); overflow-x: hidden; overflow-y: auto; border-radius: var(--radius-gross); }
.ps__inhalt:focus-visible { outline: 3px solid var(--aufg-gold-1); outline-offset: 2px; }
.ps__zu { display: none; }
/* Drucken kann man das Plakat auf der Übersicht; hier zählt der Platz */
.ps :deep(.lp__drucken) { display: none; }
@media (min-width: 761px) {
  /* Dichter als auf der Übersicht, damit das ganze Plakat ohne Scrollen sichtbar ist */
  .ps :deep(.lp:not(.lp--druck)) { gap: 10px; padding: 12px 16px; }
  .ps :deep(.lp:not(.lp--druck) .lp__kopf) { gap: 4px; }
  .ps :deep(.lp:not(.lp--druck) .lp__titel) { font-size: 25px; }
  .ps :deep(.lp:not(.lp--druck) .lp__satz) { font-size: 17px; line-height: 1.35; }
  .ps :deep(.lp:not(.lp--druck) :is(.lp__teil, .lp__achtung)) { padding-top: 10px; }
  .ps :deep(.lp:not(.lp--druck) .lp__h) { margin-bottom: 6px; }
  .ps :deep(.lp:not(.lp--druck) :is(.lp__schritte, .lp__achtung, .lp__theorie)) { gap: 8px; }
  .ps :deep(.lp:not(.lp--druck) .lp__schritte p) { line-height: 1.25; }
  .ps :deep(.lp:not(.lp--druck) .lp__achtung p) { line-height: 1.35; }
}
@media (max-width: 760px) {
  .ps { position: fixed; inset: auto 0 0; z-index: 50; display: flex; flex-direction: column; box-sizing: border-box; height: 48dvh; padding: 8px 10px 0; border-top: 2px solid var(--aufg-gold-rand); border-radius: 16px 16px 0 0; background: var(--aufg-karte); }
  .ps__inhalt { flex: 1; min-height: 0; max-height: none; }
  .ps__zu { display: block; flex: none; align-self: center; min-height: 40px; padding: 0 16px; border: 0; background: none; color: var(--aufg-gold-1); font: inherit; font-size: 15px; font-weight: 700; cursor: pointer; }
}
</style>
