<script setup lang="ts" generic="Z extends object">
export interface Spalte {
  /** Name des Feldes in der Zeile */
  key: string
  label: string
  ausrichtung?: 'links' | 'mitte' | 'rechts'
  breite?: string
}

const props = withDefaults(
  defineProps<{
    spalten: Spalte[]
    zeilen: Z[]
    /** Feld, das jede Zeile eindeutig macht (z. B. «id») */
    zeilenKey: keyof Z
    /** Überschrift der Tabelle für Vorleseprogramme */
    beschriftung: string
    /** Text, wenn es keine Zeilen gibt */
    leerText: string
    /** Zeilen anklickbar machen (auch mit Enter) */
    klickbar?: boolean
    /** Höchste Höhe; danach scrollt der Inhalt, der Kopf bleibt stehen */
    maxHoehe?: string
  }>(),
  { maxHoehe: '480px' },
)

const emit = defineEmits<{ zeileKlick: [zeile: Z] }>()

defineSlots<{
  [name: `zelle-${string}`]: (props: { zeile: Z; wert: unknown }) => unknown
}>()

function wert(zeile: Z, key: string): unknown {
  return (zeile as Record<string, unknown>)[key]
}

function klick(zeile: Z) {
  if (props.klickbar) emit('zeileKlick', zeile)
}

function taste(event: KeyboardEvent, zeile: Z) {
  if (!props.klickbar) return
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    emit('zeileKlick', zeile)
  }
}
</script>

<template>
  <div class="tabelle" :style="{ maxHeight: maxHoehe }">
    <table>
      <caption class="nur-vorlesen">{{ beschriftung }}</caption>
      <thead>
        <tr>
          <th
            v-for="s in spalten"
            :key="s.key"
            scope="col"
            :class="`ausrichtung--${s.ausrichtung ?? 'links'}`"
            :style="{ width: s.breite }"
          >
            {{ s.label }}
          </th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="z in zeilen"
          :key="String(z[zeilenKey])"
          :class="{ 'zeile--klickbar': klickbar }"
          :tabindex="klickbar ? 0 : undefined"
          @click="klick(z)"
          @keydown="taste($event, z)"
        >
          <td v-for="s in spalten" :key="s.key" :class="`ausrichtung--${s.ausrichtung ?? 'links'}`">
            <slot :name="`zelle-${s.key}`" :zeile="z" :wert="wert(z, s.key)">{{ wert(z, s.key) }}</slot>
          </td>
        </tr>
        <tr v-if="zeilen.length === 0">
          <td :colspan="spalten.length" class="leer">{{ leerText }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.tabelle {
  overflow: auto;
  border: var(--linie-duenn) solid var(--farbe-rand-sanft);
  border-radius: var(--radius-gross);
  background: var(--flaeche-verlauf);
  box-shadow: var(--flaeche-glanz), var(--schatten-flaeche);
}

table {
  width: 100%;
  border-collapse: collapse;
}

th {
  position: sticky;
  top: 0;
  z-index: 1;
  padding: var(--abstand-3) var(--abstand-4);
  background: var(--farbe-kopf);
  color: var(--farbe-text-leise);
  font-size: var(--text-klein);
  font-weight: var(--gewicht-halbfett);
  text-align: left;
  overflow-wrap: break-word;
  hyphens: auto;
  border-bottom: var(--linie-duenn) solid var(--farbe-rand);
}

td {
  padding: var(--abstand-3) var(--abstand-4);
  border-bottom: var(--linie-duenn) solid var(--farbe-linie);
  vertical-align: middle;
  overflow-wrap: break-word;
}

/* Erste Spalte (Name): bleibt ganz auf einer Zeile und beim Scrollen sichtbar */
th:first-child,
td:first-child {
  position: sticky;
  left: 0;
  white-space: nowrap;
  font-weight: var(--gewicht-halbfett);
}

td:first-child {
  background: var(--farbe-flaeche);
}

th:first-child {
  z-index: 2;
}

tbody tr:nth-child(even) td {
  background: var(--farbe-flaeche-hover);
}

tbody tr:hover td {
  background: var(--farbe-kopf);
}

tbody tr:last-child td {
  border-bottom: 0;
}

.ausrichtung--mitte {
  text-align: center;
}

.ausrichtung--rechts {
  text-align: right;
}

.zeile--klickbar {
  cursor: pointer;
}

.zeile--klickbar:hover {
  background: var(--farbe-flaeche-hover);
}

.zeile--klickbar:focus-visible {
  outline-offset: -2px;
  background: var(--farbe-flaeche-hover);
}

.leer {
  color: var(--farbe-text-leise);
  text-align: center;
}

@media (max-width: 760px) {
  /* Tabellen bleiben lesbar und lassen sich seitlich wischen */
  table { min-width: 520px; }
}
</style>
