<script setup lang="ts">
/* Viele Aufgaben auf einmal einfügen (aus Word oder Excel): Text hineinkopieren, prüfen, speichern */
import { computed, ref } from 'vue'
import AppButton from '../ui/AppButton.vue'
import AppPillGroup from '../ui/AppPillGroup.vue'
import AppIcon from '../../icons/AppIcon.vue'
import { aufgabenAusText, hubAufgabeSpeichern, type AufgabenEntwurf } from '../../api'

const props = defineProps<{ themaId: string }>()
const emit = defineEmits<{ fertig: []; abbrechen: [] }>()

const text = ref('')
const stufe = ref('1')
const stufen = [1, 2, 3, 4, 5, 6, 7].map((n) => ({ id: String(n), label: String(n) }))
const gelesen = computed(() => aufgabenAusText(text.value, Number(stufe.value) as AufgabenEntwurf['stufe']))
const gute = computed(() => gelesen.value.filter((g) => g.entwurf))
const laeuft = ref(false)
const fehler = ref('')

const BEISPIEL = 'Wie viel ist 3 + 4?\n*7\n6\n8\nErklärung: 3 und 4 sind zusammen 7.\n\nDie Erde ist eine Kugel.\nstimmt'

async function speichern() {
  if (laeuft.value || !gute.value.length) return
  laeuft.value = true
  fehler.value = ''
  let n = 0
  try {
    for (const g of gute.value) {
      await hubAufgabeSpeichern(props.themaId, g.entwurf as AufgabenEntwurf)
      n += 1
    }
    emit('fertig')
  } catch (e) {
    fehler.value = `${n} Aufgaben sind gespeichert, dann ging es nicht weiter. ${e instanceof Error ? e.message : ''}`
  } finally {
    laeuft.value = false
  }
}
</script>

<template>
  <div class="viele">
    <p class="leise">
      <strong>Aus Excel:</strong> Spalten markieren und einfügen: Frage, richtige Antwort, falsche Antworten.
      <strong>Aus Word:</strong> pro Aufgabe zuerst die Frage, darunter die Antworten, vor der richtigen ein *. Zwischen zwei Aufgaben eine leere Zeile.
    </p>
    <label class="feld">
      <span>Deine Aufgaben</span>
      <textarea v-model="text" rows="9" :placeholder="BEISPIEL" spellcheck="true" />
    </label>
    <div class="feld">
      <span>Stufe für alle</span>
      <AppPillGroup v-model="stufe" :optionen="stufen" label="Stufe für alle" />
    </div>
    <ul v-if="gelesen.length" class="vorschau">
      <li v-for="(g, i) in gelesen" :key="i" :class="{ schlecht: !g.entwurf }">
        <AppIcon :name="g.entwurf ? 'haken' : 'warnung'" :size="18" />
        <span>{{ g.titel }}<template v-if="g.fehler">: {{ g.fehler }}</template></span>
      </li>
    </ul>
    <p v-if="fehler" class="schlecht" role="alert">{{ fehler }}</p>
    <div class="knoepfe">
      <AppButton text="Abbrechen" variante="sekundaer" @click="emit('abbrechen')" />
      <AppButton :text="laeuft ? 'Einen Moment …' : gute.length === 1 ? '1 Aufgabe speichern' : `${gute.length} Aufgaben speichern`" :gesperrt="laeuft || !gute.length" @click="speichern" />
    </div>
  </div>
</template>

<style scoped>
.viele,
.feld {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-3);
}

.feld {
  gap: var(--abstand-1);
  font-weight: var(--gewicht-halbfett);
}

p {
  margin: 0;
}

.leise {
  color: var(--farbe-text-leise);
}

textarea {
  padding: var(--abstand-3);
  border: var(--linie-duenn) solid var(--farbe-rand-sanft);
  border-radius: var(--radius-klein);
  background: var(--farbe-feld);
  color: var(--farbe-text);
  font: inherit;
  font-weight: var(--gewicht-normal);
  resize: vertical;
  tab-size: 8;
}

textarea:focus-visible {
  outline: var(--fokus-rahmen);
  outline-offset: var(--fokus-abstand);
}

.vorschau {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-1);
  margin: 0;
  padding: 0;
  list-style: none;
}

.vorschau li {
  display: flex;
  align-items: flex-start;
  gap: var(--abstand-2);
  overflow-wrap: anywhere;
}

.schlecht {
  color: var(--farbe-fehler);
}

.knoepfe {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: var(--abstand-2);
}
</style>
