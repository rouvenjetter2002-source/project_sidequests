<script setup lang="ts">
/* Neuer Lehrer-Hub: Live-Quiz. Starten, Lobby, Fragen, Auswertung, Rangliste. Die Kinder machen auf ihrem Gerät mit. */
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppButton from '../components/ui/AppButton.vue'
import AppPillGroup from '../components/ui/AppPillGroup.vue'
import AppIcon from '../icons/AppIcon.vue'
import BruchText from '../components/schueler/BruchText.vue'
import { useAbfrage } from '../composables/abfrage'
import {
  grundkursFragen,
  hubEigeneGrundkursThemen,
  type GrundkursId,
  GRUNDKURSE,
  hubKlassenLaden,
  hubKurseLaden,
  hubThemenLaden,
  nachPunkten,
  QUIZ_ABFRAGE_MS,
  QUIZ_ANZAHL,
  QUIZ_SEKUNDEN,
  quizBeenden,
  quizBelohnungSetzen,
  quizBildAdresse,
  quizErklaerungenSetzen,
  quizGrundkursThemen,
  quizHilfeText,
  quizLehrerStand,
  quizStarten,
  quizStartenMitFragen,
  quizWeiter,
  restSekunden,
  zeitAnteil,
  type HubKlasse,
  type HubKurs,
  type Erklaerung,
  type HubThema,
} from '../api'

const route = useRoute()
const router = useRouter()
const BUCHSTABEN = ['A', 'B', 'C', 'D', 'E', 'F']

/* ---------- Quiz vorbereiten ---------- */
const klassen = ref<HubKlasse[]>([])
const kurse = ref<HubKurs[]>([])
const themen = ref<HubThema[]>([])
const klasseId = ref('')
const kursId = ref('')
const themaId = ref('')
/* Woher kommen die Fragen: aus eigenen Kursen oder aus den normalen Aufgaben der Grundkurse */
const quelle = ref<'eigen' | 'grund'>('eigen')
const quelleOptionen = [
  { id: 'eigen', label: 'Meine eigenen Kurse' },
  { id: 'grund', label: 'Grundkurse (Mathe, Deutsch, …)' },
]
const fachId = ref<string>(GRUNDKURSE[0].id)
const grundThemen = ref<{ id: string; name: string; anzahl: number; eigen?: boolean }[]>([])
const grundThemaId = ref('')
const stufe = ref('alle')
const stufenOptionen = [{ id: 'alle', label: 'Alle Stufen' }, ...[1, 2, 3, 4, 5, 6, 7].map((n) => ({ id: String(n), label: `Stufe ${n}` }))]
const anzahl = ref('10')
/* Coins für Platz 1, 2 und 3 */
const COINS_WAHL = [0, 5, 10, 15, 20, 30, 50].map((n) => ({ id: String(n), label: String(n) }))
const coins1 = ref('20')
const coins2 = ref('10')
const coins3 = ref('5')
const belohnungText = computed(() => `Platz 1: ${coins1.value}, Platz 2: ${coins2.value}, Platz 3: ${coins3.value} Coins`)
const sekunden = ref('20')
const ladeFehler = ref('')
const startFehler = ref('')
const startetGerade = ref(false)

const anzahlOptionen = QUIZ_ANZAHL.map((n) => ({ id: String(n), label: `${n} Fragen` }))
const sekundenOptionen = QUIZ_SEKUNDEN.map((n) => ({ id: String(n), label: `${n} s` }))
const themaMitAufgaben = computed(() => themen.value.filter((t) => t.anzahlAufgaben > 0))

onMounted(async () => {
  try {
    ;[klassen.value, kurse.value] = await Promise.all([hubKlassenLaden(), hubKurseLaden()])
    klasseId.value = klassen.value[0]?.id ?? ''
    kursId.value = kurse.value[0]?.id ?? ''
  } catch (e) {
    ladeFehler.value = e instanceof Error ? e.message : 'Das hat nicht geklappt.'
  }
})

watch(kursId, async (id) => {
  themen.value = []
  themaId.value = ''
  if (!id) return
  try {
    themen.value = await hubThemenLaden(id)
    themaId.value = themen.value.find((t) => t.anzahlAufgaben > 0)?.id ?? ''
  } catch (e) {
    ladeFehler.value = e instanceof Error ? e.message : 'Das hat nicht geklappt.'
  }
})

