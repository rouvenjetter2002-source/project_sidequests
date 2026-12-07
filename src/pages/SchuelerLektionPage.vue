<script setup lang="ts">
/* Eine Lektion (Modus «Lernen») in einem Niveau. Alles passiert in diesem Fenster: Check-In, Grundlagen, später Lernkontrolle.
   Ablauf: Einstieg (Check-In starten oder überspringen) → Fragen → Rückmeldung → Übersicht der Grundlagen.
   Der Stand wird gespeichert, so geht es nach dem Neuanmelden dort weiter. */
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api, LERNZIELE, NIVEAUS, type CheckInErgebnis, type Erklaerung, type Lektion, type LektionLauf, type Niveau, type Runde, type SchuelerFach } from '../api'
import { testSchuelerId } from '../composables/testSchueler'
import ErklaerungsKarten from '../components/schueler/ErklaerungsKarten.vue'
import ZurueckKnopf from '../components/schueler/ZurueckKnopf.vue'
import SchuelerAufgabePage from './SchuelerAufgabePage.vue'

const route = useRoute()
const router = useRouter()
const lektion = ref<Lektion | null>(null)
const fach = ref<SchuelerFach | null>(null)
const lauf = ref<LektionLauf | null>(null)
const geladen = ref(false)
/** Die Lernziele dieses Niveaus, zu denen es schon Aufgaben gibt (die anderen sind noch nicht gebaut) */
const ziele = ref<string[]>([])
const lektionId = computed(() => String(route.params.lektionId))
const niveau = computed<Niveau | null>(() => {
  const n = String(route.params.niveau ?? '')
  return NIVEAUS.some((x) => x.id === n) ? (n as Niveau) : null
})

type Ansicht = 'einstieg' | 'fragen' | 'rueckmeldung' | 'grundlagen' | 'grundlage'
const ansicht = ref<Ansicht>('einstieg')
const runde = ref<Runde | null>(null)
const keineFragen = ref(false)
const offeneGrundlage = ref<string | null>(null)
const inhalt = ref<Erklaerung | null>(null)
/** Welche Grundlagen das Kind schon angeschaut hat (nur für die Anzeige) */
const angeschaut = ref<string[]>([])

/** Zurück geht immer zur Lektionen-Übersicht des Themas */
const zielThema = computed(() => (lektion.value ? `/schueler/lektionen/${lektion.value.fachId}/${lektion.value.themaId}` : '/schueler/kurse'))

watch(
  [lektionId, niveau, testSchuelerId],
  async ([id, n, kind]) => {
    geladen.value = false
    lektion.value = await api.getLektion(id)
    fach.value = lektion.value ? await api.getSchuelerFach(kind, lektion.value.fachId) : null
    if (lektion.value && !n) {
      router.replace(zielThema.value)
      return
    }
    if (lektion.value && n) {
      const ids = lektion.value.niveaus[n].lernziele
      const inhalte = await Promise.all(ids.map((z) => api.getLernzielInhalt(z)))
      ziele.value = ids.filter((_, i) => inhalte[i].aufgaben > 0)
      const gespeichert = (await api.getLektionLaeufe(kind)).find((x) => x.lektionId === id && x.niveau === n)
      lauf.value = gespeichert ?? { schuelerId: kind, lektionId: id, niveau: n, checkin: 'offen', checkinErgebnis: {}, prozent: 0, erledigt: false }
      ansicht.value = lauf.value.checkin === 'offen' ? 'einstieg' : 'grundlagen'
    }
    geladen.value = true
  },
  { immediate: true },
)

const lernzielName = (id: string) => LERNZIELE.find((z) => z.id === id)?.name ?? id
const niveauName = computed(() => NIVEAUS.find((x) => x.id === niveau.value)?.name ?? '')

async function speichern(neu: LektionLauf) {
  lauf.value = neu
  await api.speichereLektionLauf(neu)
}

/** Check-In starten: die Fragen laufen hier in diesem Fenster */
async function checkInStarten() {
  if (!lektion.value || !niveau.value) return
  keineFragen.value = false
  const r = await api.startCheckIn(testSchuelerId.value, lektion.value.fachId, lektion.value.themaId, ziele.value, niveau.value)
  if (!r) {
    keineFragen.value = true
    return
  }
  runde.value = r
  ansicht.value = 'fragen'
}
async function checkInUeberspringen() {
  if (lauf.value) await speichern({ ...lauf.value, checkin: 'uebersprungen' })
  ansicht.value = 'grundlagen'
}
/** Alle Fragen beantwortet: pro Lernziel zählen, wie viele richtig waren (beim ersten Versuch) */
async function checkInFertig(log: { ziel: string; sauber: boolean }[]) {
  if (!lauf.value) return
  const ergebnis: Record<string, CheckInErgebnis> = {}
  for (const id of ziele.value) {
    const l = log.filter((e) => e.ziel === id)
    ergebnis[id] = { richtig: l.filter((e) => e.sauber).length, gesamt: l.length }
  }
  runde.value = null
  await speichern({ ...lauf.value, checkin: 'fertig', checkinErgebnis: ergebnis })
  ansicht.value = 'rueckmeldung'
}

