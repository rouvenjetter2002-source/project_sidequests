<script setup lang="ts">
/* Duell vorbereiten: Mitschüler wählen, Einsatz wählen, herausfordern. */
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api, ECHTES_KIND_ID, liveDuellEinladen, liveDuellFehlerText, type DuellGegner, type SchuelerFach } from '../api'
import { liveDuellUebernehmen } from '../composables/liveDuell'
import { testSchuelerId } from '../composables/testSchueler'
import Krumen from '../components/schueler/Krumen.vue'
import MuenzeSymbol from '../components/schueler/MuenzeSymbol.vue'

const route = useRoute()
const router = useRouter()
const fachId = computed(() => String(route.params.fachId))
const themaId = computed(() => String(route.params.themaId))
const fach = ref<SchuelerFach | null>(null)
const gegner = ref<DuellGegner[]>([])
const meineCoins = ref(0)
const geladen = ref(false)
const gewaehlt = ref<string | null>(null)
const einsatz = ref(5)
const wartet = ref(false)

const EINSAETZE = [5, 10, 20, 50]

watch(
  [fachId, testSchuelerId],
  async ([f, kind]) => {
    geladen.value = false
    fach.value = await api.getSchuelerFach(kind, f)
    gegner.value = await api.getKlassenkameraden(kind)
    const start = await api.getSchuelerStart(kind)
    meineCoins.value = start?.schueler.coins ?? 0
    gewaehlt.value = null
    if (fach.value) {
      void api.merkeZuletzt(kind, {
        id: `duell:${f}:${themaId.value}`,
        titel: fach.value.themen.find((t) => t.themaId === themaId.value)?.name ?? 'Duell',
        unter: `${fach.value.name} · Duell`,
        farbe: fach.value.farbe,
        pfad: `/schueler/duell/${f}/${themaId.value}`,
      })
    }
    geladen.value = true
  },
  { immediate: true },
)
const thema = computed(() => fach.value?.themen.find((t) => t.themaId === themaId.value) ?? null)
const der = computed(() => gegner.value.find((g) => g.id === gewaehlt.value) ?? null)
/** Der Einsatz darf nicht höher sein als die Coins von beiden */
const hoechst = computed(() => (der.value ? Math.min(meineCoins.value, der.value.coins) : meineCoins.value))
const moeglich = (e: number) => e <= hoechst.value
watch([der, hoechst], () => {
  if (!moeglich(einsatz.value)) einsatz.value = [...EINSAETZE].reverse().find(moeglich) ?? 0
})
/* Duelle gibt es nur mit echten Mitschülern. Ein Test-Kind (Lehrperson-Ansicht) hat keine. */
const echtesKind = computed(() => testSchuelerId.value === ECHTES_KIND_ID)
const kannStarten = computed(() => echtesKind.value && !!der.value && einsatz.value > 0 && moeglich(einsatz.value) && !wartet.value)

const fehler = ref('')
async function herausfordern() {
  if (!der.value || !kannStarten.value) return
  wartet.value = true
  fehler.value = ''
  /* Einladung an den Mitschüler (das Fenster oben zeigt das Warten und die Antwort) */
  try {
    const d = await liveDuellEinladen(der.value.id, fachId.value, themaId.value, einsatz.value)
    if (d) liveDuellUebernehmen(d)
  } catch (e) {
    fehler.value = liveDuellFehlerText((e as Error).message)
  } finally {
    wartet.value = false
  }
}
</script>

