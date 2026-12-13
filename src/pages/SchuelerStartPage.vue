<script setup lang="ts">
import { computed, inject, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { api, ECHTES_KIND_ID, kindAntworten, kindAktuelles, kindAktuellesGesehen, quizAktiv, type AktuellesFuerKind, type QuizAktiv, type ZuletztEintrag } from '../api'
import { useAbfrage } from '../composables/abfrage'
import { startKey, testSchuelerId } from '../composables/testSchueler'
import HeldKarte from '../components/schueler/HeldKarte.vue'
import FigurWechsel from '../components/schueler/FigurWechsel.vue'
import RangWahlFenster from '../components/schueler/RangWahlFenster.vue'
import FlammenWoche from '../components/schueler/FlammenWoche.vue'
import KursKachel from '../components/schueler/KursKachel.vue'
import AktuellesListe from '../components/schueler/AktuellesListe.vue'
import LeerFeld from '../components/schueler/LeerFeld.vue'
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
/* Aktuelles der Lehrperson: nur für angemeldete Kinder. Beispiel-Kinder zeigen einfach «nichts los». */
const aktuelles = ref<AktuellesFuerKind[]>([])
const aktuellesFehlt = ref(false)
const antwortFehler = ref('')
/** «Gelesen» bestätigen oder bei einer Umfrage wählen */
async function antworten(id: string, wahl: number | null) {
  antwortFehler.value = ''
  try {
    await kindAntworten(id, wahl)
    aktuelles.value = aktuelles.value.map((e) => (e.id === id ? { ...e, bestaetigt: true, wahl } : e))
  } catch (e) {
    antwortFehler.value = e instanceof Error ? e.message : 'Das hat nicht geklappt.'
  }
}
const neuAnzahl = computed(() => aktuelles.value.filter((e) => !e.gesehen).length)
let gesehenTimer = 0
function aktuellesLaden() {
  aktuellesFehlt.value = false
  kindAktuelles()
    .then((liste) => {
      aktuelles.value = liste
      gesehenPlanen()
    })
    .catch(() => {
      aktuelles.value = []
      aktuellesFehlt.value = testSchuelerId.value === ECHTES_KIND_ID
    })
}

/* «Gesehen» erst, wenn «Aktuelles» wirklich 4 Sekunden auf dem Bildschirm war. Das «Neu» bleibt bis zum nächsten Besuch stehen. */
const aktuellBlock = ref<HTMLElement | null>(null)
let imBild = false
function gesehenPlanen() {
  window.clearTimeout(gesehenTimer)
  const neu = aktuelles.value.filter((e) => !e.gesehen).map((e) => e.id)
  if (!imBild || document.hidden || neu.length === 0) return
  gesehenTimer = window.setTimeout(() => void kindAktuellesGesehen(neu).catch(() => undefined), 4000)
}
let beobachter: IntersectionObserver | null = null
watch(aktuellBlock, (el) => {
  beobachter?.disconnect()
  if (!el) return
  beobachter = new IntersectionObserver(([x]) => {
    /* mindestens die Hälfte des Blocks (bei sehr langen Listen: ein Drittel des Bildschirms) */
    imBild = !!x && (x.intersectionRatio >= 0.5 || x.intersectionRect.height >= window.innerHeight / 3)
    gesehenPlanen()
  }, { threshold: [0, 0.25, 0.5, 0.75, 1] })
  beobachter.observe(el)
})
document.addEventListener('visibilitychange', gesehenPlanen)
aktuellesLaden()
onBeforeUnmount(() => {
  window.clearTimeout(gesehenTimer)
  beobachter?.disconnect()
  document.removeEventListener('visibilitychange', gesehenPlanen)
})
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
/* Immer frisch laden: beim Zurückkommen auf die Startseite steht der zuletzt geöffnete Bereich oben */
watch(testSchuelerId, async (id) => { zuletzt.value = (await api.getZuletzt(id)).slice(0, 3) }, { immediate: true })
/* Startdaten beim Öffnen neu holen, damit geänderte Fachfarben sofort stimmen */
onMounted(async () => { if (start) start.value = await api.getSchuelerStart(testSchuelerId.value) })
/* «Zuletzt» zeigt die aktuelle Fachfarbe (der Fachname steht vor dem « · » im Text) */
const zuletztFarbig = computed(() => zuletzt.value.map((z) => {
  const fachName = z.unter.split(' · ')[0]
  const k = start?.value?.kurse.find((x) => x.name === fachName)
  return k ? { ...z, farbe: k.farbe } : z
}))
</script>

<template>
  <template v-if="start">
    <HeldKarte :start="start" wechselbar rang-waehlbar @wechseln="figurWechsel = true" @rang="rangFenster = true" />
    <RangWahlFenster v-if="rangFenster" @zu="rangFenster = false" @waehle="rangWaehlen" />
    <FigurWechsel v-if="figurWechsel" @zu="figurWechsel = false" />

    <FlammenWoche :woche="start.woche" :serie="start.schueler.serie" class="flammen" />

    <RouterLink v-if="quiz" :to="`/schueler/quiz/${quiz.id}`" class="quiz-banner">
      <span class="quiz-banner__titel">Live-Quiz läuft: {{ quiz.thema }}</span>
      <span class="quiz-banner__knopf">Mitmachen</span>
    </RouterLink>

    <section class="abschnitt abschnitt--kurse" aria-labelledby="kurse-titel">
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
        <KursKachel v-for="k in kurse" :key="k.fachId" :kurs="k" />
      </div>
    </section>

    <div class="unten">
      <section class="abschnitt" aria-labelledby="zuletzt-titel">
        <h2 id="zuletzt-titel">Zuletzt</h2>
        <LeerFeld v-if="zuletzt.length === 0" icon="verlauf" text="Noch nichts geöffnet" />
        <div v-else class="zuletzt">
          <ZuletztKarte v-for="z in zuletztFarbig" :key="z.id" :eintrag="z" />
        </div>
      </section>

      <section ref="aktuellBlock" class="abschnitt" aria-labelledby="aktuell-titel">
        <h2 id="aktuell-titel">Aktuelles<span v-if="neuAnzahl" class="neu-zahl" :aria-label="`${neuAnzahl} neu`">{{ neuAnzahl }}</span></h2>
        <p v-if="antwortFehler" role="alert">{{ antwortFehler }}</p>
        <AktuellesListe v-if="aktuelles.length" :eintraege="aktuelles" @antworten="antworten" />
        <div v-else-if="aktuellesFehlt" role="alert">
          <LeerFeld icon="aktuell" text="Aktuelles konnte nicht geladen werden." />
          <button type="button" class="alle" @click="aktuellesLaden">Nochmals versuchen</button>
        </div>
        <LeerFeld v-else icon="aktuell" text="Gerade ist nichts los." />
      </section>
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
  border-radius: 12px;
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

.abschnitt--kurse {
  flex: 0 0 auto;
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
.neu-zahl { display: inline-grid; place-items: center; min-width: 26px; height: 26px; margin-left: 10px; padding: 0 8px; border-radius: 999px; background: var(--farbe-akzent); color: var(--aufg-knopf-text); font-size: 15px; font-weight: 800; vertical-align: middle; box-sizing: border-box; }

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
  gap: 16px;
}

.unten {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 22px;
}

.zuletzt {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  height: var(--hoehe-karte);
}


@media (max-width: 760px) {
  .kacheln { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
  .unten { grid-template-columns: 1fr; gap: 20px; }
  h2 { font-size: 22px; }
  .alle { font-size: 17px; min-height: 44px; }
  /* Zuletzt: Karten nebeneinander, seitlich wischen */
  .zuletzt {
    grid-template-columns: none;
    grid-auto-flow: column;
    grid-auto-columns: 168px;
    overflow-x: auto;
    height: auto;
    margin: 0 calc(-1 * var(--seitenrand-handy));
    padding: 4px var(--seitenrand-handy) 10px;
    scroll-snap-type: x mandatory;
    scrollbar-width: none;
  }
  .zuletzt > * { scroll-snap-align: start; min-height: var(--hoehe-karte); }
}
</style>
