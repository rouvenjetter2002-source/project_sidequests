<script setup lang="ts">
/* Neuer Lehrer-Hub: eine Klasse mit den Reitern Schüler, Kurse, Fortschritt, Rangliste */
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import AppTabs, { type Reiter } from '../components/ui/AppTabs.vue'
import AppIcon from '../icons/AppIcon.vue'
import HubKlassenwerkzeuge from '../components/hub/HubKlassenwerkzeuge.vue'
import HubEinladen from '../components/hub/HubEinladen.vue'
import HubSchuelerReiter from '../components/hub/HubSchuelerReiter.vue'
import HubKurseReiter from '../components/hub/HubKurseReiter.vue'
import HubFortschrittReiter from '../components/hub/HubFortschrittReiter.vue'
import HubAktuellesReiter from '../components/hub/HubAktuellesReiter.vue'
import HubEinstellungenReiter from '../components/hub/HubEinstellungenReiter.vue'
import HubRangliste from '../components/hub/HubRangliste.vue'
import HubAufgabenReiter from '../components/hub/HubAufgabenReiter.vue'
import HubAktivitaetReiter from '../components/hub/HubAktivitaetReiter.vue'
import HubWhiteboardReiter from '../components/hub/HubWhiteboardReiter.vue'
import { hubKlasseLaden, type HubKlasse } from '../api'

const route = useRoute()
const klasseId = computed(() => String(route.params.klasseId ?? ''))

const klasse = ref<HubKlasse | null>(null)
const laedt = ref(true)
const fehler = ref('')

watch(
  klasseId,
  async (id) => {
    laedt.value = true
    fehler.value = ''
    klasse.value = null
    try {
      klasse.value = await hubKlasseLaden(id)
    } catch (e) {
      fehler.value = e instanceof Error ? e.message : 'Die Klasse konnte nicht geladen werden.'
    } finally {
      laedt.value = false
    }
  },
  { immediate: true },
)

const reiter = computed<Reiter[]>(() => {
  const basis = `/lehrperson/klasse/${klasseId.value}`
  return [
    { id: 'schueler', label: 'Schüler', to: basis },
    { id: 'kurse', label: 'Kurse', to: `${basis}/kurse` },
    { id: 'fortschritt', label: 'Fortschritt', to: `${basis}/fortschritt` },
    { id: 'aufgaben', label: 'Aufgaben', to: `${basis}/aufgaben` },
    { id: 'aktivitaet', label: 'Aktivität', to: `${basis}/aktivitaet` },
    { id: 'whiteboard', label: 'Whiteboard', to: `${basis}/whiteboard` },
    { id: 'rangliste', label: 'Rangliste', to: `${basis}/rangliste` },
    { id: 'aktuelles', label: 'Aktuelles', to: `${basis}/aktuelles` },
    { id: 'einstellungen', label: 'Einstellungen', to: `${basis}/einstellungen` },
  ]
})
const aktiverReiter = computed(() => route.meta.reiter ?? 'schueler')
</script>

<template>
  <section class="klasse">
    <RouterLink to="/lehrperson" class="zurueck">
      <AppIcon name="winkel-links" :size="18" />
      Alle Klassen
    </RouterLink>

    <p v-if="laedt" class="leise">Klasse wird geladen …</p>

    <p v-else-if="fehler" class="meldung" role="alert">
      <AppIcon name="warnung" :size="18" />
      {{ fehler }}
    </p>

    <div v-else-if="!klasse">
      <h1>Klasse nicht gefunden</h1>
      <p class="leise">Diese Klasse gibt es nicht oder sie gehört nicht zu deinem Konto.</p>
    </div>

    <template v-else>
      <div class="kopf">
        <div class="kopf__text">
          <h1>{{ klasse.name }}</h1>
          <p class="kopf__info">
            {{ klasse.anzahlSchueler }} Schüler
            <span aria-hidden="true">·</span>
            Klassencode <span class="kopf__code">{{ klasse.code }}</span>
          </p>
        </div>
        <div class="kopf__einladen">
          <HubKlassenwerkzeuge :key="klasse.id" :klasse="klasse" />
          <HubEinladen :klasse="klasse" />
        </div>
      </div>
      <AppTabs :reiter="reiter" :model-value="aktiverReiter" label="Bereiche der Klasse" art="felder" class="reiter" />
      <HubSchuelerReiter v-if="aktiverReiter === 'schueler'" :klasse="klasse" @geaendert="(n) => klasse && (klasse.anzahlSchueler = n)" />
      <HubKurseReiter v-else-if="aktiverReiter === 'kurse'" :klasse="klasse" />
      <HubFortschrittReiter v-else-if="aktiverReiter === 'fortschritt'" :klasse="klasse" />
      <HubAufgabenReiter v-else-if="aktiverReiter === 'aufgaben'" :klasse="klasse" />
      <HubAktivitaetReiter v-else-if="aktiverReiter === 'aktivitaet'" :klasse="klasse" />
      <HubWhiteboardReiter v-else-if="aktiverReiter === 'whiteboard'" :klasse="klasse" />
      <HubAktuellesReiter v-else-if="aktiverReiter === 'aktuelles'" :klasse="klasse" />
      <HubEinstellungenReiter v-else-if="aktiverReiter === 'einstellungen'" :klasse="klasse" />
      <HubRangliste v-else :klasse="klasse" />
    </template>
  </section>
</template>

<style scoped>
.zurueck {
  display: inline-flex;
  align-items: center;
  gap: var(--abstand-1);
  min-height: var(--hoehe-bedienelement);
  color: var(--farbe-text-leise);
  font-weight: var(--gewicht-halbfett);
  text-decoration: none;
}

.zurueck:hover {
  color: var(--farbe-text);
}

.kopf {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--abstand-3) var(--abstand-4);
  margin-top: var(--abstand-2);
}

.kopf__text {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-1);
  min-width: 0;
}

.kopf__info {
  margin: 0;
  color: var(--farbe-text-leise);
  font-weight: var(--gewicht-mittel);
}

.kopf__code {
  color: var(--farbe-text);
  font-weight: var(--gewicht-halbfett);
  letter-spacing: var(--abstand-code);
}

.kopf__einladen {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--abstand-2);
  margin-left: auto;
}

h1 {
  margin: 0;
  font-size: var(--text-seite);
  line-height: var(--zeilenhoehe-eng);
}

.reiter {
  margin: var(--abstand-5) 0 var(--abstand-5);
}

.leise {
  color: var(--farbe-text-leise);
}

.meldung {
  display: flex;
  align-items: flex-start;
  gap: var(--abstand-2);
  color: var(--farbe-fehler);
}
</style>
