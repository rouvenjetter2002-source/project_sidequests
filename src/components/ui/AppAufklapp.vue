<script setup lang="ts">
/* Aufklappbarer Abschnitt (zum Beispiel ein Kurs oder ein Thema). Der Titel bleibt immer sichtbar. */
import AppIcon from '../../icons/AppIcon.vue'

withDefaults(defineProps<{ titel: string; zusatz?: string; offen?: boolean; ebene?: 1 | 2 }>(), { ebene: 1 })
</script>

<template>
  <details class="aufklapp" :class="`aufklapp--${ebene}`" :open="offen">
    <summary class="aufklapp__kopf">
      <AppIcon name="pfeil-unten" :size="18" class="aufklapp__pfeil" />
      <span class="aufklapp__titel">{{ titel }}</span>
      <span v-if="zusatz" class="aufklapp__zusatz">{{ zusatz }}</span>
      <span class="aufklapp__rechts"><slot name="kopf" /></span>
    </summary>
    <div class="aufklapp__inhalt"><slot /></div>
  </details>
</template>

<style scoped>
.aufklapp {
  border: var(--linie-duenn) solid var(--farbe-rand-sanft);
  border-radius: var(--radius-gross);
  background: var(--flaeche-verlauf);
  box-shadow: var(--flaeche-glanz), var(--schatten-flaeche);
  min-width: 0;
}

.aufklapp--2 {
  border-radius: var(--radius);
  background: var(--farbe-zeile-hover);
  box-shadow: none;
}

.aufklapp__kopf {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--abstand-1) var(--abstand-3);
  padding: var(--abstand-3) var(--abstand-4);
  cursor: pointer;
  list-style: none;
}

.aufklapp__kopf::-webkit-details-marker {
  display: none;
}

.aufklapp__kopf:focus-visible {
  outline: var(--fokus-rahmen);
  outline-offset: var(--fokus-abstand);
}

.aufklapp__kopf:hover {
  background: var(--farbe-zeile-hover);
  border-radius: inherit;
}

.aufklapp__pfeil {
  flex: none;
  transform: rotate(-90deg);
  transition: transform 0.15s;
  color: var(--farbe-text-leise);
}

.aufklapp[open] > .aufklapp__kopf .aufklapp__pfeil {
  transform: none;
}

.aufklapp__titel {
  font-size: var(--text-gross);
  font-weight: var(--gewicht-fett);
  letter-spacing: var(--buchstaben-titel);
}

.aufklapp--2 .aufklapp__titel {
  font-size: var(--text-normal);
  font-weight: var(--gewicht-halbfett);
}

.aufklapp__zusatz {
  color: var(--farbe-text-leise);
  font-size: var(--text-klein);
}

.aufklapp__rechts {
  display: flex;
  flex-wrap: wrap;
  gap: var(--abstand-2);
  margin-left: auto;
}

.aufklapp__inhalt {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-3);
  padding: 0 var(--abstand-4) var(--abstand-4);
  min-width: 0;
}
</style>
