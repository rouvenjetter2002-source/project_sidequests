<script setup lang="ts">
/* Live-Quiz auf dem Gerät des Kindes: mitmachen, antworten, Auswertung, Rangliste */
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import BruchText from '../components/schueler/BruchText.vue'
import QuizKindKachel from '../components/schueler/QuizKindKachel.vue'
import QuizVorlauf from '../components/schueler/QuizVorlauf.vue'
import QuizKonfetti from '../components/schueler/QuizKonfetti.vue'
import ZaehlZahl from '../components/schueler/ZaehlZahl.vue'
import ErklaerungsKarten from '../components/schueler/ErklaerungsKarten.vue'
import { useAbfrage } from '../composables/abfrage'
import { useQuizUhr } from '../composables/quizUhr'
import {
  QUIZ_ABFRAGE_MS,
  quizAntworten,
  quizBeitreten,
  quizBildAdresse,
  quizHilfeText,
  quizKindStand,
  restSekunden,
  zeitAnteil,
} from '../api'

const route = useRoute()
const router = useRouter()
const quizId = computed(() => String(route.params.quizId ?? ''))
const BUCHSTABEN = ['A', 'B', 'C', 'D', 'E', 'F']
const FARBEN = ['a', 'b', 'c', 'd', 'e', 'f']

const beigetreten = ref(false)
const startFehler = ref('')

async function beitreten() {
  try {
    await quizBeitreten(quizId.value)
    beigetreten.value = true
  } catch (e) {
    startFehler.value = e instanceof Error ? e.message : 'Das hat nicht geklappt.'
  }
}
beitreten()

const { stand, fehler, jetzt } = useAbfrage(async () => (beigetreten.value ? quizKindStand(quizId.value) : null), QUIZ_ABFRAGE_MS)
watch(beigetreten, () => jetzt())

/* ---------- Rangliste und Podest ---------- */
/* Die Besten mit Platz (gleiche Punkte = gleicher Platz). Ist das Kind nicht darunter, steht es extra am Ende. */
const bestePlatz = computed(() => {
  const liste = stand.value?.beste ?? []
  return liste.map((b) => ({ ...b, platz: 1 + liste.filter((x) => x.punkte > b.punkte).length }))
})
const ichUnten = computed(() => !!stand.value && stand.value.rang > (stand.value.beste?.length ?? 0))
const podest = computed(() => {
  const liste = stand.value?.podest ?? []
  return [2, 1, 3]
    .map((platz) => ({ platz, kinder: liste.filter((p) => p.platz === platz), coins: liste.find((p) => p.platz === platz)?.coins ?? 0 }))
    .filter((e) => e.kinder.length > 0)
})

/* Platz vor der aktuellen Frage: so sieht das Kind in der Auswertung, ob es aufgestiegen ist */
const rangVorFrage = ref<number | null>(null)
watch(
  () => [stand.value?.status, stand.value?.rang] as const,
  ([status, rang]) => {
    if (status && status !== 'auswertung' && status !== 'ende' && typeof rang === 'number') rangVorFrage.value = rang
  },
  { immediate: true },
)
/* Nur Gutes zeigen: wie viele Plätze das Kind gewonnen hat */
const aufstieg = computed(() => {
  const s = stand.value
  if (!s || s.status !== 'auswertung' || rangVorFrage.value === null) return 0
  return Math.max(0, rangVorFrage.value - s.rang)
})
const aufPodest = computed(() => !!stand.value && stand.value.rang <= 3 && stand.value.punkte > 0)

/* ---------- Antworten ---------- */
const gewaehlt = ref<number[]>([])
const sendet = ref(false)
const sendeFehler = ref('')

/* Bei jeder neuen Frage von vorn */
watch(
  () => [stand.value?.nr, stand.value?.status === 'frage'],
  () => {
    gewaehlt.value = []
    sendeFehler.value = ''
  },
)

async function abschicken(antwort: number | number[]) {
  if (sendet.value || !stand.value || stand.value.beantwortet || stand.value.status !== 'frage') return
  sendet.value = true
  sendeFehler.value = ''
  try {
    await quizAntworten(quizId.value, antwort)
    await jetzt()
  } catch (e) {
    sendeFehler.value = e instanceof Error ? e.message : 'Das hat nicht geklappt.'
    await jetzt()
  } finally {
    sendet.value = false
  }
}

