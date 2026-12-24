<script setup lang="ts">
import { tausender } from '../api/zahlAnzeige'
/* Live-Quiz auf dem Gerät des Kindes: mitmachen, antworten, Auswertung, Rangliste */
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import BruchText from '../components/schueler/BruchText.vue'
import QuizKindKachel from '../components/schueler/QuizKindKachel.vue'
import MuenzeSymbol from '../components/schueler/MuenzeSymbol.vue'
import FigurPlatzhalter from '../components/schueler/FigurPlatzhalter.vue'
import { figurKarten } from '../assets/design'
import QuizVorlauf from '../components/schueler/QuizVorlauf.vue'
import QuizKonfetti from '../components/schueler/QuizKonfetti.vue'
import ZaehlZahl from '../components/schueler/ZaehlZahl.vue'
import ErklaerungsKarten from '../components/schueler/ErklaerungsKarten.vue'
import { useAbfrage } from '../composables/abfrage'
import { useQuizAufgabe } from '../composables/quizAufgabe'
import QuizAufgabe from '../components/schueler/QuizAufgabe.vue'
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
  type QuizAbgabe,
  type QuizAnsicht,
  duellFigur,
} from '../api'
import { emoteTeile } from '../emotes/teile'
import EmoteLeiste from '../components/schueler/EmoteLeiste.vue'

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
/* Punkte und Rangliste bleiben während der ganzen Frage stehen. Sonst verraten sie, ob die eigene Antwort stimmt und wer schon richtig geantwortet hat. */
const punkteStand = ref<{ punkte: number; rang: number; beste: NonNullable<typeof stand.value>['beste'] } | null>(null)
watch(stand, (s) => {
  if (s && !(s.status === 'frage' && punkteStand.value)) punkteStand.value = { punkte: s.punkte, rang: s.rang, beste: s.beste }
}, { immediate: true, flush: 'sync' })
const bestePlatz = computed(() => {
  const liste = punkteStand.value?.beste ?? []
  return liste.map((b) => ({ ...b, platz: 1 + liste.filter((x) => x.punkte > b.punkte).length }))
})
const ichUnten = computed(() => !!punkteStand.value && punkteStand.value.rang > (punkteStand.value.beste?.length ?? 0))
const podest = computed(() => {
  const liste = stand.value?.podest ?? []
  return [2, 1, 3]
    .map((platz) => ({ platz, kinder: liste.filter((p) => p.platz === platz), coins: liste.find((p) => p.platz === platz)?.coins ?? 0 }))
    .filter((e) => e.kinder.length > 0)
})

/** Die Spielerkarte eines Kindes auf dem Podest. Die Ausrüstung kommt aus der Rangliste. */
function figurVon(name: string) {
  const figur = duellFigur(stand.value?.beste?.find((b) => b.name === name)?.ausruestung)
  return figur ? figurKarten[figur] : undefined
}

/* Platz vor der aktuellen Frage: so sieht das Kind in der Auswertung, ob es aufgestiegen ist */
const rangVorFrage = ref<number | null>(null)
watch(
  () => [stand.value?.status, punkteStand.value?.rang] as const,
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

async function abschicken(antwort: number | number[] | boolean) {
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
  if (stand.value?.beantwortet && a !== null && a !== undefined && typeof a !== 'boolean') return Array.isArray(a) ? a : [a]
  return gewaehlt.value
})
const istRichtig = (i: number) => stand.value?.frage?.richtig?.includes(i) ?? false

const uhr = useQuizUhr(stand)
const vorlauf = computed(() => stand.value?.status === 'frage' && uhr.startIn.value > 0)
const countdown = computed(() => restSekunden(uhr.rest.value))
const zeitBreite = computed(() => `${Math.round(zeitAnteil(uhr.rest.value, stand.value?.sekunden ?? 1) * 100)}%`)
/* Letzte 5 Sekunden: Zahl und Balken werden rot */
const knapp = computed(() => stand.value?.status === 'frage' && !vorlauf.value && uhr.rest.value !== null && uhr.rest.value <= 5)

