<script setup lang="ts">
/*
  «Soundcheck»: jede Woche ein Song. Vorerst nur das Gerüst ohne Inhalt, und nur für die Lehrperson, der der Kurs gehört.
  Zwei Ansichten: die Startseite (Song der Woche, Musikarchiv, Spielen) und der leere Aufbau einer Song-Seite.
*/
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { farbKlasse, farbStil, kursMitBereich } from '../api'
import Krumen, { type Krume } from '../components/schueler/Krumen.vue'

const route = useRoute()
const router = useRouter()
const kursId = computed(() => String(route.params.kursId ?? ''))
const istSong = computed(() => route.params.ansicht === 'song')
const kurs = ref<Awaited<ReturnType<typeof kursMitBereich>>>(null)
const geladen = ref(false)
const fehler = ref('')

async function laden() {
  geladen.value = false
  fehler.value = ''
  try {
    kurs.value = await kursMitBereich(kursId.value, 'soundcheck')
  } catch (e) {
    fehler.value = e instanceof Error ? e.message : 'Das konnte nicht geladen werden.'
  }
  geladen.value = true
}
watch(kursId, laden, { immediate: true })

const start = computed(() => `/schueler/soundcheck/${kursId.value}`)
const weg = computed<Krume[]>(() => [
  { name: 'Lernen', ziel: '/schueler/lernen' },
  { name: kurs.value?.name ?? '', ziel: '/schueler/lernen' },
  { name: 'Soundcheck', ziel: start.value },
  ...(istSong.value ? [{ name: 'Song' }] : []),
])

/** Jede Song-Seite hat immer dieselben Teile in dieser Reihenfolge */
const TEILE = [
  { titel: 'Song-Story', text: 'Text, Bilder und Videos zum Song' },
  { titel: 'Begriffe', text: 'Karten zum Umdrehen, falls ein Begriff zum Song passt' },
  { titel: 'Gemeinsam musizieren', text: 'Zum Beispiel den Song zusammen singen' },
  { titel: 'Quiz', text: 'Fragen zum Song' },
]
</script>

<template>
  <div v-if="kurs" class="sc" :class="farbKlasse(kurs.farbe)" :style="farbStil(kurs.farbe)">
    <Krumen :weg="weg" />

    <template v-if="!istSong">
      <h1>Soundcheck</h1>
      <button type="button" class="buehne" @click="router.push(`${start}/song`)">
        <small>Song der Woche</small>
        <b>Noch kein Song</b>
        <span class="stein-knopf">Aufbau ansehen</span>
      </button>
      <div class="zwei">
        <section>
          <h2>Musikarchiv</h2>
          <p class="leer">Hier sammeln wir alle Songs.</p>
        </section>
        <section>
          <h2>Spielen</h2>
          <div class="spiele">
            <div class="spiel"><b>Welcher Song ist das?</b><small>Kommt bald</small></div>
            <div class="spiel"><b>Begriffe</b><small>Kommt bald</small></div>
          </div>
        </section>
      </div>
    </template>

    <template v-else>
      <header class="songkopf"><h1>Songtitel</h1><p>Band, Jahr</p></header>
      <div class="hoeren">
        <div class="leer leer--film">Hier läuft das Video</div>
        <section class="feld"><h2>Achte beim Hören darauf</h2><p>Fragen zum Hören</p></section>
      </div>
      <section v-for="t in TEILE" :key="t.titel" class="teil">
        <h2>{{ t.titel }}</h2>
        <p class="leer">{{ t.text }}</p>
      </section>
    </template>
  </div>
  <div v-else-if="geladen" class="sc">
    <h1>{{ fehler ? 'Nicht geladen' : 'Seite nicht gefunden' }}</h1>
    <p v-if="fehler" role="alert">{{ fehler }}</p>
    <Krumen :weg="[{ name: 'Lernen', ziel: '/schueler/lernen' }, { name: 'Soundcheck' }]" />
  </div>
</template>

<style scoped>
.sc { display: flex; flex-direction: column; gap: 22px; padding-bottom: 40px; color: var(--farbe-text-hell); }
h1 { margin: 0; font-size: 64px; font-weight: 700; line-height: 1; }
h2 { margin: 0 0 16px; font-size: 30px; font-weight: 700; line-height: 1.2; }
p { margin: 0; }
.buehne { display: flex; flex-direction: column; justify-content: center; align-items: flex-start; gap: 8px; min-height: 280px; padding: 36px 40px; border: 0; border-radius: var(--radius-kachel); background: linear-gradient(var(--stein-winkel), color-mix(in srgb, var(--k1) 45%, var(--k2)) 0 57%, var(--k2) 57.2%); box-shadow: 0 var(--stein-kante) 0 var(--k3); font-family: inherit; text-align: left; color: var(--farbe-text-hell); }
.buehne small { font-size: 18px; font-weight: 700; }
.buehne b { font-size: 60px; line-height: 1.05; }
.buehne .stein-knopf { display: inline-flex; align-items: center; margin-top: 18px; }
.buehne:focus-visible { outline: 3px solid var(--farbe-fokus); outline-offset: 4px; }
.zwei { display: grid; grid-template-columns: minmax(0, 1.7fr) minmax(0, 1fr); gap: 32px; margin-top: 6px; }
.zwei section { display: flex; flex-direction: column; }
.leer { flex: 1; display: grid; place-items: center; min-height: 140px; padding: 20px; box-sizing: border-box; border: 2px dashed var(--stein-ruhig); border-radius: var(--radius-kachel); font-size: 20px; font-weight: 500; text-align: center; color: var(--farbe-text-leise); }
.leer--film { aspect-ratio: 16 / 9; }
.spiele { display: grid; gap: 14px; }
.spiel { display: grid; align-content: center; gap: 6px; min-height: 110px; padding: 0 26px; border-radius: var(--radius-kachel); background: var(--stein-ruhig); box-shadow: 0 var(--stein-kante) 0 var(--stein-ruhig-kante); }
.spiel b { font-size: 24px; line-height: 1.2; }
.spiel small { font-size: 17px; font-weight: 500; color: var(--farbe-text-leise); }
.songkopf { display: flex; align-items: baseline; flex-wrap: wrap; gap: 6px 22px; }
.songkopf p { font-size: 24px; font-weight: 600; color: var(--farbe-text-leise); }
.hoeren { display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 1fr); gap: 24px; }
.feld { padding: 28px 30px; border-radius: var(--radius-kachel); background: var(--stein-ruhig); box-shadow: 0 var(--stein-kante) 0 var(--stein-ruhig-kante); }
.feld h2 { font-size: 27px; }
.feld p { font-size: 20px; color: var(--farbe-text-leise); }
.teil { margin-top: 20px; }
.teil h2 { font-size: 40px; }
@media (max-width: 760px) {
  .sc { gap: 16px; }
  h1 { font-size: 40px; }
  h2 { font-size: 24px; margin-bottom: 12px; }
  .buehne { min-height: 200px; padding: 22px 20px; }
  .buehne b { font-size: 38px; }
  .zwei, .hoeren { grid-template-columns: minmax(0, 1fr); gap: 24px; }
  .leer { min-height: 100px; font-size: 18px; }
  .spiel { min-height: 84px; padding: 0 18px; }
  .spiel b { font-size: 20px; }
  .songkopf p, .feld p { font-size: 18px; }
  .feld { padding: 18px; }
  .teil { margin-top: 8px; }
  .teil h2 { font-size: 30px; }
}
</style>
