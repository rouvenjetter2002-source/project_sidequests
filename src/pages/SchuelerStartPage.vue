<script setup lang="ts">
import { computed, inject, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { sterneMax, api, istLernen, RAENGE, rangThemen, uebungAus, type SchuelerFach, type ThemaStand, type ZuletztEintrag } from '../api'
import { startKey, testSchuelerId } from '../composables/testSchueler'
import HeldKarte from '../components/schueler/HeldKarte.vue'
import type { RangZiel } from '../components/schueler/RangSchild.vue'
import RangInfo from '../components/schueler/RangInfo.vue'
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
/* Noch kein Rang: Das Schild zeigt das Fach, in dem Bronze am nächsten ist */
const rangFach = ref<{ fach: SchuelerFach; ziel: RangZiel } | null>(null)
watch(() => [testSchuelerId.value, start?.value?.rang] as const, async ([id, rang]) => {
  rangFach.value = null
  if (rang) return
  const faecher = await Promise.all((start?.value?.kurse ?? []).filter((k) => k.sterneMax > 0).map((k) => api.getSchuelerFach(id, k.fachId)))
  if (id !== testSchuelerId.value) return
  rangFach.value = faecher
    .flatMap((fach) => {
      if (!fach || fach.rang) return []
      const themen = rangThemen(fach.themen)
      return themen.length ? [{ fach, ziel: { fachName: fach.name, rang: RAENGE[0], da: themen.filter((t) => t.sterne > 0).length, von: themen.length } }] : []
    })
    .sort((a, b) => a.ziel.von - a.ziel.da - (b.ziel.von - b.ziel.da) || b.ziel.da - a.ziel.da)[0] ?? null
}, { immediate: true })
const rangInfo = ref(false)
/** Mit Rang: Rang für die Karte wählen. Ohne Rang: zeigen, welche Themen noch fehlen. */
const rangKlick = () => { if (rangFach.value) rangInfo.value = true; else rangFenster.value = true }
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
    <RangInfo v-if="rangInfo && rangFach" :fach="rangFach.fach" :fach-name="rangFach.fach.name" @zu="rangInfo = false" />
    <FigurWechsel v-if="figurWechsel" @zu="figurWechsel = false" />

    <!-- Zuerst spielen (Live-Quiz, Weiterspielen, Belohnungen, Kurse), dann sammeln (Flamme, Quests) -->
    <QuizBanner />

    <TruhenLeiste v-if="truhen.length > 0" :truhen="truhen" class="truhen" @oeffnen="truhenOffen = true" />
    <TruhenOeffnen v-if="truhenOffen" :truhen="truhen" :schueler-id="testSchuelerId" @zu="truhenZu" />

    <BoosterLeiste v-if="booster && (booster.aktiv || booster.bereit.length > 0)" :stand="booster" :schueler-id="testSchuelerId" class="booster" @gestartet="booster = $event" />

    <!-- Oben die Spielerkarte, darunter alles für heute: weitermachen, Quests, Wochenziel -->
    <div class="tafel" :class="{ 'tafel--b': entwurfB }">
      <HeldKarte class="platz-held" :start="start" :rang-ziel="rangFach?.ziel" wechselbar rang-waehlbar @wechseln="figurWechsel = true" @rang="rangKlick" />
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
.platz-held { grid-column: 1 / -1; }
.platz-spielen { display: flex; flex-direction: column; gap: 14px; min-width: 0; }
.platz-weiter, .platz-quests, .platz-flamme { container-type: inline-size; min-width: 0; }
/* B: Quests neben der Spielerkarte */
.tafel--b { grid-template-columns: minmax(0, 1fr) clamp(320px, 30%, 400px); }
.tafel--b .platz-held { grid-area: 1 / 1; }
.tafel--b .platz-quests { grid-area: 1 / 2; align-self: center; }
.tafel--b .platz-spielen { grid-area: 2 / 1; }
.tafel--b .platz-flamme { grid-area: 2 / 2; }
/* Die untere Reihe endet überall auf der gleichen Höhe */
.platz-spielen, .platz-flamme, .platz-quests { align-self: stretch; }
.tafel--b .platz-quests { align-self: center; }
.platz-kurse, .kacheln { flex: 1; }
.platz-flamme :deep(.woche) { height: 100%; }
.platz-flamme :deep(.ziel) { align-content: space-evenly; }
@media (min-width: 761px) {
  .platz-flamme :deep(.klein__bild) { width: 76px; }
  .platz-flamme :deep(.klein h2) { font-size: 24px; }
  .platz-flamme :deep(.klein .ziel__stand) { font-size: 17px; }
}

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
.tafel--b .kacheln :deep(.kachel) { min-height: 168px; }

@media (max-width: 760px) {
  .kacheln { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
  .kacheln :deep(.stein__name) { font-size: 23px; }
  .kacheln :deep(.kachel), .tafel--b .kacheln :deep(.kachel) { min-height: 122px; }
  /* Handy: Karte, weiterspielen, Quests, dann der Rest */
  .tafel { display: flex; flex-direction: column; align-items: stretch; gap: 20px; }
  .platz-spielen { display: contents; }
  .platz-weiter { order: 1; }
  .platz-quests, .tafel--b .platz-quests { order: 2; align-self: stretch; }
  .platz-flamme { order: 3; }
  .platz-kurse { order: 4; }
  h2 { font-size: 22px; }
  .alle { font-size: 17px; min-height: 44px; }
}
</style>