/* ---------- Echte Aufgabe wie bei Sidequests ---------- */
const echte = useQuizAufgabe(quizId, stand)
const aufgabenFeld = ref<{ zeitUm: () => void } | null>(null)
const meineAbgabe = ref<{ nr: number; abgabe: QuizAbgabe } | null>(null)
const zeitVorbei = ref(false)
const abgegeben = computed(() => !!stand.value && (stand.value.beantwortet || meineAbgabe.value?.nr === stand.value.nr))
const ansicht = computed<QuizAnsicht | null>(() => {
  const s = stand.value
  if (!s || echte.value?.nr !== s.nr) return null
  const a = echte.value.aufgabe
  const nummer = typeof s.meineAntwort === 'number' ? s.meineAntwort : undefined
  if (s.status === 'auswertung') {
    /* Bei Auswahl steht die Lösung für Kinder erst jetzt fest */
    const richtig = s.frage?.richtig?.[0] ?? a.richtig
    return { aufgabe: { ...a, richtig }, modus: 'loesung', gewaehlt: nummer }
  }
  /* Eben abgegeben: die Aufgabe bleibt, wie sie ist. Nach einem Neuladen ist sie leer und gesperrt. */
  return { aufgabe: a, modus: meineAbgabe.value?.nr !== s.nr && (s.beantwortet || zeitVorbei.value) ? 'schauen' : 'frage', gewaehlt: nummer }
})
/* Falsch und keine Auswahl: Das Bild zeigt die Lösung, darunter steht, was das Kind abgegeben hat */
const meinText = computed(() => {
  const m = meineAbgabe.value
  const t = m && m.nr === stand.value?.nr && m.abgabe.antwort === false ? m.abgabe.text.trim() : ''
  return t.length <= 60 ? t : ''
})
async function aufgabeAbgeben(abgabe: QuizAbgabe) {
  if (!stand.value) return
  meineAbgabe.value = { nr: stand.value.nr, abgabe }
  /* Wackelt das Netz, nochmals versuchen, solange die Frage läuft */
  for (let i = 0; i < 4; i++) {
    await abschicken(abgabe.antwort)
    if (!sendeFehler.value || stand.value?.status !== 'frage' || stand.value.beantwortet) break
    await new Promise((ok) => setTimeout(ok, 700))
  }
  if (stand.value?.beantwortet) sendeFehler.value = ''
}
/* Zeit um: abgeben, was schon da ist */
watch(() => stand.value?.status === 'frage' && stand.value.frage?.art === 'aufgabe' && !vorlauf.value && uhr.rest.value === 0, (um) => {
  if (um && !abgegeben.value) aufgabenFeld.value?.zeitUm()
  zeitVorbei.value = um
})

const letzte = computed(() => !!stand.value && stand.value.nr + 1 >= stand.value.anzahl)

