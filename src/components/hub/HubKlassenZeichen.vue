<script setup lang="ts">
/*
  Farbiges Zeichen einer Klasse (z. B. «1a» oder «FÖ»). Jede Klasse bekommt immer dieselbe Farbe,
  damit man sie in der Übersicht und auf der Klassenseite sofort wiedererkennt.
*/
import { computed } from 'vue'

const props = defineProps<{ id: string; name: string; gross?: boolean }>()

const FARBEN = ['tuerkis', 'indigo', 'rosa', 'gold', 'mathe', 'deutsch', 'englisch', 'franzoesisch', 'rot', 'oliv'] as const

const farbe = computed(() => {
  let summe = 0
  for (const zeichen of props.id) summe = (summe * 31 + zeichen.charCodeAt(0)) % 9973
  return FARBEN[summe % FARBEN.length]
})

/** «1a» bleibt «1a», «Förderkurs» wird «FÖ» */
const kuerzel = computed(() => {
  const wort = props.name.trim().split(/\s+/)[0] ?? ''
  return wort.length <= 3 ? wort : wort.slice(0, 2).toLocaleUpperCase('de-CH')
})
</script>

<template>
  <span
    class="zeichen"
    :class="{ 'zeichen--gross': gross }"
    :style="{ background: `linear-gradient(145deg, var(--kurs-${farbe}-1) 0%, var(--kurs-${farbe}-3) 100%)` }"
    aria-hidden="true"
  >
    {{ kuerzel }}
  </span>
</template>

<style scoped>
.zeichen {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: var(--klassen-zeichen-klein);
  height: var(--klassen-zeichen-klein);
  border-radius: var(--radius);
  box-shadow: var(--flaeche-glanz), var(--schatten-flaeche);
  color: var(--klassen-zeichen-text);
  font-size: var(--text-gross);
  font-weight: var(--gewicht-fett);
  letter-spacing: var(--buchstaben-titel);
  text-shadow: var(--klassen-zeichen-schatten);
}

.zeichen--gross {
  width: var(--klassen-zeichen);
  height: var(--klassen-zeichen);
  border-radius: var(--radius-gross);
  font-size: var(--text-titel);
}
</style>