watch(
  [quelle, fachId],
  async () => {
    if (quelle.value !== 'grund') return
    grundThemen.value = []
    grundThemaId.value = ''
    try {
      const normale = await quizGrundkursThemen(fachId.value)
      /* Eigene Themen der Lehrperson in diesem Grundkurs */
      const eigene = (await hubEigeneGrundkursThemen(fachId.value as GrundkursId).catch(() => []))
        .filter((t) => t.anzahlAufgaben > 0)
        .map((t) => ({ id: t.id, name: `${t.name} (eigenes Thema)`, anzahl: t.anzahlAufgaben, eigen: true }))
      grundThemen.value = [...normale, ...eigene]
      grundThemaId.value = grundThemen.value[0]?.id ?? ''
    } catch (e) {
      ladeFehler.value = e instanceof Error ? e.message : 'Das hat nicht geklappt.'
    }
  },
  { immediate: true },
)

/* Ablauf in Schritten: Thema → (Stufe) → Fragen und Zeit → Belohnung → Start. Bei eigenen Kursen gibt es keinen Stufen-Schritt. */
const schrittNamen = computed(() => (quelle.value === 'grund' ? ['Thema', 'Stufe', 'Fragen und Zeit', 'Belohnung', 'Start'] : ['Thema', 'Fragen und Zeit', 'Belohnung', 'Start']))
const schritt = ref(0)
const aktuellerSchritt = computed(() => schrittNamen.value[Math.min(schritt.value, schrittNamen.value.length - 1)])
const naechster = () => (schritt.value = Math.min(schritt.value + 1, schrittNamen.value.length - 1))
const zurueck = () => (schritt.value = Math.max(schritt.value - 1, 0))
const klasseName = computed(() => klassen.value.find((k) => k.id === klasseId.value)?.name ?? '')
const themaName = computed(() =>
  quelle.value === 'eigen'
    ? (themaMitAufgaben.value.find((t) => t.id === themaId.value)?.name ?? '')
    : `${GRUNDKURSE.find((g) => g.id === fachId.value)?.name ?? ''}: ${grundThemen.value.find((t) => t.id === grundThemaId.value)?.name ?? ''}`,
)
const stufeText = computed(() => (stufe.value === 'alle' ? 'Alle Stufen' : `Stufe ${stufe.value}`))

const kannStarten = computed(() => !!klasseId.value && (quelle.value === 'eigen' ? !!themaId.value : !!grundThemaId.value))

/* ---------- Laufendes Quiz (steht in der Adresse, damit Neuladen es nicht verliert) ---------- */
const quizId = computed(() => (typeof route.query.quiz === 'string' ? route.query.quiz : ''))

const { stand, fehler: abfrageFehler, jetzt } = useAbfrage(async () => {
  if (!quizId.value) return null
  return quizLehrerStand(quizId.value)
}, QUIZ_ABFRAGE_MS)

watch(quizId, () => {
  stand.value = null
  jetzt()
})

/* Gibt es das Quiz nicht mehr, zurück zum Start */
watch(abfrageFehler, (f) => {
  if (f.includes('nicht mehr')) router.replace({ query: {} })
})