/* Bilder der Emotes schon beim Öffnen laden */
emoteTeile().catch(() => undefined)
/* Emotes: nie während der Frage und nicht, wenn die Lehrperson etwas erklärt */
const emotesOffen = computed(() => !!stand.value && stand.value.emotes && stand.value.dabei && stand.value.status !== 'frage' && !(stand.value.status === 'auswertung' && stand.value.erklaerung))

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
  <section class="quiz" :class="{ 'quiz--emotes': emotesOffen }">
    <p v-if="startFehler" class="meldung" role="alert">{{ startFehler }} <RouterLink to="/schueler">Zur Startseite</RouterLink></p>
    <p v-else-if="!stand && !fehler" class="warte">Live-Quiz wird geladen …</p>
    <p v-else-if="!stand" class="meldung" role="alert">{{ fehler }} <RouterLink to="/schueler">Zur Startseite</RouterLink></p>

    <template v-else>
      <div class="karte" :class="{ 'karte--knapp': knapp }">
        <p class="kopf">
          <span class="thema" :class="{ 'thema--frage': stand.status === 'frage' || stand.status === 'auswertung' }">{{ stand.thema }}</span>
          <span v-if="stand.status === 'frage' || stand.status === 'auswertung'">Frage {{ stand.nr + 1 }} von {{ stand.anzahl }}</span>
          <span v-if="stand.status !== 'lobby'" class="punkte">{{ tausender(punkteStand?.punkte ?? 0) }} Punkte</span>
          <RouterLink v-if="stand.status !== 'ende'" to="/schueler" class="raus">Verlassen</RouterLink>
        </p>

        <!-- Lobby -->
        <div v-if="stand.status === 'lobby'" class="mitte">
          <h1>Du bist dabei!</h1>
          <p class="gross">Gleich geht es los.</p>
          <ol class="preise" aria-label="Coins am Ende">
            <li v-for="(c, i) in stand.belohnung" :key="i"><span class="preise__platz" :class="`platz--${i + 1}`"><span class="nur-vorlesen">Platz </span>{{ i + 1 }}</span><MuenzeSymbol :size="26" />{{ tausender(c) }}<span class="nur-vorlesen"> Coins</span></li>
          </ol>
          <p class="klein">{{ stand.teilnehmerZahl }} {{ stand.teilnehmerZahl === 1 ? 'Kind ist' : 'Kinder sind' }} dabei</p>
          <TransitionGroup v-if="stand.lobbyKinder?.length" tag="ul" name="kind" class="lobby__kinder" aria-label="Kinder, die dabei sind">
            <QuizKindKachel v-for="k in stand.lobbyKinder" :key="k.name" :name="k.name" :ausruestung="k.ausruestung" :stand="k.stand" hoehe="4.4rem" kompakt />
          </TransitionGroup>
        </div>

        <!-- Vorlauf: 3, 2, 1 -->
        <QuizVorlauf v-else-if="vorlauf" klein :sekunden="uhr.startIn.value" :kopf="`Frage ${stand.nr + 1} von ${stand.anzahl}`" fuss="Schau nach vorne!" />

        <!-- Frage -->
        <template v-else-if="(stand.status === 'frage' || stand.status === 'auswertung') && stand.frage">
          <div v-if="stand.status === 'frage'" class="zeit" role="timer" :aria-label="`Noch ${countdown} Sekunden`">
            <span class="zeit__zahl" :class="{ 'zeit__zahl--knapp': knapp }">{{ countdown }}</span>
            <span class="zeit__balken"><span class="zeit__fuell" :class="{ 'zeit__fuell--knapp': knapp }" :style="{ width: zeitBreite }" /></span>
          </div>
          <template v-if="stand.frage.art === 'aufgabe'">
            <QuizAufgabe v-if="ansicht" :key="stand.nr" ref="aufgabenFeld" :quiz="ansicht" @abgabe="aufgabeAbgeben" />
            <p v-else class="warte">Die Aufgabe wird geladen …</p>
            <p v-if="stand.status === 'auswertung' && meinText" class="klein">Deine Antwort: <BruchText :text="meinText" /></p>
            <p v-else-if="stand.status === 'frage' && zeitVorbei && !abgegeben" class="klein" role="status">Die Zeit ist um.</p>
          </template>
          <template v-else>
          <h1 class="frage"><BruchText :text="stand.frage.frage" /></h1>
          <p v-if="quizHilfeText(stand.frage) && stand.status === 'frage'" class="klein">{{ quizHilfeText(stand.frage) }}</p>
          <img v-if="bildUrl" :src="bildUrl" :alt="stand.frage.bild?.alt ?? ''" class="bild" />

          <div class="antworten">
            <div
              v-for="(a, i) in stand.frage.antworten"
              :key="i"
              class="antwort-huelle"
              :class="{ 'antwort-huelle--blass': (stand.status === 'frage' && stand.beantwortet && !meine.includes(i)) || (stand.status === 'auswertung' && !istRichtig(i) && !meine.includes(i)) }"
            >
              <button
                type="button"
                class="antwort"
                :class="[
                  `antwort--${FARBEN[i]}`,
                  {
                    'antwort--gewaehlt': meine.includes(i) && stand.status === 'frage',
                    'antwort--richtig': stand.status === 'auswertung' && istRichtig(i),
                    'antwort--falsch': stand.status === 'auswertung' && meine.includes(i) && !istRichtig(i),
                  },
                ]"
                :disabled="stand.status !== 'frage' || stand.beantwortet || sendet"
                :aria-pressed="stand.frage.art === 'mehrfach' ? meine.includes(i) : undefined"
                @click="tippe(i)"
              >
                <span class="antwort__buchstabe">{{ BUCHSTABEN[i] }}</span>
                <span class="antwort__text"><BruchText :text="a" /></span>
              </button>
              <span v-if="stand.status === 'auswertung' && istRichtig(i)" class="marke marke--richtig">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7" /></svg>
              </span>
              <span v-else-if="stand.status === 'auswertung' && meine.includes(i)" class="marke marke--falsch">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
              </span>
            </div>
          </div>
          </template>

          <button v-if="stand.status === 'frage' && stand.frage.art === 'mehrfach' && !stand.beantwortet" type="button" class="knopf" :disabled="!gewaehlt.length || sendet" @click="abschicken(gewaehlt)">Antworten</button>
          <p v-if="sendeFehler" class="meldung" role="alert">{{ sendeFehler }}</p>
          <p v-if="stand.status === 'frage' && abgegeben && !sendeFehler" class="klein" role="status">Antwort abgegeben. Warte auf die anderen …</p>

          <!-- Rückmeldung: wie unten im Solo-Modus -->
          <div v-if="stand.status === 'auswertung'" class="unten">
            <div class="leiste" :class="stand.richtig ? 'leiste--richtig' : 'leiste--falsch'" role="status">
              <span class="leiste__kreis">
                <svg v-if="stand.richtig" width="29" height="29" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7" /></svg>
                <svg v-else width="29" height="29" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
              </span>
              <div class="leiste__titel">{{ stand.richtig ? 'Richtig!' : stand.beantwortet ? 'Nicht ganz' : 'Keine Antwort' }}</div>
              <div class="leiste__trenner" />
              <div class="leiste__text">Du bist auf Platz {{ stand.rang }} von {{ stand.teilnehmerZahl }}.</div>
              <div class="leiste__rechts">
                <span v-if="aufstieg > 0" :key="aufstieg" class="serienchip">
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6" /></svg>
                  {{ aufstieg }} {{ aufstieg === 1 ? 'Platz' : 'Plätze' }} höher
                </span>
                <span v-if="stand.richtig" class="coinchip">+ {{ tausender(stand.punkteDiese ?? 0) }} Punkte</span>
              </div>
            </div>
            <p class="klein">{{ letzte ? 'Gleich kommt das Ergebnis.' : 'Gleich kommt die nächste Frage.' }}</p>
          </div>

          <!-- Erklärung: erscheint, sobald die Lehrperson sie zeigt -->
          <div v-if="stand.status === 'auswertung' && stand.erklaerung" class="erklaerung erklaerung-kompakt">
            <ErklaerungsKarten :key="stand.nr" :erklaerung="stand.erklaerung" :faktor="1" modus="zuschauer" :karte-extern="stand.erklaerungKarte" />
          </div>

          <!-- Rangliste: immer sichtbar -->
          <div v-if="bestePlatz.length" class="rang">
            <h2 class="rang__titel">Rangliste</h2>
            <ol class="beste beste--karten" aria-label="Die Besten">
              <QuizKindKachel v-for="(b, i) in bestePlatz" :key="i" :name="b.name" :ausruestung="b.ausruestung" :stand="b.stand" :platz="b.platz" :punkte="b.punkte" hoehe="4.6rem" kompakt />
              <li v-if="ichUnten" class="beste__ich"><span class="beste__platz">{{ punkteStand?.rang }}</span> Du <span class="beste__punkte">{{ tausender(punkteStand?.punkte ?? 0) }}</span></li>
            </ol>
          </div>
        </template>

        <!-- Ende -->
        <div v-else-if="stand.status === 'ende'" class="mitte">
          <QuizKonfetti v-if="aufPodest" :anzahl="40" />
          <h1>{{ aufPodest ? 'Du bist auf dem Podest!' : 'Das Quiz ist fertig!' }}</h1>
          <div class="fazit" role="status">
            <span><b>{{ stand.rang }}.</b> Platz von {{ stand.teilnehmerZahl }}</span>
            <span><b><ZaehlZahl :wert="stand.punkte" :dauer="1200" /></b> Punkte</span>
            <span v-if="(stand.coinsErhalten ?? 0) > 0" class="fazit__coins"><MuenzeSymbol :size="34" /><b>+<ZaehlZahl :wert="stand.coinsErhalten ?? 0" :dauer="1200" /></b><span class="nur-vorlesen"> Coins</span></span>
          </div>
          <div v-if="podest.length" class="podest" aria-label="Die ersten drei Plätze">
            <div v-for="e in podest" :key="e.platz" class="podest__platz">
              <ul class="podest__kinder">
                <li v-for="k in e.kinder" :key="k.name">
                  <span v-if="e.kinder.length < 3" class="podest__karte"><img v-if="figurVon(k.name)" :src="figurVon(k.name)" alt="" /><FigurPlatzhalter v-else /></span>
                  <span class="podest__name">{{ k.name }}</span>
                </li>
              </ul>
              <div class="podest__sockel" :class="`podest__sockel--${e.platz}`"><span>{{ e.platz }}</span></div>
            </div>
          </div>
          <button type="button" class="knopf" @click="router.push('/schueler')">Zur Startseite</button>
        </div>
      </div>
      <EmoteLeiste v-if="emotesOffen" :quiz-id="quizId" />
    </template>
  </section>
