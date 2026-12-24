<script setup lang="ts">
/* Ein Lernziel eines Schülers: die echte Aufgabe, darunter seine Antworten. Ein Klick auf eine Antwort zeigt sie in der Aufgabe. */
import { computed, ref } from 'vue'
import HubAufgabeAnsehen from './HubAufgabeAnsehen.vue'
import { ergebnisText, type ProtokollEintrag } from '../../api'

const props = defineProps<{ klasseId: string; eintraege: ProtokollEintrag[]; schmal?: boolean }>()

const gewaehlt = ref('')
const eintrag = computed(() => props.eintraege.find((e) => e.id === gewaehlt.value) ?? props.eintraege[0]!)
const zeigen = ref('aufgabe')
function waehlen(e: ProtokollEintrag) {
  gewaehlt.value = e.id
  zeigen.value = 'antwort'
}
const klartext = (t: string) => t.replace(/\{([^|{}]+)\|([^|{}]+)\}/g, '$1/$2')
const datum = (iso: string) => new Date(iso).toLocaleDateString('de-CH')
const art = (a: ProtokollEintrag['art']) => (a === 'solo' ? '' : a === 'checkin' ? 'Check-In, ' : 'Lernkontrolle, ')
</script>

<template>
  <div class="aufgabe">
    <HubAufgabeAnsehen v-model:zeigen="zeigen" :klasse-id="klasseId" :eintrag="eintrag" :schmal="schmal" />
    <ul>
      <li v-for="e in eintraege" :key="e.id">
        <button type="button" class="versuch" :class="{ 'versuch--aktiv': eintraege.length > 1 && e.id === eintrag.id }" :aria-pressed="e.id === eintrag.id" @click="waehlen(e)">
          <span class="text" :class="e.ergebnis === 'hinweis' ? 'gut' : 'schlecht'">{{ klartext(e.versuche[0]?.text ?? '') || 'Keine Eingabe' }}</span>
          <span class="leise">{{ art(e.art) }}{{ ergebnisText(e) }}</span>
          <span class="leise">{{ datum(e.zeit) }}</span>
        </button>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.aufgabe {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-3);
  min-width: 0;
}

ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

li + li {
  border-top: var(--linie-duenn) solid var(--farbe-rand-sanft);
}

.versuch {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: var(--abstand-1) var(--abstand-4);
  width: 100%;
  padding: var(--abstand-3);
  border: 0;
  border-radius: var(--radius-klein);
  background: none;
  color: var(--farbe-text);
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.versuch:hover,
.versuch--aktiv {
  background: var(--farbe-zeile-hover);
}

.versuch:focus-visible {
  outline: var(--fokus-rahmen);
  outline-offset: calc(var(--fokus-abstand) * -1);
}

.text {
  flex: 1;
  min-width: 0;
  overflow-wrap: anywhere;
}

.leise {
  color: var(--farbe-text-leise);
  font-size: var(--text-klein);
}

.gut {
  color: var(--farbe-ok);
}

.schlecht {
  color: var(--farbe-fehler);
}
</style>
