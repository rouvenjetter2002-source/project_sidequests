<script setup lang="ts">
import { computed, inject, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { sterneMax, api, kindAktuelles, heuteSchweiz, type AktuellesFuerKind, istLernen, uebungAus, type SchuelerFach, type ThemaStand, type ZuletztEintrag } from '../api'
import { startKey, testSchuelerId } from '../composables/testSchueler'
import HeldKarte from '../components/schueler/HeldKarte.vue'
import FigurWechsel from '../components/schueler/FigurWechsel.vue'
import RangWahlFenster from '../components/schueler/RangWahlFenster.vue'
import BoosterLeiste from '../components/schueler/BoosterLeiste.vue'
import QuestListe from '../components/schueler/QuestListe.vue'
import TruhenLeiste from '../components/schueler/TruhenLeiste.vue'
import TruhenOeffnen from '../components/schueler/TruhenOeffnen.vue'
import { boosterPlatz, type BoosterStand, type QuestTag, type Truhe } from '../api'
import FlammenWoche from '../components/schueler/FlammenWoche.vue'
import KursKachel from '../components/schueler/KursKachel.vue'
import QuizBanner from '../components/schueler/QuizBanner.vue'
import PruefungStreifen from '../components/schueler/PruefungStreifen.vue'
import WeiterStreifen from '../components/schueler/WeiterStreifen.vue'

const start = inject(startKey)

const figurWechsel = ref(false)
const rangFenster = ref(false)
/** Rang für die Karte wählen (nur Ränge, die man besitzt, lassen sich wählen) */
async function rangWaehlen(id: string) {
  const neu = await api.ruesteAus(testSchuelerId.value, 'rang', id)
  if (!neu) return
  if (start) start.value = await api.getSchuelerStart(testSchuelerId.value)
  rangFenster.value = false
}
const router = useRouter()

/** Auf der Startseite stehen höchstens vier Kurse, zuerst nur die mit Aufgaben. «Kommt bald» steht bei «Alle Kurse». */
const kurse = computed(() => { const alle = start?.value?.kurse ?? []; const da = alle.filter((k) => k.sterneMax > 0); return (da.length ? da : alle).slice(0, 4) })
/* Die nächste Prüfung (heute oder später). Beispiel-Kinder haben keine. */
const pruefung = ref<AktuellesFuerKind | null>(null)
watch(testSchuelerId, () => {
  kindAktuelles()
    .then((l) => { pruefung.value = l.filter((e) => e.art === 'pruefung' && !!e.datum && e.datum >= heuteSchweiz()).sort((a, b) => a.datum!.localeCompare(b.datum!))[0] ?? null })
    .catch(() => { pruefung.value = null })
}, { immediate: true })
/* Entwurf: zwei Anordnungen zum Vergleichen, bis die Lehrperson gewählt hat */
const entwurfB = useRoute().query.entwurf === 'b'
/* Nur Sidequests (Üben, Duelle): Lektionen stehen auf der Seite «Lernen», damit man hier nicht dorthin gerät.
   Immer frisch laden: beim Zurückkommen auf die Startseite steht der zuletzt geöffnete Bereich oben */
const weiter = ref<{ fach: SchuelerFach; thema: ThemaStand; eintrag: ZuletztEintrag } | null>(null)
watch(testSchuelerId, async (id) => {
  const liste = (await api.getZuletzt(id)).filter((z) => !istLernen(z))
  const gefunden = await weiterSuchen(id, liste)
  if (id !== testSchuelerId.value) return
  weiter.value = gefunden
}, { immediate: true })

/** Das zuletzt geübte Thema, bei dem es noch einen Stern zu holen gibt */
async function weiterSuchen(id: string, liste: ZuletztEintrag[]) {
  const faecher = new Map<string, SchuelerFach | null>()
  for (const eintrag of liste) {
    const u = uebungAus(eintrag)
    if (!u) continue
    if (!faecher.has(u.fachId)) faecher.set(u.fachId, await api.getSchuelerFach(id, u.fachId))
    const fach = faecher.get(u.fachId)
    const thema = fach?.themen.find((t) => t.themaId === u.themaId)
    if (fach && thema && !thema.leer && !thema.levelFehlt && thema.sterne < sterneMax(thema)) return { fach, thema, eintrag }
  }
  return null
}
/* Startdaten beim Öffnen neu holen, damit geänderte Fachfarben sofort stimmen */
const quests = ref<QuestTag | null>(null)
watch(testSchuelerId, async (id) => { quests.value = await api.getQuests(id) }, { immediate: true })
/* Coin-Booster: liegt bereit oder läuft */
const booster = ref<BoosterStand | null>(null)
const boosterLaden = async () => { booster.value = await api.getBooster(testSchuelerId.value) }
watch(testSchuelerId, boosterLaden, { immediate: true })
/* Truhen, die noch zu sind */
const truhen = ref<Truhe[]>([])
const truhenOffen = ref(false)
const truhenLaden = async () => { truhen.value = await api.getTruhen(testSchuelerId.value) }
watch(testSchuelerId, truhenLaden, { immediate: true })
async function truhenZu() {
  truhenOffen.value = false
  await Promise.all([truhenLaden(), boosterLaden()])
  /* Coins und vielleicht ein neu ausgerüsteter Gegenstand */
  if (start) start.value = await api.getSchuelerStart(testSchuelerId.value)
}
onMounted(async () => { if (start) start.value = await api.getSchuelerStart(testSchuelerId.value) })
</script>

<template>
  <template v-if="start">
    <RangWahlFenster v-if="rangFenster" @zu="rangFenster = false" @waehle="rangWaehlen" />
    <FigurWechsel v-if="figurWechsel" @zu="figurWechsel = false" />

    <!-- Zuerst spielen (Live-Quiz, Weiterspielen, Belohnungen, Kurse), dann sammeln (Flamme, Quests) -->
    <QuizBanner />

    <TruhenLeiste v-if="truhen.length > 0" :truhen="truhen" class="truhen" @oeffnen="truhenOffen = true" />
    <TruhenOeffnen v-if="truhenOffen" :truhen="truhen" :schueler-id="testSchuelerId" @zu="truhenZu" />

    <BoosterLeiste v-if="booster && (booster.aktiv || booster.bereit.length > 0)" :stand="booster" :schueler-id="testSchuelerId" class="booster" @gestartet="booster = $event" />

    <!-- Oben die Spielerkarte, darunter alles für heute: weitermachen, Quests, Wochenziel -->
    <div class="tafel" :class="{ 'tafel--b': entwurfB }">
      <HeldKarte class="platz-held" :start="start" wechselbar rang-waehlbar @wechseln="figurWechsel = true" @rang="rangFenster = true" />
      <PruefungStreifen v-if="pruefung" :pruefung="pruefung" class="platz-pruefung" />
      <div class="platz-spielen">
        <div v-if="weiter" class="platz-weiter"><WeiterStreifen :fach-name="weiter.fach.name" :farbe="weiter.fach.farbe" :thema="weiter.thema" :pfad="weiter.eintrag.pfad" /></div>
        <section class="abschnitt platz-kurse" aria-labelledby="kurse-titel">
          <div class="kopfzeile">
            <h2 id="kurse-titel">Deine Kurse</h2>
            <button type="button" class="alle" @click="router.push('/schueler/kurse')">
              Alle Kurse
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
          <div class="kacheln">
            <KursKachel v-for="(k, i) in kurse" :key="k.fachId" :kurs="k" :style="{ '--i': i }" />
          </div>
        </section>
      </div>
      <div v-if="quests" class="platz-quests"><QuestListe :quests="quests" :booster="!!booster && boosterPlatz(booster)" /></div>
      <div class="platz-flamme"><FlammenWoche :flamme="start.flamme" schmal /></div>
    </div>
  </template>
</template>

<style scoped>
/* A: Spielerkarte über die ganze Breite, darunter drei Spalten */
.tafel { display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr) 330px; gap: 16px 24px; align-items: start; }
.platz-held, .platz-pruefung { grid-column: 1 / -1; }
.platz-spielen { display: flex; flex-direction: column; gap: 14px; min-width: 0; }
.platz-weiter, .platz-quests, .platz-flamme { container-type: inline-size; min-width: 0; }
/* B: Quests neben der Spielerkarte */
.tafel--b { grid-template-columns: minmax(0, 1fr) 400px; }
.tafel--b .platz-held { grid-area: 1 / 1; }
.tafel--b .platz-quests { grid-area: 1 / 2; align-self: center; }
.tafel--b .platz-spielen { grid-area: 3 / 1; }
.tafel--b .platz-flamme { grid-area: 3 / 2; }

