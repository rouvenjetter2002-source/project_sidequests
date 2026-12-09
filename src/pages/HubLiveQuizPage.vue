<script setup lang="ts">
/* Neuer Lehrer-Hub: Live-Quiz. Starten, Lobby, Fragen, Auswertung, Rangliste. Die Kinder machen auf ihrem Gerät mit. */
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppButton from '../components/ui/AppButton.vue'
import AppPillGroup from '../components/ui/AppPillGroup.vue'
import AppIcon from '../icons/AppIcon.vue'
import ErklaerungsKarten from '../components/schueler/ErklaerungsKarten.vue'
import { useAbfrage } from '../composables/abfrage'
import { useQuizUhr } from '../composables/quizUhr'
import QuizKindKachel from '../components/schueler/QuizKindKachel.vue'
import QuizTafelRangliste from '../components/schueler/QuizTafelRangliste.vue'
import QuizTafelFrage from '../components/schueler/QuizTafelFrage.vue'
import QuizVorlauf from '../components/schueler/QuizVorlauf.vue'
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
  quizErklaerungKarte,
  quizNamenSetzen,
  quizErklaerungZeigen,
  quizErklaerungenSetzen,
  quizGrundkursThemen,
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
const namenZeigen = ref('ja')
const NAMEN_WAHL = [{ id: 'ja', label: 'Ja, Namen zeigen' }, { id: 'nein', label: 'Nein, nur die Anzahl' }]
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
    await quizNamenSetzen(id, namenZeigen.value === 'ja').catch(() => undefined)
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

/* Tastatur: Leertaste oder Pfeil rechts = weiter (Frage beenden, nächste Frage); nicht während «3, 2, 1» und nicht in der Lobby */
function taste(e: KeyboardEvent) {
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return
  if (e.key !== ' ' && e.key !== 'ArrowRight') return
  const ziel = e.target as HTMLElement | null
  if (ziel && (ziel.tagName === 'INPUT' || ziel.tagName === 'TEXTAREA' || ziel.tagName === 'BUTTON' || ziel.isContentEditable)) return
  const s = stand.value
  if (!s || s.status === 'lobby' || s.status === 'ende' || vorlauf.value) return
  /* Bei offener Erklärung gehört der Pfeil rechts den Erklärungskarten */
  if (s.erklaerungOffen && e.key === 'ArrowRight') return
  e.preventDefault()
  leisteZeigen()
  hauptKlick()
}
onMounted(() => {
  window.addEventListener('keydown', taste)
  document.addEventListener('fullscreenchange', vollbildGeaendert)
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', taste)
  document.removeEventListener('fullscreenchange', vollbildGeaendert)
  if (leisteTimer) clearTimeout(leisteTimer)
  if (document.fullscreenElement) void document.exitFullscreen()
})

async function beenden() {
  if (!quizId.value) return
  try {
    await quizBeenden(quizId.value)
  } finally {
    router.replace({ query: {} })
  }
}

/* Erklärung zur aktuellen Frage: erscheint auf den Geräten aller Kinder */
const erklaerungKarteMelden = (nr: number) => { if (quizId.value) void quizErklaerungKarte(quizId.value, nr).catch(() => undefined) }
const erklaerungLaeuft = ref(false)
async function erklaerungUmschalten() {
  if (erklaerungLaeuft.value || !quizId.value || !stand.value) return
  erklaerungLaeuft.value = true
  steuerFehler.value = ''
  try {
    await quizErklaerungZeigen(quizId.value, !stand.value.erklaerungOffen)
    await jetzt()
  } catch (e) {
    steuerFehler.value = e instanceof Error ? e.message : 'Das hat nicht geklappt.'
  } finally {
    erklaerungLaeuft.value = false
  }
}

function neuesQuiz() {
  router.replace({ query: {} })
}

