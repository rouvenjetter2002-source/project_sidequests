<script setup lang="ts">
/* Die gemerkten Aufgaben einer Runde: Frage, Antwort, Lösung, Hinweise und Zeit */
import { ergebnisText, richtigeAntwort, type ProtokollEintrag } from '../../api'

defineProps<{ aufgaben: ProtokollEintrag[] }>()
defineEmits<{ ansehen: [eintrag: ProtokollEintrag] }>()
const klartext = (t: string) => t.replace(/\{([^|{}]+)\|([^|{}]+)\}/g, '$1/$2')
</script>

<template>
  <p v-if="!aufgaben.length" class="leer">Keine Aufgaben gemerkt. Gespeichert werden nur Aufgaben, die nicht auf Anhieb ohne Hinweis gelöst wurden.</p>
  <ul v-else>
    <li v-for="a in aufgaben" :key="a.id">
      <button type="button" @click="$emit('ansehen', a)">
        <span class="frage">{{ klartext(a.aufgabe.frage) }}</span>
        <span class="klein">Antwort: {{ a.versuche.map((v) => klartext(v.text)).join(', dann ') || 'keine' }} · Richtig: {{ richtigeAntwort(a) }}</span>
        <span class="klein">{{ ergebnisText(a) }}</span>
      </button>
    </li>
  </ul>
</template>

<style scoped>
ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

li {
  padding: var(--abstand-1) 0;
}

button {
  display: flex;
  flex-direction: column;
  width: 100%;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  text-align: left;
  overflow-wrap: anywhere;
  cursor: pointer;
}

button:focus-visible {
  outline: var(--fokus-rahmen);
  outline-offset: var(--fokus-abstand);
}

.frage {
  font-weight: var(--gewicht-halbfett);
}

.klein,
.leer {
  color: var(--farbe-text-leise);
  font-size: var(--text-klein);
}

.leer {
  margin: 0;
}
</style>
