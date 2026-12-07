<script setup lang="ts">
/* Nach dem Klick auf ein Thema: Solo (üben, Level und Sterne) oder Duell (gegen einen Mitschüler). */
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api, type Lektion, type SchuelerFach } from '../api'
import { testSchuelerId } from '../composables/testSchueler'

const route = useRoute()
const router = useRouter()
const fach = ref<SchuelerFach | null>(null)
const geladen = ref(false)
const fachId = computed(() => String(route.params.fachId))
const themaId = computed(() => String(route.params.themaId))

watch(
  [fachId, testSchuelerId],
  async ([f, kind]) => {
    geladen.value = false
    fach.value = await api.getSchuelerFach(kind, f)
    geladen.value = true
  },
  { immediate: true },
)
const lektionen = ref<Lektion[]>([])
watch(
  [fachId, themaId],
  async ([f, t]) => {
    lektionen.value = await api.getLektionen(f, t)
  },
  { immediate: true },
)
const thema = computed(() => fach.value?.themen.find((t) => t.themaId === themaId.value) ?? null)
</script>

<template>
  <div v-if="fach && thema" class="seite" :class="`farbe-${fach.farbe}`">
    <button type="button" class="zurueck" @click="router.push(`/schueler/kurse/${fach.fachId}`)">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
      {{ fach.name }}
    </button>
    <header class="titel">
      <div class="titel__klein">{{ fach.name }}</div>
      <h1>{{ thema.name }}</h1>
      <p>Wie möchtest du üben?</p>
    </header>
    <div class="wahl">
      <button v-if="lektionen.length" type="button" class="art art--lernen" @click="router.push(`/schueler/lektionen/${fach.fachId}/${thema.themaId}`)">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5C4 4.7 4.7 4 5.5 4H11v15H5.5C4.7 19 4 19.7 4 20.5zM20 5.5C20 4.7 19.3 4 18.5 4H13v15h5.5c.8 0 1.5.7 1.5 1.5z" /></svg>
        <span class="art__name">Lernen</span>
        <span class="art__text">Lektionen für die 1. bis 3. Sek. Du wählst, was du lernen willst.</span>
        <span class="art__stufe">Mit Erklärungen und Übungen</span>
      </button>
      <button type="button" class="art" @click="router.push(`/schueler/aufgabe/${fach.fachId}/${thema.themaId}`)">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8" /></svg>
        <span class="art__name">Solo</span>
        <span class="art__text">Üben für dich allein. Du sammelst Coins und Sterne.</span>
        <span class="art__stufe">Level {{ thema.stufe }} · {{ thema.sterne }} von 7 Sternen</span>
      </button>
      <button type="button" class="art art--duell" @click="router.push(`/schueler/duell/${fach.fachId}/${thema.themaId}`)">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 17.5L3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2M14.5 6.5L18 3h3v3l-3.5 3.5M5 14l4 4M7 17l-3 3M3 19l2 2" /></svg>
        <span class="art__name">Duell</span>
        <span class="art__text">Fordere einen Mitschüler heraus. Wer mehr Punkte hat, gewinnt Coins.</span>
        <span class="art__stufe">Schnell und richtig zählt</span>
      </button>
    </div>
  </div>
  <div v-else-if="geladen" class="fehlt">
    <h1>Thema nicht gefunden</h1>
    <button type="button" class="zurueck" @click="router.push('/schueler/kurse')">Alle Kurse</button>
  </div>
</template>

<style scoped>
.seite { display: flex; flex-direction: column; gap: var(--abstand-5); color: var(--farbe-text-hell); }
button { font-family: inherit; cursor: pointer; }
.zurueck { display: inline-flex; align-items: center; gap: var(--abstand-1); align-self: flex-start; padding: 0; border: 0; background: none; font-size: var(--text-alle-kurse); font-weight: 600; color: var(--farbe-text-leise); }
.zurueck:hover { color: var(--farbe-text-hell); }
.titel__klein { font-size: var(--text-klein); color: var(--k1); font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; }
.titel h1 { margin: 0; font-size: var(--text-titel); }
.titel p { margin: var(--abstand-1) 0 0; color: var(--thema-stufe); font-size: var(--text-gross); }
.wahl { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr)); gap: var(--abstand-5); }
.art {
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: var(--abstand-3);
  min-height: 260px; padding: var(--abstand-5);
  border-radius: var(--radius-gross); border: 2px solid var(--thema-rand); background: var(--thema-flaeche); box-shadow: var(--thema-schatten);
  color: var(--farbe-text-hell); text-align: center;
  transition: transform 0.2s ease, filter 0.2s ease;
}
.art:hover, .art:focus-visible { transform: translateY(-3px); filter: brightness(1.08); border-color: var(--k1); }
.art--duell { border-style: dashed; }
.art__name { font-size: var(--text-seite); font-weight: 800; }
.art__text { font-size: var(--text-normal); color: var(--farbe-text-leise); max-width: 28ch; min-height: 3.9em; }
.art__stufe { font-size: var(--text-klein); color: var(--thema-stufe); font-weight: 600; }
.fehlt { display: flex; flex-direction: column; gap: var(--abstand-3); align-items: flex-start; }
@media (prefers-reduced-motion: reduce) { .art { transition: none; } }
</style>
