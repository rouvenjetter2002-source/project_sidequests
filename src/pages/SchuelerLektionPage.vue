<script setup lang="ts">
/* Eine Lektion (Modus «Lernen») in einem Niveau. Alles passiert in diesem einen Fenster, in vier Teilen:
   1. Check-In (Einstieg: starten oder überspringen)
   2. Fragen zum Check-In (mit Zurück und Weiter, ohne sofortige Rückmeldung)
   3. Feedback zum Check-In
   4. Übersicht: Kacheln für Check-In, Grundlagen und Lernkontrolle
   Der Stand wird gespeichert. (Die Inhalte der Seiten sind noch Platzhalter.) */
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api, LERNZIELE, NIVEAUS, type Lektion, type LektionLauf, type Niveau, type SchuelerFach } from '../api'
import { testSchuelerId } from '../composables/testSchueler'
import ZurueckKnopf from '../components/schueler/ZurueckKnopf.vue'

type Ansicht = 'start' | 'fragen' | 'feedback' | 'uebersicht' | 'grundlage' | 'kontrolle'

const route = useRoute()
const router = useRouter()
const lektion = ref<Lektion | null>(null)
const fach = ref<SchuelerFach | null>(null)
const lauf = ref<LektionLauf | null>(null)
const geladen = ref(false)
/** Die Lernziele dieses Niveaus, zu denen es schon Aufgaben gibt (die anderen sind noch nicht gebaut) */
const ziele = ref<string[]>([])
const ansicht = ref<Ansicht>('start')
const frage = ref(0)
const offeneGrundlage = ref('')
const FRAGEN = 5
const lektionId = computed(() => String(route.params.lektionId))
const niveau = computed<Niveau | null>(() => {
  const n = String(route.params.niveau ?? '')
  return NIVEAUS.some((x) => x.id === n) ? (n as Niveau) : null
})
const lernzielName = (id: string) => LERNZIELE.find((z) => z.id === id)?.name ?? id
const niveauName = computed(() => NIVEAUS.find((x) => x.id === niveau.value)?.name ?? '')
/** Zurück geht immer zur Lektionen-Übersicht des Themas */
const zielThema = computed(() => (lektion.value ? `/schueler/lektionen/${lektion.value.fachId}/${lektion.value.themaId}` : '/schueler/kurse'))

const gesehen = computed(() => lauf.value?.gesehen ?? [])
const checkInErledigt = computed(() => lauf.value?.checkin === 'fertig' || lauf.value?.checkin === 'uebersprungen')
/** Wie viel ist bearbeitet: der Check-In, jede Grundlage und die Lernkontrolle zählen je einen Teil */
const teileGesamt = computed(() => ziele.value.length + 2)
const teileFertig = computed(() => (checkInErledigt.value ? 1 : 0) + ziele.value.filter((z) => gesehen.value.includes(`grundlage-${z}`)).length + (gesehen.value.includes('kontrolle') ? 1 : 0))
const prozent = computed(() => Math.round((teileFertig.value / teileGesamt.value) * 100))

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
      lauf.value = { schuelerId: kind, lektionId: id, niveau: n, checkin: 'offen', checkinErgebnis: {}, prozent: 0, erledigt: false, ...gespeichert, gesehen: gespeichert?.gesehen ?? [] }
      ansicht.value = lauf.value.checkin === 'offen' ? 'start' : 'uebersicht'
      frage.value = 0
    }
    geladen.value = true
  },
  { immediate: true },
)

async function speichern(neu: Partial<LektionLauf>) {
  if (!lauf.value) return
  lauf.value = { ...lauf.value, ...neu }
  lauf.value.prozent = prozent.value
  lauf.value.erledigt = teileFertig.value === teileGesamt.value
  await api.speichereLektionLauf(lauf.value)
}
async function alsGesehen(id: string) {
  if (lauf.value && !gesehen.value.includes(id)) await speichern({ gesehen: [...gesehen.value, id] })
}

