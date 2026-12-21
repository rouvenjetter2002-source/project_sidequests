<script setup lang="ts">
import { tausender } from '../api/zahlAnzeige'
/*
  Startbildschirm: «Sidequests» (Üben und Spielen) oder «Lernen».
  Darüber stehen die Nachrichten der Lehrperson (Prüfungen, Termine, Mitteilungen, Umfragen).
*/
import { defineAsyncComponent, computed, inject, onBeforeUnmount, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { api, ECHTES_KIND_ID, NIVEAUS, kindAntworten, kindAktuelles, kindAktuellesGesehen, sperreGilt, sperreText, type AktuellesFuerKind, type SperrBereich } from '../api'
import { symbolBilder } from '../assets/design'
import { jetzt, sperreFrischen, sperreStand } from '../composables/sperre'
import { startKey, testSchuelerId } from '../composables/testSchueler'
import AktuellesListe from '../components/schueler/AktuellesListe.vue'

const LiveTafel = defineAsyncComponent(() => import('../components/schueler/LiveTafel.vue'))
const start = inject(startKey)
const router = useRouter()
/* «Weiter bei …» auf der Kachel Lernen: die zuletzt geöffnete Lektion mit ihrem Stand */
const weiterBei = ref<{ titel: string; prozent: number } | null>(null)
watch(
  testSchuelerId,
  async (kind) => {
    try {
      const z = (await api.getZuletzt(kind)).find((x) => x.id.startsWith('lektion:'))
      if (!z) return void (weiterBei.value = null)
      const id = z.id.slice('lektion:'.length)
      const laeufe = await api.getLektionLaeufe(kind)
      const prozent = Math.max(0, ...NIVEAUS.map((n) => laeufe.find((l) => l.lektionId === id && l.niveau === n.id)?.prozent ?? 0))
      weiterBei.value = { titel: z.titel, prozent }
    } catch {
      weiterBei.value = null
    }
  },
  { immediate: true },
)
const spielername = computed(() => start?.value?.schueler.spielername ?? '')

/* Nachrichten: nur für angemeldete Kinder. Beispiel-Kinder haben keine. */
const aktuelles = ref<AktuellesFuerKind[]>([])
const fehlt = ref(false)
const antwortFehler = ref<{ id: string; text: string }>()
const antwortLaeuft = ref('')
const alleZeigen = ref(false)
const ANZAHL_OBEN = 2
const sichtbar = computed(() => (alleZeigen.value ? aktuelles.value : aktuelles.value.slice(0, ANZAHL_OBEN)))

async function antworten(id: string, wahl: number | null) {
  if (antwortLaeuft.value) return
  antwortLaeuft.value = id
  antwortFehler.value = undefined
  try {
    await kindAntworten(id, wahl)
    aktuelles.value = aktuelles.value.map((e) => (e.id === id ? { ...e, bestaetigt: true, wahl } : e))
  } catch (e) {
    antwortFehler.value = { id, text: e instanceof Error ? e.message : 'Das hat nicht geklappt.' }
  } finally {
    antwortLaeuft.value = ''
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
    <h1>Hallo{{ spielername ? ` ${spielername}` : '' }}!</h1>
    <LiveTafel v-if="testSchuelerId === ECHTES_KIND_ID" />

    <section v-if="aktuelles.length || fehlt" class="nachrichten" aria-label="Nachrichten">
      <AktuellesListe
        v-if="aktuelles.length" :eintraege="sichtbar" :antwort-laeuft="antwortLaeuft" :antwort-fehler="antwortFehler"
        :sperr-text="zu('sidequests') ? zuText('sidequests') : undefined" @antworten="antworten"
      />
      <button v-if="aktuelles.length > ANZAHL_OBEN" type="button" class="mehr" :aria-expanded="alleZeigen" @click="alleZeigen = !alleZeigen">
        {{ alleZeigen ? 'Weniger anzeigen' : `Alle ${aktuelles.length} Nachrichten anzeigen` }}
      </button>
      <div v-if="fehlt" role="alert" class="fehler">
        <span>Die Nachrichten konnten nicht geladen werden.</span>
        <button type="button" class="mehr" @click="laden">Nochmals versuchen</button>
      </div>
    </section>

    <p class="frage">Was möchtest du heute tun?</p>
    <div class="wahl">
      <button type="button" class="kurs farbe-englisch" :class="{ 'kurs--zu': zu('sidequests') }" :aria-disabled="zu('sidequests')" @click="oeffnen('sidequests', '/schueler/sidequests')">
        <span class="kurs__innen"></span>
        <img v-if="symbolBilder.stern" :src="symbolBilder.stern" alt="" class="kurs__bild" />
        <span class="kurs__text">
          <span class="kurs__chip">{{ zu('sidequests') ? 'Gesperrt' : 'Üben und spielen' }}</span>
          <span class="kurs__name">Sidequests</span>
          <span class="kurs__zeile">{{ zu('sidequests') ? zuText('sidequests') : 'Löse Aufgaben, sammle Sterne und Coins.' }}</span>
          <span v-if="start && !zu('sidequests')" class="stats">
            <span class="stat"><img v-if="symbolBilder.streak" :src="symbolBilder.streak" alt="" /><b>{{ start.schueler.serie }}</b> {{ start.schueler.serie === 1 ? 'Tag' : 'Tage' }}</span>
            <span class="stat"><img v-if="symbolBilder.stern" :src="symbolBilder.stern" alt="" /><b>{{ tausender(start.schueler.sterne) }}</b> {{ start.schueler.sterne === 1 ? 'Stern' : 'Sterne' }}</span>
          </span>
        </span>
      </button>
      <button type="button" class="kurs farbe-tuerkis" :class="{ 'kurs--zu': zu('lernen') }" :aria-disabled="zu('lernen')" @click="oeffnen('lernen', LERNEN_ZIEL)">
        <span class="kurs__innen"></span>
        <svg class="kurs__bild kurs__bild--buch" viewBox="0 0 100 100" aria-hidden="true">
          <path d="M50 24C38 15 22 15 10 19v58c12-4 28-4 40 4 12-8 28-8 40-4V19c-12-4-28-4-40 5z M50 24v57" fill="color-mix(in srgb, var(--farbe-text-hell) 22%, transparent)" stroke="color-mix(in srgb, var(--farbe-text-hell) 90%, transparent)" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" />
        </svg>
        <span class="kurs__text">
          <span class="kurs__chip">{{ zu('lernen') ? 'Gesperrt' : 'Neues verstehen' }}</span>
          <span class="kurs__name">Lernen</span>
          <span class="kurs__zeile">{{ zu('lernen') ? zuText('lernen') : 'Erklärungen Schritt für Schritt, in deinem Tempo.' }}</span>
          <span v-if="weiterBei && !zu('lernen')" class="weiter">
            <span class="weiter__titel">Weiter bei: {{ weiterBei.titel }}</span>
            <span class="balken" role="progressbar" :aria-valuenow="weiterBei.prozent" aria-valuemin="0" aria-valuemax="100" :aria-label="`${weiterBei.prozent} Prozent bearbeitet`">
              <span v-if="weiterBei.prozent > 0" class="balken__voll" :style="{ width: `calc(${weiterBei.prozent}% - 3px)` }"></span>
            </span>
          </span>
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

h1 {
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

.frage {
  margin: 0 0 calc(-1 * var(--abstand-3));
  font-size: var(--text-abschnitt);
  color: var(--farbe-text-leise);
}

h1 + .frage { margin: calc(var(--abstand-5) * -0.75) 0 0; }
@media (min-width: 1060px) {
  .nachrichten :deep(.liste:has(> li:nth-child(2))) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    column-gap: var(--wahl-abstand);
  }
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
  gap: var(--wahl-abstand);
}

.kurs {
  position: relative;
  height: 340px;
  padding: 0;
  border: 0;
  font-family: inherit;
  text-align: left;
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

.kurs__bild {
  position: absolute;
  top: 22px;
  right: 22px;
  width: 150px;
  height: 150px;
  object-fit: contain;
  transform: rotate(8deg);
  filter: drop-shadow(0 10px 18px rgba(0, 0, 0, 0.35));
}

.kurs__bild--buch {
  transform: rotate(-6deg);
}

.kurs__text {
  position: absolute;
  left: 30px;
  right: 30px;
  bottom: 26px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.kurs__chip {
  font-size: 18px;
  font-weight: 700;
  opacity: 0.95;
  text-shadow: var(--kachel-text-schatten);
}

.kurs__name {
  font-size: 60px;
  line-height: 1.05;
  font-weight: 700;
  text-shadow: var(--kachel-text-schatten);
}

.kurs__zeile {
  font-size: 20px;
  font-weight: 600;
  opacity: 0.95;
  text-shadow: var(--kachel-text-schatten);
}

.stats {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 6px;
}

.stat {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 14px 6px 10px;
  border-radius: var(--radius-rund);
  background: rgba(0, 0, 0, 0.24);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.16);
  font-size: 18px;
  font-weight: 600;
}

.stat img {
  height: 28px;
  width: auto;
}

.stat b {
  font-size: 22px;
}

.weiter {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-top: 6px;
  padding: 10px 14px;
  border-radius: 14px;
  background: rgba(0, 0, 0, 0.24);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.16);
}

.weiter__titel {
  font-size: 18px;
  font-weight: 700;
}

.balken {
  position: relative;
  display: block;
  height: 10px;
  border-radius: 10px;
  background: var(--balken-leer);
  box-shadow: var(--balken-leer-schatten);
}

.balken__voll {
  position: absolute;
  left: 1.5px;
  top: 1.5px;
  bottom: 1.5px;
  min-width: 10px;
  border-radius: 10px;
  background: var(--balken-voll);
  box-shadow: var(--balken-voll-schatten);
}

@media (max-width: 760px) {
  .wahl-seite { gap: 18px; padding-top: 24px; }
  h1 { font-size: 46px; }
  .frage { font-size: 20px; }
  h1 + .frage { margin-top: calc(-1 * var(--abstand-3)); }
  .wahl { grid-template-columns: 1fr; gap: 16px; }
  .kurs { height: 300px; }
  .kurs__bild { width: 104px; height: 104px; top: 18px; right: 18px; }
  .kurs__text { left: 20px; right: 20px; bottom: 20px; }
  .kurs__name { font-size: 44px; }
  .kurs__zeile { font-size: 18px; }
}
</style>