function tippe(i: number) {
  const f = stand.value?.frage
  if (!f || stand.value?.beantwortet) return
  if (f.art === 'mehrfach') {
    gewaehlt.value = gewaehlt.value.includes(i) ? gewaehlt.value.filter((x) => x !== i) : [...gewaehlt.value, i]
  } else {
    abschicken(i)
  }
}

/* Die gewählten Antworten: bei Mehrfachauswahl aus der Anzeige, sonst die abgegebene */
const meine = computed<number[]>(() => {
  const a = stand.value?.meineAntwort
  if (stand.value?.beantwortet && a !== null && a !== undefined) return Array.isArray(a) ? a : [a]
  return gewaehlt.value
})
const istRichtig = (i: number) => stand.value?.frage?.richtig?.includes(i) ?? false

const uhr = useQuizUhr(stand)
const vorlauf = computed(() => stand.value?.status === 'frage' && uhr.startIn.value > 0)
const countdown = computed(() => restSekunden(uhr.rest.value))
const zeitBreite = computed(() => `${Math.round(zeitAnteil(uhr.rest.value, stand.value?.sekunden ?? 1) * 100)}%`)
/* Letzte 5 Sekunden: Zahl und Balken werden rot */
const knapp = computed(() => stand.value?.status === 'frage' && !vorlauf.value && uhr.rest.value !== null && uhr.rest.value <= 5)
const letzte = computed(() => !!stand.value && stand.value.nr + 1 >= stand.value.anzahl)

/* Bild der Frage */
const bildUrl = ref<string | undefined>()
watch(
  /* Als Text vergleichen: jede Abfrage liefert ein neues Objekt, das Bild soll aber nicht jedes Mal neu geladen werden */
  () => JSON.stringify(stand.value?.frage?.bild ?? null),
  async () => {
    const bild = stand.value?.frage?.bild
    bildUrl.value = undefined
    if (!bild) return
    try {
      bildUrl.value = await quizBildAdresse(bild)
    } catch {
      /* ohne Bild weiter */
    }
  },
  { immediate: true },
)
</script>