const ergebnisse = computed(() => ziele.value.map((id) => ({ id, name: lernzielName(id), ...(lauf.value?.checkinErgebnis[id] ?? { richtig: 0, gesamt: 0 }) })))
const gesamtRichtig = computed(() => ergebnisse.value.reduce((n, e) => n + e.richtig, 0))
const gesamtFragen = computed(() => ergebnisse.value.reduce((n, e) => n + e.gesamt, 0))
/** Kann das Kind schon: alle Fragen zu diesem Lernziel ohne Hilfe und gleich richtig */
const kannSchon = (id: string) => {
  const e = lauf.value?.checkinErgebnis[id]
  return !!e && e.gesamt > 0 && e.richtig === e.gesamt
}
const rueckmeldung = computed(() => {
  if (gesamtFragen.value === 0) return ''
  if (gesamtRichtig.value === gesamtFragen.value) return 'Super! Du kannst schon alles. Du darfst die Grundlagen überspringen.'
  if (gesamtRichtig.value === 0) return 'Hier lernst du Neues. Schau dir die Grundlagen in Ruhe an.'
  return 'Einiges kannst du schon. Bei den anderen Aufgaben helfen dir die Grundlagen.'
})

async function grundlageOeffnen(id: string) {
  inhalt.value = (await api.getLernzielInhalt(id)).erklaerung
  offeneGrundlage.value = id
  ansicht.value = 'grundlage'
}
function grundlageFertig() {
  if (offeneGrundlage.value && !angeschaut.value.includes(offeneGrundlage.value)) angeschaut.value.push(offeneGrundlage.value)
}
</script>