/* ---------- Anzeige ---------- */
const rangliste = computed(() => nachPunkten(stand.value?.teilnehmer ?? []))
/* Platz nach Punkten: gleiche Punkte = gleicher Platz. Coins gibt es nur für Platz 1 bis 3 und nur mit Punkten. */
const mitPlatz = computed(() =>
  rangliste.value.map((t) => {
    const platz = 1 + rangliste.value.filter((x) => x.punkte > t.punkte).length
    const coins = t.punkte > 0 && platz <= 3 ? (stand.value?.belohnung?.[platz - 1] ?? 0) : 0
    return { ...t, platz, coins }
  }),
)
/* Podest: pro Platz (1 bis 3) die Kinder; Reihenfolge links 2, Mitte 1, rechts 3 */
const podest = computed(() => {
  const liste = stand.value?.podest ?? []
  return [2, 1, 3]
    .map((platz) => ({ platz, kinder: liste.filter((p) => p.platz === platz), coins: liste.find((p) => p.platz === platz)?.coins ?? 0 }))
    .filter((e) => e.kinder.length > 0)
})
const uebrige = computed(() => mitPlatz.value.filter((t) => t.platz > 3 || t.punkte === 0))
/* Während der Frage nach Namen geordnet, damit niemand den Stand der Rangliste erraten kann */
const nachName = computed(() => [...rangliste.value].sort((a, b) => a.name.localeCompare(b.name, 'de-CH')))
/* Auswertung: erst bleibt die Frage mit den Ergebnissen stehen, die Rangliste kommt erst auf Klick der Lehrperson */
const phase = ref<'antworten' | 'rangliste'>('antworten')
watch(
  () => (stand.value?.status === 'auswertung' ? `a${stand.value.nr}` : ''),
  () => { phase.value = 'antworten' },
)
async function zurRangliste() {
  phase.value = 'rangliste'
  /* Eine offene Erklärung schliesst sich, damit auch die Kinder wieder den Stand sehen */
  if (stand.value?.erklaerungOffen && quizId.value) {
    await quizErklaerungZeigen(quizId.value, false).catch(() => undefined)
    await jetzt()
  }
}
/* Punkte vor der Frage: Wird gemerkt, solange die Frage läuft, damit die Rangliste zeigen kann, wer aufgestiegen ist */
const vorherPunkte = ref<Record<string, number>>({})
let vorherNr = -1
watch(
  () => stand.value,
  (s) => {
    if (s?.status === 'frage' && s.nr !== vorherNr && uhr.startIn.value > 0) {
      vorherNr = s.nr
      vorherPunkte.value = Object.fromEntries(s.teilnehmer.map((t) => [t.id, t.punkte]))
    }
  },
)
const uhr = useQuizUhr(stand)
const vorlauf = computed(() => stand.value?.status === 'frage' && uhr.startIn.value > 0)
/* Welche Ansicht gerade zu sehen ist: wechselt sie, blendet die Tafel weich über */
const ansicht = computed(() => {
  const s = stand.value
  if (!s) return ''
  if (s.status === 'frage') return vorlauf.value ? `vorlauf${s.nr}` : `frage${s.nr}`
  if (s.status === 'auswertung') return `${phase.value === 'rangliste' ? 'rangliste' : 'ergebnis'}${s.nr}`
  return s.status
})
const countdown = computed(() => restSekunden(uhr.rest.value))
/* Letzte 5 Sekunden der Frage: roter Rand pulsiert */
const eilt = computed(() => stand.value?.status === 'frage' && !vorlauf.value && uhr.rest.value !== null && uhr.rest.value <= 5)
const letzte = computed(() => !!stand.value && stand.value.nr + 1 >= stand.value.anzahl)
const weiterText = computed(() => {
  const s = stand.value
  if (!s) return ''
  if (s.status === 'lobby') return 'Quiz beginnen'
  if (s.status === 'frage') return 'Frage beenden'
  return letzte.value ? 'Zum Ergebnis' : 'Nächste Frage'
})
const hauptText = computed(() => {
  const s = stand.value
  if (!s) return ''
  if (weiterLaeuft.value) return 'Einen Moment …'
  if (s.status === 'ende') return 'Neues Quiz'
  if (s.status === 'auswertung' && phase.value === 'antworten') return 'Zur Rangliste'
  return weiterText.value
})
function hauptKlick() {
  const s = stand.value
  if (!s) return
  if (s.status === 'ende') void neuesQuiz()
  else if (s.status === 'auswertung' && phase.value === 'antworten') void zurRangliste()
  else void weiter()
}
/* Steuerleiste: blendet sich während der Frage aus, sobald die Maus ruht */
const leisteSichtbar = ref(true)
let leisteTimer: ReturnType<typeof setTimeout> | null = null
function leisteZeigen() {
  leisteSichtbar.value = true
  if (leisteTimer) clearTimeout(leisteTimer)
  const s = stand.value?.status
  if (s === 'frage' || s === 'auswertung') leisteTimer = setTimeout(() => { leisteSichtbar.value = false }, 3500)
}
watch(() => stand.value?.status, leisteZeigen)
const istVollbild = ref(false)
const vollbildGeaendert = () => { istVollbild.value = !!document.fullscreenElement }
function vollbildUmschalten() {
  if (document.fullscreenElement) void document.exitFullscreen()
  else void document.documentElement.requestFullscreen?.().catch(() => undefined)
}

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
          <fieldset class="gruppe">
            <legend>Namen an der Tafel</legend>
            <AppPillGroup v-model="namenZeigen" :optionen="NAMEN_WAHL" label="Namen an der Tafel" />
            <p class="leise klein">Die Tafel zeigt dann, wer schon geantwortet hat und wer noch nicht. Ob jemand richtig oder falsch liegt, steht nie vorne.</p>
          </fieldset>
          <dl class="zusammen">
            <div><dt>Klasse</dt><dd>{{ klasseName }}</dd></div>
            <div><dt>Thema</dt><dd>{{ themaName }}</dd></div>
            <div v-if="quelle === 'grund'"><dt>Stufe</dt><dd>{{ stufeText }}</dd></div>
            <div><dt>Fragen</dt><dd>{{ anzahl }}, je {{ sekunden }} Sekunden</dd></div>
            <div><dt>Coins</dt><dd>{{ belohnungText }}</dd></div>
            <div><dt>Namen an der Tafel</dt><dd>{{ namenZeigen === 'ja' ? 'Ja' : 'Nein' }}</dd></div>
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

      <Teleport v-else to="body">
        <div class="tafel-voll" :class="[`tafel-voll--${stand.status}`, { 'tafel-voll--eilt': eilt }]" @mousemove="leisteZeigen" @pointerdown="leisteZeigen">
          <div class="tafel-voll__licht" aria-hidden="true"><i /><i /><i /></div>
          <div class="tafel-voll__rand" aria-hidden="true" />
          <header v-if="stand.status !== 'frage' && !(stand.status === 'auswertung' && phase === 'antworten')" class="tafel-voll__kopf">
            <span class="tafel-voll__thema">{{ stand.thema }}</span>
            <span v-if="stand.status !== 'lobby' && stand.status !== 'ende'" class="tafel-voll__nr">Frage {{ stand.nr + 1 }} von {{ stand.anzahl }}</span>
            <span v-else-if="stand.status === 'lobby'" class="tafel-voll__nr">Warte, bis alle Kinder dabei sind</span>
          </header>

          <p v-if="abfrageFehler" class="fehler" role="alert"><AppIcon name="warnung" :size="18" /> Verbindung: {{ abfrageFehler }}</p>

          <main class="tafel-voll__inhalt">
        <Transition name="ansicht" mode="out-in">
        <div :key="ansicht" class="ansicht">
        <!-- Lobby -->
        <div v-if="stand.status === 'lobby'" class="lobby">
          <div class="lobby__hinweis">
            <h2>So machst du mit</h2>
            <ol>
              <li><span>1</span>Öffne deine Startseite.</li>
              <li><span>2</span>Tippe auf «Live-Quiz: Mitmachen».</li>
            </ol>
          </div>
          <p class="lobby__zahl"><span>{{ rangliste.length }}</span> {{ rangliste.length === 1 ? 'Kind ist' : 'Kinder sind' }} dabei</p>
          <TransitionGroup tag="ul" name="kind" class="kinder" data-thema="schueler" aria-label="Kinder, die dabei sind">
            <QuizKindKachel v-for="t in rangliste" :key="t.id" :name="t.name" :ausruestung="t.ausruestung" :stand="t.stand" />
          </TransitionGroup>
          <p class="leise">{{ stand.anzahl }} Fragen, {{ stand.sekunden }} Sekunden pro Frage</p>
        </div>

        <!-- Vorlauf: 3, 2, 1 -->
        <QuizVorlauf v-else-if="vorlauf" :sekunden="uhr.startIn.value" :kopf="`Frage ${stand.nr + 1} von ${stand.anzahl}`" :nr="stand.nr" :anzahl="stand.anzahl" :thema="stand.thema" fuss="Mach dich bereit!" />

        <!-- Frage an der Tafel -->
        <template v-else-if="stand.status === 'frage' && stand.frage">
          <QuizTafelFrage
            :frage="stand.frage"
            :bild-url="bildUrl"
            :nr="stand.nr"
            :anzahl="stand.anzahl"
            :thema="stand.thema"
            :countdown="countdown"
            :anteil="zeitAnteil(uhr.rest.value, stand.sekunden)"
            :teilnehmer="nachName"
            :namen-zeigen="stand.namenZeigen"
          />
        </template>

        <!-- Auswertung an der Tafel: die Frage bleibt stehen, auf Wunsch die Erklärung darunter; erst auf Klick die Rangliste -->
        <template v-else-if="stand.status === 'auswertung' && stand.frage">
          <template v-if="phase === 'antworten'">
            <QuizTafelFrage
              :frage="stand.frage"
              :bild-url="bildUrl"
              :nr="stand.nr"
              :anzahl="stand.anzahl"
              :thema="stand.thema"
              :countdown="0"
              :anteil="0"
              :teilnehmer="nachName"
              :namen-zeigen="false"
              :auswertung="{ richtig: stand.frage.richtig ?? [], verteilung: stand.verteilung ?? {}, richtigAnzahl: stand.richtigAnzahl ?? 0 }"
            />
            <ul v-if="stand.highlights && (stand.highlights.schnellster || stand.highlights.serien.length)" class="lichtblicke" aria-label="Lichtblicke">
              <li v-if="stand.highlights.schnellster" class="lichtblick lichtblick--blitz">
                <span aria-hidden="true">⚡</span> Am schnellsten richtig: <strong>{{ stand.highlights.schnellster.name }}</strong> in {{ stand.highlights.schnellster.sekunden.toFixed(1) }} Sekunden
              </li>
              <li v-for="e in stand.highlights.serien.slice(0, 3)" :key="e.name" class="lichtblick lichtblick--serie">
                <span aria-hidden="true">🔥</span> <strong>{{ e.name }}</strong> hat {{ e.laenge }} in Folge richtig
              </li>
            </ul>
            <div class="erklaerung-leiste">
              <AppButton
                v-if="stand.erklaerung"
                :text="stand.erklaerungOffen ? 'Erklärung verstecken' : 'Erklärung zeigen'"
                :variante="stand.erklaerungOffen ? 'sekundaer' : 'primaer'"
                :gesperrt="erklaerungLaeuft"
                @click="erklaerungUmschalten"
              />
              <p v-else class="leise klein">Zu dieser Frage gibt es keine Erklärung.</p>
            </div>
            <div v-if="stand.erklaerung && stand.erklaerungOffen" class="erklaerung" data-thema="schueler">
              <ErklaerungsKarten :key="stand.nr" :erklaerung="stand.erklaerung" :faktor="1" modus="tafel" @karte="erklaerungKarteMelden" />
            </div>
          </template>
          <QuizTafelRangliste v-else :key="`rl${stand.nr}`" :liste="mitPlatz" :vorher="vorherPunkte" />
        </template>

        <!-- Ende -->
        <div v-else-if="stand.status === 'ende'" class="buehne">
          <h2 class="frage">Das Podest</h2>
          <p v-if="podest.length === 0" class="leise">Niemand hat Punkte geholt.</p>
          <div v-else class="podest" aria-label="Die ersten drei Plätze">
            <div v-for="e in podest" :key="e.platz" class="podest__platz" :class="`podest__platz--${e.platz}`">
              <ul class="podest__kinder">
                <li v-for="k in e.kinder" :key="k.name">{{ k.name }} <span class="leise">{{ k.punkte }}</span></li>
              </ul>
              <p v-if="e.coins > 0" class="podest__coins">+{{ e.coins }} Coins</p>
              <div class="podest__sockel"><span>{{ e.platz }}</span></div>
            </div>
          </div>
          <template v-if="uebrige.length > 0">
            <h3 class="rang__titel">Alle anderen</h3>
            <ol class="beste" aria-label="Alle anderen">
              <li v-for="t in uebrige" :key="t.id"><span class="beste__platz">{{ t.platz }}</span> {{ t.name }} <span class="beste__punkte">{{ t.punkte }}</span></li>
            </ol>
          </template>
          <p v-if="podest.length > 0" class="leise klein">Die Coins sind den Kindern gutgeschrieben.</p>
        </div>

            <p v-if="steuerFehler" class="fehler" role="alert"><AppIcon name="warnung" :size="18" /> {{ steuerFehler }}</p>
        </div>
        </Transition>
          </main>

          <nav class="steuerleiste" :class="{ 'steuerleiste--weg': !leisteSichtbar }" aria-label="Steuerung">
            <AppButton :text="istVollbild ? 'Vollbild beenden' : 'Vollbild'" variante="sekundaer" @click="vollbildUmschalten" />
            <AppButton :text="hauptText" :gesperrt="weiterLaeuft" @click="hauptKlick" />
            <AppButton v-if="stand.status !== 'ende'" text="Quiz abbrechen" variante="sekundaer" @click="beenden" />
          </nav>
        </div>
      </Teleport>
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