async function starten() {
  if (startetGerade.value || !kannStarten.value) return
  startetGerade.value = true
  startFehler.value = ''
  try {
    let id: string
    let erklaerungen: (Erklaerung | null)[] = []
    const gewaehlt = grundThemen.value.find((t) => t.id === grundThemaId.value)
    if (quelle.value === 'eigen' || gewaehlt?.eigen) {
      id = await quizStarten(klasseId.value, quelle.value === 'eigen' ? themaId.value : grundThemaId.value, Number(anzahl.value), Number(sekunden.value))
    } else {
      const fragen = grundkursFragen(grundThemaId.value, Number(anzahl.value), stufe.value === 'alle' ? null : Number(stufe.value))
      if (fragen.length === 0) throw new Error('Für diese Stufe gibt es in diesem Thema keine passenden Aufgaben. Wähle «Alle Stufen» oder eine andere Stufe.')
      const fach = GRUNDKURSE.find((g) => g.id === fachId.value)?.name ?? ''
      const thema = grundThemen.value.find((t) => t.id === grundThemaId.value)?.name ?? ''
      erklaerungen = fragen.map((f) => f.erklaerung)
      id = await quizStartenMitFragen(
        klasseId.value,
        `${fach}: ${thema}`.slice(0, 60),
        Number(sekunden.value),
        fragen.map(({ erklaerung: _e, ...frage }) => frage),
      )
    }
    await quizBelohnungSetzen(id, [Number(coins1.value), Number(coins2.value), Number(coins3.value)])
    /* Fehlt eine Erklärung oder klappt das Speichern nicht, läuft das Quiz trotzdem */
    if (erklaerungen.some((e) => e)) await quizErklaerungenSetzen(id, erklaerungen).catch(() => undefined)
    await router.push({ query: { quiz: id } })
  } catch (e) {
    startFehler.value = e instanceof Error ? e.message : 'Das hat nicht geklappt.'
  } finally {
    startetGerade.value = false
  }
}

const weiterLaeuft = ref(false)
const steuerFehler = ref('')

async function weiter() {
  if (weiterLaeuft.value || !quizId.value) return
  weiterLaeuft.value = true
  steuerFehler.value = ''
  try {
    await quizWeiter(quizId.value)
    await jetzt()
  } catch (e) {
    steuerFehler.value = e instanceof Error ? e.message : 'Das hat nicht geklappt.'
  } finally {
    weiterLaeuft.value = false
  }
}

async function beenden() {
  if (!quizId.value) return
  try {
    await quizBeenden(quizId.value)
  } finally {
    router.replace({ query: {} })
  }
}

function neuesQuiz() {
  router.replace({ query: {} })
}

/* ---------- Anzeige ---------- */
const rangliste = computed(() => nachPunkten(stand.value?.teilnehmer ?? []))
const hatGeantwortet = computed(() => rangliste.value.filter((t) => t.beantwortet).length)
const countdown = computed(() => restSekunden(stand.value?.rest ?? null))
const zeitBreite = computed(() => `${Math.round(zeitAnteil(stand.value?.rest ?? null, stand.value?.sekunden ?? 1) * 100)}%`)
const letzte = computed(() => !!stand.value && stand.value.nr + 1 >= stand.value.anzahl)
const weiterText = computed(() => {
  const s = stand.value
  if (!s) return ''
  if (s.status === 'lobby') return 'Quiz beginnen'
  if (s.status === 'frage') return 'Frage beenden'
  return letzte.value ? 'Zum Ergebnis' : 'Nächste Frage'
})
const wieViele = (i: number) => stand.value?.verteilung?.[String(i)] ?? 0
const istRichtig = (i: number) => stand.value?.frage?.richtig?.includes(i) ?? false

