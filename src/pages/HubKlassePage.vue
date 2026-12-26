<script setup lang="ts">
/* Neuer Lehrer-Hub: eine Klasse mit den Reitern Schüler, Kurse, Fortschritt, Rangliste */
import HubLaden from '../components/hub/HubLaden.vue'
import { computed, defineAsyncComponent, onBeforeUnmount, onMounted, provide, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import AppTabs, { type Reiter } from '../components/ui/AppTabs.vue'
import AppIcon from '../icons/AppIcon.vue'
import { BLATT_OEFFNEN } from '../composables/blattOeffnen'
import HubKlassenwerkzeuge from '../components/hub/HubKlassenwerkzeuge.vue'
import HubKlassenWahl from '../components/hub/HubKlassenWahl.vue'
import HubEinladen from '../components/hub/HubEinladen.vue'
import HubSchuelerReiter from '../components/hub/HubSchuelerReiter.vue'
import HubKurseReiter from '../components/hub/HubKurseReiter.vue'
import HubFortschrittReiter from '../components/hub/HubFortschrittReiter.vue'
import HubEinstellungenReiter from '../components/hub/HubEinstellungenReiter.vue'
import HubRangliste from '../components/hub/HubRangliste.vue'
import HubAufgabenReiter from '../components/hub/HubAufgabenReiter.vue'
import HubAktivitaetReiter from '../components/hub/HubAktivitaetReiter.vue'
import { fortschrittVorladen, hubKlasseLaden, hubKlassenAktivLaden, type HubKlasse, type KlasseAktiv } from '../api'

/* Erst beim Öffnen laden: Darin stecken alle Prüfungsfragen */
const HubPruefungenReiter = defineAsyncComponent(() => import('../components/hub/HubPruefungenReiter.vue'))

const route = useRoute()
const klasseId = computed(() => String(route.params.klasseId ?? ''))

const klasse = ref<HubKlasse | null>(null)
const werkzeuge = ref<InstanceType<typeof HubKlassenwerkzeuge> | null>(null)
provide(BLATT_OEFFNEN, (id) => werkzeuge.value?.blattOeffnen(id))
const laedt = ref(true)
const fehler = ref('')

watch(
  klasseId,
  async (id) => {
    laedt.value = true
    fehler.value = ''
    klasse.value = null
    /* Direkt zum Fortschritt: seine Daten gleichzeitig mit der Klasse holen, nicht erst danach */
    if (route.meta.reiter === 'fortschritt') fortschrittVorladen(id)
    try {
      const k = await hubKlasseLaden(id)
      /* Inzwischen eine andere Klasse gewählt: diese Antwort nicht mehr zeigen */
      if (id !== klasseId.value) return
      klasse.value = k
      /* Der Fortschritt braucht am meisten Daten: schon jetzt holen, dann ist er beim Klick bereit */
      if (k) fortschrittVorladen(id)
    } catch (e) {
      if (id !== klasseId.value) return
      fehler.value = e instanceof Error ? e.message : 'Die Klasse konnte nicht geladen werden.'
    } finally {
      if (id === klasseId.value) laedt.value = false
    }
  },
  { immediate: true },
)

/* Wer gerade aktiv ist: steht im Kopf jedes Reiters, alle 30 Sekunden leise aufgefrischt */
const aktiv = ref<Map<string, KlasseAktiv> | null>(null)
async function aktivLaden() {
  const a = await hubKlassenAktivLaden().catch(() => null)
  if (a) aktiv.value = a
}
let uhr = 0
onMounted(() => {
  void aktivLaden()
  uhr = window.setInterval(() => {
    if (!document.hidden) void aktivLaden()
  }, 30_000)
})
onBeforeUnmount(() => window.clearInterval(uhr))
const jetztAktiv = computed(() => (aktiv.value ? (aktiv.value.get(klasseId.value) ?? { online: 0, heute: 0 }) : null))

const reiter = computed<Reiter[]>(() => {
  const basis = `/lehrperson/klasse/${klasseId.value}`
  return [
    { id: 'schueler', label: 'Schüler', to: basis },
    { id: 'kurse', label: 'Kurse', to: `${basis}/kurse` },
    { id: 'fortschritt', label: 'Fortschritt', to: `${basis}/fortschritt` },
    { id: 'aufgaben', label: 'Aufgaben', to: `${basis}/aufgaben` },
    { id: 'pruefungen', label: 'Prüfungen', to: `${basis}/pruefungen` },
    { id: 'aktivitaet', label: 'Aktivität', to: `${basis}/aktivitaet` },
    { id: 'rangliste', label: 'Rangliste', to: `${basis}/rangliste` },
    { id: 'einstellungen', label: 'Einstellungen', to: `${basis}/einstellungen` },
  ]
})
const aktiverReiter = computed(() => reiter.value.find(r => r.id === route.meta.reiter)?.id ?? 'schueler')
const reiterPfad = computed(() => (aktiverReiter.value === 'schueler' ? '' : `/${aktiverReiter.value}`))
</script>

<template>
  <section class="klasse">
    <RouterLink v-if="!klasse" to="/lehrperson" class="zurueck">
      <AppIcon name="winkel-links" :size="18" />
      Alle Klassen
    </RouterLink>

    <HubLaden v-if="laedt" text="Klasse wird geladen …" art="klasse" />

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
        <RouterLink to="/lehrperson" class="kopf__zurueck" aria-label="Alle Klassen" title="Alle Klassen">
          <AppIcon name="winkel-links" :size="20" />
        </RouterLink>
        <div class="kopf__text">
          <h1 class="nur-vorlesen">{{ klasse.name }}</h1>
          <HubKlassenWahl :klasse="klasse" :reiter-pfad="reiterPfad" :aktiv="aktiv" @auf="aktivLaden" />
          <p class="kopf__info">
            {{ klasse.anzahlSchueler }} Schüler
            <template v-if="jetztAktiv && klasse.anzahlSchueler > 0">
              <span aria-hidden="true">· </span>
              <RouterLink :to="`/lehrperson/klasse/${klasse.id}/aktivitaet`" class="kopf__aktiv" title="Zur Aktivität">
                <template v-if="jetztAktiv.online"><span class="kopf__online">{{ jetztAktiv.online }} online</span> <span aria-hidden="true">·</span></template>
                {{ jetztAktiv.heute }} heute aktiv
              </RouterLink>
            </template>
            <span aria-hidden="true">·</span>
            Klassencode <span class="kopf__code">{{ klasse.code }}</span>
          </p>
        </div>
        <div class="kopf__einladen">
          <HubKlassenwerkzeuge ref="werkzeuge" :key="klasse.id" :klasse="klasse" />
          <HubEinladen :klasse="klasse" />
        </div>
      </div>
      <AppTabs :reiter="reiter" :model-value="aktiverReiter" label="Bereiche der Klasse" art="felder" class="reiter" />
      <div :key="aktiverReiter" class="reiter-inhalt">
        <HubSchuelerReiter v-if="aktiverReiter === 'schueler'" :klasse="klasse" @geaendert="(n) => klasse && (klasse.anzahlSchueler = n)" />
        <HubKurseReiter v-else-if="aktiverReiter === 'kurse'" :klasse="klasse" />
        <HubFortschrittReiter v-else-if="aktiverReiter === 'fortschritt'" :klasse="klasse" />
        <HubAufgabenReiter v-else-if="aktiverReiter === 'aufgaben'" :klasse="klasse" />
        <HubPruefungenReiter v-else-if="aktiverReiter === 'pruefungen'" :klasse="klasse" />
        <HubAktivitaetReiter v-else-if="aktiverReiter === 'aktivitaet'" :klasse="klasse" />
        <HubEinstellungenReiter v-else-if="aktiverReiter === 'einstellungen'" :klasse="klasse" />
        <HubRangliste v-else :klasse="klasse" />
      </div>
    </template>
  </section>
</template>

<style scoped>
@media (prefers-reduced-motion: no-preference) {
  .reiter-inhalt { animation: reiter-ein 320ms cubic-bezier(0.16, 1, 0.3, 1); }
}
@keyframes reiter-ein { from { opacity: 0; transform: translateY(var(--abstand-2)); } }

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
  gap: var(--abstand-2);
}

