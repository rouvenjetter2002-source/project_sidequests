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
        <button type="button" class="lek__kachel" :class="{ 'lek__kachel--da': lauf.checkin === 'fertig' }" @click="checkInKachel">
          <span class="lek__kachel-oben">
            <span class="lek__symbol"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 11.5l2.2 2.2L15.5 9.5" /><rect x="4" y="3.5" width="16" height="17" rx="3" /><path d="M8 17h8" /></svg></span>
            <svg v-if="lauf.checkin === 'fertig'" class="lek__haken" width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Gemacht"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
          </span>
          <span class="lek__kachel-mitte">
            <span class="lek__kachel-teil">Check-In</span>
            <span class="lek__kachel-name">Was kannst du schon?</span>
          </span>
          <span class="lek__status">
            <span>{{ lauf.checkin === 'fertig' ? 'Feedback ansehen' : lauf.checkin === 'uebersprungen' ? 'Jetzt machen' : 'Starten' }}</span>
            <svg class="lek__pfeil" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
          </span>
        </button>
        <button v-for="id in ziele" :key="id" type="button" class="lek__kachel" :class="{ 'lek__kachel--da': gesehen.includes(`grundlage-${id}`) }" @click="grundlageOeffnen(id)">
          <span class="lek__kachel-oben">
            <span class="lek__symbol"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5C6.5 4.5 9.5 4.5 12 6c2.5-1.5 5.5-1.5 8-.5v13c-2.5-1-5.5-1-8 .5-2.5-1.5-5.5-1.5-8-.5z" /><path d="M12 6v13" /></svg></span>
            <svg v-if="gesehen.includes(`grundlage-${id}`)" class="lek__haken" width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Gemacht"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
          </span>
          <span class="lek__kachel-mitte">
            <span class="lek__kachel-teil">Grundlagen</span>
            <span class="lek__kachel-name">{{ lernzielName(id) }}</span>
          </span>
          <span class="lek__status">
            <span>{{ gesehen.includes(`grundlage-${id}`) ? 'Nochmal ansehen' : 'Anschauen' }}</span>
            <svg class="lek__pfeil" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
          </span>
        </button>
        <button type="button" class="lek__kachel" :class="{ 'lek__kachel--da': gesehen.includes('kontrolle') }" @click="ansicht = 'kontrolle'">
          <span class="lek__kachel-oben">
            <span class="lek__symbol"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 4h8v5a4 4 0 0 1-8 0z" /><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4" /><path d="M12 13v4M8.5 20h7M10 17h4" /></svg></span>
            <svg v-if="gesehen.includes('kontrolle')" class="lek__haken" width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Gemacht"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
          </span>
          <span class="lek__kachel-mitte">
            <span class="lek__kachel-teil">Lernkontrolle</span>
            <span class="lek__kachel-name">Kannst du alles?</span>
          </span>
          <span class="lek__status">
            <span>{{ gesehen.includes('kontrolle') ? 'Nochmal machen' : 'Starten' }}</span>
            <svg class="lek__pfeil" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
          </span>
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

.lek__kacheln { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 270px), 1fr)); gap: var(--abstand-4); margin-top: var(--abstand-2); }
.lek__kachel {
  position: relative; display: grid; grid-template-rows: auto 1fr auto; gap: var(--abstand-3); min-height: 220px; padding: var(--abstand-4) var(--abstand-5); text-align: left;
  border: 0; border-radius: var(--radius-kachel); color: var(--farbe-text-hell);
  background: var(--kachel-glanz), linear-gradient(rgba(8, 14, 26, 0.32), rgba(8, 14, 26, 0.32)), linear-gradient(160deg, var(--k1) 0%, var(--k2) 45%, var(--k3) 100%);
  box-shadow: 0 8px 18px -8px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.14);
  transition: transform 0.22s ease, box-shadow 0.22s ease;
}
.lek__kachel:hover, .lek__kachel:focus-visible { transform: translateY(-3px); box-shadow: 0 12px 22px -8px rgba(0, 0, 0, 0.65), inset 0 1px 0 rgba(255, 255, 255, 0.18); }
.lek__kachel-oben { display: flex; align-items: center; justify-content: space-between; }
.lek__symbol { width: 60px; height: 60px; display: grid; place-items: center; border-radius: 50%; background: rgba(255, 255, 255, 0.18); }
.lek__haken { flex: none; padding: 4px; border-radius: 50%; background: rgba(255, 255, 255, 0.85); color: var(--aufg-richtig-2); }
.lek__kachel-mitte { display: flex; flex-direction: column; justify-content: flex-start; gap: 4px; padding-top: 4px; }
.lek__kachel-teil { font-size: var(--text-klein); font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; opacity: 0.85; text-shadow: var(--kachel-text-schatten); }
.lek__kachel-name { font-size: 28px; font-weight: 700; line-height: 1.12; text-shadow: var(--kachel-text-schatten); }
.lek__status { display: flex; align-items: center; justify-content: space-between; gap: var(--abstand-2); padding: 10px 16px; border-radius: 999px; background: rgba(0, 0, 0, 0.26); font-size: var(--text-normal); font-weight: 700; }
.lek__kachel:hover .lek__pfeil { transform: translateX(3px); }
.lek__pfeil { transition: transform 0.2s ease; }
.lek__kachel--da .lek__status { background: rgba(255, 255, 255, 0.22); }
@media (prefers-reduced-motion: reduce) { .lek__kachel, .lek__pfeil { transition: none; } }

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
