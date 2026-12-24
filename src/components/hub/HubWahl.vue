<script setup lang="ts">
/* Ruhige Wahl in den Einstellungen: alle Möglichkeiten nebeneinander. Orange nur, wenn etwas gesperrt ist. */
export interface Wahl { id: string; label: string; zu?: boolean }
defineProps<{ optionen: Wahl[]; label: string; gesperrt?: boolean }>()
const aktiv = defineModel<string>({ required: true })
</script>

<template>
  <div class="wahl" role="group" :aria-label="label">
    <button v-for="o in optionen" :key="o.id" type="button" :class="{ an: o.id === aktiv, zu: o.zu }" :aria-pressed="o.id === aktiv" :disabled="gesperrt" @click="aktiv = o.id">{{ o.label }}</button>
  </div>
</template>

<style scoped>
.wahl { display: inline-flex; flex: none; padding: var(--abstand-1); border-radius: var(--hub-knopf-radius); background: var(--farbe-feld); }
button { min-height: var(--hoehe-bedienelement-klein); padding: 0 var(--abstand-4); border: 0; border-radius: var(--radius-klein); background: none; color: var(--farbe-text-leise); font: inherit; font-weight: var(--gewicht-halbfett); }
.an { background: var(--hub-knopf-ruhig); box-shadow: var(--hub-knopf-ruhig-schatten); color: var(--farbe-text); }
.an.zu { background: var(--farbe-warn); color: var(--farbe-auf-signal); }
@media (max-width: 700px) {
  .wahl { display: flex; width: 100%; }
  button { flex: 1 1 auto; min-height: var(--hoehe-bedienelement); padding: 0 var(--abstand-1); font-size: var(--text-klein); white-space: nowrap; }
}
</style>