/* ---------- Rangliste neben der Frage ---------- */
.spiel {
  display: grid;
  grid-template-columns: minmax(0, 1fr) var(--quiz-rangliste-breite);
  gap: var(--abstand-4);
  align-items: start;
}

.rang {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-3);
  padding: var(--abstand-4);
  border: var(--linie-duenn) solid var(--farbe-rand);
  border-radius: var(--radius-gross);
  background: var(--farbe-flaeche);
}

.rang__titel {
  margin: 0;
  font-size: var(--text-gross);
}

.rang__liste {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-1);
  margin: 0;
  padding: 0;
  list-style: none;
}

.rang__zeile {
  display: flex;
  align-items: center;
  gap: var(--abstand-2);
  padding: var(--abstand-1) var(--abstand-2);
  border-radius: var(--radius-klein);
}

.rang__zeile--1 { background: color-mix(in srgb, var(--rang-3) 22%, transparent); }
.rang__zeile--2 { background: color-mix(in srgb, var(--rang-2) 18%, transparent); }
.rang__zeile--3 { background: color-mix(in srgb, var(--rang-1) 22%, transparent); }

.rang__name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.rang__stumm {
  margin-left: auto;
  color: var(--farbe-text-leise);
}

.rang__stumm + .beste__punkte {
  margin-left: var(--abstand-2);
}

