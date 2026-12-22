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
.pills {
  display: flex;
  flex-wrap: wrap;
  gap: var(--abstand-2);
}

.pill {
  min-height: var(--hoehe-bedienelement);
  padding: 0 var(--abstand-4);
  border: var(--linie-duenn) solid transparent;
  border-radius: var(--hub-knopf-radius);
  background: var(--hub-knopf-ruhig);
  box-shadow: var(--hub-knopf-ruhig-schatten);
  color: var(--farbe-text);
  font-weight: var(--gewicht-halbfett);
  cursor: pointer;
  transition:
    background-color var(--dauer-kurz),
    color var(--dauer-kurz);
}

.pill:hover:not(:disabled) {
  color: var(--farbe-text);
  background: var(--hub-knopf-ruhig-hover);
}

.pill--markiert {
  border-style: dashed;
  border-color: var(--farbe-warn);
}

.pill--aktiv,
.pill--aktiv:hover:not(:disabled) {
  background: var(--farbe-akzent);
  border-color: var(--farbe-akzent);
  border-style: solid;
  box-shadow: var(--hub-knopf-an-schatten);
  color: var(--farbe-auf-akzent);
}

.pill:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
</style>
