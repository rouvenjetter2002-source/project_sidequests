<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { api, type BeispielKind } from '../api'
import { lehrpersonModus, testSchuelerId } from '../composables/testSchueler'
import AppButton from '../components/ui/AppButton.vue'
import AppPanel from '../components/ui/AppPanel.vue'

const router = useRouter()
const kinder = ref<BeispielKind[]>([])

onMounted(async () => {
  kinder.value = await api.getBeispielKinder()
})

const zurueckgesetzt = ref(false)
async function verlaufZuruecksetzen() {
  await api.setzeVerlaufZurueck()
  zurueckgesetzt.value = true
}

/** «Neu angemeldet» (Kind 8) beginnt jedes Mal ganz von vorn: nichts bleibt gespeichert */
async function waehle(id: string) {
  /* «Lehrperson» läuft über das Beispiel-Kind 8, aber mit Hilfen zum schnellen Ansehen */
  const lehrperson = id === 'lehrperson'
  const kind = lehrperson ? '8' : id
  if (kind === '8') await api.setzeKindZurueck(kind)
  lehrpersonModus.value = lehrperson
  testSchuelerId.value = kind
  router.push('/schueler')
}
</script>

<template>
  <main class="waehlen">
    <h1>Beispiel-Kind wählen</h1>
    <p class="leise">
      Nur zum Ausprobieren, das ist kein Login. Du siehst die Startseite so, wie das gewählte Kind sie sieht. Später ersetzt
      die richtige Anmeldung diese Seite.
    </p>
    <AppPanel titel="Vier Ansichten">
      <ul class="liste">
        <li v-for="k in kinder" :key="k.id" class="eintrag">
          <AppButton :text="k.titel" variante="sekundaer" @click="waehle(k.id)" />
          <span class="leise">{{ k.beschreibung }}</span>
        </li>
      </ul>
    </AppPanel>
    <AppPanel titel="Aufgaben-Verlauf">
      <p class="leise">Jedes Kind bekommt jede Aufgabe nur einmal. Mit diesem Knopf vergessen alle Beispiel-Kinder, welche Aufgaben sie schon hatten, und es geht wieder von vorn los.</p>
      <AppButton text="Aufgaben-Verlauf zurücksetzen" variante="sekundaer" @click="verlaufZuruecksetzen" />
      <p v-if="zurueckgesetzt" class="leise" role="status">Erledigt. Alle Aufgaben sind wieder frisch.</p>
    </AppPanel>
    <p><RouterLink to="/lehrperson-test">‹ Zurück zum Lehrer-Hub</RouterLink></p>
  </main>
</template>

<style scoped>
.waehlen {
  max-width: var(--breite-fenster);
  margin: 0 auto;
  padding: var(--abstand-6) var(--abstand-5);
}

.leise {
  color: var(--farbe-text-leise);
}

.eintrag {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--abstand-1);
}

.liste {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-3);
  margin: 0;
  padding: 0;
  list-style: none;
}

@media (max-width: 760px) {
  .waehlen { padding: var(--abstand-4) var(--abstand-3); }
  h1 { font-size: 30px; }
  .eintrag { align-items: stretch; gap: var(--abstand-2); }
  .eintrag :deep(button) { width: 100%; min-height: 52px; font-size: 18px; }
  .liste { gap: var(--abstand-4); }
}
</style>
