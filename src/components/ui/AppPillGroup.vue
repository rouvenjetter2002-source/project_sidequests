<script setup lang="ts">
export interface Pill {
  id: string
  label: string
  /** Kleines Zusatz-Etikett, z. B. für einen eigenen Kurs */
  markiert?: boolean
  gesperrt?: boolean
}

defineProps<{
  optionen: Pill[]
  /** Beschriftung der Gruppe für Vorleseprogramme, z. B. «Fach wählen» */
  label: string
}>()

const aktiv = defineModel<string>({ required: true })
</script>

<template>
  <div class="pills" role="group" :aria-label="label">
    <button
      v-for="o in optionen"
      :key="o.id"
      type="button"
      class="pill"
      :class="{ 'pill--aktiv': o.id === aktiv, 'pill--markiert': o.markiert }"
      :aria-pressed="o.id === aktiv"
      :disabled="o.gesperrt"
      @click="aktiv = o.id"
    >
      {{ o.label }}
    </button>
  </div>
</template>

<style scoped>
/* Gleiche Bauart wie in den Einstellungen: alle Möglichkeiten in einer dunklen Leiste, die gewählte liegt als Fläche darauf.
   Türkis gefüllt sind nur Knöpfe, die etwas tun. */
.pills {
  display: inline-flex;
  flex-wrap: wrap;
  width: fit-content;
  max-width: 100%;
  padding: var(--abstand-1);
  border-radius: var(--hub-knopf-radius);
  background: var(--farbe-feld);
}

.pill {
  min-height: var(--hoehe-bedienelement-klein);
  padding: 0 var(--abstand-4);
  border: 0;
  border-radius: var(--radius-klein);
  background: none;
  color: var(--farbe-text-leise);
  font: inherit;
  font-weight: var(--gewicht-halbfett);
  cursor: pointer;
  transition: color var(--dauer-kurz);
}

.pill:hover:not(:disabled) { color: var(--farbe-text); }

.pill--markiert::after { content: ''; display: inline-block; width: var(--punkt-groesse); height: var(--punkt-groesse); margin-left: var(--abstand-2); border-radius: var(--radius-rund); background: var(--farbe-warn); }

.pill--aktiv {
  background: var(--hub-knopf-ruhig);
  box-shadow: var(--hub-knopf-ruhig-schatten);
  color: var(--farbe-text);
}

.pill:disabled { opacity: 0.45; cursor: not-allowed; }

@media (max-width: 700px) {
  .pill { flex: 1 1 auto; min-height: var(--hoehe-bedienelement); padding: 0 var(--abstand-3); }
}
</style>