/* Bild der Frage (nur die Adresse, das Bild lädt der Browser) */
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
    <!-- Vorbereiten -->
    <template v-if="!quizId">
      <h1>Live-Quiz</h1>

      <p v-if="ladeFehler" class="fehler" role="alert"><AppIcon name="warnung" :size="18" /> {{ ladeFehler }}</p>
      <p v-else-if="klassen.length === 0" class="leise">Du hast noch keine Klasse. Erstelle zuerst unter «Klassen» eine Klasse mit Kindern.</p>

      <form v-else class="formular" @submit.prevent="starten">
        <ol class="schritte" aria-label="Schritte">
          <li v-for="(n, i) in schrittNamen" :key="n" class="schritte__punkt" :class="{ 'schritte__punkt--aktiv': i === schritt, 'schritte__punkt--fertig': i < schritt }" :aria-current="i === schritt ? 'step' : undefined">
            <span class="schritte__nr">{{ i + 1 }}</span>
            <span class="schritte__name">{{ n }}</span>
          </li>
        </ol>

        <!-- 1. Klasse und Thema -->
        <div v-if="aktuellerSchritt === 'Thema'" class="schritt">
          <h2>Welches Thema?</h2>
          <label class="feld">
            <span class="feld__name">Klasse</span>
            <select v-model="klasseId" class="auswahl">
              <option v-for="k in klassen" :key="k.id" :value="k.id">{{ k.name }}</option>
            </select>
          </label>
          <AppPillGroup v-model="quelle" :optionen="quelleOptionen" label="Woher kommen die Fragen?" />
          <template v-if="quelle === 'eigen'">
            <p v-if="kurse.length === 0" class="leise">Du hast noch keinen eigenen Kurs. Wähle «Grundkurse» oder erstelle unter «Kurse» einen eigenen Kurs.</p>
            <template v-else>
              <label class="feld">
                <span class="feld__name">Kurs</span>
                <select v-model="kursId" class="auswahl">
                  <option v-for="k in kurse" :key="k.id" :value="k.id">{{ k.name }}</option>
                </select>
              </label>
              <label class="feld">
                <span class="feld__name">Thema</span>
                <select v-model="themaId" class="auswahl" :disabled="themaMitAufgaben.length === 0">
                  <option v-for="t in themaMitAufgaben" :key="t.id" :value="t.id">{{ t.name }} ({{ t.anzahlAufgaben }} Aufgaben)</option>
                </select>
                <span v-if="themen.length && themaMitAufgaben.length === 0" class="leise klein">In diesem Kurs gibt es noch keine Aufgaben.</span>
              </label>
            </template>
          </template>
          <template v-else>
            <label class="feld">
              <span class="feld__name">Kurs</span>
              <select v-model="fachId" class="auswahl">
                <option v-for="g in GRUNDKURSE" :key="g.id" :value="g.id">{{ g.name }}</option>
              </select>
            </label>
            <label class="feld">
              <span class="feld__name">Thema</span>
              <select v-model="grundThemaId" class="auswahl" :disabled="grundThemen.length === 0">
                <option v-for="t in grundThemen" :key="t.id" :value="t.id">{{ t.name }}</option>
              </select>
              <span v-if="grundThemen.length === 0" class="leise klein">In diesem Kurs gibt es noch keine Aufgaben, die im Live-Quiz gehen.</span>
            </label>
          </template>
        </div>

        <!-- 2. Stufe (nur Grundkurse) -->
        <div v-else-if="aktuellerSchritt === 'Stufe'" class="schritt">
          <h2>Welche Stufe?</h2>
          <p v-if="grundThemen.find((t) => t.id === grundThemaId)?.eigen" class="leise klein">Bei eigenen Themen kommen Aufgaben aus allen Stufen vor.</p>
          <AppPillGroup v-model="stufe" :optionen="stufenOptionen" label="Welche Stufe?" />
        </div>

        <!-- 3. Fragen und Zeit -->
        <div v-else-if="aktuellerSchritt === 'Fragen und Zeit'" class="schritt">
          <h2>Wie viele Fragen, wie viel Zeit?</h2>
          <fieldset class="gruppe">
            <legend>Anzahl Fragen</legend>
            <AppPillGroup v-model="anzahl" :optionen="anzahlOptionen" label="Anzahl Fragen" />
          </fieldset>
          <fieldset class="gruppe">
            <legend>Zeit pro Frage</legend>
            <AppPillGroup v-model="sekunden" :optionen="sekundenOptionen" label="Zeit pro Frage" />
          </fieldset>
        </div>

        <!-- 4. Belohnung -->
        <div v-else-if="aktuellerSchritt === 'Belohnung'" class="schritt">
          <h2>Wie viele Coins gibt es?</h2>
          <p class="leise klein">Am Ende bekommen die ersten drei Plätze Coins. Wer gleich viele Punkte hat, bekommt gleich viele Coins. Wer keine Punkte hat, bekommt nichts.</p>
          <fieldset class="gruppe">
            <legend>Platz 1</legend>
            <AppPillGroup v-model="coins1" :optionen="COINS_WAHL" label="Coins für Platz 1" />
          </fieldset>
          <fieldset class="gruppe">
            <legend>Platz 2</legend>
            <AppPillGroup v-model="coins2" :optionen="COINS_WAHL" label="Coins für Platz 2" />
          </fieldset>
          <fieldset class="gruppe">
            <legend>Platz 3</legend>
            <AppPillGroup v-model="coins3" :optionen="COINS_WAHL" label="Coins für Platz 3" />
          </fieldset>
        </div>

        <!-- 5. Start -->
        <div v-else class="schritt">
          <h2>Bereit?</h2>
          <dl class="zusammen">
            <div><dt>Klasse</dt><dd>{{ klasseName }}</dd></div>
            <div><dt>Thema</dt><dd>{{ themaName }}</dd></div>
            <div v-if="quelle === 'grund'"><dt>Stufe</dt><dd>{{ stufeText }}</dd></div>
            <div><dt>Fragen</dt><dd>{{ anzahl }}, je {{ sekunden }} Sekunden</dd></div>
            <div><dt>Coins</dt><dd>{{ belohnungText }}</dd></div>
          </dl>
          <p v-if="startFehler" class="fehler" role="alert"><AppIcon name="warnung" :size="18" /> {{ startFehler }}</p>
        </div>

        <div class="knoepfe">
          <AppButton v-if="schritt > 0" text="Zurück" variante="sekundaer" icon="winkel-links" @click="zurueck" />
          <AppButton v-if="aktuellerSchritt !== 'Start'" text="Weiter" icon="pfeil-rechts" icon-rechts :gesperrt="aktuellerSchritt === 'Thema' && !kannStarten" @click="naechster" />
          <AppButton v-else :text="startetGerade ? 'Einen Moment …' : 'Quiz vorbereiten'" typ="submit" :gesperrt="startetGerade || !kannStarten" />
        </div>
      </form>
    </template>

    <!-- Laufendes Quiz -->
    <template v-else>
      <p v-if="!stand && !abfrageFehler" class="leise">Quiz wird geladen …</p>
      <p v-else-if="!stand" class="fehler" role="alert"><AppIcon name="warnung" :size="18" /> {{ abfrageFehler }}</p>

      <template v-else>
        <header class="kopf">
          <div>
            <h1>{{ stand.thema }}</h1>
            <p class="leise">
              <template v-if="stand.status === 'lobby'">Warte, bis alle Kinder dabei sind.</template>
              <template v-else-if="stand.status === 'ende'">Das Quiz ist fertig.</template>
              <template v-else>Frage {{ stand.nr + 1 }} von {{ stand.anzahl }}</template>
            </p>
          </div>
          <AppButton v-if="stand.status !== 'ende'" text="Quiz abbrechen" variante="sekundaer" @click="beenden" />
        </header>

        <p v-if="abfrageFehler" class="fehler" role="alert"><AppIcon name="warnung" :size="18" /> Verbindung: {{ abfrageFehler }}</p>

        <!-- Lobby -->
        <div v-if="stand.status === 'lobby'" class="buehne">
          <p class="gross">Die Kinder öffnen ihre Startseite und tippen auf «Live-Quiz: Mitmachen».</p>
          <p class="zahl">{{ rangliste.length }} {{ rangliste.length === 1 ? 'Kind ist' : 'Kinder sind' }} dabei</p>
          <ul class="chips" aria-label="Kinder, die dabei sind">
            <li v-for="t in rangliste" :key="t.id" class="chip">{{ t.name }}</li>
          </ul>
          <p class="leise">{{ stand.anzahl }} Fragen, {{ stand.sekunden }} Sekunden pro Frage</p>
        </div>

        <!-- Frage und Auswertung -->
        <div v-else-if="(stand.status === 'frage' || stand.status === 'auswertung') && stand.frage" class="buehne">
          <div v-if="stand.status === 'frage'" class="zeit" role="timer" :aria-label="`Noch ${countdown} Sekunden`">
            <span class="zeit__zahl">{{ countdown }}</span>
            <span class="zeit__balken"><span class="zeit__fuell" :style="{ width: zeitBreite }" /></span>
          </div>
          <h2 class="frage"><BruchText :text="stand.frage.frage" /></h2>
          <p v-if="quizHilfeText(stand.frage)" class="leise">{{ quizHilfeText(stand.frage) }}</p>
          <img v-if="bildUrl" :src="bildUrl" :alt="stand.frage.bild?.alt ?? ''" class="bild" />
          <ul class="antworten">
            <li
              v-for="(a, i) in stand.frage.antworten"
              :key="i"
              class="antwort"
              :class="{ 'antwort--richtig': stand.status === 'auswertung' && istRichtig(i), 'antwort--falsch': stand.status === 'auswertung' && !istRichtig(i) }"
            >
              <span class="antwort__buchstabe">{{ BUCHSTABEN[i] }}</span>
              <span class="antwort__text"><BruchText :text="a" /></span>
              <span v-if="stand.status === 'auswertung'" class="antwort__zahl">{{ wieViele(i) }}</span>
            </li>
          </ul>

          <p v-if="stand.status === 'frage'" class="zahl">{{ hatGeantwortet }} von {{ rangliste.length }} haben geantwortet</p>
          <template v-else>
            <p class="zahl">{{ stand.richtigAnzahl ?? 0 }} von {{ rangliste.length }} {{ (stand.richtigAnzahl ?? 0) === 1 && rangliste.length === 1 ? 'war' : 'waren' }} richtig</p>
            <ol class="beste" aria-label="Die Besten bisher">
              <li v-for="(t, i) in rangliste.slice(0, 5)" :key="t.id"><span class="beste__platz">{{ i + 1 }}</span> {{ t.name }} <span class="beste__punkte">{{ t.punkte }}</span></li>
            </ol>
          </template>
        </div>

        <!-- Ende -->
        <div v-else-if="stand.status === 'ende'" class="buehne">
          <h2 class="frage">Rangliste</h2>
          <p v-if="rangliste.length === 0" class="leise">Es hat niemand mitgemacht.</p>
          <ol class="beste beste--gross" aria-label="Rangliste">
            <li v-for="(t, i) in rangliste" :key="t.id"><span class="beste__platz">{{ i + 1 }}</span> {{ t.name }} <span class="beste__punkte">{{ t.punkte }}</span></li>
          </ol>
        </div>

        <p v-if="steuerFehler" class="fehler" role="alert"><AppIcon name="warnung" :size="18" /> {{ steuerFehler }}</p>
        <div class="knoepfe">
          <AppButton v-if="stand.status === 'ende'" text="Neues Quiz" @click="neuesQuiz" />
          <AppButton v-else :text="weiterLaeuft ? 'Einen Moment …' : weiterText" :gesperrt="weiterLaeuft" @click="weiter" />
        </div>
      </template>
    </template>
  </section>