.rang__belohnung {
  padding-top: var(--abstand-2);
  border-top: var(--linie-duenn) solid var(--farbe-rand);
}

.erklaerung-leiste {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--abstand-3);
}

.erklaerung {
  width: 100%;
}

/* ---------- Podest am Ende ---------- */
.podest {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: var(--abstand-3);
  align-self: stretch;
}

.podest__platz {
  display: flex;
  flex: 1 1 0;
  flex-direction: column;
  align-items: center;
  gap: var(--abstand-2);
  max-width: 14rem;
  text-align: center;
}

.podest__kinder {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-1);
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: var(--text-gross);
  font-weight: var(--gewicht-halbfett);
}

.podest__coins {
  font-weight: var(--gewicht-fett);
  color: var(--farbe-warn);
}

.podest__sockel {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  border-radius: var(--radius) var(--radius) 0 0;
  color: var(--farbe-seite);
  font-size: var(--text-kachel);
  font-weight: var(--gewicht-fett);
}

.podest__platz--1 .podest__sockel { height: var(--quiz-podest-1); background: var(--rang-3); }
.podest__platz--2 .podest__sockel { height: var(--quiz-podest-2); background: var(--rang-2); }
.podest__platz--3 .podest__sockel { height: var(--quiz-podest-3); background: var(--rang-1); }

