<script setup lang="ts">
/* Auf der Seite «Fortschritt»: die Ränge (einer lässt sich auf der Spielerkarte zeigen) und die Abzeichen, die man gewonnen hat. */
import { inject, onMounted, ref, watch } from 'vue'
import { api } from '../../api'
import { startKey, testSchuelerId } from '../../composables/testSchueler'
import RaengeAuswahl from './RaengeAuswahl.vue'
import AbzeichenMedaille from './AbzeichenMedaille.vue'
import LeerFeld from './LeerFeld.vue'

const start = inject(startKey)
const gewaehlt = ref('rang-standard')

async function laden() {
  const stand = await api.getGarderobe(testSchuelerId.value)
  gewaehlt.value = stand.ausruestung.rang ?? 'rang-standard'
}
onMounted(laden)
watch(testSchuelerId, laden)

/** Rang-Schild für die Karte wählen (nur Ränge, die man besitzt, sind anklickbar) */
async function rangWaehlen(id: string) {
  const neu = await api.ruesteAus(testSchuelerId.value, 'rang', id)
  if (!neu) return
  gewaehlt.value = id
  if (start) start.value = await api.getSchuelerStart(testSchuelerId.value)
}
</script>

<template>
  <section class="ra" aria-labelledby="ra-raenge">
    <h2 id="ra-raenge">Meine Ränge</h2>
    <p class="ra__text">Klicke auf einen Rang, den du hast. Dann zeigt ihn deine Spielerkarte.</p>
    <RaengeAuswahl :gewaehlt="gewaehlt" @waehle="rangWaehlen" />
  </section>
  <section class="ra" aria-labelledby="ra-abzeichen">
    <h2 id="ra-abzeichen">Meine Abzeichen</h2>
    <LeerFeld v-if="!start?.abzeichen.length" icon="abzeichen" text="Noch keine Abzeichen" />
    <div v-else class="ra__abzeichen"><AbzeichenMedaille v-for="a in start.abzeichen" :key="a.id" :abzeichen="a" /></div>
  </section>
</template>

<style scoped>
.ra { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
.ra h2 { margin: 0; font-size: 28px; font-weight: 800; }
.ra__text { margin: 0; color: var(--farbe-text-leise); }
.ra__abzeichen { display: flex; flex-wrap: wrap; gap: 16px; }
</style>