</template>

<style scoped>
.quiz {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-4);
  max-width: var(--quiz-breite);
}

.quiz h1 {
  margin: 0;
  font-size: var(--text-seite);
}

.quiz p {
  margin: 0;
}

.leise {
  color: var(--farbe-text-leise);
}

.klein {
  font-size: var(--text-klein);
}

.fehler {
  display: flex;
  align-items: center;
  gap: var(--abstand-2);
  color: var(--farbe-fehler);
}

.formular {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-4);
}

.feld {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-1);
}

.feld__name,
.gruppe legend {
  font-weight: var(--gewicht-halbfett);
}

.gruppe {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-2);
  margin: 0;
  padding: 0;
  border: 0;
}

.gruppe legend {
  margin-bottom: var(--abstand-2);
  padding: 0;
}

.auswahl {
  min-height: var(--hoehe-bedienelement);
  padding: 0 var(--abstand-3);
  border: var(--linie-duenn) solid var(--farbe-rand);
  border-radius: var(--radius);
  background: var(--farbe-flaeche);
  color: var(--farbe-text);
  font: inherit;
}

.auswahl:focus-visible {
  outline: var(--fokus-rahmen);
  outline-offset: var(--fokus-abstand);
}

.knoepfe {
  display: flex;
  gap: var(--abstand-2);
}