<template>
  <div v-if="fach && thema" class="seite" :class="`farbe-${fach.farbe}`">
    <Krumen :weg="[{ name: 'Alle Kurse', ziel: '/schueler/kurse' }, { name: fach.name, ziel: `/schueler/kurse/${fach.fachId}` }, { name: thema.name }, { name: 'Duell' }]" />
    <header class="titel">
      <h1>Duell: {{ thema.name }}</h1>
      <p>Ihr spielt gleichzeitig 10 Aufgaben. Richtig und schnell gibt die meisten Punkte. Es kommen nur Aufgaben bis zum tieferen Level von euch beiden.</p>
      <p v-if="!echtesKind" class="info">Als Test-Kind kannst du niemanden herausfordern. Duelle spielen echte Kinder aus einer Klasse.</p>
      <p v-else class="info">Dein Mitschüler muss die Einladung innerhalb von 60 Sekunden annehmen. Wer mitten im Duell aufgibt, verliert.</p>
    </header>

    <section aria-label="Gegner wählen">
      <h2>1. Wen möchtest du herausfordern?</h2>
      <p v-if="gegner.length === 0" class="hinweis">Noch niemand aus deiner Klasse ist da. Sobald andere Kinder dabei sind, kannst du sie hier herausfordern.</p>
      <div v-else class="gegner">
        <button v-for="g in gegner" :key="g.id" type="button" class="g" :class="{ 'g--an': g.id === gewaehlt }" :aria-pressed="g.id === gewaehlt" @click="gewaehlt = g.id">
          <span class="g__kreis" aria-hidden="true">{{ g.name.slice(0, 1) }}</span>
          <span class="g__text">
            <span class="g__name">{{ g.name }}</span>
            <span class="g__coins"><MuenzeSymbol :size="16" />{{ g.coins }}</span>
          </span>
        </button>
      </div>
    </section>

    <section aria-label="Einsatz wählen">
      <h2>2. Wie viele Coins setzt ihr?</h2>
      <p class="hinweis">Der Gewinner bekommt den Einsatz vom Verlierer. Bei Gleichstand bekommt niemand etwas. Du hast {{ meineCoins }} Coins.</p>
      <div class="einsatz">
        <button v-for="e in EINSAETZE" :key="e" type="button" class="e" :class="{ 'e--an': e === einsatz }" :disabled="!moeglich(e)" :aria-pressed="e === einsatz" @click="einsatz = e">
          <MuenzeSymbol :size="20" />{{ e }}
        </button>
      </div>
      <p v-if="der && hoechst === 0" class="warnung">Einer von euch hat keine Coins. Dann ist kein Einsatz möglich.</p>
    </section>

    <p v-if="fehler" class="fehler" role="alert">{{ fehler }}</p>
    <div class="unten">
      <p v-if="der && einsatz > 0" class="zusammen">Du setzt {{ einsatz }} Coins gegen {{ der.name }}. Wer gewinnt, bekommt {{ einsatz }} Coins vom anderen.</p>
      <button type="button" class="los" :disabled="!kannStarten" @click="herausfordern">
        <template v-if="wartet">Einladung wird geschickt …</template>
        <template v-else-if="!der">Wähle zuerst einen Mitschüler</template>
        <template v-else>{{ der.name }} herausfordern</template>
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
.titel h1 { margin: 0; font-size: var(--text-titel); }
.titel p { margin: var(--abstand-1) 0 0; color: var(--thema-stufe); font-size: var(--text-normal); max-width: 60ch; }
h2 { margin: 0 0 var(--abstand-3); font-size: var(--text-gross); }
.hinweis { margin: 0 0 var(--abstand-3); color: var(--thema-stufe); font-size: var(--text-normal); }
.fehler { margin: 0; color: var(--farbe-fehler); font-size: var(--text-normal); font-weight: 600; }
.warnung { margin: var(--abstand-3) 0 0; color: var(--farbe-text-leise); }
.gegner { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 200px), 1fr)); gap: var(--abstand-3); }
.g {
  display: flex; align-items: center; gap: var(--abstand-3); padding: var(--abstand-3) var(--abstand-4);
  border-radius: var(--radius-gross); border: 2px solid var(--thema-rand); background: var(--thema-flaeche); color: var(--farbe-text-hell); text-align: left; min-width: 0;
}
.g--an { border-color: var(--k1); box-shadow: 0 0 0 2px var(--k1); }
.g__kreis { flex: none; display: grid; place-items: center; width: 44px; height: 44px; border-radius: var(--radius-rund); background: var(--k1); font-weight: 800; font-size: var(--text-gross); }
.g__text { display: flex; flex-direction: column; min-width: 0; }
.g__name { font-weight: 700; font-size: var(--text-normal); overflow-wrap: anywhere; }
.g__coins { display: inline-flex; align-items: center; gap: var(--abstand-1); color: var(--thema-stufe); font-size: var(--text-klein); }
.einsatz { display: flex; flex-wrap: wrap; gap: var(--abstand-3); }
.e {
  display: inline-flex; align-items: center; gap: var(--abstand-2); padding: var(--abstand-3) var(--abstand-5);
  border-radius: var(--radius-rund); border: 2px solid var(--thema-rand); background: var(--thema-flaeche); color: var(--farbe-text-hell); font-size: var(--text-gross); font-weight: 700;
}
.e--an { border-color: var(--k1); box-shadow: 0 0 0 2px var(--k1); }
.e:disabled { opacity: 0.35; cursor: not-allowed; }
.info { margin: var(--abstand-2) 0 0; color: var(--thema-stufe); font-size: var(--text-normal); max-width: 60ch; }
.unten { display: flex; align-items: center; justify-content: flex-end; gap: var(--abstand-4); flex-wrap: wrap; }
.zusammen { margin: 0; color: var(--farbe-text-hell); font-size: var(--text-normal); font-weight: 600; }
.los {
  padding: var(--abstand-4) var(--abstand-6); border: 0; border-radius: var(--radius-rund);
  background: linear-gradient(180deg, var(--kurs-gold-1), var(--kurs-gold-2)); color: var(--kurs-gold-3); font-size: var(--text-gross); font-weight: 800;
}
.los:disabled { opacity: 0.45; cursor: not-allowed; }
@media (max-width: 700px) {
  .unten { flex-direction: column; align-items: stretch; }
  .los { width: 100%; }
}
.fehlt { display: flex; flex-direction: column; gap: var(--abstand-3); align-items: flex-start; }
</style>