</template>

<style scoped src="../styles/quizAntwort.css"></style>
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

.mitte h1 {
  font-size: 44px;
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












.knopf {
  align-self: center;
  width: 260px;
  height: 66px;
  border: 0;
  border-radius: var(--radius);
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


.fazit {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: center;
  gap: 6px 36px;
  font-size: 24px;
  font-weight: 600;
}

.fazit b { font-size: 40px; line-height: 1.1; }
.fazit__coins { display: inline-flex; align-items: center; gap: 8px; color: var(--aufg-gold-text); }




.podest { display: flex; align-items: flex-end; justify-content: center; gap: 14px; width: 100%; }
.podest__platz { display: flex; flex: 1 1 0; flex-direction: column; min-width: 0; max-width: 220px; }
.podest__kinder { display: flex; justify-content: center; gap: 8px; margin: 0; padding: 0 0 14px; list-style: none; }
.podest__kinder:has(li:nth-child(3)) { flex-direction: column; gap: 2px; }
.podest__kinder li { display: flex; flex-direction: column; align-items: center; gap: 10px; min-width: 0; }
.podest__karte { width: min(100%, 118px); aspect-ratio: 0.72; border-radius: var(--stein-radius); overflow: hidden; box-shadow: var(--karte-schatten); }
.podest__karte img { display: block; width: 100%; height: 100%; object-fit: cover; }
.podest__name { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 22px; font-weight: 700; }
.podest__sockel { display: grid; place-items: center; border-radius: var(--stein-radius) var(--stein-radius) 0 0; color: var(--rl-platz-text); font-size: 44px; font-weight: 800; }
.podest__sockel--1 { height: 130px; background: linear-gradient(var(--stein-winkel), var(--rl-gold-1) 0 50%, var(--rl-gold-2) 50.2%); }
.podest__sockel--2 { height: 92px; background: linear-gradient(var(--stein-winkel), var(--rl-silber-1) 0 50%, var(--rl-silber-2) 50.2%); }
.podest__sockel--3 { height: 62px; background: linear-gradient(var(--stein-winkel), var(--rl-bronze-1) 0 50%, var(--rl-bronze-2) 50.2%); }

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
.beste li { padding: 10px 14px; border-radius: 12px; background: rgba(255, 255, 255, 0.07); box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.08); }
.beste__platz { display: inline-grid; place-items: center; width: 30px; height: 30px; border-radius: 50%; background: rgba(255, 255, 255, 0.12); }
.beste--1 .beste__platz, .beste--2 .beste__platz, .beste--3 .beste__platz { color: var(--farbe-seite); }
.beste--1 .beste__platz { background: linear-gradient(180deg, #ffe27a, #d99a14); }
.beste--2 .beste__platz { background: linear-gradient(180deg, #f2f5fa, #98a3b5); }
.beste--3 .beste__platz { background: linear-gradient(180deg, #f0b27a, #b06a2c); }


.preise { display: flex; gap: 12px; margin: 0; padding: 0; list-style: none; }
.preise li { display: flex; align-items: center; gap: 8px; padding: 7px 16px 7px 7px; border-radius: var(--stein-radius); background: var(--quest-rille); font-size: 22px; font-weight: 700; }
.preise__platz { display: grid; place-items: center; width: 34px; height: 34px; border-radius: 6px; color: var(--rl-platz-text); font-size: 20px; font-weight: 800; }
.platz--1 { background: linear-gradient(var(--stein-winkel), var(--rl-gold-1) 0 50%, var(--rl-gold-2) 50.2%); }
.platz--2 { background: linear-gradient(var(--stein-winkel), var(--rl-silber-1) 0 50%, var(--rl-silber-2) 50.2%); }
.platz--3 { background: linear-gradient(var(--stein-winkel), var(--rl-bronze-1) 0 50%, var(--rl-bronze-2) 50.2%); }
.lobby__kinder { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 260px), 1fr)); gap: 10px; width: 100%; margin: 4px 0 0; padding: 0; list-style: none; }
.kind-enter-active { transition: transform 0.45s cubic-bezier(0.2, 1.4, 0.4, 1), opacity 0.3s; }
.kind-enter-from { opacity: 0; transform: translateY(14px) scale(0.7); }
.beste--karten { display: grid; grid-template-columns: 1fr 1fr; gap: 10px 16px; }
.beste--karten .beste__ich { padding: 10px 14px; }

.kopf > span { white-space: nowrap; }
.kopf > span:first-child { min-width: 0; overflow: hidden; text-overflow: ellipsis; }


/* ---------- Aussehen wie im Solo-Modus (Werte aus SchuelerAufgabePage) ---------- */
.karte { position: relative; padding: 14px 28px 18px; border-radius: 12px; background: var(--aufg-karte); box-shadow: var(--aufg-buehne-schatten); }
.frage { display: flex; align-items: center; min-height: 68px; font-size: max(26px, var(--text-aufg-frage)); font-weight: 700; line-height: 1.2; text-wrap: pretty; color: var(--aufg-frage-text); }
.antworten { display: grid; grid-template-columns: 1fr 1fr; gap: 20px 24px; margin-top: 10px; }
.antwort-huelle { position: relative; transition: opacity 0.3s; }
.antwort-huelle:last-child:nth-child(odd) { grid-column: 1 / -1; }
.antwort-huelle--blass { opacity: 0.3; }
.antwort:not(:disabled):hover { transform: translateY(-2px); filter: brightness(1.05); }
.antwort:not(:disabled):active { transform: translateY(2px); box-shadow: 0 2px 0 var(--kante); }
.antwort:disabled { cursor: default; }
.antwort:focus-visible { outline: 4px solid var(--aufg-frage-text); outline-offset: 3px; }
.antwort--gewaehlt { box-shadow: none; outline: 5px solid var(--aufg-frage-text); outline-offset: 3px; }
.antwort--richtig { animation: richtig-pop 0.5s cubic-bezier(0.2, 1.5, 0.4, 1); box-shadow: none; outline: 5px solid var(--aufg-richtig-ring); outline-offset: 3px; }
.antwort--falsch { animation: wackeln 0.45s ease-in-out; box-shadow: none; outline: 5px solid var(--aufg-falsch-ring); outline-offset: 3px; }
.antwort__text { display: inline-flex; align-items: center; }
.marke { position: absolute; right: 16px; top: 50%; transform: translateY(-50%); display: inline-flex; padding: 3px; border-radius: 50%; background: var(--aufg-frage-text); box-shadow: 0 2px 6px var(--aufg-schatten-mittel); }
.marke svg { box-sizing: content-box; padding: 9px; border-radius: 50%; color: var(--aufg-frage-text); }
.marke--richtig svg { background: linear-gradient(180deg, var(--aufg-richtig-1), var(--aufg-richtig-2)); }
.marke--falsch svg { background: linear-gradient(180deg, var(--aufg-falsch-1), var(--aufg-falsch-2)); }
@keyframes richtig-pop { 0% { transform: scale(1); } 45% { transform: scale(1.04); } 100% { transform: scale(1); } }
@keyframes wackeln { 0%, 100% { transform: translateX(0); } 20% { transform: translateX(-9px); } 40% { transform: translateX(8px); } 60% { transform: translateX(-5px); } 80% { transform: translateX(3px); } }

.unten { padding-top: 14px; display: flex; flex-direction: column; gap: 8px; }
.leiste { display: flex; align-items: center; gap: 20px; min-height: 100px; box-sizing: border-box; padding: 0 14px 0 20px; border-radius: 12px; animation: rein 0.35s ease-out; }
.leiste--richtig { background: var(--aufg-richtig-hinter); border: 2px solid var(--aufg-richtig-rand); }
.leiste--falsch { background: var(--aufg-falsch-hinter); border: 2px solid var(--aufg-falsch-rand); }
.leiste__kreis { flex: none; width: 62px; height: 62px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: var(--aufg-frage-text); }
.leiste--richtig .leiste__kreis { background: linear-gradient(180deg, var(--aufg-richtig-1), var(--aufg-richtig-2)); box-shadow: 0 4px 0 var(--aufg-richtig-kante); }
.leiste--falsch .leiste__kreis { background: linear-gradient(180deg, var(--aufg-falsch-1), var(--aufg-falsch-2)); box-shadow: 0 4px 0 var(--aufg-falsch-kante); }
.leiste__titel { flex: none; font-size: 40px; font-weight: 700; line-height: 1; white-space: nowrap; }
.leiste--richtig .leiste__titel { color: var(--aufg-richtig); }
.leiste--falsch .leiste__titel { color: var(--aufg-falsch); }
.leiste__trenner { flex: none; width: 2px; height: 44px; border-radius: 1px; background: var(--aufg-trenner); }
.leiste__text { flex: 1; min-width: 0; display: flex; align-items: center; gap: 6px; font-size: 28px; font-weight: 600; color: var(--aufg-leiste-text); }
.leiste__rechts { flex: none; display: flex; align-items: center; gap: 12px; }
.coinchip { display: inline-flex; align-items: center; gap: 10px; height: 58px; box-sizing: border-box; padding: 0 22px 0 14px; border-radius: 12px; background: var(--aufg-coin-chip); border: 1px solid var(--aufg-coin-chip-rand); font-size: 28px; font-weight: 700; color: var(--aufg-frage-text); white-space: nowrap; }
.serienchip { display: inline-flex; align-items: center; gap: 8px; height: 52px; padding: 0 18px 0 10px; border-radius: 26px; font-size: 24px; font-weight: 700; white-space: nowrap; color: var(--aufg-gold-text); background: var(--aufg-gold-hinter); border: 1.5px solid var(--aufg-gold-rand); animation: serie-pop 0.5s ease-out; }
@keyframes serie-pop { 0% { transform: scale(0.5); opacity: 0; } 60% { transform: scale(1.12); opacity: 1; } 100% { transform: scale(1); } }
@keyframes rein { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }

@media (max-width: 760px) {
  .lobby__kinder { grid-template-columns: 1fr 1fr; gap: 8px; }
  .beste--karten { grid-template-columns: 1fr; gap: 8px; }
  .preise { gap: 6px; }
  .preise li { gap: 5px; padding: 5px 9px 5px 5px; font-size: 18px; }
  .fazit { gap: 4px 20px; font-size: 19px; }
  .fazit b { font-size: 30px; }
  .podest { gap: 8px; }
  .podest__name { font-size: 18px; }
  .karte { padding: 14px 14px 16px; }
  .frage { font-size: max(20px, 28px); min-height: 0; margin-bottom: 6px; }
  .antworten { grid-template-columns: 1fr; gap: 12px; margin-top: 8px; }
  .antwort { height: 64px; padding: 0 14px; gap: 12px; font-size: 24px; }
  .antwort__buchstabe { width: 40px; height: 40px; font-size: 21px; }
  .marke { right: 10px; }
  .marke svg { padding: 6px; width: 20px; height: 20px; }
  .antwort--richtig, .antwort--falsch { outline-width: 4px; outline-offset: 2px; }
  .leiste { flex-wrap: wrap; gap: 10px; min-height: 0; padding: 12px; background-clip: padding-box; }
  .leiste--richtig, .leiste--falsch { background-color: var(--aufg-leiste-grund); }
  .leiste__kreis { width: 40px; height: 40px; }
  .leiste__kreis svg { width: 24px; height: 24px; }
  .leiste__titel { font-size: 25px; flex: 1; }
  .leiste__trenner { display: none; }
  .leiste__text { order: 3; flex: 1 1 100%; font-size: 22px; }
  .leiste__rechts { display: contents; }
  .leiste .serienchip { order: 2; height: 48px; font-size: 20px; padding: 0 14px 0 8px; }
  .leiste .coinchip { order: 2; height: 42px; font-size: 18px; padding: 0 10px; }
}

/* ---------- Ganzer Bildschirm ---------- */
.quiz { flex: 1; }
.quiz > .warte, .quiz > .meldung { margin: 24px; }
.meldung a { color: inherit; }
.karte { flex: 1; padding: 22px 48px 26px; border-radius: 0; box-shadow: none; }
/* Platz, damit die Emotes unten nichts verdecken */
.quiz--emotes .karte { padding-bottom: 112px; }
.kopf { align-items: center; }
.raus { flex: none; padding: 9px 16px; border-radius: var(--stein-radius); background: var(--quest-rille); color: inherit; font-size: 17px; font-weight: 700; text-decoration: none; }
.mitte { flex: 1; justify-content: center; gap: 20px; }
@media (min-width: 761px) {
  .antworten { flex: 1; grid-auto-rows: minmax(84px, 1fr); max-height: 380px; }
  .antwort { height: 100%; }
  .unten { padding-top: 6px; }
  .leiste { min-height: 82px; }
}
@media (max-width: 760px) {
  .karte { padding: calc(12px + env(safe-area-inset-top)) 16px 16px; }
  .kopf { gap: 10px; font-size: 16px; }
  .raus { padding: 8px 11px; font-size: 15px; }
  /* Neben Frage, Punkten und «Verlassen» hat das Thema keinen Platz */
  .thema--frage { display: none; }
}
</style>
