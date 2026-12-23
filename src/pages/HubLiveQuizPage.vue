<script setup lang="ts">
/* Neuer Lehrer-Hub: Live-Quiz. Starten, Lobby, Fragen, Auswertung, Rangliste. Die Kinder machen auf ihrem Gerät mit. */
import { computed, onBeforeUnmount, onErrorCaptured, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppButton from '../components/ui/AppButton.vue'
import AppModal from '../components/ui/AppModal.vue'
import { motiv } from './quizMotiv'
import { quizSammlung, type QuizKarte } from '../api'
import AppPillGroup from '../components/ui/AppPillGroup.vue'
import AppIcon from '../icons/AppIcon.vue'
import ErklaerungsKarten from '../components/schueler/ErklaerungsKarten.vue'
import { useAbfrage } from '../composables/abfrage'
import { useQuizAufgabe } from '../composables/quizAufgabe'
import QuizAufgabe from '../components/schueler/QuizAufgabe.vue'
import { useQuizUhr } from '../composables/quizUhr'
import QuizKindKachel from '../components/schueler/QuizKindKachel.vue'
import QuizTafelPodest from '../components/schueler/QuizTafelPodest.vue'
import QuizTafelRangliste from '../components/schueler/QuizTafelRangliste.vue'
import BruchText from '../components/schueler/BruchText.vue'
import QuizTafelFrage from '../components/schueler/QuizTafelFrage.vue'
import EmoteTafel from '../components/schueler/EmoteTafel.vue'
import QuizVorlauf from '../components/schueler/QuizVorlauf.vue'
import {
  quizZusammenstellen,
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
  quizEmotesSetzen,
  quizErklaerungenSetzen,
  quizGrundkursThemen,
  quizLehrerStand,
  quizStarten,
  quizStartenMitAufgaben,
  quizWeiter,
  restSekunden,
  zeitAnteil,
  type HubKlasse,
  type HubKurs,
  type Erklaerung,
  type HubThema,
} from '../api'

import { quizMerken } from '../composables/quizVerlauf'
const route = useRoute()
let vorbereitet: { id: string; query: Record<string, string> } | undefined
let wiederholen = route.query.auswahl === 'nochmals'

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
const auswahl = ref<string[]>([])
const level = ref<number[]>([])
const eigeneWahl = computed(() => grundThemen.value.some(t => t.eigen && auswahl.value.includes(t.id)))
function toggeln(id: string, eigen = false) {
  if (eigen || eigeneWahl.value) auswahl.value = [id]
  else if (auswahl.value.includes(id)) auswahl.value = auswahl.value.filter(x => x !== id)
  else auswahl.value.push(id)
  if (eigen) level.value = []
}
const anzahl = ref('10')
const fertig = ref<QuizKarte>()
const bereit = ref(false)
const themenOffen = ref(false)
const rangWahl = ref(route.query.rang === 'ende' ? 'ende' : 'immer')
const rangOptionen = [{ id:'immer', label:'Nach jeder Frage' }, { id:'ende', label:'Nur am Ende' }]
const gewaehlteThemen = computed(() => grundThemen.value.filter(t => auswahl.value.includes(t.id)))
const maximum = computed(() => Math.min(30, fertig.value?.anzahl ?? 30))
const manuell = ref(false)
/* Coins für Platz 1, 2 und 3 */
const COINS_WAHL = [0, 5, 10, 15, 20, 30, 50].map((n) => ({ id: String(n), label: String(n) }))
const coins1 = ref('20')
const coins2 = ref('10')
const coins3 = ref('5')
const namenZeigen = ref('ja')
const NAMEN_WAHL = [{ id: 'ja', label: 'Ja, Namen zeigen' }, { id: 'nein', label: 'Nein, nur die Anzahl' }]
const sekunden = ref('20')
const ladeFehler = ref('')
const startFehler = ref('')
const startetGerade = ref(false)

const anzahlOptionen = computed(() => {
  const werte = QUIZ_ANZAHL.filter(n => n < maximum.value || !fertig.value).map(n => ({ id:String(n), label:String(n) }))
  if (fertig.value) werte.push({ id:String(maximum.value), label:fertig.value.anzahl > 30 ? '30' : 'Alle (' + maximum.value + ')' })
  return werte
})
const sekundenOptionen = [...QUIZ_SEKUNDEN, 15, 90].sort((a,b) => a-b).map((n) => ({ id: String(n), label: `${n} s` }))
const themaMitAufgaben = computed(() => themen.value.filter((t) => t.anzahlAufgaben > 0))

/** Thema, das in der Adresse mitkam */
let wunsch = ''

onMounted(async () => {
  try {
    ;[klassen.value, kurse.value] = await Promise.all([hubKlassenLaden(), hubKurseLaden()])
    klasseId.value = klassen.value.find(k => k.id === route.query.klasse)?.id ?? klassen.value[0]?.id ?? ''
    if (wiederholen) {
      const q = route.query
      if (GRUNDKURSE.some(g => g.id === q.fach)) fachId.value = String(q.fach)
      if (Number(q.anzahl) >= 1 && Number(q.anzahl) <= 30) anzahl.value = String(q.anzahl)
      if (sekundenOptionen.some(o => o.id === q.zeit)) sekunden.value = String(q.zeit)
    }
    /* «Als Live-Quiz spielen» beim Thema: Kurs und Thema sind schon gewählt */
    const wunschKurs = String(route.query.kurs ?? '')
    const wunschThema = String(route.query.thema ?? '')
    if (wunschThema && kurse.value.some(k => k.id === wunschKurs && k.name === 'Meine Quiz')) {
      const sammlung = await quizSammlung(wunschKurs)
      const q = sammlung.liste.find(t => t.id === wunschThema)
      if (!q?.anzahl) throw new Error('Dieses Quiz enthält keine spielbaren Fragen mehr.')
      fertig.value = q
      anzahl.value = String(wiederholen ? Math.min(maximum.value, Number(anzahl.value)) : maximum.value)
    }
    if (wunschThema && !kurse.value.some((k) => k.id === wunschKurs)) {
      for (const g of GRUNDKURSE) {
        if (!(await hubEigeneGrundkursThemen(g.id)).some((t) => t.id === wunschThema)) continue
        wunsch = wunschThema
        fachId.value = g.id
        quelle.value = 'grund'
        break
      }
      if (!wunsch) throw new Error('Dieses Thema ist nicht mehr verfügbar.')
    } else wunsch = wunschThema
    if (!kurse.value.length || !wunschKurs && !wunschThema) quelle.value = 'grund'
    manuell.value = !anzahlOptionen.value.some(o => o.id === anzahl.value)
    kursId.value = (kurse.value.find((k) => k.id === wunschKurs) ?? kurse.value[0])?.id ?? ''
  } catch (e) {
    ladeFehler.value = e instanceof Error ? e.message : 'Das hat nicht geklappt.'
  } finally { bereit.value = true }
})

watch(kursId, async (id) => {
  themen.value = []
  themaId.value = ''
  if (!id) return
  if (fertig.value) {
    themaId.value = fertig.value.id
    return
  }
  try {
    const geladen = await hubThemenLaden(id)
    if (id !== kursId.value) return
    themen.value = geladen
    const mit = themen.value.filter((t) => t.anzahlAufgaben > 0)
    themaId.value = (mit.find((t) => t.id === wunsch) ?? mit[0])?.id ?? ''
  } catch (e) {
    ladeFehler.value = e instanceof Error ? e.message : 'Das hat nicht geklappt.'
  }
})

watch(
  [quelle, fachId],
  async (_, __, onCleanup) => {
    let aktiv = true
    onCleanup(() => { aktiv = false })
    if (quelle.value !== 'grund') return
    grundThemen.value = []
    auswahl.value = []
    level.value = []
    try {
      const normale = await quizGrundkursThemen(fachId.value)
      /* Eigene Themen der Lehrperson in diesem Grundkurs */
      const eigene = (await hubEigeneGrundkursThemen(fachId.value as GrundkursId).catch(() => []))
        .filter((t) => t.anzahlAufgaben > 0)
        .map((t) => ({ id: t.id, name: `${t.name} (eigenes Thema)`, anzahl: t.anzahlAufgaben, eigen: true }))
      if (!aktiv) return
      grundThemen.value = [...normale, ...eigene]
      const id = (grundThemen.value.find((t) => t.id === wunsch) ?? grundThemen.value[0])?.id
      if (id) auswahl.value = [id]
      if (wiederholen && route.query.themen) {
        wiederholen = false
        const ids = String(route.query.themen).split(',')
        auswahl.value = grundThemen.value.filter(t => ids.includes(t.id)).map(t => t.id)
        level.value = String(route.query.level ?? '').split(',').map(Number).filter(n => n >= 1 && n <= 7)
        if (ids.length !== auswahl.value.length) auswahl.value = []
      }
    } catch (e) {
      ladeFehler.value = e instanceof Error ? e.message : 'Das hat nicht geklappt.'
    }
  },
  { immediate: true },
)

const kannStarten = computed(() => Number(anzahl.value) >= 1 && Number(anzahl.value) <= maximum.value && Number.isInteger(Number(anzahl.value)) && !!klasseId.value && (quelle.value === 'eigen' ? !!themaId.value : auswahl.value.length > 0 && auswahl.value.length <= Number(anzahl.value)))
watch([auswahl, level, anzahl, quelle, kursId, fachId], () => { startFehler.value = '' }, { deep: true })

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

/* Echte Aufgabe der laufenden Frage */
const echte = useQuizAufgabe(quizId, stand)
const zeitText = computed(() => {
  const s = Number(sekunden.value)
  return `Auswählen: ${s} s. Eintippen: ${Math.round(s * 1.5)} s. Ziehen und Anmalen: ${s * 2} s. Zeichnen und Bauen: ${s * 3} s.`
})
/* Nur beim Quiz, das hier vorbereitet wurde, ist in der Lobby bekannt, woher die Fragen kommen */
const mehrZeit = computed(() => vorbereitet?.id === quizId.value && !!vorbereitet.query.fach && !eigeneWahl.value)

async function starten() {
  if (startetGerade.value || !kannStarten.value) return
  startetGerade.value = true
  startFehler.value = ''
  try {
    let id: string
    let erklaerungen: (Erklaerung | null)[] = []
    if (quelle.value === 'eigen' || eigeneWahl.value) {
      id = await quizStarten(klasseId.value, quelle.value === 'eigen' ? themaId.value : auswahl.value[0], Number(anzahl.value), Number(sekunden.value))
    } else {
      const namen = grundThemen.value.filter(t => auswahl.value.includes(t.id))
      const quiz = quizZusammenstellen(auswahl.value, level.value, Number(anzahl.value), Number(sekunden.value))
      const fach = GRUNDKURSE.find((g) => g.id === fachId.value)?.name ?? ''
      const thema = namen.map(t => t.name).join(', ')
      erklaerungen = quiz.erklaerungen
      id = await quizStartenMitAufgaben(
        klasseId.value,
        `${fach}: ${thema}`.slice(0, 60),
        Number(sekunden.value),
        quiz.fragen,
      )
    }
    await quizNamenSetzen(id, namenZeigen.value === 'ja').catch(() => undefined)
    await quizBelohnungSetzen(id, [Number(coins1.value), Number(coins2.value), Number(coins3.value)])
    /* Fehlt eine Erklärung oder klappt das Speichern nicht, läuft das Quiz trotzdem */
    if (erklaerungen.some((e) => e)) await quizErklaerungenSetzen(id, erklaerungen).catch(() => undefined)
    const query: Record<string, string> = {
      auswahl: 'nochmals', rang: rangWahl.value, klasse: klasseId.value, zeit: sekunden.value, anzahl: anzahl.value,
    }
    if (quelle.value === 'eigen') Object.assign(query, { kurs: kursId.value, thema: themaId.value })
    else Object.assign(query, { fach: fachId.value, themen: auswahl.value.join(','), level: level.value.join(',') })
    vorbereitet = { id, query }
    await router.push({ query: { quiz: id, rang: rangWahl.value } })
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
    if (vorbereitet?.id === quizId.value && stand.value?.status === 'lobby') {
      quizMerken({ titel: stand.value.thema, anzahl: stand.value.anzahl, zeit: Date.now(), query: vorbereitet.query })
      vorbereitet = undefined
    }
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
/* Tritt beim Zeichnen ein Fehler auf, zeigt die Tafel ihn an, statt leer zu bleiben */
const anzeigeFehler = ref('')
const neuLaden = () => window.location.reload()
onErrorCaptured((e) => {
  anzeigeFehler.value = e instanceof Error ? e.message : String(e)
  return false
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
  if (s.status === 'auswertung' && phase.value === 'antworten' && rangWahl.value === 'immer') return 'Zur Rangliste'
  return weiterText.value
})
function hauptKlick() {
  const s = stand.value
  if (!s) return
  if (s.status === 'ende') void neuesQuiz()
  else if (s.status === 'auswertung' && phase.value === 'antworten' && rangWahl.value === 'immer') void zurRangliste()
  else void weiter()
}
/* Emotes der Kinder: nie während der Frage und nicht bei der Erklärung */
const emotesAn = ref(true)
const erklaerungGross = computed(() => stand.value?.frage?.art === 'aufgabe' && !!stand.value.erklaerung && !!stand.value.erklaerungOffen)
const emotesAktiv = computed(() => !!stand.value && stand.value.status !== 'frage' && !(stand.value.status === 'auswertung' && stand.value.erklaerungOffen))
async function emotesUmschalten() {
  const neu = !emotesAn.value
  emotesAn.value = neu
  try {
    await quizEmotesSetzen(quizId.value, neu)
  } catch (e) {
    emotesAn.value = !neu
    steuerFehler.value = e instanceof Error ? e.message : 'Das hat nicht geklappt.'
  }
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
      <RouterLink :to="fertig ? '/lehrperson/live-quiz?sammlung=1' : '/lehrperson/live-quiz'" class="leise">‹ {{ fertig ? 'Quizsammlung' : 'Live-Quiz' }}</RouterLink>
      <h1>{{ fertig ? 'Quiz starten' : 'Aus Kursen spielen' }}</h1>
      <p v-if="ladeFehler" class="fehler" role="alert">{{ ladeFehler }}</p>
      <p v-else-if="!bereit" role="status">Quiz wird geladen …</p>
      <form v-else class="formular" @submit.prevent="starten">
        <div v-if="fertig" class="vorschau">
          <img :src="fertig.bild || motiv(fertig)" alt="" @error="fertig.bild=undefined"/>
          <div><h2>{{ fertig.name }}</h2><p class="leise">{{ fertig.anzahl }} {{ fertig.anzahl === 1 ? 'Frage' : 'Fragen' }}</p></div>
          <AppButton icon="stift" text="Bearbeiten" variante="sekundaer" @click="router.push({query:{editor:fertig.id,von:'sammlung'}})"/>
        </div>
        <div class="schritt">
          <div class="reihe">
            <label for="quiz-klasse"><AppIcon name="personen"/> Klasse</label>
            <select v-if="klassen.length" id="quiz-klasse" v-model="klasseId" class="auswahl">
              <option v-for="k in klassen" :key="k.id" :value="k.id">{{ k.name }}</option>
            </select>
            <RouterLink v-else class="leise" to="/lehrperson/klassen">Zum Spielen zuerst eine Klasse erstellen →</RouterLink>
          </div>
          <template v-if="!fertig">
            <div class="reihe">
              <strong><AppIcon name="buch"/> Themen</strong>
              <div class="chips">
                <template v-if="quelle==='grund'">
                  <button v-for="t in gewaehlteThemen" :key="t.id" type="button" class="thema" :aria-label="t.name+' entfernen'" @click="auswahl=auswahl.filter(id=>id!==t.id)">{{ t.name }} ×</button>
                </template>
                <button v-else-if="themaId" type="button" class="thema" @click="themenOffen=true">{{ themen.find(t=>t.id===themaId)?.name }}</button>
                <AppButton :text="auswahl.length || themaId ? 'Themen ändern' : 'Themen wählen'" :nur-icon="!!(quelle==='grund' ? auswahl.length : themaId)" icon="plus" variante="sekundaer" @click="themenOffen=true"/>
              </div>
            </div>
            <AppModal v-model:offen="themenOffen" titel="Themen wählen" breite="breit">
              <div class="themenwahl">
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
            <fieldset class="gruppe">
              <legend>Themen · {{ auswahl.length }} ausgewählt</legend>
              <div class="chips">
                <button v-for="t in grundThemen" :key="t.id" type="button" :aria-pressed="auswahl.includes(t.id)" @click="toggeln(t.id, t.eigen)">{{ t.name }}</button>
              </div>
              <span v-if="!grundThemen.length" class="leise">Keine Quizfragen verfügbar.</span>
              <span v-if="grundThemen.some(t => t.eigen)" class="leise klein">Eigene Themen spielst du einzeln mit allen Leveln.</span>
            </fieldset>
          </template>
              </div>
              <template #fuss><AppButton text="Fertig" @click="themenOffen=false"/></template>
            </AppModal>
            <div v-if="quelle==='grund' && !eigeneWahl" class="reihe">
              <strong><AppIcon name="raster"/> Level</strong>
              <div class="chips">
                <button type="button" :aria-pressed="!level.length" @click="level=[]">Alle</button>
                <button v-for="n in 7" :key="n" type="button" :aria-pressed="level.includes(n)" @click="level = level.includes(n) ? level.filter(x => x !== n) : [...level, n]">{{ n }}</button>
              </div>
            </div>
          </template>
          <div class="reihe">
            <strong><AppIcon name="hilfe"/> Fragen</strong>
            <div>
              <div class="chips">
                <button v-for="o in anzahlOptionen" :key="o.id" type="button" :aria-pressed="!manuell && anzahl===o.id" @click="manuell=false; anzahl=o.id">{{ o.label }}</button>
                <button v-if="maximum>1" type="button" :aria-pressed="manuell" @click="manuell=true">Eigene</button>
                <input v-if="manuell" :value="anzahl" @input="anzahl=($event.target as HTMLInputElement).value" class="auswahl" type="number" aria-label="Eigene Anzahl" min="1" :max="maximum" required />
              </div>
              <p v-if="fertig && Number(anzahl)<fertig.anzahl" class="leise klein">Die Fragen werden zufällig ausgewählt.</p>
            </div>
          </div>
          <div class="reihe">
            <strong><AppIcon name="uhr"/> Zeit pro Frage</strong>
            <div>
              <AppPillGroup v-model="sekunden" :optionen="sekundenOptionen" label="Zeit pro Frage"/>
              <p v-if="quelle === 'grund' && !eigeneWahl" class="leise klein">{{ zeitText }}</p>
            </div>
          </div>
          <div class="reihe">
            <strong><AppIcon name="abzeichen"/> Rangliste an der Tafel</strong>
            <AppPillGroup v-model="rangWahl" :optionen="rangOptionen" label="Rangliste an der Tafel"/>
          </div>
          <details>
            <summary>Weitere Einstellungen</summary>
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
          <fieldset class="gruppe">
            <legend>Namen an der Tafel</legend>
            <AppPillGroup v-model="namenZeigen" :optionen="NAMEN_WAHL" label="Namen an der Tafel" />
            <p class="leise klein">Die Tafel zeigt dann, wer schon geantwortet hat und wer noch nicht. Ob jemand richtig oder falsch liegt, steht nie vorne.</p>
          </fieldset>
          </details>
        </div>
        <p v-if="quelle === 'grund' && auswahl.length > Number(anzahl)" class="leise">Wähle mindestens eine Frage pro Thema.</p>
        <p v-if="startFehler" class="fehler" role="alert">{{ startFehler }}</p>
        <div class="start"><AppButton :text="startetGerade ? 'Einen Moment …' : 'Warteraum öffnen'" icon="pfeil-rechts" icon-rechts typ="submit" :gesperrt="startetGerade || !kannStarten"/></div>
      </form>
    </template>

    <!-- Laufendes Quiz -->
    <template v-else>
      <p v-if="!stand && !abfrageFehler" class="leise">Quiz wird geladen …</p>
      <p v-else-if="!stand" class="fehler" role="alert"><AppIcon name="warnung" :size="18" /> {{ abfrageFehler }}</p>

      <Teleport v-else to="body">
        <div data-tafel class="tafel-voll" :class="[`tafel-voll--${stand.status}`, { 'tafel-voll--eilt': eilt }]" @mousemove="leisteZeigen" @pointerdown="leisteZeigen">
          <div class="tafel-voll__licht" aria-hidden="true"><i /><i /><i /></div>
          <div class="tafel-voll__rand" aria-hidden="true" />
          <header v-if="stand.status !== 'frage' && !(stand.status === 'auswertung' && phase === 'antworten')" class="tafel-voll__kopf">
            <span class="tafel-voll__thema">{{ stand.thema }}</span>
            <span v-if="stand.status !== 'lobby' && stand.status !== 'ende'" class="tafel-voll__nr">Frage {{ stand.nr + 1 }} von {{ stand.anzahl }}</span>
            <span v-else-if="stand.status === 'lobby'" class="tafel-voll__nr">Warte, bis alle Schüler dabei sind</span>
          </header>

          <p v-if="abfrageFehler" class="fehler" role="alert"><AppIcon name="warnung" :size="18" /> Verbindung: {{ abfrageFehler }}</p>

          <p v-if="anzeigeFehler" class="fehler" role="alert"><AppIcon name="warnung" :size="18" /> Anzeige-Fehler: {{ anzeigeFehler }} <button type="button" @click="neuLaden">Seite neu laden</button></p>

          <main class="tafel-voll__inhalt">
        <div :key="ansicht" class="ansicht" data-tafel-inhalt>
        <!-- Lobby -->
        <div v-if="stand.status === 'lobby'" class="lobby">
          <div class="lobby__hinweis">
            <h2>So machst du mit</h2>
            <ol>
              <li><span>1</span>Öffne deine Startseite.</li>
              <li><span>2</span>Tippe auf «Live-Quiz: Mitmachen».</li>
            </ol>
          </div>
          <p class="lobby__zahl"><span>{{ rangliste.length }}</span> {{ rangliste.length === 1 ? 'Schüler ist' : 'Schüler sind' }} dabei</p>
          <TransitionGroup tag="ul" name="kind" class="kinder" data-thema="schueler" aria-label="Schüler, die dabei sind">
            <QuizKindKachel v-for="t in rangliste" :key="t.id" :name="t.name" :ausruestung="t.ausruestung" :stand="t.stand" />
          </TransitionGroup>
          <p class="leise">{{ stand.anzahl }} Fragen, {{ stand.sekunden }} Sekunden pro Frage{{ mehrZeit ? ', mehr zum Schreiben, Ziehen und Zeichnen' : '' }}</p>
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
          >
            <template v-if="stand.frage.art === 'aufgabe'" #aufgabe>
              <QuizAufgabe v-if="echte?.nr === stand.nr" :key="stand.nr" gross :quiz="{ aufgabe: echte.aufgabe, modus: 'schauen' }" />
            </template>
          </QuizTafelFrage>
        </template>

        <!-- Auswertung an der Tafel: die Frage bleibt stehen, auf Wunsch die Erklärung darunter; erst auf Klick die Rangliste -->
        <template v-else-if="stand.status === 'auswertung' && stand.frage">
          <template v-if="phase === 'antworten'">
            <!-- Offene Erklärung: Sie bekommt den ganzen Platz, von der echten Aufgabe bleibt die Frage stehen -->
            <h2 v-if="erklaerungGross" class="erklaerung-frage"><BruchText :text="stand.frage.frage" /></h2>
            <QuizTafelFrage
              v-show="!erklaerungGross"
              :frage="stand.frage"
              :bild-url="bildUrl"
              :nr="stand.nr"
              :anzahl="stand.anzahl"
              :thema="stand.thema"
              :countdown="0"
              :anteil="0"
              :teilnehmer="nachName"
              :namen-zeigen="false"
              :anzahl-antworten="echte?.nr === stand.nr ? echte.aufgabe.antworten.length : undefined"
              :auswertung="{ richtig: stand.frage.richtig ?? [], verteilung: stand.verteilung ?? {}, richtigAnzahl: stand.richtigAnzahl ?? 0 }"
            >
              <template v-if="stand.frage.art === 'aufgabe'" #aufgabe>
                <QuizAufgabe v-if="echte?.nr === stand.nr" :key="stand.nr" gross :quiz="{ aufgabe: echte.aufgabe, modus: 'loesung' }" />
              </template>
            </QuizTafelFrage>
            <ul v-if="!erklaerungGross && stand.highlights && (stand.highlights.schnellster || stand.highlights.serien.length)" class="lichtblicke" aria-label="Lichtblicke">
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
        <QuizTafelPodest v-else-if="stand.status === 'ende'" :podest="stand.podest ?? []" :teilnehmer="rangliste" :uebrige="uebrige" />


        <!-- Sicherheitsnetz: nie eine leere Tafel zeigen -->
        <p v-else class="leise" role="status">Einen Moment …</p>
        <p v-if="steuerFehler" class="fehler" role="alert"><AppIcon name="warnung" :size="18" /> {{ steuerFehler }}</p>
        </div>
          </main>

          <EmoteTafel v-model:an="emotesAn" :quiz-id="quizId" :aktiv="emotesAktiv" />
          <nav class="steuerleiste" :class="{ 'steuerleiste--weg': !leisteSichtbar }" aria-label="Steuerung">
            <AppButton :text="istVollbild ? 'Vollbild beenden' : 'Vollbild'" variante="sekundaer" @click="vollbildUmschalten" />
            <AppButton :text="hauptText" :gesperrt="weiterLaeuft" @click="hauptKlick" />
            <AppButton :text="emotesAn ? 'Emotes aus' : 'Emotes ein'" variante="sekundaer" @click="emotesUmschalten" />
            <AppButton v-if="stand.status !== 'ende'" text="Quiz abbrechen" variante="sekundaer" @click="beenden" />
            <AppButton v-else text="Zur Startseite" variante="sekundaer" @click="router.push('/lehrperson')" />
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

.knoepfe {
  display: flex;
  gap: var(--abstand-2);
}

.vorschau,.reihe,.reihe strong,.reihe label,.start { display:flex; align-items:center; gap:var(--abstand-3); }
.vorschau { flex-wrap:wrap; padding:var(--abstand-3); background:var(--flaeche-verlauf); border-radius:var(--radius-flaeche); }
.vorschau img { width:8rem; height:4.5rem; object-fit:cover; border-radius:var(--radius-klein); }
.vorschau div { flex:1; min-width:9rem; overflow-wrap:anywhere; }
.vorschau h2 { margin:0; }
.start { justify-content:flex-end; }
.themenwahl { display:grid; gap:var(--abstand-4); grid-template-columns:minmax(0,1fr); }
.reihe { display:grid; grid-template-columns:minmax(14rem,30%) minmax(0,1fr); border-bottom:1px solid var(--farbe-rand); padding-bottom:var(--abstand-4); }
.reihe strong,.reihe label,summary { font-size:1.15rem; font-weight:var(--gewicht-fett); }
.reihe :is(strong,label) svg { color:var(--farbe-akzent); }
.reihe :deep(.pill) { flex:1; white-space:nowrap; padding-inline:var(--abstand-2); }
.reihe .chips button { min-width:3rem; flex:1; }
.reihe .chips .thema { flex:0 1 auto; border:1px solid var(--farbe-akzent); overflow-wrap:anywhere; }
.chips input { width:5rem; }
.chips + p { margin-top:var(--abstand-2); }
@media(max-width:48rem) { .reihe { grid-template-columns:minmax(0,1fr); } .vorschau img { width:5rem; } }
.chips { display: flex; flex-wrap: wrap; gap: var(--abstand-2); }
.chips button:not(.knopf) {
  background: var(--hub-knopf-ruhig);
  box-shadow: var(--hub-knopf-ruhig-schatten);
  border: 0;
  border-radius: var(--hub-knopf-radius);
  min-height: var(--hoehe-bedienelement);
  padding: var(--abstand-2) var(--abstand-3);
  font-weight: var(--gewicht-halbfett);
  color: var(--farbe-text);
  cursor: pointer;
}
.chips button:not(.knopf)[aria-pressed="true"] { background: var(--farbe-akzent); color: var(--farbe-auf-akzent); box-shadow: var(--hub-knopf-an-schatten); }
summary { cursor: pointer; font-weight: var(--gewicht-halbfett); }
details > * + * { margin-top: var(--abstand-3); }
.schritt {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-4);
  padding: var(--abstand-5);
  border: var(--linie-duenn) solid var(--flaeche-rand);
  border-radius: var(--radius-flaeche);
  background: var(--flaeche-verlauf);
  box-shadow: var(--flaeche-glanz), var(--schatten-flaeche);
}

.schritt h2 {
  margin: 0;
  font-size: var(--text-titel);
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

.erklaerung-frage { margin: 0; font-size: 2rem; line-height: 1.3; }
.erklaerung-leiste {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--abstand-3);
}

.erklaerung {
  width: 100%;
}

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

.leiste { display: flex; align-items: center; gap: var(--abstand-4); }

/* ---------- Lichtblicke nach der Frage ---------- */
.lichtblicke { display: flex; flex-wrap: wrap; justify-content: center; gap: 0.8rem; margin: 0; padding: 0; list-style: none; }
.lichtblick { padding: 0.7rem 1.3rem; border-radius: 999px; font-size: 1.5rem; background: rgba(255, 255, 255, 0.1); box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.18); animation: lichtblick-rein 0.6s cubic-bezier(0.2, 1.3, 0.4, 1) both; }
.lichtblick--blitz { background: rgba(255, 214, 90, 0.18); box-shadow: inset 0 0 0 1px rgba(255, 214, 90, 0.5); }
.lichtblick--serie { background: rgba(255, 120, 60, 0.2); box-shadow: inset 0 0 0 1px rgba(255, 140, 80, 0.5); animation-delay: 0.35s; }
@keyframes lichtblick-rein { from { opacity: 0; transform: translateY(0.8rem) scale(0.9); } }

/* ---------- Weiche Übergänge ----------
   Die neue Ansicht gleitet ein (reine CSS-Animation). Absichtlich ohne «Transition mit Warten»:
   Wechselt der Stand mitten im Übergang, könnte sonst die Tafel leer bleiben. */
.ansicht { position: relative; display: flex; flex-direction: column; gap: 1.2rem; flex: 1; animation: ansicht-rein 0.55s cubic-bezier(0.2, 0.9, 0.3, 1) both; }
@keyframes ansicht-rein { from { opacity: 0; transform: translateY(1.4rem) scale(0.985); } }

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
.tafel-voll__kopf { display: flex; justify-content: space-between; align-items: baseline; gap: 1rem; font-size: var(--text-tafel-kopf); font-weight: 700; color: #b8c7e0; }
.tafel-voll__thema { color: #fff; font-size: var(--text-tafel-thema); }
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
</style>
