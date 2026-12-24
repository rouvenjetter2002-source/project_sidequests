<script setup lang="ts">
/* Aufgaben aus den Grundkursen als Vorlage übernehmen (nur «Antwort wählen» ohne Bild) */
import AppAuswahl from '../ui/AppAuswahl.vue'
import { computed, ref, watch } from 'vue'
import AppButton from '../ui/AppButton.vue'
import { GRUNDKURSE, grundkursVorlagen, hubAufgabeSpeichern, quizGrundkursThemen, type AufgabenEntwurf } from '../../api'

const props = defineProps<{ themaId: string }>()
const emit = defineEmits<{ fertig: []; abbrechen: [] }>()

const fach = ref<string>(GRUNDKURSE[0].id)
const themen = ref<{ id: string; name: string }[]>([])
const thema = ref('')
const markiert = ref<number[]>([])
const laeuft = ref(false)
const fehler = ref('')

const vorlagen = computed(() => (thema.value ? grundkursVorlagen(thema.value) : []))

watch(
  fach,
  async (id) => {
    thema.value = ''
    themen.value = []
    const alle = await quizGrundkursThemen(id)
    if (id !== fach.value) return
    themen.value = alle.filter((t) => grundkursVorlagen(t.id, 1).length > 0)
    thema.value = themen.value[0]?.id ?? ''
  },
  { immediate: true },
)
watch(thema, () => (markiert.value = []))

async function speichern() {
  if (laeuft.value || !markiert.value.length) return
  laeuft.value = true
  fehler.value = ''
  try {
    for (const i of [...markiert.value].sort((a, b) => a - b)) await hubAufgabeSpeichern(props.themaId, vorlagen.value[i] as AufgabenEntwurf)
    emit('fertig')
  } catch (e) {
    fehler.value = e instanceof Error ? e.message : 'Das hat nicht geklappt.'
  } finally {
    laeuft.value = false
  }
}
</script>

<template>
  <div class="vorlagen">
    <p class="leise">Die übernommenen Aufgaben gehören dir und du kannst sie ändern. Aufgaben mit gezeichneten Bildern oder besonderen Eingaben fehlen hier.</p>
    <div class="wahl">
      <label>
        <span>Grundkurs</span>
        <AppAuswahl v-model="fach" label="Grundkurs" :optionen="GRUNDKURSE.map((g) => ({ wert: g.id, label: g.name }))" />
      </label>
      <label>
        <span>Thema</span>
        <AppAuswahl v-model="thema" label="Thema" :gesperrt="!themen.length" :optionen="themen.map((t) => ({ wert: t.id, label: t.name }))" />
      </label>
    </div>
    <p v-if="!themen.length" class="leise">In diesem Grundkurs gibt es keine passenden Vorlagen.</p>
    <ul v-else class="liste">
      <li v-for="(v, i) in vorlagen" :key="i">
        <label>
          <input v-model="markiert" type="checkbox" :value="i" />
          <span>
            <span class="frage">{{ v.frage }}</span>
            <span class="leise klein">Level {{ v.stufe }} · Richtig: {{ v.antworten[v.richtig] }}</span>
          </span>
        </label>
      </li>
    </ul>
    <p v-if="fehler" class="schlecht" role="alert">{{ fehler }}</p>
    <div class="knoepfe">
      <AppButton text="Abbrechen" variante="sekundaer" @click="emit('abbrechen')" />
      <AppButton :text="laeuft ? 'Einen Moment …' : markiert.length === 1 ? '1 Aufgabe übernehmen' : `${markiert.length} Aufgaben übernehmen`" :gesperrt="laeuft || !markiert.length" @click="speichern" />
    </div>
  </div>
</template>

<style scoped>
.vorlagen {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-3);
}

p {
  margin: 0;
}

.leise {
  color: var(--farbe-text-leise);
}

.klein {
  font-size: var(--text-klein);
}

.schlecht {
  color: var(--farbe-fehler);
}

.wahl {
  display: flex;
  flex-wrap: wrap;
  gap: var(--abstand-3);
}

.wahl label {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: var(--abstand-1);
  font-weight: var(--gewicht-halbfett);
}

.liste {
  max-height: 40vh;
  margin: 0;
  padding: 0;
  overflow-y: auto;
  border: var(--linie-duenn) solid var(--farbe-rand);
  border-radius: var(--radius-klein);
  list-style: none;
}

.liste li + li {
  border-top: var(--linie-duenn) solid var(--farbe-linie);
}

.liste label {
  display: flex;
  align-items: flex-start;
  gap: var(--abstand-3);
  padding: var(--abstand-2) var(--abstand-3);
  cursor: pointer;
}

.frage,
.klein {
  display: block;
  overflow-wrap: anywhere;
}

.knoepfe {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: var(--abstand-2);
}
</style>
