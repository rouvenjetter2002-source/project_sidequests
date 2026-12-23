<script setup lang="ts">
/* Tabelle mit zwei Schaltern pro Zeile: «Lernen» und «Sidequests». Die Zeilen sind Themen (in einer Klasse) oder Klassen (bei einem Thema). */
import AppToggle from '../ui/AppToggle.vue'
import type { ThemaBereich } from '../../api'

export interface SchalterZeile {
  id: string
  name: string
  zusatz?: string
  /** null = kein Schalter, dort gibt es nichts zu sehen */
  lernen: boolean | null
  sidequests: boolean | null
}
defineProps<{
  titel: string
  zeilen: SchalterZeile[]
  /** Knopf unter dem Spaltentitel, zum Beispiel «Alle an» */
  knoepfe?: Partial<Record<ThemaBereich, string>>
  nurLernen?: boolean
  gesperrt?: boolean
}>()
const emit = defineEmits<{ schalten: [id: string, bereich: ThemaBereich, an: boolean]; alle: [bereich: ThemaBereich] }>()
const BEREICHE = [
  { id: 'lernen', name: 'Lernen', leer: 'keine Lektion' },
  { id: 'sidequests', name: 'Sidequests', leer: 'keine Aufgaben' },
] as const
</script>

<template>
  <div class="tabelle" :class="{ 'tabelle--eine': nurLernen }" role="table" :aria-label="titel">
    <div class="zeile zeile--kopf" role="row">
      <b role="columnheader">{{ titel }}</b>
      <div v-for="b in nurLernen ? BEREICHE.slice(0, 1) : BEREICHE" :key="b.id" class="spalte" role="columnheader">
        <b>{{ b.name }}</b>
        <button v-if="knoepfe?.[b.id]" type="button" class="alle" :aria-label="`${b.name}: ${knoepfe[b.id]}`" :disabled="gesperrt" @click="emit('alle', b.id)">{{ knoepfe[b.id] }}</button>
      </div>
    </div>
    <div v-for="z in zeilen" :key="z.id" class="zeile" role="row">
      <span class="name" role="rowheader">{{ z.name }} <small v-if="z.zusatz">{{ z.zusatz }}</small></span>
      <div v-for="b in nurLernen ? BEREICHE.slice(0, 1) : BEREICHE" :key="b.id" class="spalte" role="cell">
        <span v-if="z[b.id] === null" class="leer">{{ b.leer }}</span>
        <AppToggle v-else :model-value="z[b.id]!" :label="`${z.name} bei ${b.name}`" ohne-text :gesperrt="gesperrt" @update:model-value="emit('schalten', z.id, b.id, $event)" />
      </div>
    </div>
    <slot />
  </div>
</template>

<style scoped>
.tabelle { overflow: hidden; border-radius: var(--radius-flaeche); background: var(--flaeche-verlauf); box-shadow: var(--flaeche-glanz), var(--schatten-flaeche); }
.zeile { display: grid; grid-template-columns: minmax(0, 1fr) repeat(2, 9.5rem); align-items: center; gap: var(--abstand-2); min-height: 3.5rem; padding: var(--abstand-1) var(--abstand-5); }
.tabelle--eine .zeile { grid-template-columns: minmax(0, 1fr) 9.5rem; }
.zeile + .zeile { border-top: var(--linie-duenn) solid var(--farbe-linie); }
.zeile--kopf { padding-block: var(--abstand-3); background: var(--flaeche-verlauf-hover); font-size: var(--text-gross); }
.spalte { display: grid; justify-items: center; text-align: center; }
.name { font-weight: var(--gewicht-halbfett); overflow-wrap: anywhere; }
small, .leer { color: var(--farbe-text-leise); font-size: var(--text-klein); font-weight: var(--gewicht-normal); }
small { margin-left: var(--abstand-1); }
.alle { min-height: 2rem; padding: 0 var(--abstand-2); border: 0; background: none; color: var(--farbe-akzent); font: inherit; font-size: var(--text-klein); font-weight: var(--gewicht-halbfett); cursor: pointer; }
.alle:focus-visible { outline: var(--fokus-rahmen); outline-offset: var(--fokus-abstand); }
@media (max-width: 640px) {
  .zeile { grid-template-columns: minmax(0, 1fr) repeat(2, 5.5rem); gap: var(--abstand-1); padding-inline: var(--abstand-3); }
  .tabelle--eine .zeile { grid-template-columns: minmax(0, 1fr) 5.5rem; }
  .zeile--kopf { font-size: var(--text-normal); }
  small { display: block; margin: 0; }
}
</style>
