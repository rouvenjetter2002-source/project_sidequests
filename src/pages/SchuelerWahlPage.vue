<script setup lang="ts">
/*
  Startbildschirm: «Sidequests» (Üben und Spielen) oder «Lernen».
  Darüber stehen die Nachrichten der Lehrperson (Prüfungen, Termine, Mitteilungen, Umfragen).
*/
import { computed, inject, onBeforeUnmount, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ECHTES_KIND_ID, kindAntworten, kindAktuelles, kindAktuellesGesehen, sperreGilt, sperreText, type AktuellesFuerKind, type SperrBereich } from '../api'
import { jetzt, sperreFrischen, sperreStand } from '../composables/sperre'
import { startKey, testSchuelerId } from '../composables/testSchueler'
import AktuellesListe from '../components/schueler/AktuellesListe.vue'

const start = inject(startKey)
const router = useRouter()
const spielername = computed(() => start?.value?.schueler.spielername ?? '')

/* Nachrichten: nur für angemeldete Kinder. Beispiel-Kinder haben keine. */
const aktuelles = ref<AktuellesFuerKind[]>([])
const fehlt = ref(false)
const antwortFehler = ref('')
const alleZeigen = ref(false)
const ANZAHL_OBEN = 2
const sichtbar = computed(() => (alleZeigen.value ? aktuelles.value : aktuelles.value.slice(0, ANZAHL_OBEN)))

async function antworten(id: string, wahl: number | null) {
  antwortFehler.value = ''
  try {
    await kindAntworten(id, wahl)
    aktuelles.value = aktuelles.value.map((e) => (e.id === id ? { ...e, bestaetigt: true, wahl } : e))
  } catch (e) {
    antwortFehler.value = e instanceof Error ? e.message : 'Das hat nicht geklappt.'
  }
}

let gesehenTimer = 0
function laden() {
  fehlt.value = false
  kindAktuelles()
    .then((liste) => {
      aktuelles.value = liste
      gesehenPlanen()
    })
    .catch(() => {
      aktuelles.value = []
      fehlt.value = testSchuelerId.value === ECHTES_KIND_ID
    })
}
/* «Gesehen» erst, wenn die Nachrichten wirklich 4 Sekunden auf dem Bildschirm waren */
function gesehenPlanen() {
  window.clearTimeout(gesehenTimer)
  const neu = sichtbar.value.filter((e) => !e.gesehen).map((e) => e.id)
  if (document.hidden || neu.length === 0) return
  gesehenTimer = window.setTimeout(() => void kindAktuellesGesehen(neu).catch(() => undefined), 4000)
}
watch(alleZeigen, gesehenPlanen)
document.addEventListener('visibilitychange', gesehenPlanen)
laden()
onBeforeUnmount(() => {
  window.clearTimeout(gesehenTimer)
  document.removeEventListener('visibilitychange', gesehenPlanen)
})

/* Gesperrt von der Lehrperson? Dann ist die Kachel grau und lässt sich nicht öffnen. */
void sperreFrischen(true)
const zu = (b: SperrBereich) => sperreGilt(sperreStand.value[b], jetzt.value)
const zuText = (b: SperrBereich) => sperreText(sperreStand.value[b], jetzt.value)
function oeffnen(b: SperrBereich, ziel: string) {
  if (!zu(b)) void router.push(ziel)
}

/* Lernen hat eine eigene Seite (Themen mit Lektionen) */
const LERNEN_ZIEL = '/schueler/lernen'
</script>

