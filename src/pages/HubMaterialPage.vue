<script setup lang="ts">
/* Lehrer-Hub: eigenes Material zu einem festen Thema eines Grundkurses (zum Beispiel «Terme und Variablen») */
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import AppButton from '../components/ui/AppButton.vue'
import AppIcon from '../icons/AppIcon.vue'
import HubMaterialien from '../components/hub/HubMaterialien.vue'
import { alsSchuelerAnsehen } from '../composables/testSchueler'
import { api, farbPunkt, GRUNDKURSE, materialienText } from '../api'

const route = useRoute()
const kurs = computed(() => GRUNDKURSE.find((g) => g.id === route.params.fachId))
const themaId = computed(() => String(route.params.themaId ?? ''))
const name = ref('')
const geladen = ref(false)
const anzahl = ref(0)
const materialien = ref<InstanceType<typeof HubMaterialien> | null>(null)
watch([kurs, themaId], async ([k, t]) => {
  geladen.value = false
  name.value = k ? ((await api.getThemen(k.id)).find((x) => x.id === t)?.name ?? '') : ''
  geladen.value = true
}, { immediate: true })
</script>

<template>
  <section>
    <RouterLink to="/lehrperson/kurse" class="zurueck"><AppIcon name="winkel-links" :size="18" /> Alle Kurse</RouterLink>
    <template v-if="kurs && name">
      <header class="held" :style="{ '--kurs-farbe': farbPunkt(kurs.farbe) }">
        <div>
          <h1>{{ name }}</h1>
          <p class="leise">{{ kurs.name }} · {{ materialienText(anzahl) }}</p>
        </div>
        <div class="held__knoepfe">
          <AppButton text="Material hinzufügen" icon="plus" @click="materialien?.neu()" />
          <AppButton text="Als Schüler ansehen" icon="auge" variante="sekundaer" @click="alsSchuelerAnsehen(`/schueler/lektionen/${kurs.id}/${themaId}`)" />
        </div>
      </header>
      <p class="leise erklaerung">Dein Material erscheint in «Lernen» bei diesem Thema, im Abschnitt «Von deiner Lehrperson».</p>
      <HubMaterialien ref="materialien" :ziel="{ fach: kurs.id, thema: themaId }" @anzahl="anzahl = $event" />
    </template>
    <p v-else-if="geladen" class="leise">Dieses Thema gibt es nicht.</p>
  </section>
</template>

<style scoped src="./hub-editor.css"></style>
<style scoped>
.held { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--abstand-3); margin: var(--abstand-2) 0 var(--abstand-4); padding: var(--abstand-4); border-left: var(--abstand-2) solid var(--kurs-farbe); border-radius: var(--radius-flaeche); background: var(--flaeche-verlauf); box-shadow: var(--schatten-flaeche); }
.held__knoepfe { display: flex; flex-wrap: wrap; gap: var(--abstand-2); }
.erklaerung { margin-bottom: var(--abstand-4); }
</style>
