<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { api, type Schueler } from '../api'
import { testSchuelerId } from '../composables/testSchueler'
import AppButton from '../components/ui/AppButton.vue'
import AppPanel from '../components/ui/AppPanel.vue'

const router = useRouter()
const schueler = ref<Schueler[]>([])

onMounted(async () => {
  schueler.value = await api.getSchueler('1')
})

function waehle(id: string) {
  testSchuelerId.value = id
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
    <AppPanel titel="Kinder der Klasse 5b">
      <ul class="liste">
        <li v-for="s in schueler" :key="s.id">
          <AppButton :text="s.spielername" variante="sekundaer" @click="waehle(s.id)" />
        </li>
      </ul>
    </AppPanel>
    <p><RouterLink to="/lehrer">‹ Zurück zum Lehrer-Hub</RouterLink></p>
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

.liste {
  display: flex;
  flex-wrap: wrap;
  gap: var(--abstand-3);
  margin: 0;
  padding: 0;
  list-style: none;
}
</style>