/* ---------- Schritte beim Vorbereiten ---------- */
.formular {
  max-width: var(--formular-breite);
}

.schritte {
  display: flex;
  gap: var(--abstand-4);
  margin: 0;
  padding: 0;
  list-style: none;
}

.schritte__punkt {
  display: flex;
  align-items: center;
  gap: var(--abstand-2);
  color: var(--farbe-text-leise);
}

.schritte__nr {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--hoehe-bedienelement-klein);
  height: var(--hoehe-bedienelement-klein);
  border: var(--linie-mittel) solid var(--farbe-rand);
  border-radius: var(--radius-rund);
  font-weight: var(--gewicht-fett);
}

.schritte__punkt--aktiv {
  color: var(--farbe-text);
}

.schritte__punkt--aktiv .schritte__nr {
  border-color: var(--farbe-akzent);
  background: var(--farbe-akzent);
  color: var(--farbe-auf-akzent);
}

.schritte__punkt--fertig .schritte__nr {
  border-color: var(--farbe-akzent-dunkel);
  color: var(--farbe-text);
}

@media (max-width: 600px) {
  .schritte__name {
    display: none;
  }
  .schritte__punkt--aktiv .schritte__name {
    display: inline;
  }
}

.schritt {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-4);
  padding: var(--abstand-5);
  border: var(--linie-duenn) solid var(--farbe-rand);
  border-radius: var(--radius-gross);
  background: var(--farbe-flaeche);
}

