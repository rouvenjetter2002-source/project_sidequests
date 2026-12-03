<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, provide, ref, watch } from 'vue'
import { RouterLink, RouterView, useRoute } from 'vue-router'
import { api, type SchuelerStart } from '../api'
import { startKey, testSchuelerId } from '../composables/testSchueler'
import AppModal from '../components/ui/AppModal.vue'
import LogoMarke from '../components/schueler/LogoMarke.vue'
import MenueSymbol, { type MenueSymbolName } from '../components/schueler/MenueSymbol.vue'
import MuenzeSymbol from '../components/schueler/MuenzeSymbol.vue'

const route = useRoute()

const menu: { id: string; label: string; symbol: MenueSymbolName; to: string }[] = [
  { id: 'start', label: 'Start', symbol: 'start', to: '/schueler' },
  { id: 'kurse', label: 'Kurse', symbol: 'kurse', to: '/schueler/kurse' },
  { id: 'fortschritt', label: 'Fortschritt', symbol: 'fortschritt', to: '/schueler/fortschritt' },
  { id: 'rangliste', label: 'Rangliste', symbol: 'rangliste', to: '/schueler/rangliste' },
  { id: 'shop', label: 'Shop', symbol: 'shop', to: '/schueler/shop' },
  { id: 'profil', label: 'Profil', symbol: 'profil', to: '/schueler/profil' },
]

/** Das Schüler-Thema gilt für die ganze Seite, auch für den Hintergrund hinter dem Inhalt. */
/** Die Seite ist für 1440 × 900 gebaut und wird auf jeden Bildschirm so angepasst, dass nie gescrollt werden muss. */
const BREITE = 1440
const HOEHE = 900
const fenster = ref({ b: BREITE, h: HOEHE })
const massstab = computed(() => Math.max(0.4, Math.min(fenster.value.b / BREITE, fenster.value.h / HOEHE)))
const seitenStil = computed(() => ({
  zoom: String(massstab.value),
  width: `${fenster.value.b / massstab.value}px`,
  height: `${fenster.value.h / massstab.value}px`,
}))
function messen() {
  fenster.value = { b: window.innerWidth, h: window.innerHeight }
}

onMounted(() => {
  document.documentElement.dataset.thema = 'schueler'
  messen()
  window.addEventListener('resize', messen)
})
onBeforeUnmount(() => {
  delete document.documentElement.dataset.thema
  window.removeEventListener('resize', messen)
})

const start = ref<SchuelerStart | null>(null)
const geladen = ref(false)
provide(startKey, start)

watch(
  testSchuelerId,
  async (id) => {
    geladen.value = false
    start.value = await api.getSchuelerStart(id)
    geladen.value = true
  },
  { immediate: true },
)

const hilfeOffen = ref(false)