@media (max-width: 900px) {
  .spiel {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 700px) {
  .antworten {
    grid-template-columns: 1fr;
  }
}

/* ---------- Lobby ---------- */
.lobby { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-5); padding: var(--abstand-6) var(--abstand-4); text-align: center; }
.lobby__hinweis { padding: var(--abstand-5) var(--abstand-6); border-radius: var(--radius-gross); background: var(--farbe-flaeche); border: var(--linie-duenn) solid var(--farbe-rand); }
.lobby__hinweis h2 { margin: 0 0 var(--abstand-3); font-size: var(--text-seite); }
.lobby__hinweis ol { display: flex; flex-direction: column; gap: var(--abstand-3); margin: 0; padding: 0; list-style: none; font-size: calc(var(--text-titel) * 1.2); font-weight: var(--gewicht-halbfett); text-align: left; }
.lobby__hinweis li { display: flex; align-items: center; gap: var(--abstand-4); }
.lobby__hinweis li span { display: grid; place-items: center; flex: none; width: 2.2em; height: 2.2em; border-radius: 50%; background: var(--farbe-akzent); color: var(--farbe-auf-akzent); font-weight: var(--gewicht-fett); }
.lobby__zahl { margin: 0; font-size: calc(var(--text-titel) * 1.2); font-weight: var(--gewicht-halbfett); }
.lobby__zahl span { font-size: calc(var(--text-seite) * 1.4); font-weight: var(--gewicht-fett); color: var(--farbe-akzent); }
.kinder { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--abstand-4); margin: 0; padding: 0; list-style: none; width: 100%; max-width: 70rem; }
@media (max-width: 800px) { .kinder { grid-template-columns: minmax(0, 1fr); } }
.kind-enter-active { transition: transform 0.45s cubic-bezier(0.2, 1.4, 0.4, 1), opacity 0.3s; }
.kind-enter-from { opacity: 0; transform: translateY(1.5rem) scale(0.6); }
@media (prefers-reduced-motion: reduce) { .kind-enter-active { transition: none; } }