.kopf__zurueck {
  display: grid;
  place-items: center;
  width: var(--hoehe-bedienelement);
  height: var(--hoehe-bedienelement);
  margin-left: calc(-1 * var(--abstand-3));
  border-radius: var(--radius);
  color: var(--farbe-text-leise);
}

.kopf__zurueck:hover {
  background: var(--farbe-flaeche-hover);
  color: var(--farbe-text);
}

.kopf__zurueck:focus-visible {
  outline: var(--fokus-rahmen);
  outline-offset: var(--fokus-abstand);
}

.kopf__text {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--abstand-1) var(--abstand-3);
  min-width: 0;
  flex: 1;
}

.kopf__aktiv {
  color: inherit;
  text-decoration: none;
}

.kopf__aktiv:hover {
  color: var(--farbe-text);
  text-decoration: underline;
}

.kopf__aktiv:focus-visible {
  outline: var(--fokus-rahmen);
  outline-offset: var(--fokus-abstand);
}

.kopf__online {
  color: var(--farbe-ok);
  font-weight: var(--gewicht-halbfett);
}

.kopf__online::before {
  content: '';
  display: inline-block;
  width: var(--punkt-groesse);
  height: var(--punkt-groesse);
  margin-right: var(--abstand-1);
  border-radius: var(--radius-rund);
  background: currentColor;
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
  margin: var(--abstand-3) 0 var(--abstand-4);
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

/* Auf dem Handy öffnet sich die Liste nach rechts, damit sie im Bild bleibt */
@media (max-width: 640px) {
  .kopf__einladen {
    flex-wrap: nowrap;
  }

  .kopf__einladen :deep(.menue__liste) {
    right: auto;
    left: 0;
  }
}
</style>
