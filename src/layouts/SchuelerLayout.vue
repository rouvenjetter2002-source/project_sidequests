<script setup lang="ts">
import { onBeforeUnmount, onMounted, provide, ref, watch } from 'vue'
import { RouterLink, RouterView, useRoute } from 'vue-router'
import { api, type SchuelerStart } from '../api'
import { startKey, testSchuelerId } from '../composables/testSchueler'
import AppModal from '../components/ui/AppModal.vue'
import LogoMarke from '../components/schueler/LogoMarke.vue'
import MuenzeSymbol from '../components/schueler/MuenzeSymbol.vue'
import SchuelerSymbol from '../components/schueler/SchuelerSymbol.vue'
import type { SymbolName } from '../icons/symbole'

const route = useRoute()

const menu: { id: string; label: string; symbol: SymbolName; to: string }[] = [
  { id: 'start', label: 'Start', symbol: 'haus', to: '/schueler' },
  { id: 'kurse', label: 'Kurse', symbol: 'buch', to: '/schueler/kurse' },
  { id: 'fortschritt', label: 'Fortschritt', symbol: 'balken', to: '/schueler/fortschritt' },
  { id: 'rangliste', label: 'Rangliste', symbol: 'pokal', to: '/schueler/rangliste' },
  { id: 'shop', label: 'Shop', symbol: 'tasche', to: '/schueler/shop' },
  { id: 'profil', label: 'Profil', symbol: 'person', to: '/schueler/profil' },
]

/** Das Schüler-Thema gilt für die ganze Seite, auch für den Hintergrund hinter dem Inhalt. */
onMounted(() => {
  document.documentElement.dataset.thema = 'schueler'
})
onBeforeUnmount(() => {
  delete document.documentElement.dataset.thema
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
</script>

<template>
  <div class="schueler">
    <header class="kopf">
      <div class="kopf__innen">
        <RouterLink to="/schueler" class="logo" aria-current-value="false">
          <LogoMarke :size="30" />
          <span>Sidequests</span>
        </RouterLink>

        <nav class="menue" aria-label="Hauptmenü">
          <RouterLink
            v-for="punkt in menu"
            :key="punkt.id"
            :to="punkt.to"
            class="menue__punkt"
            :class="{ 'menue__punkt--aktiv': route.meta.menu === punkt.id }"
            :aria-current="route.meta.menu === punkt.id ? 'page' : undefined"
            :title="punkt.label"
          >
            <SchuelerSymbol :name="punkt.symbol" :size="22" />
            <span class="menue__text">{{ punkt.label }}</span>
          </RouterLink>
        </nav>

        <div class="kopf__rechts">
          <p v-if="start" class="muenzen" :aria-label="`${start.schueler.coins} Coins`">
            <MuenzeSymbol :size="24" />
            <span>{{ start.schueler.coins }}</span>
          </p>
          <button type="button" class="kopf-knopf" aria-label="Hilfe" title="Hilfe" @click="hilfeOffen = true">
            <SchuelerSymbol name="hilfe" :size="20" />
          </button>
          <RouterLink to="/schueler/waehlen" class="kopf-knopf" aria-label="Abmelden" title="Abmelden">
            <SchuelerSymbol name="abmelden" :size="20" />
          </RouterLink>
        </div>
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
.kopf {
  position: relative;
  background: var(--farbe-kopf);
}

.kopf::after {
  content: '';
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  height: var(--linie-duenn);
  background: var(--kopf-linie);
}

.kopf__innen {
  display: flex;
  align-items: center;
  gap: var(--abstand-5);
  max-width: var(--breite-inhalt);
  min-height: var(--hoehe-kopf);
  margin: 0 auto;
  padding: 0 var(--seitenrand);
}

.logo {
  display: inline-flex;
  align-items: center;
  gap: var(--abstand-2);
  color: var(--farbe-text);
  font-size: var(--text-gross);
  font-weight: var(--gewicht-fett);
  text-decoration: none;
}

.menue {
  display: flex;
  align-self: stretch;
}

.menue__punkt {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 48px;
  padding: 0 var(--abstand-3);
  color: var(--menue-aus);
  text-decoration: none;
  transition: color var(--dauer-kurz);
}

.menue__punkt:hover,
.menue__punkt--aktiv {
  color: var(--farbe-text);
}

.menue__punkt--aktiv::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%;
  width: 24px;
  height: var(--linie-aktiv);
  border-radius: var(--radius-rund);
  background: var(--farbe-akzent);
  box-shadow: 0 0 10px var(--farbe-akzent);
  transform: translateX(-50%);
}

.menue__text {
  display: none;
}

.kopf__rechts {
  display: flex;
  align-items: center;
  gap: var(--abstand-2);
  margin-left: auto;
}

.muenzen {
  display: flex;
  align-items: center;
  gap: var(--abstand-2);
  margin: 0 var(--abstand-2) 0 0;
  color: var(--muenze-text);
  font-size: var(--text-gross);
  font-weight: var(--gewicht-halbfett);
}

.kopf-knopf {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--hoehe-bedienelement);
  height: var(--hoehe-bedienelement);
  border: var(--linie-duenn) solid var(--farbe-knopf-kopf-rand);
  border-radius: var(--radius-klein);
  background: var(--farbe-knopf-kopf);
  color: var(--farbe-text);
  cursor: pointer;
  transition: background-color var(--dauer-kurz);
}

.kopf-knopf:hover {
  background: var(--farbe-flaeche-hover);
}

.inhalt {
  max-width: var(--breite-inhalt);
  margin: 0 auto;
  padding: var(--abstand-5) var(--seitenrand) var(--abstand-6);
}

.fehlt {
  padding-top: var(--abstand-6);
}

/* Handy: Menü wandert nach unten, mit Beschriftung */
@media (max-width: 720px) {
  .kopf__innen {
    gap: var(--abstand-3);
    padding: 0 var(--abstand-4);
  }

  .menue {
    position: fixed;
    right: 0;
    bottom: 0;
    left: 0;
    z-index: 50;
    display: grid;
    grid-template-columns: repeat(6, 1fr);
    min-height: var(--hoehe-menue-unten);
    padding-bottom: env(safe-area-inset-bottom);
    border-top: var(--linie-duenn) solid var(--farbe-knopf-kopf-rand);
    background: var(--farbe-kopf);
  }

  .menue__punkt {
    flex-direction: column;
    gap: 2px;
    min-width: 0;
    padding: var(--abstand-2) 0;
  }

  .menue__text {
    display: block;
    font-size: 11px;
    font-weight: var(--gewicht-halbfett);
  }

  .menue__punkt--aktiv::after {
    top: 0;
    bottom: auto;
  }

  .inhalt {
    padding: var(--abstand-4) var(--abstand-4) calc(var(--hoehe-menue-unten) + var(--abstand-6));
  }
}
</style>