<template>
  <div v-if="lektion && lauf" class="lek" :class="fach ? `farbe-${fach.farbe}` : ''">
    <div class="lek__titelzeile">
      <div>
        <div class="lek__fach">{{ fach?.name }} · {{ lektion.klasse }} · {{ niveauName }}</div>
        <h1 class="lek__titel">{{ lektion.name }}</h1>
      </div>
      <button type="button" class="lek__beenden" @click="router.push(zielThema)">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" /></svg>
        Beenden
      </button>
    </div>

    <!-- Einstieg: Check-In -->
    <section v-if="ansicht === 'einstieg'" class="lek__seite lek__seite--mitte">
      <div class="lek__art">Check-In</div>
      <h2>Was kannst du schon?</h2>
      <p class="lek__text">Du kannst vielleicht schon einiges, was in diesem Unterthema vorkommt. Mit diesem Check findest du heraus, welche Aufgaben du noch brauchst und welche du überspringen kannst.</p>
      <p v-if="keineFragen" class="lek__hinweis">Zu diesem Niveau gibt es noch keine Fragen. Du kannst den Check-In überspringen.</p>
      <div class="lek__knoepfe">
        <button type="button" class="lek__weiter" @click="checkInStarten">Starten</button>
        <button type="button" class="lek__zweit lek__zweit--breit" @click="checkInUeberspringen">Check-In überspringen</button>
      </div>
    </section>

    <!-- Die Check-In-Fragen, direkt hier -->
    <SchuelerAufgabePage v-else-if="ansicht === 'fragen' && runde" :key="runde.aufgaben.length + ':' + ziele.join()" :eingebettet="{ runde, ohneHilfe: true }" @fertig="checkInFertig" />

    <!-- Rückmeldung -->
    <section v-else-if="ansicht === 'rueckmeldung'" class="lek__seite">
      <div class="lek__art">Check-In</div>
      <h2>{{ gesamtRichtig }} von {{ gesamtFragen }} Fragen richtig</h2>
      <p>{{ rueckmeldung }}</p>
      <ul class="lek__ergebnis">
        <li v-for="e in ergebnisse" :key="e.id" :class="{ 'lek__ergebnis--gut': kannSchon(e.id) }">
          <span class="lek__ergebnis-name">{{ e.name }}</span>
          <span class="lek__ergebnis-zahl">{{ e.richtig }} von {{ e.gesamt }}</span>
        </li>
      </ul>
      <footer class="lek__fuss">
        <button type="button" class="lek__weiter" @click="ansicht = 'grundlagen'">Weiter</button>
      </footer>
    </section>

    <!-- Übersicht der Grundlagen -->
    <section v-else-if="ansicht === 'grundlagen'" class="lek__seite">
      <div class="lek__art">Grundlagen</div>
      <h2>Was willst du anschauen?</h2>
      <p>
        <template v-if="lauf.checkin === 'fertig'">Nach dem Check-In empfehlen wir dir, was du noch anschauen solltest. Du entscheidest selbst.</template>
        <template v-else>Such dir aus, was du anschauen willst.</template>
      </p>
      <div class="lek__kacheln">
        <button v-for="id in ziele" :key="id" type="button" class="lek__grundlage" :class="{ 'lek__grundlage--gut': kannSchon(id) }" @click="grundlageOeffnen(id)">
          <span class="lek__grundlage-name">{{ lernzielName(id) }}</span>
          <span v-if="kannSchon(id)" class="lek__marke lek__marke--gut">Kannst du schon · kannst du überspringen</span>
          <span v-else-if="lauf.checkin === 'fertig'" class="lek__marke">Empfohlen</span>
          <span v-if="angeschaut.includes(id)" class="lek__marke lek__marke--da">Angeschaut</span>
        </button>
      </div>
    </section>

    <!-- Eine Grundlage -->
    <section v-else-if="ansicht === 'grundlage'" class="lek__seite">
      <div class="lek__art">Grundlagen</div>
      <h2>{{ offeneGrundlage ? lernzielName(offeneGrundlage) : '' }}</h2>
      <ErklaerungsKarten v-if="inhalt" :key="offeneGrundlage ?? ''" :erklaerung="inhalt" :faktor="1" @fertig="grundlageFertig" />
      <footer class="lek__fuss">
        <button type="button" class="lek__zweit" @click="ansicht = 'grundlagen'">Zurück</button>
      </footer>
    </section>
  </div>

  <div v-else-if="geladen" class="lek">
    <h1>Lektion nicht gefunden</h1>
    <ZurueckKnopf ziel="/schueler/kurse" name="Alle Kurse" />
  </div>
</template>

<style scoped>
.lek { display: flex; flex-direction: column; gap: 16px; color: var(--aufg-frage-text); }
button { font-family: inherit; cursor: pointer; }
.lek__titelzeile { display: flex; align-items: center; justify-content: space-between; gap: var(--abstand-3); }
.lek__fach { font-size: 15px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: var(--aufg-fach); }
.lek__titel { margin: 2px 0 0; font-size: 34px; font-weight: 700; letter-spacing: -0.01em; color: var(--aufg-frage-text); }
.lek__beenden { display: inline-flex; align-items: center; gap: 8px; height: 46px; padding: 0 22px; border-radius: 10px; border: 1px solid var(--aufg-beenden-rand); background: var(--aufg-beenden-flaeche); color: var(--aufg-beenden-text); font-size: 18px; font-weight: 600; }
.lek__beenden:hover { background: var(--aufg-zweit-flaeche); }

.lek__nummer { font-size: 15px; font-weight: 600; color: var(--aufg-text-klein); padding: 0 2px; }
.lek__nummer i { font-style: normal; margin: 0 8px; opacity: 0.6; }
.lek__nummer b { color: var(--aufg-frage-text); font-weight: 700; }

.lek__uebersicht { display: flex; gap: var(--abstand-2); overflow-x: auto; padding: 2px 2px 8px; scroll-snap-type: x proximity; scrollbar-width: thin; }
.lek__kachel {
  position: relative; flex: none; width: 240px; min-height: 62px; display: flex; flex-direction: column; justify-content: center; gap: 2px; padding: var(--abstand-2) var(--abstand-3);
  border-radius: 12px; border: 2px solid transparent; background: var(--aufg-karte); box-shadow: var(--aufg-buehne-schatten);
  color: var(--aufg-text-klein); text-align: left; scroll-snap-align: center; opacity: 0.65; transition: transform 0.15s ease, opacity 0.15s ease, border-color 0.15s ease;
}
.lek__kachel:hover { opacity: 1; transform: translateY(-2px); }
.lek__kachel--da { opacity: 0.9; }
.lek__kachel--jetzt { opacity: 1; }
.lek__kachel--ansicht { opacity: 1; border-color: var(--aufg-chip-rand); color: var(--aufg-frage-text); }
.lek__kachel-art { display: flex; justify-content: space-between; align-items: center; gap: var(--abstand-2); font-size: var(--text-normal); font-weight: 700; color: inherit; }
.lek__kachel-art svg { flex: none; color: var(--aufg-richtig-2); }
.lek__kachel-ziel { font-size: var(--text-klein); font-weight: 500; line-height: 1.2; color: var(--aufg-text-klein); display: -webkit-box; -webkit-line-clamp: 2; line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }

