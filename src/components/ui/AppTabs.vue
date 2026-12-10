<script setup lang="ts">
import { computed, ref } from 'vue'
import type { RouteLocationRaw } from 'vue-router'

export interface Reiter {
  id: string
  label: string
  /** Mit Ziel-Adresse wird der Reiter ein Link (Navigation). Ohne: ein Reiter-Knopf. */
  to?: RouteLocationRaw
  gesperrt?: boolean
}

const props = defineProps<{
  reiter: Reiter[]
  /** id des aktiven Reiters */
  modelValue: string
  /** Beschriftung für Vorleseprogramme, z. B. «Bereiche der Klasse» */
  label: string
  /** «felder»: Reiter als Schalter in einem Rahmen (Lehrer-Hub) */
  art?: 'linie' | 'felder'
}>()

const emit = defineEmits<{ 'update:modelValue': [id: string] }>()

const alsLinks = computed(() => props.reiter.some((r) => r.to !== undefined))
const knoepfe = ref<HTMLButtonElement[]>([])

function waehle(id: string) {
  emit('update:modelValue', id)
}

/** Pfeiltasten wechseln zwischen Reiter-Knöpfen (üblich bei Reitern). */
function taste(event: KeyboardEvent, index: number) {
  const aktive = props.reiter.map((r, i) => ({ r, i })).filter((x) => !x.r.gesperrt)
  const pos = aktive.findIndex((x) => x.i === index)
  let ziel: number | undefined
  if (event.key === 'ArrowRight') ziel = aktive[(pos + 1) % aktive.length]?.i
  else if (event.key === 'ArrowLeft') ziel = aktive[(pos - 1 + aktive.length) % aktive.length]?.i
  else if (event.key === 'Home') ziel = aktive[0]?.i
  else if (event.key === 'End') ziel = aktive[aktive.length - 1]?.i
  if (ziel === undefined) return
  event.preventDefault()
  const r = props.reiter[ziel]
  if (r) waehle(r.id)
  knoepfe.value[ziel]?.focus()
}
</script>

<template>
  <nav v-if="alsLinks" class="tabs" :class="{ 'tabs--felder': art === 'felder' }" :aria-label="label">
    <template v-for="r in reiter" :key="r.id">
      <span v-if="r.gesperrt || !r.to" class="tab tab--gesperrt" aria-disabled="true">{{ r.label }}</span>
      <RouterLink
        v-else
        :to="r.to"
        class="tab"
        :class="{ 'tab--aktiv': r.id === modelValue }"
        :aria-current="r.id === modelValue ? 'page' : undefined"
        @click="waehle(r.id)"
      >
        {{ r.label }}
      </RouterLink>
    </template>
  </nav>

  <div v-else class="tabs" :class="{ 'tabs--felder': art === 'felder' }" role="tablist" :aria-label="label">
    <button
      v-for="(r, i) in reiter"
      :key="r.id"
      ref="knoepfe"
      type="button"
      role="tab"
      class="tab"
      :class="{ 'tab--aktiv': r.id === modelValue, 'tab--gesperrt': r.gesperrt }"
      :aria-selected="r.id === modelValue"
      :tabindex="r.id === modelValue ? 0 : -1"
      :disabled="r.gesperrt"
      @click="waehle(r.id)"
      @keydown="taste($event, i)"
    >
      {{ r.label }}
    </button>
  </div>
</template>

<style scoped>
.tabs {
  display: flex;
  gap: var(--abstand-5);
  border-bottom: var(--linie-duenn) solid var(--farbe-linie);
}

.tab {
  display: inline-flex;
  align-items: center;
  min-height: var(--hoehe-bedienelement);
  padding: 0 var(--abstand-1);
  margin-bottom: calc(-1 * var(--linie-duenn));
  border: 0;
  border-bottom: var(--linie-aktiv) solid transparent;
  background: none;
  color: var(--farbe-text-leise);
  font-size: var(--text-normal);
  font-weight: var(--gewicht-halbfett);
  text-decoration: none;
  cursor: pointer;
  transition: color var(--dauer-kurz);
}

.tab:hover {
  color: var(--farbe-text);
}

.tab--aktiv {
  color: var(--farbe-text);
  border-bottom-color: var(--farbe-akzent);
}

.tab--gesperrt,
.tab--gesperrt:hover {
  color: var(--farbe-text-leise);
  opacity: 0.5;
  cursor: not-allowed;
}

.tabs--felder {
  width: fit-content;
  max-width: 100%;
  gap: var(--abstand-1);
  padding: var(--abstand-1);
  border: var(--linie-duenn) solid var(--farbe-rand-sanft);
  border-radius: var(--radius-gross);
  background: var(--farbe-kopf-glas);
  box-shadow: var(--flaeche-glanz);
  overflow-x: auto;
}

.tabs--felder .tab {
  min-height: var(--hoehe-bedienelement-klein);
  margin: 0;
  padding: 0 var(--abstand-4);
  border: 0;
  border-radius: var(--radius-klein);
  white-space: nowrap;
}

.tabs--felder .tab--aktiv {
  background: var(--farbe-menue-aktiv);
  color: var(--farbe-akzent);
  box-shadow: var(--flaeche-glanz);
}

@media (max-width: 760px) {
  .tabs { gap: var(--abstand-4); overflow-x: auto; white-space: nowrap; scrollbar-width: none; }
  .tab { flex: none; min-height: 48px; }
}
</style>