.abschnitt {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
}

h2 {
  margin: 0;
  font-size: var(--text-abschnitt);
  letter-spacing: 0;
  font-weight: 700;
}

.kopfzeile {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
}

.alle {
  border: 0;
  padding: 0;
  background: none;
  font-family: inherit;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: var(--text-alle-kurse);
  font-weight: 600;
  color: var(--farbe-text-leise);
}

.alle:hover {
  color: var(--farbe-text-hell);
}

.kacheln {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
  gap: 18px;
}
.kacheln :deep(.stein__name) { font-size: 28px; overflow-wrap: normal; }
.kacheln :deep(.kachel) { min-height: 116px; }

@media (max-width: 760px) {
  .kacheln { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
  .kacheln :deep(.stein__name) { font-size: 23px; }
  .kacheln :deep(.kachel) { min-height: 122px; }
  /* Handy: Karte, Prüfung, weiterspielen, Quests, dann der Rest */
  .tafel { display: flex; flex-direction: column; align-items: stretch; gap: 20px; }
  .platz-spielen { display: contents; }
  .platz-weiter { order: 1; }
  .platz-quests { order: 2; }
  .platz-flamme { order: 3; }
  .platz-kurse { order: 4; }
  h2 { font-size: 22px; }
  .alle { font-size: 17px; min-height: 44px; }
}
</style>
