<script setup lang="ts">
import { tausender } from '../api/zahlAnzeige'
/*
  Startbildschirm: «Sidequests» (Üben und Spielen) oder «Lernen».
  Darüber stehen die Nachrichten der Lehrperson (Prüfungen, Termine, Mitteilungen, Umfragen).
*/
import { defineAsyncComponent, computed, inject, onBeforeUnmount, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { api, ECHTES_KIND_ID, auftragPfad, kindAntworten, kindAktuelles, kindAuftraege, kindAktuellesGesehen, sperreGilt, sperreText, istLernen, flammenStufe, mitFachfarbe, farbKlasse, farbStil, type AktuellesFuerKind, type AuftragFuerKind, type SperrBereich, type ZuletztEintrag } from '../api'
import { figurKarten, symbolBilder } from '../assets/design'
import { jetzt, sperreFrischen, sperreStand } from '../composables/sperre'
import { startKey, testSchuelerId } from '../composables/testSchueler'
import AppIcon from '../icons/AppIcon.vue'
import AktuellesListe from '../components/schueler/AktuellesListe.vue'
import AuftragKarte from '../components/schueler/AuftragKarte.vue'
import QuizBanner from '../components/schueler/QuizBanner.vue'
import BuchBild from '../components/schueler/BuchBild.vue'
import FigurPlatzhalter from '../components/schueler/FigurPlatzhalter.vue'
import PruefungStreifen from '../components/schueler/PruefungStreifen.vue'
import FlammenBild from '../components/schueler/FlammenBild.vue'

const LiveTafel = defineAsyncComponent(() => import('../components/schueler/LiveTafel.vue'))
const start = inject(startKey)
const router = useRouter()
/* «Weitermachen»: die letzte Übung (oder das letzte Duell) unter «Sidequests», die letzte Lektion unter «Lernen» */
const zuletzt = ref<ZuletztEintrag[]>([])
watch(
  testSchuelerId,
  async (kind) => {
    const liste = await api.getZuletzt(kind).catch(() => [])
    if (kind === testSchuelerId.value) zuletzt.value = liste
  },
  { immediate: true },
)
const figurBild = computed(() => { const f = start?.value?.schueler.figur; return f ? figurKarten[f] : undefined })
const spielername = computed(() => start?.value?.schueler.spielername ?? '')

/* Nachrichten: nur für angemeldete Kinder. Beispiel-Kinder haben keine. */
const aktuelles = ref<AktuellesFuerKind[]>([])
const fehlt = ref(false)
/* Offene Aufträge: Jeder steht unter der Kachel, zu der er gehört */
const auftraege = ref<AuftragFuerKind[]>([])
const auftraegeVon = (b: SperrBereich) => auftraege.value.filter((a) => a.auftrag.bereich === b)
const antwortFehler = ref<{ id: string; text: string }>()
const antwortLaeuft = ref('')
const alleZeigen = ref(false)
const ANZAHL_OBEN = 2
const sichtbar = computed(() => (alleZeigen.value ? aktuelles.value : aktuelles.value.slice(0, ANZAHL_OBEN)))
/* Prüfungen bekommen einen eigenen Streifen, ausser wenn das Kind sie noch bestätigen soll */
const alsStreifen = (e: AktuellesFuerKind) => e.art === 'pruefung' && !e.bestaetigen
const pruefungen = computed(() => sichtbar.value.filter(alsStreifen))
const andere = computed(() => sichtbar.value.filter((e) => !alsStreifen(e)))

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
  kindAuftraege()
    .then((liste) => { auftraege.value = liste })
    .catch(() => {
      auftraege.value = []
      if (testSchuelerId.value === ECHTES_KIND_ID) fehlt.value = true
    })
  kindAktuelles()
    .then((liste) => {
      aktuelles.value = liste
      gesehenPlanen()
    })
    .catch(() => {
      aktuelles.value = []
      if (testSchuelerId.value === ECHTES_KIND_ID) fehlt.value = true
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

const weiter = computed(() => {
  const erste = (b: SperrBereich) => (zu(b) ? undefined : zuletzt.value.find((z) => istLernen(z) === (b === 'lernen')))
  return (['sidequests', 'lernen'] as const).flatMap((bereich) => {
    const z = erste(bereich)
    return z ? [{ ...mitFachfarbe(z, start?.value?.kurse ?? []), bereich }] : []
  })
})

/* Lernen hat eine eigene Seite (Themen mit Lektionen) */
const LERNEN_ZIEL = '/schueler/lernen'
</script>

<template>
  <div class="wahl-seite" :class="{ 'wahl-seite--weiter': weiter.length }">
<div class="oben" :class="{ 'oben--neben': pruefungen.length }">
      <header class="gruss">
        <span class="gruss__figur"><img v-if="figurBild" :src="figurBild" alt="" /><FigurPlatzhalter v-else /></span>
        <div>
          <h1>Hallo{{ spielername ? ` ${spielername}` : '' }}!</h1>
          <p class="frage">Was möchtest du heute tun?</p>
        </div>
      </header>
      <!-- Prüfungen stehen neben dem Gruss, dort ist am Computer Platz -->
      <div v-if="pruefungen.length" class="pruefungen">
        <PruefungStreifen v-for="e in pruefungen" :key="e.id" :pruefung="e" :sperr-text="zu('sidequests') ? zuText('sidequests') : undefined" />
      </div>
    </div>
    <QuizBanner />
    <LiveTafel v-if="testSchuelerId === ECHTES_KIND_ID" />

    <section v-if="andere.length || fehlt || aktuelles.length > ANZAHL_OBEN" class="nachrichten" aria-label="Nachrichten">
      <AktuellesListe
        v-if="andere.length" :eintraege="andere" :antwort-laeuft="antwortLaeuft" :antwort-fehler="antwortFehler"
        :sperr-text="zu('sidequests') ? zuText('sidequests') : undefined" @antworten="antworten"
      />
      <button v-if="aktuelles.length > ANZAHL_OBEN" type="button" class="mehr" :aria-expanded="alleZeigen" @click="alleZeigen = !alleZeigen">
        {{ alleZeigen ? 'Weniger anzeigen' : `Alle ${aktuelles.length} Nachrichten anzeigen` }}
      </button>
      <div v-if="fehlt" role="alert" class="fehler">
        <span>Nachrichten oder Aufträge konnten nicht geladen werden.</span>
        <button type="button" class="mehr" @click="laden">Nochmals versuchen</button>
      </div>
    </section>

    <div class="wahl">
      <div class="wahl__spalte">
        <button type="button" class="kurs farbe-englisch" :class="{ 'kurs--zu': zu('sidequests') }" :aria-disabled="zu('sidequests')" @click="oeffnen('sidequests', '/schueler/sidequests')">
          <img v-if="symbolBilder.stern" :src="symbolBilder.stern" alt="" class="kurs__bild" />
          <span class="kurs__text">
            <span class="kurs__chip">{{ zu('sidequests') ? 'Gesperrt' : 'Üben und spielen' }}</span>
            <span class="kurs__name">Sidequests</span>
            <span class="kurs__zeile">{{ zu('sidequests') ? zuText('sidequests') : 'Löse Aufgaben, sammle Sterne und Coins.' }}</span>
            <span v-if="start && !zu('sidequests')" class="stats">
              <span class="stat"><FlammenBild :stufe="flammenStufe(start.schueler.serie)" ruhig class="stat__flamme" /><b>{{ start.schueler.serie }}</b> {{ start.schueler.serie === 1 ? 'Woche' : 'Wochen' }}</span>
              <span class="stat"><img v-if="symbolBilder.stern" :src="symbolBilder.stern" alt="" /><b>{{ tausender(start.schueler.sterne) }}</b> {{ start.schueler.sterne === 1 ? 'Stern' : 'Sterne' }}</span>
            </span>
          </span>
        </button>
        <AuftragKarte v-for="a in auftraegeVon('sidequests')" :key="a.id" :auftrag="a.auftrag" :datum="a.datum">
          <button type="button" class="stein-knopf" :disabled="zu('sidequests')" @click="oeffnen('sidequests', auftragPfad(a.auftrag))">Los</button>
        </AuftragKarte>
      </div>
      <div class="wahl__spalte">
        <button type="button" class="kurs farbe-tuerkis" :class="{ 'kurs--zu': zu('lernen') }" :aria-disabled="zu('lernen')" @click="oeffnen('lernen', LERNEN_ZIEL)">
          <BuchBild class="kurs__bild kurs__bild--buch" />
          <span class="kurs__text">
            <span class="kurs__chip">{{ zu('lernen') ? 'Gesperrt' : 'Neues verstehen' }}</span>
            <span class="kurs__name">Lernen</span>
            <span class="kurs__zeile">{{ zu('lernen') ? zuText('lernen') : 'Erklärungen Schritt für Schritt, in deinem Tempo.' }}</span>
          </span>
        </button>
        <AuftragKarte v-for="a in auftraegeVon('lernen')" :key="a.id" :auftrag="a.auftrag" :datum="a.datum">
          <button type="button" class="stein-knopf" :disabled="zu('lernen')" @click="oeffnen('lernen', auftragPfad(a.auftrag))">Los</button>
        </AuftragKarte>
      </div>
    </div>

    <section v-if="weiter.length" class="weiter" aria-labelledby="weiter-titel">
      <h2 id="weiter-titel">Weitermachen</h2>
      <div class="weiter__reihe">
        <RouterLink v-for="z in weiter" :key="z.id" :to="z.pfad" class="streifen" :class="[`streifen--${z.bereich}`, farbKlasse(z.farbe)]" :style="farbStil(z.farbe)">
          <span class="streifen__text">
            <span class="streifen__titel">{{ z.titel }}</span>
            <span class="streifen__unter">{{ z.unter }}</span>
          </span>
          <span class="stein-knopf">Weiter <AppIcon name="winkel-rechts" :size="18" /></span>
        </RouterLink>
      </div>
    </section>
  </div>
</template>

<style scoped>
.wahl-seite {
  display: flex;
  flex-direction: column;
  gap: 24px;
  padding: 20px 0 28px;
  flex: 1;
}

h1 {
  margin: 0;
  font-size: 72px;
  line-height: 1.05;
  font-weight: 700;
  color: var(--farbe-text-hell);
}

.frage {
  margin: var(--abstand-2) 0 0;
  font-size: var(--text-titel);
  color: var(--farbe-text-leise);
}

.oben--neben { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--wahl-abstand); align-items: center; }
.oben--neben h1 { font-size: 58px; }
.pruefungen { display: flex; flex-direction: column; gap: 12px; }

/* Die eigene Figur begrüsst das Kind */
.gruss { display: flex; align-items: center; gap: 28px; }
.gruss__figur { position: relative; flex: none; width: 118px; height: 152px; overflow: hidden; border-radius: var(--stein-radius); box-shadow: 0 var(--stein-kante) 0 var(--quest-kante); }
.gruss__figur img { display: block; width: 100%; height: 100%; object-fit: cover; }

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
  flex: 0 1 540px;
}
/* Mit «Weitermachen» bleiben die Karten so hoch, dass alles auf den Bildschirm passt */
.wahl-seite--weiter .wahl { flex-basis: 400px; }
.wahl-seite--weiter .kurs { flex-basis: 300px; }

.wahl__spalte { display: flex; flex-direction: column; gap: var(--abstand-5); min-width: 0; }
.stein-knopf:disabled { filter: grayscale(1) brightness(0.7); cursor: not-allowed; }

.kurs {
  position: relative;
  width: 100%;
  flex: 1 0 340px;
  padding: 0;
  border: 0;
  font-family: inherit;
  text-align: left;
  cursor: pointer;
  border-radius: var(--stein-radius);
  color: var(--farbe-text-hell);
  background: linear-gradient(var(--stein-winkel), color-mix(in srgb, var(--k1) 45%, var(--k2)) 0 57%, var(--k2) 57.2%);
  box-shadow: 0 var(--stein-kante) 0 color-mix(in srgb, var(--k3) 55%, #000);
  transition: transform 0.2s ease, filter 0.2s ease;
}

.kurs:hover,
.kurs:focus-visible {
  transform: translateY(-4px);
  filter: brightness(1.06);
}

.kurs--zu,
.kurs--zu:hover,
.kurs--zu:focus-visible {
  filter: grayscale(1) brightness(0.55);
  transform: none;
  cursor: not-allowed;
}

.kurs__bild {
  position: absolute;
  top: 22px;
  right: 22px;
  width: 190px;
  height: 190px;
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
  text-shadow: var(--stein-text-schatten);
}

.kurs__name {
  font-size: 60px;
  line-height: 1.05;
  font-weight: 700;
  text-shadow: var(--stein-text-schatten);
}

.kurs__zeile {
  font-size: 20px;
  font-weight: 600;
  opacity: 0.95;
  text-shadow: var(--stein-text-schatten);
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
  border-radius: 8px;
  background: color-mix(in srgb, var(--k3) 84%, #000);
  font-size: 18px;
  font-weight: 600;
}

.stat img {
  height: 28px;
  width: auto;
}

.stat__flamme { width: 21px; }

.stat b {
  font-size: 22px;
}

/* ---------- Weitermachen: je ein Streifen unter der passenden Kachel ---------- */
.weiter h2 {
  margin: 0 0 var(--abstand-3);
  font-size: var(--text-titel);
  font-weight: var(--gewicht-fett);
}

.weiter__reihe {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--wahl-abstand);
}

.streifen {
  display: flex;
  align-items: center;
  gap: var(--abstand-4);
  min-width: 0;
  padding: var(--abstand-4) var(--abstand-5);
  border-radius: var(--stein-radius);
  background: linear-gradient(var(--stein-winkel), color-mix(in srgb, var(--k1) 45%, var(--k2)) 0 57%, var(--k2) 57.2%);
  box-shadow: 0 var(--stein-kante) 0 color-mix(in srgb, var(--k3) 55%, #000);
  color: var(--farbe-text-hell);
  text-decoration: none;
}

.streifen--lernen {
  grid-column: 2;
}

.streifen:focus-visible {
  outline: var(--fokus-rahmen);
  outline-offset: var(--fokus-abstand);
}

.streifen__text {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.streifen__titel {
  font-size: var(--text-abschnitt);
  font-weight: var(--gewicht-fett);
  line-height: var(--zeilenhoehe-eng);
  overflow-wrap: break-word;
}

.streifen__unter {
  font-size: var(--text-normal);
  font-weight: var(--gewicht-halbfett);
}

.stein-knopf { gap: var(--abstand-1); }

@media (max-width: 760px) {
  .wahl-seite { gap: 18px; padding-top: 24px; }
  h1 { font-size: 38px; }
  .oben--neben { grid-template-columns: minmax(0, 1fr); gap: 16px; }
  .oben--neben h1 { font-size: 38px; }
  .gruss { gap: 16px; }
  .gruss__figur { width: 74px; height: 96px; }
  .frage { margin-top: 4px; font-size: 18px; }
  .wahl, .wahl-seite--weiter .wahl { flex: none; grid-template-columns: minmax(0, 1fr); gap: 16px; }
  .wahl__spalte { gap: 16px; }
  /* Handy: «Weitermachen» steht über den grossen Kacheln, damit niemand scrollen muss */
  .wahl-seite--weiter .wahl { order: 1; }
  .weiter__reihe { grid-template-columns: minmax(0, 1fr); gap: var(--abstand-3); }
  .streifen { padding: var(--abstand-3) var(--abstand-4); }
  .streifen--lernen { grid-column: auto; }
  .streifen__titel { font-size: var(--text-gross); }
  .kurs, .wahl-seite--weiter .kurs { flex: none; height: 250px; }
  .kurs__bild { width: 84px; height: 84px; top: 12px; right: 14px; }
  .kurs__text { left: 20px; right: 20px; bottom: 20px; }
  .kurs__name { font-size: 44px; }
  .kurs__zeile { font-size: 18px; }
}
</style>