/** Schweizer Schreibweise: 12’480 */
const coinsText = (n: number) => n.toLocaleString('de-CH').replace(/'/g, '’')
</script>

<template>
  <div class="seite" :style="seitenStil">
    <header class="kopf">
      <RouterLink to="/schueler" class="logo" aria-current-value="false">
        <LogoMarke :size="34" />
        <span>Sidequests</span>
      </RouterLink>

      <nav class="menue" aria-label="Hauptmenü">
        <RouterLink
          v-for="punkt in menu"
          :key="punkt.id"
          :to="punkt.to"
          class="menue__punkt"
          :class="{ 'menue__punkt--aktiv': route.meta.menu === punkt.id }"
          :aria-label="punkt.label"
          :aria-current="route.meta.menu === punkt.id ? 'page' : undefined"
          :title="punkt.label"
        >
          <MenueSymbol :name="punkt.symbol" :size="31" />
          <span v-if="route.meta.menu === punkt.id" class="menue__strich" />
        </RouterLink>
      </nav>

      <div class="rechts">
        <p v-if="start" class="muenzen" :aria-label="`${coinsText(start.schueler.coins)} Coins`">
          <MuenzeSymbol :size="32" />
          {{ coinsText(start.schueler.coins) }}
        </p>
        <button type="button" class="knopf" aria-label="Hilfe" title="Hilfe" @click="hilfeOffen = true">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <circle cx="12" cy="12" r="10" />
            <path class="innen" d="M9.3 9.6a2.8 2.8 0 1 1 4.2 2.4c-.9.5-1.5 1-1.5 2" fill="none" stroke-width="2.3" stroke-linecap="round" />
            <circle class="innen-fuell" cx="12" cy="17.3" r="1.3" />
          </svg>
        </button>
        <RouterLink to="/schueler/waehlen" class="knopf" aria-label="Abmelden" title="Abmelden">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M3.5 5A2 2 0 0 1 5.5 3H11.5v3.6H7.1v10.8H11.5V21H5.5a2 2 0 0 1-2-2z" fill-opacity=".62" />
            <path d="M13.2 6.8 21 12l-7.8 5.2v-3.2H9v-4h4.2z" />
          </svg>
        </RouterLink>
      </div>
    </header>

    <main class="inhalt">
      <RouterView v-if="start" />
      <div v-else-if="geladen" class="fehlt">
        <h1>Kind nicht gefunden</h1>
        <p>Dieses Beispiel-Kind gibt es nicht (mehr).</p>
        <RouterLink to="/schueler/waehlen">Beispiel-Kind wählen</RouterLink>
      </div>
    </main>

    <AppModal v-model:offen="hilfeOffen" titel="Hilfe">
      <p>Hier steht bald eine kurze Erklärung für dich.</p>
    </AppModal>
  </div>
</template>

<style scoped>
.seite {
  overflow: hidden;
  display: flex;
  flex-direction: column;
  background: var(--seite-verlauf);
  color: var(--farbe-text);
  line-height: 1.2;
}

.kopf {
  position: relative;
  display: flex;
  align-items: center;
  height: var(--hoehe-kopf);
  box-sizing: border-box;
  padding: 0 var(--seitenrand);
  flex-shrink: 0;
  background: var(--kopf-flaeche);
}

.kopf::after {
  content: '';
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  height: 1px;
  background: var(--kopf-linie);
}

.logo {
  display: inline-flex;
  align-items: center;
  gap: 11px;
  color: var(--farbe-text-hell);
  font-size: var(--text-logo);
  font-weight: 700;
  text-decoration: none;
}

.menue {
  display: flex;
  gap: 6px;
  margin-left: 48px;
  height: var(--hoehe-kopf);
}

.menue__punkt {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: var(--hoehe-kopf);
  width: var(--breite-menuepunkt);
  color: var(--menue-aus);
  text-decoration: none;
  transition: color 0.2s ease;
}

.menue__punkt svg {
  transition: transform 0.2s ease, filter 0.2s ease;
}

.menue__punkt:hover svg {
  transform: translateY(-2px) scale(1.08);
  filter: drop-shadow(0 0 8px var(--menue-leuchten));
}

.menue__punkt:hover {
  color: var(--menue-an);
}

.menue__punkt--aktiv {
  color: var(--menue-an);
}

.menue__punkt--aktiv svg {
  filter: drop-shadow(0 0 8px var(--menue-leuchten));
}

.menue__strich {
  position: absolute;
  left: 14px;
  right: 14px;
  bottom: 0;
  height: 3px;
  border-radius: 4px;
  background: var(--menue-strich);
  box-shadow: 0 0 14px 1px var(--menue-strich-leuchten);
}

.rechts {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 14px;
}

.muenzen {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  height: 42px;
  margin: 0;
  padding-right: 6px;
  color: var(--muenze-text);
  font-size: var(--text-muenze);
  font-weight: 600;
  letter-spacing: 0.01em;
}

.knopf {
  width: var(--hoehe-bedienelement);
  height: var(--hoehe-bedienelement);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-kopf-knopf);
  border: 0;
  padding: 0;
  cursor: pointer;
  color: var(--knopf-kopf-symbol);
  background: var(--knopf-kopf-flaeche);
  box-shadow: var(--knopf-kopf-schatten);
  transition: transform 0.18s ease, filter 0.18s ease;
}

.knopf:hover {
  transform: translateY(-2px);
  filter: brightness(1.25);
}

.knopf:active {
  transform: translateY(1px);
}

.knopf .innen {
  stroke: var(--knopf-kopf-innen);
}

.knopf .innen-fuell {
  fill: var(--knopf-kopf-innen);
}

.knopf:hover {
  color: var(--farbe-text-hell);
}

a:focus-visible,
button:focus-visible {
  outline: 3px solid var(--farbe-fokus);
  outline-offset: 2px;
}

.inhalt {
  flex: 1;
  box-sizing: border-box;
  padding: 24px var(--seitenrand);
  display: flex;
  flex-direction: column;
  gap: var(--abstand-abschnitte);
  min-height: 0;
  overflow: hidden;
}

.fehlt {
  max-width: 560px;
}
</style>
