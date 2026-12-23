<script setup lang="ts">
import { computed, inject, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { sterneMax, api, istLernen, mitFachfarbe, quizAktiv, uebungAus, type QuizAktiv, type SchuelerFach, type ThemaStand, type ZuletztEintrag } from '../api'
import { wettbewerb } from '../composables/sperre'
import { useAbfrage } from '../composables/abfrage'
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
import LeerFeld from '../components/schueler/LeerFeld.vue'
import WeiterStreifen from '../components/schueler/WeiterStreifen.vue'
import ZuletztKarte from '../components/schueler/ZuletztKarte.vue'

const start = inject(startKey)

/* Live-Quiz: läuft eines für meine Klasse? Nur für angemeldete Kinder; ohne Anmeldung (Beispiel-Kinder) hört das Fragen nach dem ersten Fehler auf. */
let quizAus = false
const { stand: quiz } = useAbfrage<QuizAktiv | null>(async () => {
  if (quizAus) return null
  try {
    return await quizAktiv()
  } catch {
    quizAus = true
    return null
  }
}, 3000)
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

/** Auf der Startseite stehen höchstens vier Kurse und drei zuletzt Gespielte. */
const kurse = computed(() => start?.value?.kurse.slice(0, 4) ?? [])
const zuletzt = ref<ZuletztEintrag[]>([])
/* Nur Sidequests (Üben, Duelle): Lektionen stehen auf der Seite «Lernen», damit man hier nicht dorthin gerät.
   Immer frisch laden: beim Zurückkommen auf die Startseite steht der zuletzt geöffnete Bereich oben */
const weiter = ref<{ fach: SchuelerFach; thema: ThemaStand; eintrag: ZuletztEintrag } | null>(null)
watch(testSchuelerId, async (id) => {
  const liste = (await api.getZuletzt(id)).filter((z) => !istLernen(z))
  const gefunden = await weiterSuchen(id, liste)
  if (id !== testSchuelerId.value) return
  weiter.value = gefunden
  /* Was schon gross im Streifen steht, kommt unten nicht noch einmal */
  zuletzt.value = liste.filter((z) => z.id !== gefunden?.eintrag.id && (wettbewerb.value.duelle || !z.id.startsWith('duell:'))).slice(0, 3)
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
/* «Zuletzt» zeigt die aktuelle Fachfarbe */
const zuletztFarbig = computed(() => zuletzt.value.map((z) => mitFachfarbe(z, start?.value?.kurse ?? [])))
</script>

<template>
  <template v-if="start">
    <HeldKarte :start="start" kompakt wechselbar rang-waehlbar @wechseln="figurWechsel = true" @rang="rangFenster = true" />
    <RangWahlFenster v-if="rangFenster" @zu="rangFenster = false" @waehle="rangWaehlen" />
    <FigurWechsel v-if="figurWechsel" @zu="figurWechsel = false" />

    <!-- Zuerst spielen (Live-Quiz, Weiterspielen, Belohnungen, Kurse), dann sammeln (Flamme, Quests) -->
    <RouterLink v-if="quiz" :to="`/schueler/quiz/${quiz.id}`" class="quiz-banner">
      <span class="quiz-banner__titel">Live-Quiz läuft: {{ quiz.thema }}</span>
      <span class="quiz-banner__knopf">Mitmachen</span>
    </RouterLink>

    <TruhenLeiste v-if="truhen.length > 0" :truhen="truhen" class="truhen" @oeffnen="truhenOffen = true" />
    <TruhenOeffnen v-if="truhenOffen" :truhen="truhen" :schueler-id="testSchuelerId" @zu="truhenZu" />

    <BoosterLeiste v-if="booster && (booster.aktiv || booster.bereit.length > 0)" :stand="booster" :schueler-id="testSchuelerId" class="booster" @gestartet="booster = $event" />

    <!-- Links spielen, rechts sammeln: am Computer hat alles ohne Scrollen Platz -->
    <div class="tafel">
      <div class="spalte">
        <WeiterStreifen v-if="weiter" class="platz-weiter" :fach-name="weiter.fach.name" :farbe="weiter.fach.farbe" :thema="weiter.thema" :pfad="weiter.eintrag.pfad" />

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

        <section v-if="zuletzt.length || !weiter" class="abschnitt platz-zuletzt" aria-labelledby="zuletzt-titel">
          <h2 id="zuletzt-titel">Zuletzt</h2>
          <LeerFeld v-if="zuletzt.length === 0" icon="verlauf" text="Noch keine Aufgaben geöffnet" />
          <div v-else class="zuletzt">
            <ZuletztKarte v-for="z in zuletztFarbig" :key="z.id" :eintrag="z" />
          </div>
        </section>
      </div>
      <div class="spalte">
        <div v-if="quests" class="platz-quests"><QuestListe :quests="quests" :booster="!!booster && boosterPlatz(booster)" /></div>
        <div class="platz-flamme"><FlammenWoche :flamme="start.flamme" schmal /></div>
      </div>
    </div>
  </template>
</template>

<style scoped>
.quiz-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 14px 20px;
  border-radius: var(--stein-radius);
  background: var(--aufg-knopf-flaeche);
  box-shadow: var(--aufg-knopf-schatten);
  color: var(--aufg-knopf-text);
  font-size: 22px;
  font-weight: 700;
  text-decoration: none;
}

.quiz-banner__knopf {
  flex: none;
  padding: 8px 18px;
  border-radius: 10px;
  background: var(--aufg-knopf-text);
  color: var(--aufg-frage-text);
}

/* Links «Weiter», Kurse und Zuletzt, rechts Quests und Flamme */
.tafel { display: grid; grid-template-columns: minmax(0, 1fr) 430px; gap: 26px; align-items: start; }
.spalte { display: flex; flex-direction: column; gap: 16px; min-width: 0; }
.platz-quests, .platz-flamme { container-type: inline-size; }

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
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 18px;
}
.kacheln :deep(.stein__name) { font-size: 28px; overflow-wrap: normal; }
.kacheln :deep(.kachel) { min-height: 146px; }

.zuletzt {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  height: 112px;
}


@media (max-width: 760px) {
  .kacheln { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
  .kacheln :deep(.stein__name) { font-size: 23px; }
  .kacheln :deep(.kachel) { min-height: 122px; }
  /* Handy: zuerst weiterspielen, dann die Quests von heute */
  .tafel { display: flex; flex-direction: column; align-items: stretch; gap: 20px; }
  .spalte { display: contents; }
  .tafel > * > * { min-width: 0; max-width: 100%; }
  .platz-weiter { order: 1; }
  .platz-quests { order: 2; }
  .platz-zuletzt { order: 3; }
  .platz-kurse { order: 4; }
  .platz-flamme { order: 5; }
  h2 { font-size: 22px; }
  .alle { font-size: 17px; min-height: 44px; }
  /* Zuletzt: Karten nebeneinander, seitlich wischen */
  .zuletzt {
    grid-template-columns: none;
    grid-auto-flow: column;
    grid-auto-columns: 190px;
    overflow-x: auto;
    height: auto;
    margin: 0 calc(-1 * var(--seitenrand-handy));
    padding: 4px var(--seitenrand-handy) 10px;
    scroll-snap-type: x mandatory;
    scroll-padding-inline: var(--seitenrand-handy);
    scrollbar-width: none;
  }
  .zuletzt > * { scroll-snap-align: start; min-height: var(--hoehe-karte); }
}
</style>