<template>
  <section class="quiz">
    <p v-if="startFehler" class="meldung" role="alert">{{ startFehler }}</p>
    <p v-else-if="!stand && !fehler" class="warte">Live-Quiz wird geladen …</p>
    <p v-else-if="!stand" class="meldung" role="alert">{{ fehler }}</p>

    <template v-else>
      <div class="karte" :class="{ 'karte--knapp': knapp }">
        <p class="kopf">
          <span>{{ stand.thema }}</span>
          <span v-if="stand.status === 'frage' || stand.status === 'auswertung'">Frage {{ stand.nr + 1 }} von {{ stand.anzahl }}</span>
          <span v-if="stand.status !== 'lobby'" class="punkte">{{ stand.punkte }} Punkte</span>
        </p>

        <!-- Lobby -->
        <div v-if="stand.status === 'lobby'" class="mitte">
          <span class="lobby__ring" aria-hidden="true"><i /><i /><b>✓</b></span>
          <h1>Du bist dabei!</h1>
          <p class="gross">Gleich geht es los. Warte, bis die Lehrperson das Quiz beginnt.</p>
          <p class="klein">{{ stand.teilnehmerZahl }} {{ stand.teilnehmerZahl === 1 ? 'Kind ist' : 'Kinder sind' }} dabei</p>
          <TransitionGroup v-if="stand.lobbyKinder?.length" tag="ul" name="kind" class="lobby__kinder" aria-label="Kinder, die dabei sind">
            <QuizKindKachel v-for="k in stand.lobbyKinder" :key="k.name" :name="k.name" :ausruestung="k.ausruestung" :stand="k.stand" hoehe="4.4rem" kompakt />
          </TransitionGroup>
          <p class="klein">Coins am Ende: Platz 1: {{ stand.belohnung[0] }}, Platz 2: {{ stand.belohnung[1] }}, Platz 3: {{ stand.belohnung[2] }}</p>
        </div>

        <!-- Vorlauf: 3, 2, 1 -->
        <QuizVorlauf v-else-if="vorlauf" klein :sekunden="uhr.startIn.value" :kopf="`Frage ${stand.nr + 1} von ${stand.anzahl}`" fuss="Schau nach vorne!" />

        <!-- Frage -->
        <template v-else-if="(stand.status === 'frage' || stand.status === 'auswertung') && stand.frage">
          <div v-if="stand.status === 'frage'" class="zeit" role="timer" :aria-label="`Noch ${countdown} Sekunden`">
            <span class="zeit__zahl" :class="{ 'zeit__zahl--knapp': knapp }">{{ countdown }}</span>
            <span class="zeit__balken"><span class="zeit__fuell" :class="{ 'zeit__fuell--knapp': knapp }" :style="{ width: zeitBreite }" /></span>
          </div>
          <h1 class="frage"><BruchText :text="stand.frage.frage" /></h1>
          <p v-if="quizHilfeText(stand.frage) && stand.status === 'frage'" class="klein">{{ quizHilfeText(stand.frage) }}</p>
          <img v-if="bildUrl" :src="bildUrl" :alt="stand.frage.bild?.alt ?? ''" class="bild" />

          <div class="antworten">
            <button
              v-for="(a, i) in stand.frage.antworten"
              :key="i"
              type="button"
              class="antwort"
              :class="[
                `antwort--${FARBEN[i]}`,
                {
                  'antwort--gewaehlt': meine.includes(i) && stand.status === 'frage',
                  'antwort--blass': stand.status === 'frage' && stand.beantwortet && !meine.includes(i),
                  'antwort--richtig': stand.status === 'auswertung' && istRichtig(i),
                  'antwort--falsch': stand.status === 'auswertung' && meine.includes(i) && !istRichtig(i),
                  'antwort--weg': stand.status === 'auswertung' && !istRichtig(i) && !meine.includes(i),
                },
              ]"
              :disabled="stand.status !== 'frage' || stand.beantwortet || sendet"
              :aria-pressed="stand.frage.art === 'mehrfach' ? meine.includes(i) : undefined"
              @click="tippe(i)"
            >
              <span class="antwort__buchstabe">{{ BUCHSTABEN[i] }}</span>
              <span><BruchText :text="a" /></span>
            </button>
          </div>

          <button v-if="stand.status === 'frage' && stand.frage.art === 'mehrfach' && !stand.beantwortet" type="button" class="knopf" :disabled="!gewaehlt.length || sendet" @click="abschicken(gewaehlt)">Antworten</button>
          <p v-if="sendeFehler" class="meldung" role="alert">{{ sendeFehler }}</p>
          <p v-if="stand.status === 'frage' && stand.beantwortet" class="klein" role="status">Antwort abgegeben. Warte auf die anderen …</p>

          <!-- Auswertung -->
          <div v-if="stand.status === 'auswertung'" class="auswertung" :class="{ 'auswertung--richtig': stand.richtig, 'auswertung--falsch': !stand.richtig }" role="status">
            <span class="auswertung__zeichen" aria-hidden="true">{{ stand.richtig ? '✓' : stand.beantwortet ? '✕' : '–' }}</span>
            <p class="auswertung__titel">
              <template v-if="stand.richtig">Richtig! +<ZaehlZahl :wert="stand.punkteDiese ?? 0" :dauer="800" /> Punkte</template>
              <template v-else-if="stand.beantwortet">Leider falsch.</template>
              <template v-else>Keine Antwort abgegeben.</template>
            </p>
            <p>Du bist auf Platz {{ stand.rang }} von {{ stand.teilnehmerZahl }}.</p>
            <p v-if="aufstieg > 0" class="aufstieg">▲ {{ aufstieg === 1 ? '1 Platz aufgestiegen!' : `${aufstieg} Plätze aufgestiegen!` }}</p>
            <p class="klein">{{ letzte ? 'Gleich kommt das Ergebnis.' : 'Gleich kommt die nächste Frage.' }}</p>
          </div>

          <!-- Erklärung: erscheint, sobald die Lehrperson sie zeigt -->
          <div v-if="stand.status === 'auswertung' && stand.erklaerung" class="erklaerung">
            <ErklaerungsKarten :key="stand.nr" :erklaerung="stand.erklaerung" :faktor="1" modus="zuschauer" :karte-extern="stand.erklaerungKarte" />
          </div>

          <!-- Rangliste: immer sichtbar -->
          <div v-if="bestePlatz.length" class="rang">
            <h2 class="rang__titel">Rangliste</h2>
            <ol class="beste beste--karten" aria-label="Die Besten">
              <QuizKindKachel v-for="(b, i) in bestePlatz" :key="i" :name="b.name" :ausruestung="b.ausruestung" :stand="b.stand" :platz="b.platz" :punkte="b.punkte" hoehe="4.6rem" kompakt />
              <li v-if="ichUnten" class="beste__ich"><span class="beste__platz">{{ stand.rang }}</span> Du <span class="beste__punkte">{{ stand.punkte }}</span></li>
            </ol>
          </div>
        </template>

        <!-- Ende -->
        <div v-else-if="stand.status === 'ende'" class="mitte">
          <QuizKonfetti v-if="aufPodest" :anzahl="40" />
          <h1>Das Quiz ist fertig!</h1>
          <div class="fazit" :class="{ 'fazit--podest': aufPodest }" role="status">
            <p class="fazit__platz"><span>Platz</span> <strong>{{ stand.rang }}</strong> <span>von {{ stand.teilnehmerZahl }}</span></p>
            <p class="fazit__punkte"><ZaehlZahl :wert="stand.punkte" :dauer="1200" /> Punkte</p>
            <p v-if="(stand.coinsErhalten ?? 0) > 0" class="fazit__coins">Du bekommst <ZaehlZahl :wert="stand.coinsErhalten ?? 0" :dauer="1200" /> Coins!</p>
          </div>
          <div v-if="podest.length" class="podest" aria-label="Die ersten drei Plätze">
            <div v-for="e in podest" :key="e.platz" class="podest__platz">
              <ul class="podest__kinder">
                <li v-for="k in e.kinder" :key="k.name">{{ k.name }}</li>
              </ul>
              <div class="podest__sockel" :class="`podest__sockel--${e.platz}`"><span>{{ e.platz }}</span></div>
            </div>
          </div>
          <button type="button" class="knopf" @click="router.push('/schueler')">Zur Startseite</button>
        </div>
      </div>
    </template>
  </section>