.leiste { display: flex; align-items: center; gap: var(--abstand-4); }

/* ---------- Lichtblicke nach der Frage ---------- */
.lichtblicke { display: flex; flex-wrap: wrap; justify-content: center; gap: 0.8rem; margin: 0; padding: 0; list-style: none; }
.lichtblick { padding: 0.7rem 1.3rem; border-radius: 999px; font-size: 1.5rem; background: rgba(255, 255, 255, 0.1); box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.18); animation: lichtblick-rein 0.6s cubic-bezier(0.2, 1.3, 0.4, 1) both; }
.lichtblick--blitz { background: rgba(255, 214, 90, 0.18); box-shadow: inset 0 0 0 1px rgba(255, 214, 90, 0.5); }
.lichtblick--serie { background: rgba(255, 120, 60, 0.2); box-shadow: inset 0 0 0 1px rgba(255, 140, 80, 0.5); animation-delay: 0.35s; }
@keyframes lichtblick-rein { from { opacity: 0; transform: translateY(0.8rem) scale(0.9); } }
@media (prefers-reduced-motion: reduce) { .lichtblick { animation: none; } }

/* ---------- Weiche Übergänge zwischen den Ansichten ---------- */
.ansicht { display: flex; flex-direction: column; gap: 1.2rem; flex: 1; }
.ansicht-enter-active { transition: opacity 0.45s ease, transform 0.55s cubic-bezier(0.2, 0.9, 0.3, 1); }
.ansicht-leave-active { transition: opacity 0.25s ease, transform 0.25s ease; }
.ansicht-enter-from { opacity: 0; transform: translateY(1.6rem) scale(0.98); }
.ansicht-leave-to { opacity: 0; transform: translateY(-0.8rem) scale(0.99); }
@media (prefers-reduced-motion: reduce) { .ansicht-enter-active, .ansicht-leave-active { transition: opacity 0.2s; } .ansicht-enter-from, .ansicht-leave-to { transform: none; } }

