<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { RouterLink, RouterView, useRoute } from 'vue-router'
import AppIcon from '../icons/AppIcon.vue'
import AppTabs, { type Reiter } from '../components/ui/AppTabs.vue'
import AppModal from '../components/ui/AppModal.vue'
import { api } from '../api'

const route = useRoute()

const menu = [
  { id: 'klassen', label: 'Klassen', to: '/lehrperson-test' },
  { id: 'live-quiz', label: 'Live-Quiz', to: '/lehrperson-test/live-quiz' },
  { id: 'themen', label: 'Themen', to: '/lehrperson-test/themen' },
] as const

const klasseId = computed(() => {
  const id = route.params.klasseId
  return typeof id === 'string' ? id : null
})

const klassenName = ref<string | null>(null)
watch(
  klasseId,
  async (id) => {
    klassenName.value = null
    if (!id) return
    const klassen = await api.getKlassen()
    klassenName.value = klassen.find((k) => k.id === id)?.name ?? null
  },
  { immediate: true },
)

const klassenReiter = computed<Reiter[]>(() => {
  const basis = `/lehrperson-test/klasse/${klasseId.value ?? ''}`
  return [
    { id: 'schueler', label: 'Schüler', to: basis },
    { id: 'kurse', label: 'Kurse', to: `${basis}/kurse` },
    { id: 'rangliste', label: 'Rangliste', to: `${basis}/rangliste` },
  ]
})

const hilfeOffen = ref(false)

const aktiverReiter = computed(() => route.meta.reiter ?? '')
</script>

<template>
  <div class="lehrer">
    <header class="kopf">
      <div class="kopf__innen">
        <RouterLink to="/lehrperson-test" class="logo" aria-current-value="false">Sidequests</RouterLink>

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
          <RouterLink to="/anmelden" class="icon-knopf" aria-label="Abmelden" title="Abmelden">
            <AppIcon name="abmelden" :size="22" />
          </RouterLink>
        </div>
      </div>
    </header>

    <main class="inhalt">
      <template v-if="klasseId">
        <RouterLink to="/lehrperson-test" class="zurueck">
          <AppIcon name="winkel-links" :size="18" />
          Alle Klassen
        </RouterLink>
        <p class="klasse-titel">Klasse {{ klassenName ?? klasseId }}</p>
        <AppTabs :reiter="klassenReiter" :model-value="aktiverReiter" label="Bereiche der Klasse" class="klasse-reiter" />
      </template>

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
  border: 0;
  border-radius: var(--radius-klein);
  background: none;
  color: var(--farbe-text-leise);
  cursor: pointer;
}

.icon-knopf:hover {
  background: var(--farbe-flaeche);
  color: var(--farbe-text);
}

.inhalt {
  max-width: var(--breite-inhalt);
  margin: 0 auto;
  padding: var(--abstand-5);
}

.zurueck {
  display: inline-flex;
  align-items: center;
  gap: var(--abstand-1);
  min-height: var(--hoehe-bedienelement);
  color: var(--farbe-text-leise);
  text-decoration: none;
}

.zurueck:hover {
  color: var(--farbe-text);
}

.klasse-titel {
  margin: 0 0 var(--abstand-2);
  color: var(--farbe-text-leise);
  font-weight: var(--gewicht-halbfett);
}

.klasse-reiter {
  margin-bottom: var(--abstand-5);
}

@media (max-width: 760px) {
  /* Zeile 1: Logo und Knöpfe, Zeile 2: Menü zum seitlichen Wischen */
  .kopf__innen { flex-wrap: wrap; gap: 0 var(--abstand-3); padding: 0 var(--abstand-3); min-height: 0; }
  .logo { display: flex; align-items: center; min-height: 56px; font-size: 22px; }
  .kopf__rechts { order: 2; }
  .menu { order: 3; flex: 1 0 100%; overflow-x: auto; gap: var(--abstand-4); scrollbar-width: none; }
  .menu__punkt { flex: none; min-height: 48px; white-space: nowrap; font-size: 17px; }
  .inhalt { padding: var(--abstand-4) var(--abstand-3); }
  .zurueck { min-height: 48px; }
}
</style>