.lek__seite {
  position: relative; flex: 1 0 auto; display: flex; flex-direction: column; gap: 14px; box-sizing: border-box; min-height: 420px; padding: 22px 28px 20px;
  border-radius: 12px; background: var(--aufg-karte); box-shadow: var(--aufg-buehne-schatten);
}
.lek__seite--mitte { align-items: center; justify-content: center; text-align: center; }
.lek__art { font-size: 15px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: var(--aufg-fach); }
.lek__seite h2 { margin: 0; font-size: max(26px, var(--text-aufg-frage)); font-weight: 700; line-height: 1.2; text-wrap: pretty; color: var(--aufg-frage-text); }
.lek__seite p { margin: 0; font-size: 22px; font-weight: 500; color: var(--aufg-text-klein); }
.lek__hinweis { font-size: 18px; }
.lek__haken { padding: 12px; border-radius: 50%; background: var(--aufg-richtig-hinter); color: var(--aufg-richtig-2); }

.lek__fuss { margin-top: auto; padding-top: 14px; display: flex; justify-content: flex-end; align-items: center; gap: 16px; flex-wrap: wrap; }
.lek__knoepfe { display: flex; gap: 16px; align-items: center; flex-wrap: wrap; justify-content: center; margin-top: var(--abstand-3); }
.lek__weiter { display: inline-flex; align-items: center; justify-content: center; width: 260px; height: 66px; border-radius: 12px; border: 0; background: var(--aufg-knopf-flaeche); box-shadow: var(--aufg-knopf-schatten); color: var(--aufg-knopf-text); font-size: 23px; font-weight: 700; }
.lek__weiter:hover { filter: brightness(1.04); }
.lek__zweit { display: inline-flex; align-items: center; justify-content: center; width: 200px; height: 66px; border-radius: 12px; border: 2px solid var(--aufg-zweit-rand); background: var(--aufg-zweit-flaeche); color: var(--aufg-chip-text); font-size: 22px; font-weight: 700; }
.lek__zweit:hover { filter: brightness(1.15); }

.lek__text { max-width: 640px; line-height: 1.4; }
.lek__zweit--breit { width: 300px; }
.lek__ergebnis { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: var(--abstand-2); }
.lek__ergebnis li { display: flex; justify-content: space-between; gap: var(--abstand-3); padding: var(--abstand-2) var(--abstand-3); border-radius: 10px; border: 2px solid var(--aufg-zweit-rand); font-size: 20px; font-weight: 600; }
.lek__ergebnis--gut { border-color: var(--aufg-richtig-2) !important; }
.lek__ergebnis-zahl { font-weight: 700; color: var(--aufg-frage-text); }
.lek__kacheln { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: var(--abstand-3); }
.lek__grundlage { display: flex; flex-direction: column; align-items: flex-start; gap: 8px; min-height: 110px; padding: var(--abstand-3); border-radius: 12px; border: 2px solid var(--aufg-zweit-rand); background: var(--aufg-zweit-flaeche); color: var(--aufg-frage-text); text-align: left; transition: transform 0.15s ease; }
.lek__grundlage:hover { transform: translateY(-2px); }
.lek__grundlage--gut { border-color: var(--aufg-richtig-2); }
.lek__grundlage-name { font-size: 22px; font-weight: 700; line-height: 1.2; }
.lek__marke { font-size: var(--text-klein); font-weight: 700; padding: 3px 10px; border-radius: 999px; background: var(--aufg-chip-flaeche); color: var(--aufg-chip-text); }
.lek__marke--gut { background: var(--aufg-richtig-hinter); color: var(--aufg-richtig-2); }
.lek__marke--da { opacity: 0.8; }
@media (max-width: 760px) {
  .lek__titel { font-size: 26px; }
  .lek__kachel { width: 170px; }
  .lek__seite { padding: 16px; min-height: 360px; }
  .lek__seite h2 { font-size: 28px; }
  .lek__weiter, .lek__zweit { width: 100%; }
}
</style>