/* 1. Check-In */
function starten() {
  frage.value = 0
  ansicht.value = 'fragen'
}
async function ueberspringen() {
  await speichern({ checkin: 'uebersprungen' })
  ansicht.value = 'uebersicht'
}
/* 2. Fragen: vor und zurück, am Ende zum Feedback */
function frageZurueck() {
  if (frage.value > 0) frage.value--
  else ansicht.value = lauf.value?.checkin === 'fertig' ? 'feedback' : 'start'
}
async function frageWeiter() {
  if (frage.value < FRAGEN - 1) {
    frage.value++
    return
  }
  await speichern({ checkin: 'fertig' })
  ansicht.value = 'feedback'
}
/* 4. Übersicht */
function checkInKachel() {
  if (lauf.value?.checkin === 'fertig') ansicht.value = 'feedback'
  else starten()
}
function grundlageOeffnen(id: string) {
  offeneGrundlage.value = id
  ansicht.value = 'grundlage'
}
async function grundlageFertig() {
  await alsGesehen(`grundlage-${offeneGrundlage.value}`)
  ansicht.value = 'uebersicht'
}
async function kontrolleFertig() {
  await alsGesehen('kontrolle')
  ansicht.value = 'uebersicht'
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

    <!-- Oben: wie viel ist schon bearbeitet -->
    <div class="lek__leiste" role="progressbar" :aria-valuenow="prozent" aria-valuemin="0" aria-valuemax="100" :aria-label="`${prozent} Prozent bearbeitet`">
      <div class="lek__balken"><div class="lek__fuellung" :style="{ width: `${prozent}%` }"></div></div>
      <div class="lek__leiste-text"><b>{{ prozent }} %</b> bearbeitet</div>
    </div>

    <!-- 1. Check-In -->
    <section v-if="ansicht === 'start'" class="lek__seite lek__seite--mitte">
      <div class="lek__art">Check-In</div>
      <h2>Was kannst du schon?</h2>
      <p class="lek__text">Du kannst vielleicht schon einiges, was in diesem Unterthema vorkommt. Mit diesem Check findest du heraus, welche Aufgaben du noch brauchst und welche du überspringen kannst.</p>
      <div class="lek__knoepfe">
        <button type="button" class="lek__weiter" @click="starten">Starten</button>
        <button type="button" class="lek__zweit lek__zweit--breit" @click="ueberspringen">Check-In überspringen</button>
      </div>
    </section>

    <!-- 2. Fragen zum Check-In -->
    <template v-else-if="ansicht === 'fragen'">
      <section class="lek__seite">
        <div class="lek__art">Check-In · Frage {{ frage + 1 }} von {{ FRAGEN }}</div>
        <h2>Frage {{ frage + 1 }}</h2>
        <p class="lek__platz">Hier kommt später die Frage.</p>
      </section>
      <footer class="lek__unten">
        <button type="button" class="lek__zweit" @click="frageZurueck">Zurück</button>
        <button type="button" class="lek__weiter" @click="frageWeiter">{{ frage < FRAGEN - 1 ? 'Weiter' : 'Check-In abschliessen' }}</button>
      </footer>
    </template>

    <!-- 3. Feedback zum Check-In -->
    <template v-else-if="ansicht === 'feedback'">
      <section class="lek__seite">
        <div class="lek__art">Check-In</div>
        <h2>So war dein Check-In</h2>
        <p class="lek__platz">Hier siehst du später, was du schon kannst und was du noch üben solltest.</p>
      </section>
      <footer class="lek__unten">
        <button type="button" class="lek__zweit" @click="starten">Zurück zu den Fragen</button>
        <button type="button" class="lek__weiter" @click="ansicht = 'uebersicht'">Weiter zur Übersicht</button>
      </footer>
    </template>

    <!-- 4. Übersicht -->
    <section v-else-if="ansicht === 'uebersicht'" class="lek__seite">
      <div class="lek__art">Übersicht</div>
      <h2>Was willst du machen?</h2>
      <div class="lek__kacheln">
        <button type="button" class="lek__kachel" :class="{ 'lek__kachel--da': checkInErledigt }" @click="checkInKachel">
          <span class="lek__kachel-teil">Check-In</span>
          <span class="lek__kachel-name">Was kannst du schon?</span>
          <span class="lek__marke" :class="{ 'lek__marke--da': checkInErledigt }">{{ lauf.checkin === 'fertig' ? 'Gemacht · Feedback ansehen' : lauf.checkin === 'uebersprungen' ? 'Übersprungen · jetzt machen' : 'Noch nicht gemacht' }}</span>
        </button>
        <button v-for="id in ziele" :key="id" type="button" class="lek__kachel" :class="{ 'lek__kachel--da': gesehen.includes(`grundlage-${id}`) }" @click="grundlageOeffnen(id)">
          <span class="lek__kachel-teil">Grundlagen</span>
          <span class="lek__kachel-name">{{ lernzielName(id) }}</span>
          <span class="lek__marke" :class="{ 'lek__marke--da': gesehen.includes(`grundlage-${id}`) }">{{ gesehen.includes(`grundlage-${id}`) ? 'Angeschaut' : 'Noch offen' }}</span>
        </button>
        <button type="button" class="lek__kachel" :class="{ 'lek__kachel--da': gesehen.includes('kontrolle') }" @click="ansicht = 'kontrolle'">
          <span class="lek__kachel-teil">Lernkontrolle</span>
          <span class="lek__kachel-name">Kannst du alles?</span>
          <span class="lek__marke" :class="{ 'lek__marke--da': gesehen.includes('kontrolle') }">{{ gesehen.includes('kontrolle') ? 'Gemacht' : 'Noch offen' }}</span>
        </button>
      </div>
    </section>

    <!-- Eine Grundlage / die Lernkontrolle (Platzhalter) -->
    <template v-else>
      <section class="lek__seite">
        <div class="lek__art">{{ ansicht === 'kontrolle' ? 'Lernkontrolle' : 'Grundlagen' }}</div>
        <h2>{{ ansicht === 'kontrolle' ? 'Kannst du alles?' : lernzielName(offeneGrundlage) }}</h2>
        <p class="lek__platz">{{ ansicht === 'kontrolle' ? 'Hier kommt später die Lernkontrolle.' : 'Hier kommt später der Input der Lehrperson mit Animation und Fragen.' }}</p>
      </section>
      <footer class="lek__unten">
        <button type="button" class="lek__zweit" @click="ansicht = 'uebersicht'">Zur Übersicht</button>
        <button type="button" class="lek__weiter" @click="ansicht === 'kontrolle' ? kontrolleFertig() : grundlageFertig()">Fertig</button>
      </footer>
    </template>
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

.lek__leiste { display: flex; align-items: center; gap: var(--abstand-3); }
.lek__balken { flex: 1; height: 12px; border-radius: 999px; background: var(--aufg-zweit-flaeche); overflow: hidden; }
.lek__fuellung { height: 100%; border-radius: 999px; background: var(--aufg-richtig-2); transition: width 0.4s ease; }
.lek__leiste-text { flex: none; font-size: 15px; font-weight: 600; color: var(--aufg-text-klein); }
.lek__leiste-text b { color: var(--aufg-frage-text); font-weight: 700; }

.lek__seite {
  position: relative; display: flex; flex-direction: column; gap: 14px; box-sizing: border-box; min-height: 420px; padding: 28px 32px;
  border-radius: 12px; background: var(--aufg-karte); box-shadow: var(--aufg-buehne-schatten);
}
.lek__seite--mitte { align-items: center; justify-content: center; text-align: center; }
.lek__art { font-size: 15px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: var(--aufg-fach); }
.lek__seite h2 { margin: 0; font-size: max(26px, var(--text-aufg-frage)); font-weight: 700; line-height: 1.2; text-wrap: pretty; color: var(--aufg-frage-text); }
.lek__seite p { margin: 0; font-size: 22px; font-weight: 500; color: var(--aufg-text-klein); }
.lek__text { max-width: 640px; line-height: 1.4; }
.lek__platz { padding: var(--abstand-4); border-radius: 12px; border: 2px dashed var(--aufg-zweit-rand); text-align: center; }
.lek__knoepfe { display: flex; gap: 16px; align-items: center; flex-wrap: wrap; justify-content: center; margin-top: var(--abstand-3); }
.lek__unten { display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap; }

.lek__kacheln { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: var(--abstand-3); margin-top: var(--abstand-2); }
.lek__kachel { display: flex; flex-direction: column; align-items: flex-start; gap: 8px; min-height: 140px; padding: var(--abstand-3); border-radius: 12px; border: 2px solid var(--aufg-zweit-rand); background: var(--aufg-zweit-flaeche); color: var(--aufg-frage-text); text-align: left; transition: transform 0.15s ease, border-color 0.15s ease; }
.lek__kachel:hover { transform: translateY(-2px); }
.lek__kachel--da { border-color: var(--aufg-richtig-2); }
.lek__kachel-teil { font-size: var(--text-klein); font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: var(--aufg-fach); }
.lek__kachel-name { font-size: 22px; font-weight: 700; line-height: 1.2; }
.lek__marke { margin-top: auto; font-size: var(--text-klein); font-weight: 700; padding: 3px 10px; border-radius: 999px; background: var(--aufg-chip-flaeche); color: var(--aufg-chip-text); }
.lek__marke--da { background: var(--aufg-richtig-hinter); color: var(--aufg-richtig-2); }

.lek__weiter { display: inline-flex; align-items: center; justify-content: center; min-width: 260px; height: 66px; padding: 0 24px; border-radius: 12px; border: 0; background: var(--aufg-knopf-flaeche); box-shadow: var(--aufg-knopf-schatten); color: var(--aufg-knopf-text); font-size: 22px; font-weight: 700; }
.lek__weiter:hover { filter: brightness(1.04); }
.lek__zweit { display: inline-flex; align-items: center; justify-content: center; min-width: 200px; height: 66px; padding: 0 24px; border-radius: 12px; border: 2px solid var(--aufg-zweit-rand); background: var(--aufg-zweit-flaeche); color: var(--aufg-chip-text); font-size: 20px; font-weight: 700; }
.lek__zweit:hover { filter: brightness(1.15); }
.lek__zweit--breit { min-width: 300px; }
@media (max-width: 760px) {
  .lek__titel { font-size: 26px; }
  .lek__seite { padding: 18px; min-height: 360px; }
  .lek__seite h2 { font-size: 28px; }
  .lek__weiter, .lek__zweit { width: 100%; min-width: 0; }
  .lek__leiste-text { display: none; }
}
</style>
