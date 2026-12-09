<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { api, type SchuelerFach } from '../api'
import Krumen from '../components/schueler/Krumen.vue'
import { symbolBilder } from '../assets/design'
import { testSchuelerId } from '../composables/testSchueler'

/* Erste Version: Stand in diesem Thema. Die Lernziele kommen später dazu. */
const route = useRoute()
const fach = ref<SchuelerFach | null>(null)
const geladen = ref(false)
const thema = computed(() => fach.value?.themen.find((t) => t.themaId === String(route.params.themaId)) ?? null)

watch(
  [() => route.params.fachId, testSchuelerId],
  async ([fachId, kind]) => {
    geladen.value = false
    fach.value = await api.getSchuelerFach(kind, String(fachId))
    geladen.value = true
  },
  { immediate: true },
)
</script>

<template>
  <div v-if="fach && thema" class="seite" :class="`farbe-${fach.farbe}`">
    <Krumen :weg="[{ name: 'Alle Kurse', ziel: '/schueler/kurse' }, { name: fach.name, ziel: `/schueler/kurse/${fach.fachId}` }, { name: 'Fortschritt' }]" />
    <header class="titel">
      <div class="klein">Fortschritt</div>
      <h1>{{ thema.name }}</h1>
    </header>

    <section class="stand" aria-label="Stand in diesem Thema">
      <div class="zahl"><span class="zahl__gross">Level {{ thema.stufe }}</span><span class="zahl__klein">Dein Level</span></div>
      <div class="zahl"><span class="zahl__gross">{{ thema.prozent }}&nbsp;%</span><span class="zahl__klein">bis zum nächsten Stern</span></div>
      <div class="zahl">
        <span class="sterne" role="img" :aria-label="`${thema.sterne} von 7 Sternen`">
          <img v-for="i in 7" :key="i" :src="symbolBilder.stern" alt="" :class="{ aus: i > thema.sterne }" />
        </span>
        <span class="zahl__klein">{{ thema.sterne }} von 7 Sternen</span>
      </div>
    </section>

    <p class="bald">Hier siehst du bald, welche Lernziele du schon kannst.</p>
  </div>
  <div v-else-if="geladen" class="seite">
    <h1>Thema nicht gefunden</h1>
    <Krumen :weg="[{ name: 'Alle Kurse', ziel: '/schueler/kurse' }, { name: 'Nicht gefunden' }]" />
  </div>
</template>

<style scoped>
.seite { display: flex; flex-direction: column; gap: var(--abstand-5); color: var(--farbe-text-hell); }
.klein { font-size: var(--text-klein); font-weight: 800; text-transform: uppercase; color: var(--farbe-text-leise); }
h1 { margin: 0; font-size: var(--text-titel); }
.stand { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr)); gap: var(--abstand-3); }
.zahl { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: var(--abstand-2); padding: var(--abstand-5) var(--abstand-4); border-radius: var(--radius-gross); background: var(--farbe-flaeche); box-shadow: inset 0 0 0 1px var(--farbe-linie); min-height: 110px; text-align: center; }
.zahl__gross { font-size: var(--text-titel); font-weight: 800; }
.zahl__klein { font-size: var(--text-klein); color: var(--farbe-text-leise); }
.sterne { display: flex; gap: 4px; }
.sterne img { width: 26px; height: 26px; }
.sterne img.aus { filter: grayscale(1) brightness(0.55); opacity: 0.6; }
.bald { margin: 0; text-align: center; color: var(--farbe-text-leise); font-size: var(--text-normal); }
</style>
