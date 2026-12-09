<script setup lang="ts">
/* Neuer Lehrer-Hub: eine Klasse mit den Reitern Schüler, Kurse, Rangliste (Rangliste folgt) */
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import AppTabs, { type Reiter } from '../components/ui/AppTabs.vue'
import AppIcon from '../icons/AppIcon.vue'
import KopierKnopf from '../components/ui/KopierKnopf.vue'
import HubSchuelerReiter from '../components/hub/HubSchuelerReiter.vue'
import HubKurseReiter from '../components/hub/HubKurseReiter.vue'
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
    { id: 'rangliste', label: 'Rangliste', to: `${basis}/rangliste` },
  ]
})
const aktiverReiter = computed(() => route.meta.reiter ?? 'schueler')

const platzhalter: Record<string, string> = {
  rangliste: 'Hier erscheint bald die Rangliste der Klasse.',
}

/* Anmelde-Link: öffnet die Anmeldung der Kinder gleich bei der Namenswahl dieser Klasse */
const origin = window.location.origin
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
        <h1>{{ klasse.name }}</h1>
        <span class="code" :title="`Mit diesem Code melden sich die Kinder der Klasse ${klasse.name} an`">
          Klassen-Code <strong>{{ klasse.code }}</strong>
          <KopierKnopf :text="klasse.code" :label="`Code der Klasse ${klasse.name} kopieren`" />
          <span class="link-name">Anmelde-Link</span>
          <KopierKnopf :text="`${origin}/anmelden?code=${klasse.code}`" :label="`Anmelde-Link der Klasse ${klasse.name} kopieren`" />
        </span>
      </div>
      <AppTabs :reiter="reiter" :model-value="aktiverReiter" label="Bereiche der Klasse" class="reiter" />
      <HubSchuelerReiter v-if="aktiverReiter === 'schueler'" :klasse="klasse" />
      <HubKurseReiter v-else-if="aktiverReiter === 'kurse'" :klasse="klasse" />
      <p v-else class="leise">{{ platzhalter[aktiverReiter] }}</p>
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
}

h1 {
  margin: 0;
  font-size: var(--text-seite);
}

.code {
  position: relative;
  z-index: 1;
  display: inline-flex;
  align-items: center;
  gap: var(--abstand-2);
  min-height: var(--hoehe-bedienelement-klein);
  padding: 0 var(--abstand-1) 0 var(--abstand-3);
  border: var(--linie-duenn) solid var(--farbe-rand);
  border-radius: var(--radius-rund);
  background: var(--farbe-flaeche);
  color: var(--farbe-text-leise);
  font-size: var(--text-klein);
}

.link-name {
  margin-left: var(--abstand-3);
}

.code strong {
  color: var(--farbe-text);
  letter-spacing: var(--abstand-code);
}

.reiter {
  margin: var(--abstand-3) 0 var(--abstand-5);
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