</template>

<style scoped>
.quiz {
  display: flex;
  flex-direction: column;
  gap: 16px;
  color: var(--aufg-frage-text);
}

.quiz p,
.quiz h1 {
  margin: 0;
}

.warte {
  font-size: 22px;
}

.meldung {
  padding: 12px 16px;
  border-radius: 10px;
  background: var(--aufg-falsch-1);
  color: var(--aufg-frage-text);
  font-weight: 700;
}

.karte {
  display: flex;
  flex-direction: column;
  gap: 16px;
  box-sizing: border-box;
  padding: 18px 28px 22px;
  border-radius: 12px;
  background: var(--aufg-karte);
  box-shadow: var(--aufg-buehne-schatten);
}

.kopf {
  display: flex;
  gap: 16px;
  justify-content: space-between;
  font-size: 18px;
  opacity: 0.85;
}

.punkte {
  font-weight: 700;
}

.mitte {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  padding: 24px 0;
  text-align: center;
}

.mitte h1,
.frage {
  font-size: 34px;
  line-height: 1.2;
  text-wrap: pretty;
}

.gross {
  font-size: 24px;
}

.klein {
  font-size: 18px;
  opacity: 0.85;
}

.zeit {
  display: flex;
  align-items: center;
  gap: 14px;
}

.zeit__zahl {
  min-width: 2.5ch;
  font-size: 34px;
  font-weight: 700;
  text-align: right;
}

.zeit__balken {
  flex: 1;
  height: 14px;
  border-radius: 7px;
  background: rgba(255, 255, 255, 0.15);
  overflow: hidden;
}

.zeit__fuell {
  display: block;
  height: 100%;
  background: var(--aufg-antwort-a-1);
  transition: width 1.5s linear;
}

.bild {
  align-self: center;
  max-width: 100%;
  max-height: 260px;
  padding: 8px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.95);
  object-fit: contain;
}