<template>
  <div class="wahl-seite">
    <div class="gruss">
      <h1>Hallo{{ spielername ? ` ${spielername}` : '' }}!</h1>
      <p>Was möchtest du tun?</p>
    </div>

    <section v-if="aktuelles.length || fehlt" class="nachrichten" aria-label="Nachrichten">
      <p v-if="antwortFehler" role="alert">{{ antwortFehler }}</p>
      <AktuellesListe v-if="aktuelles.length" :eintraege="sichtbar" @antworten="antworten" />
      <button v-if="aktuelles.length > ANZAHL_OBEN" type="button" class="mehr" @click="alleZeigen = !alleZeigen">
        {{ alleZeigen ? 'Weniger anzeigen' : `Alle ${aktuelles.length} Nachrichten anzeigen` }}
      </button>
      <div v-if="fehlt" role="alert" class="fehler">
        <span>Die Nachrichten konnten nicht geladen werden.</span>
        <button type="button" class="mehr" @click="laden">Nochmals versuchen</button>
      </div>
    </section>

    <div class="wahl">
      <button type="button" class="kurs farbe-englisch" :class="{ 'kurs--zu': zu('sidequests') }" :aria-disabled="zu('sidequests')" @click="oeffnen('sidequests', '/schueler/sidequests')">
        <span class="kurs__innen"></span>
        <span class="kurs__chip">{{ zu('sidequests') ? 'Gesperrt' : 'Üben und spielen' }}</span>
        <span class="kurs__mitte">
          <span class="kurs__name">Sidequests</span>
          <span class="kurs__text">{{ zu('sidequests') ? zuText('sidequests') : 'Sterne und Coins sammeln' }}</span>
        </span>
      </button>
      <button type="button" class="kurs farbe-tuerkis" :class="{ 'kurs--zu': zu('lernen') }" :aria-disabled="zu('lernen')" @click="oeffnen('lernen', LERNEN_ZIEL)">
        <span class="kurs__innen"></span>
        <span class="kurs__chip">{{ zu('lernen') ? 'Gesperrt' : 'Neues verstehen' }}</span>
        <span class="kurs__mitte">
          <span class="kurs__name">Lernen</span>
          <span class="kurs__text">{{ zu('lernen') ? zuText('lernen') : 'Schritt für Schritt verstehen' }}</span>
        </span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.wahl-seite {
  display: flex;
  flex-direction: column;
  gap: 24px;
  padding: 36px 0 48px;
}

.gruss h1 {
  margin: 0;
  font-size: 72px;
  line-height: 1.05;
  font-weight: 700;
  background: linear-gradient(180deg, var(--farbe-text-hell) 30%, var(--farbe-akzent) 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  filter: drop-shadow(0 0 22px color-mix(in srgb, var(--farbe-akzent) 35%, transparent));
}

.gruss p {
  margin: 6px 0 0;
  font-size: 24px;
  color: var(--farbe-text-leise);
}

.nachrichten {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.mehr {
  align-self: flex-start;
  min-height: 44px;
  padding: 0;
  border: 0;
  background: none;
  color: var(--farbe-text-leise);
  font-family: inherit;
  font-size: 18px;
  text-decoration: underline;
  cursor: pointer;
}

.fehler {
  display: flex;
  flex-direction: column;
  gap: 4px;
  color: var(--farbe-text-leise);
  font-size: 18px;
}

.wahl {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 28px;
}

.kurs {
  position: relative;
  height: 340px;
  padding: 0;
  border: 0;
  font-family: inherit;
  cursor: pointer;
  border-radius: var(--radius-kachel);
  overflow: hidden;
  color: var(--farbe-text-hell);
  background: var(--kachel-glanz), linear-gradient(160deg, var(--k1) 0%, var(--k2) 48%, var(--k3) 100%);
  box-shadow:
    0 0 26px 0 color-mix(in srgb, var(--kg) 30%, transparent),
    0 0 60px -10px color-mix(in srgb, var(--kg) 24%, transparent),
    var(--kachel-schatten-aussen);
  transition: transform 0.2s ease, filter 0.2s ease;
}

.kurs:hover,
.kurs:focus-visible {
  transform: translateY(-3px);
  filter: brightness(1.05);
}

.kurs--zu,
.kurs--zu:hover,
.kurs--zu:focus-visible {
  filter: grayscale(1) brightness(0.55);
  box-shadow: var(--kachel-schatten-aussen);
  transform: none;
  cursor: not-allowed;
}

.kurs__innen {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  box-shadow: var(--kachel-schatten-innen);
}

.kurs__chip {
  position: absolute;
  top: 20px;
  left: 22px;
  font-size: 18px;
  font-weight: 700;
  text-shadow: var(--kachel-text-schatten);
  opacity: 0.95;
}

.kurs__mitte {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 0 26px;
  text-align: center;
}

.kurs__name {
  font-size: 64px;
  line-height: 1.1;
  font-weight: 700;
  text-shadow: var(--kachel-text-schatten);
}

.kurs__text {
  font-size: 22px;
  font-weight: 600;
  opacity: 0.95;
}

@media (max-width: 760px) {
  .wahl-seite { gap: 18px; padding-top: 24px; }
  .gruss h1 { font-size: 46px; }
  .gruss p { font-size: 20px; }
  .wahl { grid-template-columns: 1fr; gap: 16px; }
  .kurs { height: 220px; }
  .kurs__mitte { padding-top: 24px; }
  .kurs__name { font-size: 44px; }
  .kurs__text { font-size: 19px; }
}
</style>
