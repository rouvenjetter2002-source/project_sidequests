<script setup lang="ts">
/* Rahmen des neuen Lehrer-Hubs: Kopfzeile mit Logo, Menü, Hilfe und Abmelden */
import { ref } from 'vue'
import { RouterLink, RouterView, useRoute, useRouter } from 'vue-router'
import AppIcon from '../icons/AppIcon.vue'
import AppModal from '../components/ui/AppModal.vue'
import LogoMarke from '../components/schueler/LogoMarke.vue'
import { meldeLehrpersonAb } from '../api'

const route = useRoute()
const router = useRouter()

const menu = [
  { id: 'klassen', label: 'Klassen', to: '/lehrperson' },
  { id: 'live-quiz', label: 'Live-Quiz', to: '/lehrperson/live-quiz' },
  { id: 'themen', label: 'Themen', to: '/lehrperson/themen' },
] as const

const hilfeOffen = ref(false)

async function abmelden() {
  await meldeLehrpersonAb()
  await router.push('/lehrperson/anmelden')
}
</script>

<template>
  <div class="hub">
    <header class="kopf">
      <div class="kopf__innen">
        <RouterLink to="/lehrperson" class="logo" aria-label="Sidequests, zu meinen Klassen">
          <LogoMarke :size="30" />
          <span>Sidequests</span>
        </RouterLink>

        <nav class="menu" aria-label="Hauptmenü">
          <RouterLink
            v-for="punkt in menu"
            :key="punkt.id"
            :to="punkt.to"
            class="menu__punkt"
            :class="{ 'menu__punkt--aktiv': route.meta.menu === punkt.id }"
            :aria-current="route.meta.menu === punkt.id ? 'page' : undefined"
          >
            {{ punkt.label }}
          </RouterLink>
        </nav>

        <div class="kopf__rechts">
          <button type="button" class="icon-knopf" aria-label="Hilfe" title="Hilfe" @click="hilfeOffen = true">
            <AppIcon name="hilfe" :size="22" />
          </button>
          <button type="button" class="icon-knopf" aria-label="Abmelden" title="Abmelden" @click="abmelden">
            <AppIcon name="abmelden" :size="22" />
          </button>
        </div>
      </div>
    </header>

    <main class="inhalt">
      <RouterView />
    </main>

    <AppModal v-model:offen="hilfeOffen" titel="Hilfe">
      <p>Hier steht später eine kurze Anleitung zum Lehrer-Hub.</p>
    </AppModal>
  </div>
</template>

<style scoped>
.kopf {
  background: var(--farbe-kopf);
  border-bottom: var(--linie-duenn) solid var(--farbe-linie);
}

.kopf__innen {
  display: flex;
  align-items: center;
  gap: var(--abstand-6);
  max-width: var(--breite-inhalt);
  min-height: var(--hoehe-kopf);
  margin: 0 auto;
  padding: 0 var(--abstand-5);
}

.logo {
  display: inline-flex;
  align-items: center;
  gap: var(--abstand-2);
  color: var(--farbe-text);
  font-size: var(--text-titel);
  font-weight: var(--gewicht-fett);
  text-decoration: none;
}

.menu {
  display: flex;
  align-self: stretch;
  gap: var(--abstand-5);
}

.menu__punkt {
  display: flex;
  align-items: center;
  border-bottom: var(--linie-aktiv) solid transparent;
  border-top: var(--linie-aktiv) solid transparent;
  color: var(--farbe-text-leise);
  font-weight: var(--gewicht-halbfett);
  text-decoration: none;
}

.menu__punkt:hover {
  color: var(--farbe-text);
}

.menu__punkt--aktiv {
  color: var(--farbe-text);
  border-bottom-color: var(--farbe-akzent);
}

.kopf__rechts {
  display: flex;
  gap: var(--abstand-2);
  margin-left: auto;
}

.icon-knopf {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--hoehe-bedienelement);
  height: var(--hoehe-bedienelement);
  border: var(--linie-duenn) solid var(--farbe-rand);
  border-radius: var(--radius-klein);
  background: var(--farbe-flaeche);
  color: var(--farbe-text-leise);
  cursor: pointer;
}

.icon-knopf:hover {
  background: var(--farbe-flaeche-hover);
  color: var(--farbe-text);
}

.icon-knopf:focus-visible {
  outline: var(--fokus-rahmen);
  outline-offset: var(--fokus-abstand);
}

.inhalt {
  max-width: var(--breite-inhalt);
  margin: 0 auto;
  padding: var(--abstand-5);
}

@media (max-width: 760px) {
  /* Zeile 1: Logo und Knöpfe, Zeile 2: Menü zum seitlichen Wischen */
  .kopf__innen {
    flex-wrap: wrap;
    gap: 0 var(--abstand-3);
    padding: 0 var(--abstand-3);
    min-height: 0;
  }
  .logo {
    min-height: var(--hoehe-kopf);
  }
  .kopf__rechts {
    order: 2;
  }
  .menu {
    order: 3;
    flex: 1 0 100%;
    overflow-x: auto;
    gap: var(--abstand-4);
    scrollbar-width: none;
  }
  .menu__punkt {
    flex: none;
    min-height: var(--hoehe-bedienelement);
    white-space: nowrap;
  }
  .inhalt {
    padding: var(--abstand-4) var(--abstand-3);
  }
}
</style>
