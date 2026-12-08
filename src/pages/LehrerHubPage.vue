<script setup lang="ts">
/* Neuer Lehrer-Hub: wird hier neu gebaut. Der alte Bereich liegt unter /lehrperson-test. */
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import AppButton from '../components/ui/AppButton.vue'
import AppIcon from '../icons/AppIcon.vue'
import { aktuelleLehrperson, meldeLehrpersonAb, type Lehrperson } from '../api'

const router = useRouter()
const person = ref<Lehrperson | null>(null)

onMounted(async () => {
  person.value = await aktuelleLehrperson()
})

async function abmelden() {
  await meldeLehrpersonAb()
  await router.push('/lehrperson/anmelden')
}
</script>

<template>
  <main class="neuer-hub">
    <div class="kopf">
      <h1>Willkommen<template v-if="person">, {{ person.vorname }}</template></h1>
      <AppButton text="Abmelden" icon="abmelden" variante="sekundaer" @click="abmelden" />
    </div>
    <p>Der neue Lehrer-Hub ist im Aufbau.</p>
    <RouterLink to="/lehrperson-test" class="link">
      Zum alten Lehrer-Bereich (Test)
      <AppIcon name="pfeil-rechts" :size="18" />
    </RouterLink>
  </main>
</template>

<style scoped>
.neuer-hub {
  max-width: var(--breite-inhalt);
  margin: 0 auto;
  padding: var(--abstand-6) var(--abstand-5);
}

.kopf {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--abstand-4);
  flex-wrap: wrap;
}

.link {
  display: inline-flex;
  align-items: center;
  gap: var(--abstand-2);
  min-height: var(--hoehe-bedienelement);
}
</style>