.antworten {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

.antwort {
  --a1: var(--aufg-antwort-a-1);
  --a2: var(--aufg-antwort-a-2);
  --kante: var(--aufg-antwort-a-kante);
  --bu: var(--aufg-antwort-a-buchstabe);
  display: flex;
  align-items: center;
  gap: 16px;
  min-height: 84px;
  box-sizing: border-box;
  padding: 10px 20px;
  border: 0;
  border-radius: 12px;
  background: linear-gradient(180deg, var(--a1), var(--a2));
  box-shadow: 0 4px 0 var(--kante);
  color: var(--aufg-frage-text);
  font: inherit;
  font-size: 24px;
  font-weight: 700;
  text-align: left;
  cursor: pointer;
  overflow-wrap: anywhere;
}

.antwort--b { --a1: var(--aufg-antwort-b-1); --a2: var(--aufg-antwort-b-2); --kante: var(--aufg-antwort-b-kante); --bu: var(--aufg-antwort-b-buchstabe); }
.antwort--c { --a1: var(--aufg-antwort-c-1); --a2: var(--aufg-antwort-c-2); --kante: var(--aufg-antwort-c-kante); --bu: var(--aufg-antwort-c-buchstabe); }
.antwort--d { --a1: var(--aufg-antwort-d-1); --a2: var(--aufg-antwort-d-2); --kante: var(--aufg-antwort-d-kante); --bu: var(--aufg-antwort-d-buchstabe); }
.antwort--e { --a1: var(--aufg-antwort-e-1); --a2: var(--aufg-antwort-e-2); --kante: var(--aufg-antwort-e-kante); --bu: var(--aufg-antwort-e-buchstabe); }
.antwort--f { --a1: var(--aufg-antwort-f-1); --a2: var(--aufg-antwort-f-2); --kante: var(--aufg-antwort-f-kante); --bu: var(--aufg-antwort-f-buchstabe); }

.antwort:disabled {
  cursor: default;
}

.antwort:not(:disabled):hover {
  filter: brightness(1.05);
}

.antwort:focus-visible {
  outline: 4px solid var(--aufg-frage-text);
  outline-offset: 3px;
}

.antwort--gewaehlt {
  outline: 5px solid var(--aufg-frage-text);
  outline-offset: 3px;
}

.antwort--blass,
.antwort--weg {
  opacity: 0.35;
}

.antwort--richtig {
  box-shadow: none;
  outline: 5px solid var(--aufg-richtig-ring);
  outline-offset: 3px;
}

.antwort--falsch {
  box-shadow: none;
  outline: 5px solid var(--aufg-falsch-ring);
  outline-offset: 3px;
}

.antwort__buchstabe {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 46px;
  height: 46px;
  border-radius: 11px;
  background: var(--aufg-buchstabe-flaeche);
  color: var(--bu);
  font-size: 24px;
}

.knopf {
  align-self: center;
  width: 260px;
  height: 66px;
  border: 0;
  border-radius: 12px;
  background: var(--aufg-knopf-flaeche);
  box-shadow: var(--aufg-knopf-schatten);
  color: var(--aufg-knopf-text);
  font: inherit;
  font-size: 23px;
  font-weight: 700;
  cursor: pointer;
}

.knopf:disabled {
  opacity: 0.4;
  cursor: not-allowed;
  box-shadow: none;
}

.auswertung {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 14px 18px;
  border-radius: 12px;
  border: 3px solid var(--aufg-falsch-rand);
  font-size: 20px;
}

.auswertung--richtig {
  border-color: var(--aufg-richtig-rand);
}

.auswertung__titel {
  font-size: 26px;
  font-weight: 700;
}

.beste {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 280px;
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: 22px;
}

.beste li {
  display: flex;
  gap: 14px;
}

.beste__platz {
  min-width: 2ch;
  font-weight: 700;
  opacity: 0.8;
}

.beste__punkte {
  margin-left: auto;
  font-weight: 700;
}

.beste__ich {
  padding-top: 8px;
  border-top: 2px solid currentColor;
  font-weight: 700;
}

.rang {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-top: 12px;
  border-top: 2px solid var(--farbe-rand);
}

.rang__titel {
  margin: 0;
  font-size: 18px;
}

.rang .beste {
  min-width: 0;
  font-size: 18px;
}

.erklaerung {
  width: 100%;
}

.aufstieg {
  align-self: flex-start;
  padding: 4px 14px;
  border-radius: var(--radius-rund);
  background: var(--aufg-richtig-rand);
  color: var(--farbe-seite);
  font-weight: 700;
  animation: quiz-pop 0.6s cubic-bezier(0.2, 1.4, 0.4, 1) 0.4s both;
}

.auswertung {
  animation: quiz-pop 0.5s cubic-bezier(0.2, 1.3, 0.4, 1) both;
}

.fazit {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  width: 100%;
  padding: 20px 16px;
  border-radius: 16px;
  border: 3px solid var(--aufg-frage-text);
  animation: quiz-pop 0.7s cubic-bezier(0.2, 1.3, 0.4, 1) both;
}

.fazit--podest {
  border-color: var(--farbe-warn);
}

.fazit__platz {
  display: flex;
  align-items: baseline;
  gap: 10px;
  font-size: 22px;
}

.fazit__platz strong {
  font-size: 72px;
  line-height: 1;
}

.fazit__punkte {
  font-size: 26px;
  font-weight: 700;
}

.fazit__coins {
  padding: 6px 18px;
  border-radius: var(--radius-rund);
  background: var(--farbe-warn);
  color: var(--farbe-seite);
  font-size: 24px;
  font-weight: 700;
}

@keyframes quiz-pop {
  from { opacity: 0; transform: scale(0.85) translateY(10px); }
}

@media (prefers-reduced-motion: reduce) {
  .aufstieg, .auswertung, .fazit { animation: none; }
}

.coins {
  padding: 8px 18px;
  border-radius: var(--radius-rund);
  background: var(--farbe-warn);
  color: var(--farbe-seite);
  font-size: 24px;
  font-weight: 700;
}

.podest {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: 10px;
  width: 100%;
}

.podest__platz {
  display: flex;
  flex: 1 1 0;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  max-width: 150px;
}

.podest__kinder {
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: 18px;
  font-weight: 700;
}

.podest__sockel {
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  width: 100%;
  border-radius: 10px 10px 0 0;
  color: var(--farbe-seite);
  font-size: 28px;
  font-weight: 700;
}

.podest__sockel--1 { height: var(--quiz-podest-1); background: var(--rang-3); }
.podest__sockel--2 { height: var(--quiz-podest-2); background: var(--rang-2); }
.podest__sockel--3 { height: var(--quiz-podest-3); background: var(--rang-1); }

@media (max-width: 700px) {
  .antworten {
    grid-template-columns: 1fr;
  }

  .karte {
    padding: 14px 16px 18px;
  }

  .frage,
  .mitte h1 {
    font-size: 26px;
  }
}

/* ---------- Feinschliff wie an der Tafel (Aufbau und Farben bleiben wie im Solo-Modus) ---------- */
.quiz { position: relative; }
.karte { position: relative; animation: quiz-rein 0.5s cubic-bezier(0.2, 0.9, 0.3, 1) both; box-shadow: var(--aufg-buehne-schatten), inset 0 0 0 1px rgba(255, 255, 255, 0.1); }
.karte--knapp { animation: quiz-rein 0.5s cubic-bezier(0.2, 0.9, 0.3, 1) both, quiz-knapp 1s ease-in-out infinite; }
@keyframes quiz-rein { from { opacity: 0; transform: translateY(14px); } }
@keyframes quiz-knapp { 0%, 100% { box-shadow: var(--aufg-buehne-schatten), inset 0 0 0 1px rgba(255, 255, 255, 0.1); } 50% { box-shadow: var(--aufg-buehne-schatten), inset 0 0 0 3px var(--aufg-falsch-rand), 0 0 28px var(--aufg-falsch-rand); } }

.zeit__zahl { transition: color 0.3s; }
.zeit__zahl--knapp { color: var(--aufg-falsch-rand); }
.zeit__balken { height: 16px; border-radius: 8px; }
.zeit__fuell { border-radius: inherit; box-shadow: 0 0 14px var(--aufg-antwort-a-1); transition: width 0.3s linear, background 0.4s, box-shadow 0.4s; }
.zeit__fuell--knapp { background: var(--aufg-falsch-rand); box-shadow: 0 0 14px var(--aufg-falsch-rand); }

.antwort { box-shadow: 0 4px 0 var(--kante), inset 0 2px 0 rgba(255, 255, 255, 0.35); transition: transform 0.12s, opacity 0.5s, box-shadow 0.12s; animation: quiz-antwort 0.45s cubic-bezier(0.2, 1.3, 0.4, 1) both; }
.antwort:nth-child(2) { animation-delay: 60ms; }
.antwort:nth-child(3) { animation-delay: 120ms; }
.antwort:nth-child(4) { animation-delay: 180ms; }
@keyframes quiz-antwort { from { opacity: 0; transform: translateY(12px) scale(0.95); } }
.antwort:not(:disabled):active { transform: translateY(3px); box-shadow: 0 1px 0 var(--kante), inset 0 2px 0 rgba(255, 255, 255, 0.35); }
.antwort--gewaehlt { transform: scale(1.02); box-shadow: 0 4px 0 var(--kante), 0 0 26px var(--a1); }
.antwort--richtig { animation: quiz-richtig 1s ease-out both; box-shadow: 0 0 24px var(--aufg-richtig-ring); }
@keyframes quiz-richtig { 35% { transform: scale(1.03); } }
.antwort--falsch { box-shadow: 0 0 18px var(--aufg-falsch-ring); }

.auswertung { position: relative; flex-direction: row; flex-wrap: wrap; align-items: center; column-gap: 16px; padding: 16px 18px; background: rgba(255, 255, 255, 0.06); animation: quiz-pop 0.55s cubic-bezier(0.2, 1.3, 0.4, 1) both; }
.auswertung--richtig { box-shadow: 0 0 34px rgba(80, 220, 130, 0.25); }
.auswertung__zeichen { flex: none; display: grid; place-items: center; width: 64px; height: 64px; border-radius: 50%; background: var(--aufg-falsch-rand); color: var(--farbe-seite); font-size: 36px; font-weight: 800; animation: quiz-pop 0.7s cubic-bezier(0.2, 1.6, 0.4, 1) 0.15s both; }
.auswertung--richtig .auswertung__zeichen { background: var(--aufg-richtig-rand); }
.auswertung > p { flex: 1 1 60%; }
.auswertung > p:not(.auswertung__titel) { flex-basis: 100%; }
@keyframes quiz-pop { from { opacity: 0; transform: scale(0.8); } }

.beste li { padding: 10px 14px; border-radius: 12px; background: rgba(255, 255, 255, 0.07); box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.08); }
.beste__platz { display: inline-grid; place-items: center; width: 30px; height: 30px; border-radius: 50%; background: rgba(255, 255, 255, 0.12); }
.beste--1 .beste__platz, .beste--2 .beste__platz, .beste--3 .beste__platz { color: var(--farbe-seite); }
.beste--1 .beste__platz { background: linear-gradient(180deg, #ffe27a, #d99a14); }
.beste--2 .beste__platz { background: linear-gradient(180deg, #f2f5fa, #98a3b5); }
.beste--3 .beste__platz { background: linear-gradient(180deg, #f0b27a, #b06a2c); }

.lobby__ring { position: relative; display: grid; place-items: center; width: 100px; height: 100px; }
.lobby__ring b { display: grid; place-items: center; width: 76px; height: 76px; border-radius: 50%; background: linear-gradient(160deg, var(--aufg-richtig-rand), var(--aufg-antwort-a-1)); color: var(--farbe-seite); font-size: 42px; box-shadow: 0 0 26px var(--aufg-richtig-rand); }
.lobby__ring i { position: absolute; inset: 0; border-radius: 50%; border: 3px solid var(--aufg-richtig-rand); animation: quiz-welle 2.4s ease-out infinite; }
.lobby__ring i:nth-child(2) { animation-delay: 1.2s; }
@keyframes quiz-welle { from { transform: scale(0.75); opacity: 0.9; } to { transform: scale(1.7); opacity: 0; } }

.lobby__kinder { display: grid; grid-template-columns: 1fr; gap: 8px; width: 100%; margin: 4px 0 0; padding: 0; list-style: none; }
@media (min-width: 560px) { .lobby__kinder { grid-template-columns: 1fr 1fr; } }
.kind-enter-active { transition: transform 0.45s cubic-bezier(0.2, 1.4, 0.4, 1), opacity 0.3s; }
.kind-enter-from { opacity: 0; transform: translateY(14px) scale(0.7); }
.beste--karten { gap: 8px; }
.beste--karten .beste__ich { padding: 10px 14px; }

.kopf > span { white-space: nowrap; }
.kopf > span:first-child { min-width: 0; overflow: hidden; text-overflow: ellipsis; }

@media (prefers-reduced-motion: reduce) {
  .karte, .karte--knapp, .antwort, .antwort--richtig, .auswertung, .auswertung__zeichen, .lobby__ring i { animation: none; }
}
</style>