/* ---------- Vollbild-Tafel ---------- */
.tafel-voll {
  position: fixed;
  inset: 0;
  z-index: 100;
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
  padding: 1.2rem clamp(1rem, 4vw, 3.5rem) 6rem;
  overflow-y: auto;
  color: #fff;
  --licht-a: #2b4f9e;
  --licht-b: #1f7a8c;
  --licht-c: #5b3a9e;
  background: #070c1a;
  isolation: isolate;
}
.tafel-voll--frage { --licht-a: #1f6fb8; --licht-b: #1a9c8a; --licht-c: #3a56c4; }
.tafel-voll--auswertung { --licht-a: #8a6a1f; --licht-b: #2f8a5a; --licht-c: #6a3a9e; }
.tafel-voll--ende { --licht-a: #9e6b1f; --licht-b: #9e3a6b; --licht-c: #3a56c4; }
.tafel-voll__licht { position: fixed; inset: 0; z-index: -1; overflow: hidden; pointer-events: none; }
.tafel-voll__licht i {
  position: absolute;
  width: 60vmax;
  height: 60vmax;
  border-radius: 50%;
  filter: blur(90px);
  opacity: 0.4;
  background: var(--licht-a);
  transition: background 1.5s;
  animation: licht-a 26s ease-in-out infinite alternate;
}
.tafel-voll__licht i:nth-child(2) { background: var(--licht-b); animation-name: licht-b; animation-duration: 32s; }
.tafel-voll__licht i:nth-child(3) { background: var(--licht-c); animation-name: licht-c; animation-duration: 38s; }
@keyframes licht-a { from { left: -20vmax; top: -25vmax; } to { left: 35vw; top: 5vh; } }
@keyframes licht-b { from { right: -25vmax; top: 10vh; } to { right: 20vw; top: -20vmax; } }
@keyframes licht-c { from { left: 10vw; bottom: -30vmax; } to { left: 50vw; bottom: -15vmax; } }
.tafel-voll__rand { position: fixed; inset: 0; z-index: 50; pointer-events: none; opacity: 0; box-shadow: inset 0 0 8rem 1rem rgba(255, 40, 60, 0.75); transition: opacity 0.6s; }
.tafel-voll--eilt .tafel-voll__rand { opacity: 1; animation: rand-puls 1s ease-in-out infinite; }
@keyframes rand-puls { 0%, 100% { opacity: 0.35; } 50% { opacity: 1; } }
@media (prefers-reduced-motion: reduce) {
  .tafel-voll__licht i { animation: none; }
  .tafel-voll--eilt .tafel-voll__rand { animation: none; opacity: 0.8; }
}
.tafel-voll__kopf { display: flex; justify-content: space-between; align-items: baseline; gap: 1rem; font-size: 1.5rem; font-weight: 700; color: #b8c7e0; }
.tafel-voll__thema { color: #fff; font-size: 1.9rem; }
.tafel-voll__inhalt { display: flex; flex-direction: column; gap: 1.2rem; width: 100%; max-width: 90rem; margin-inline: auto; flex: 1; }
.steuerleiste {
  position: fixed;
  left: 50%;
  bottom: 1.2rem;
  z-index: 101;
  display: flex;
  gap: var(--abstand-3);
  padding: var(--abstand-3);
  border-radius: 1.2rem;
  background: rgba(8, 14, 28, 0.86);
  box-shadow: 0 0.6rem 2rem rgba(0, 0, 0, 0.6), inset 0 0 0 1px rgba(255, 255, 255, 0.1);
  transform: translateX(-50%);
  transition: opacity 0.4s, transform 0.4s;
}
.steuerleiste--weg { opacity: 0; pointer-events: none; transform: translate(-50%, 1rem); }
@media (prefers-reduced-motion: reduce) { .steuerleiste { transition: none; } }
</style>