.schritt h2 {
  margin: 0;
  font-size: var(--text-titel);
}

.zusammen {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-2);
  margin: 0;
}

.zusammen div {
  display: flex;
  gap: var(--abstand-4);
}

.zusammen dt {
  width: 6rem;
  color: var(--farbe-text-leise);
}

.zusammen dd {
  margin: 0;
  font-weight: var(--gewicht-halbfett);
}

.kopf {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--abstand-4);
}

.buehne {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--abstand-4);
  padding: var(--abstand-6);
  border: var(--linie-duenn) solid var(--farbe-rand);
  border-radius: var(--radius-gross);
  background: var(--farbe-seite);
}

.gross {
  font-size: var(--text-titel);
  font-weight: var(--gewicht-halbfett);
}

.zahl {
  font-size: var(--text-titel);
  font-weight: var(--gewicht-fett);
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: var(--abstand-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.chip {
  padding: var(--abstand-1) var(--abstand-3);
  border: var(--linie-duenn) solid var(--farbe-rand);
  border-radius: var(--radius-rund);
  background: var(--farbe-flaeche);
}

.zeit {
  display: flex;
  align-items: center;
  gap: var(--abstand-3);
  align-self: stretch;
}

.zeit__zahl {
  min-width: 2.5ch;
  font-size: var(--text-seite);
  font-weight: var(--gewicht-fett);
  text-align: right;
}

.zeit__balken {
  flex: 1;
  height: var(--zeit-balken-hoehe);
  border-radius: var(--radius-rund);
  background: var(--farbe-flaeche);
  overflow: hidden;
}

.zeit__fuell {
  display: block;
  height: 100%;
  background: var(--farbe-akzent);
  transition: width 1.5s linear;
}

.frage {
  margin: 0;
  font-size: var(--text-seite);
  overflow-wrap: anywhere;
}

.bild {
  max-width: 100%;
  max-height: var(--quiz-bild-hoehe);
  border-radius: var(--radius);
  object-fit: contain;
}

.antworten {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--abstand-3);
  align-self: stretch;
  margin: 0;
  padding: 0;
  list-style: none;
}

.antwort {
  display: flex;
  align-items: center;
  gap: var(--abstand-3);
  min-height: var(--quiz-antwort-hoehe);
  padding: var(--abstand-3) var(--abstand-4);
  border: var(--linie-mittel) solid var(--farbe-rand);
  border-radius: var(--radius);
  background: var(--farbe-flaeche);
  font-size: var(--text-titel);
}

.antwort--richtig {
  border-color: var(--farbe-ok);
  box-shadow: inset 0 0 0 var(--linie-mittel) var(--farbe-ok);
}

.antwort--falsch {
  opacity: 0.55;
}

.antwort__buchstabe {
  flex: none;
  color: var(--farbe-text-leise);
  font-weight: var(--gewicht-fett);
}

.antwort__text {
  flex: 1;
  overflow-wrap: anywhere;
}

.antwort__zahl {
  flex: none;
  font-weight: var(--gewicht-fett);
}

.beste {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-2);
  margin: 0;
  padding: 0;
  list-style: none;
  min-width: var(--quiz-rangliste-breite);
}

.beste li {
  display: flex;
  align-items: center;
  gap: var(--abstand-3);
}

.beste--gross li {
  font-size: var(--text-titel);
}

.beste__platz {
  min-width: 2ch;
  color: var(--farbe-text-leise);
  font-weight: var(--gewicht-fett);
}

.beste__punkte {
  margin-left: auto;
  font-weight: var(--gewicht-fett);
}

@media (max-width: 700px) {
  .antworten {
    grid-template-columns: 1fr;
  }
}
</style>
