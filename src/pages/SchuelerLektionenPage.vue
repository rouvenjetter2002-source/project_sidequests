<script setup lang="ts">
/* Modus «Lernen»: die Lektionen eines Themas, gruppiert nach Klasse (1., 2. und 3. Sek). Keine Level. */
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api, LERNZIELE, type Lektion, type SchuelerFach } from '../api'
import { testSchuelerId } from '../composables/testSchueler'

const route = useRoute()
const router = useRouter()
const fach = ref<SchuelerFach | null>(null)
const lektionen = ref<Lektion[]>([])
const geladen = ref(false)
const fachId = computed(() => String(route.params.fachId))
const themaId = computed(() => String(route.params.themaId))
const KLASSEN = ['1. Sek', '2. Sek', '3. Sek'] as const

watch(
  [fachId, themaId, testSchuelerId],
  async ([f, t, kind]) => {
    geladen.value = false
    fach.value = await api.getSchuelerFach(kind, f)
    lektionen.value = await api.getLektionen(f, t)
    geladen.value = true
  },
  { immediate: true },
)
const thema = computed(() => fach.value?.themen.find((t) => t.themaId === themaId.value) ?? null)
const zielNamen = (l: Lektion) => l.lernziele.map((id) => LERNZIELE.find((z) => z.id === id)?.name ?? id)
const gruppen = computed(() => KLASSEN.map((k) => ({ klasse: k, lektionen: lektionen.value.filter((l) => l.klasse === k) })))
</script>

<template>
  <div v-if="fach && thema" class="lekt" :class="`farbe-${fach.farbe}`">
    <button type="button" class="lekt__zurueck" @click="router.push(`/schueler/thema/${fach.fachId}/${thema.themaId}`)">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
      {{ thema.name }}
    </button>
    <header class="lekt__titel">
      <div class="lekt__klein">{{ fach.name }} · Lernen</div>
      <h1>Lektionen</h1>
      <p>Wähle eine Lektion.</p>
    </header>
    <section v-for="g in gruppen" :key="g.klasse" class="lekt__gruppe">
      <h2>{{ g.klasse }}</h2>
      <div v-if="g.lektionen.length" class="lekt__liste">
        <button v-for="l in g.lektionen" :key="l.id" type="button" class="lekt__karte" @click="router.push(`/schueler/lektion/${l.id}`)">
          <span class="lekt__name">{{ l.name }}</span>
          <span class="lekt__text">{{ l.beschreibung }}</span>
          <ul class="lekt__ziele"><li v-for="n in zielNamen(l)" :key="n">{{ n }}</li></ul>
        </button>
      </div>
      <p v-else class="lekt__bald">Kommt bald.</p>
    </section>
  </div>
  <div v-else-if="geladen" class="lekt">
    <h1>Thema nicht gefunden</h1>
    <button type="button" class="lekt__zurueck" @click="router.push('/schueler/kurse')">Alle Kurse</button>
  </div>
</template>

<style scoped>
.lekt { display: flex; flex-direction: column; gap: var(--abstand-5); color: var(--farbe-text-hell); }
button { font-family: inherit; cursor: pointer; }
.lekt__zurueck { display: inline-flex; align-items: center; gap: var(--abstand-1); align-self: flex-start; padding: 0; border: 0; background: none; font-size: var(--text-alle-kurse); font-weight: 600; color: var(--farbe-text-leise); }
.lekt__zurueck:hover { color: var(--farbe-text-hell); }
.lekt__klein { font-size: var(--text-klein); color: var(--k1); font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; }
.lekt__titel h1 { margin: 0; font-size: var(--text-titel); }
.lekt__titel p { margin: var(--abstand-1) 0 0; color: var(--thema-stufe); font-size: var(--text-gross); }
.lekt__gruppe { display: flex; flex-direction: column; gap: var(--abstand-3); }
.lekt__gruppe h2 { margin: 0; font-size: var(--text-seite); }
.lekt__liste { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 320px), 1fr)); gap: var(--abstand-4); }
.lekt__karte { display: flex; flex-direction: column; gap: var(--abstand-2); padding: var(--abstand-4); text-align: left; border-radius: var(--radius-gross); border: 2px solid var(--thema-rand); background: var(--thema-flaeche); box-shadow: var(--thema-schatten); color: var(--farbe-text-hell); transition: transform 0.2s ease, filter 0.2s ease; }
.lekt__karte:hover, .lekt__karte:focus-visible { transform: translateY(-3px); filter: brightness(1.08); border-color: var(--k1); }
.lekt__name { font-size: var(--text-gross); font-weight: 800; }
.lekt__text { font-size: var(--text-normal); color: var(--farbe-text-leise); }
.lekt__ziele { margin: var(--abstand-1) 0 0; padding-left: 1.2em; font-size: var(--text-klein); color: var(--thema-stufe); font-weight: 600; }
.lekt__bald { margin: 0; font-size: var(--text-normal); color: var(--farbe-text-leise); }
@media (prefers-reduced-motion: reduce) { .lekt__karte { transition: none; } }
</style>
