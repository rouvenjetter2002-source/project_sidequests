<script setup lang="ts">
/* Reiter «Aufgaben»: eine Aufgabe, wie die Schüler sie sehen, dazu wer was geantwortet hat */
import { computed, ref } from 'vue'
import AppButton from '../ui/AppButton.vue'
import AppPillGroup from '../ui/AppPillGroup.vue'
import HubEchteAufgabe from './HubEchteAufgabe.vue'
import { aufgabeAufsWhiteboard, loesungStand, type ProtokollEintrag, type VorlagenFehler } from '../../api'

const props = defineProps<{ klasseId: string; fehler: VorlagenFehler; titel: string; namen: Map<string, string>; schmal?: boolean }>()
const emit = defineEmits<{ whiteboard: [blattId: string] }>()

const name = (id: string) => props.namen.get(id) ?? 'Schüler'
/** Gleiche falsche Antworten stehen zusammen, jeder Schüler einmal mit seiner letzten Aufgabe */
const zeilen = computed(() => props.fehler.arten.map((a) => ({ antwort: a.antwort, eintraege: [...new Map([...a.eintraege].reverse().map((e) => [e.schuelerId, e])).values()] })))

const gewaehlt = ref('')
const eintrag = computed<ProtokollEintrag | undefined>(() => props.fehler.eintraege.find((e) => e.id === gewaehlt.value) ?? zeilen.value[0]?.eintraege[0])

const zeigen = ref('aufgabe')
const ansichten = [
  { id: 'aufgabe', label: 'Aufgabe' },
  { id: 'antwort', label: 'Antwort' },
  { id: 'loesung', label: 'Lösung' },
]
const stand = computed(() => {
  const e = eintrag.value
  if (!e || zeigen.value === 'aufgabe') return undefined
  if (zeigen.value === 'antwort') return e.versuche[0]?.stand ?? {}
  const k = e.aufgabe as { kontrolle?: { zahl?: number; wahl?: { richtig: number }; term?: { a: number; b: number; variable: string } } }
  if (!k.kontrolle) return loesungStand(e.aufgabe)
  const { zahl, wahl, term } = k.kontrolle
  return { antwort: wahl ? wahl.richtig : term ? `${term.a}${term.variable}+${term.b}` : zahl }
})
function waehlen(e: ProtokollEintrag) {
  gewaehlt.value = e.id
  zeigen.value = 'antwort'
}

const legtAn = ref(false)
const meldung = ref('')
async function aufsWhiteboard() {
  if (!eintrag.value || legtAn.value) return
  legtAn.value = true
  meldung.value = ''
  try {
    emit('whiteboard', await aufgabeAufsWhiteboard(props.klasseId, props.titel, eintrag.value.aufgabe))
  } catch (e) {
    meldung.value = e instanceof Error ? e.message : 'Die Aufgabe konnte nicht aufs Whiteboard gelegt werden.'
  } finally {
    legtAn.value = false
  }
}
</script>

<template>
  <section v-if="eintrag" class="aufgabe" :aria-label="titel">
    <div class="leiste">
      <AppPillGroup v-model="zeigen" :optionen="ansichten" label="Was gezeigt wird" />
      <AppButton text="Aufs Whiteboard" icon="tafel" groesse="klein" :gesperrt="legtAn" @click="aufsWhiteboard" />
    </div>
    <p v-if="meldung" class="schlecht" role="alert">{{ meldung }}</p>
    <HubEchteAufgabe :key="`${eintrag.id}-${zeigen}`" :aufgabe="eintrag.aufgabe" :stand="stand" :schmal="schmal" />
    <ul class="antworten">
      <li v-for="(z, i) in zeilen" :key="i">
        <span class="schlecht">{{ z.antwort || 'Keine Eingabe' }}</span>
        <span class="namen">
          <button v-for="e in z.eintraege" :key="e.id" type="button" class="kind" :class="{ 'kind--aktiv': e.id === eintrag.id }" :aria-pressed="e.id === eintrag.id" @click="waehlen(e)">{{ name(e.schuelerId) }}</button>
        </span>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.aufgabe {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-3);
  min-width: 0;
}

.leiste {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--abstand-2);
}

p,
.antworten {
  margin: 0;
}

.antworten {
  padding: 0;
  list-style: none;
}

.antworten li {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--abstand-2) var(--abstand-4);
  padding: var(--abstand-2) 0;
}

.antworten li + li {
  border-top: var(--linie-duenn) solid var(--farbe-rand-sanft);
}

.schlecht {
  min-width: 0;
  color: var(--farbe-fehler);
  overflow-wrap: anywhere;
}

.namen {
  display: flex;
  flex-wrap: wrap;
  gap: var(--abstand-2);
}

.kind {
  min-height: var(--hoehe-bedienelement-klein);
  padding: 0 var(--abstand-3);
  border: 0;
  border-radius: var(--hub-knopf-radius);
  background: var(--hub-knopf-ruhig);
  box-shadow: var(--hub-knopf-ruhig-schatten);
  color: var(--farbe-text);
  font: inherit;
  font-size: var(--text-klein);
  font-weight: var(--gewicht-halbfett);
  cursor: pointer;
}

.kind--aktiv {
  outline: var(--linie-dick, var(--linie-duenn)) solid var(--farbe-akzent);
}

.kind:focus-visible {
  outline: var(--fokus-rahmen);
}
</style>
