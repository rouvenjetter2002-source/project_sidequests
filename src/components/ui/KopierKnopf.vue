<script setup lang="ts">
/* Kleiner Knopf, der einen Text in die Zwischenablage kopiert (z. B. Klassen-Code oder Passwort) */
import { onBeforeUnmount, ref } from 'vue'
import AppIcon from '../../icons/AppIcon.vue'

const props = defineProps<{
  /** Was kopiert wird */
  text: string
  /** Beschriftung für Vorleseprogramme und Tooltip, z. B. «Code kopieren» */
  label: string
}>()

const zustand = ref<'bereit' | 'kopiert' | 'fehler'>('bereit')
let zeitgeber: ReturnType<typeof setTimeout> | undefined

async function kopieren() {
  try {
    await navigator.clipboard.writeText(props.text)
    zustand.value = 'kopiert'
  } catch {
    zustand.value = 'fehler'
  }
  clearTimeout(zeitgeber)
  zeitgeber = setTimeout(() => (zustand.value = 'bereit'), 2000)
}

onBeforeUnmount(() => clearTimeout(zeitgeber))
</script>

<template>
  <button
    type="button"
    class="kopier-knopf"
    :class="`kopier-knopf--${zustand}`"
    :aria-label="label"
    :title="label"
    @click.stop.prevent="kopieren"
  >
    <AppIcon :name="zustand === 'kopiert' ? 'haken' : 'kopieren'" :size="16" />
    <span class="kopier-knopf__text" aria-live="polite">
      {{ zustand === 'kopiert' ? 'Kopiert' : zustand === 'fehler' ? 'Ging nicht' : '' }}
    </span>
  </button>
</template>

<style scoped>
.kopier-knopf {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--abstand-1);
  min-width: var(--hoehe-bedienelement-klein);
  height: var(--hoehe-bedienelement-klein);
  padding: 0 var(--abstand-2);
  border: 0;
  border-radius: var(--radius-rund);
  background: transparent;
  color: var(--farbe-text-leise);
  font: inherit;
  font-size: var(--text-klein);
  font-weight: var(--gewicht-halbfett);
  cursor: pointer;
}

.kopier-knopf:hover {
  background: var(--farbe-flaeche-hover);
  color: var(--farbe-text);
}

.kopier-knopf:focus-visible {
  outline: var(--fokus-rahmen);
  outline-offset: var(--fokus-abstand);
}

.kopier-knopf--kopiert {
  color: var(--farbe-ok);
}

.kopier-knopf--fehler {
  color: var(--farbe-fehler);
}

/* Leerer Text nimmt keinen Platz weg */
.kopier-knopf__text:empty {
  display: none;
}
</style>
