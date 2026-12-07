<script setup lang="ts">
/* Eine Lektion (Modus «Lernen») in einem Niveau. Alles passiert in diesem einen Fenster.
   Aufbau: oben die Leiste «wie viel ist bearbeitet», in der Mitte die Seite, unten immer «Zurück» und «Weiter».
   Die Seiten: Check-In → Übersicht der Grundlagen → jede Grundlage → Lernkontrolle.
   Der Stand wird gespeichert, so geht es nach dem Neuanmelden dort weiter. (Die Inhalte der Seiten sind noch Platzhalter.) */
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api, LERNZIELE, NIVEAUS, type Lektion, type LektionLauf, type Niveau, type SchuelerFach } from '../api'
import { testSchuelerId } from '../composables/testSchueler'
import ZurueckKnopf from '../components/schueler/ZurueckKnopf.vue'

type Teil = 'Check-In' | 'Grundlagen' | 'Lernkontrolle'
interface Seite {
  id: string
  teil: Teil
  titel: string
}

const route = useRoute()
const router = useRouter()
const lektion = ref<Lektion | null>(null)
const fach = ref<SchuelerFach | null>(null)
const lauf = ref<LektionLauf | null>(null)
const geladen = ref(false)
/** Die Lernziele dieses Niveaus, zu denen es schon Aufgaben gibt (die anderen sind noch nicht gebaut) */
const ziele = ref<string[]>([])
const position = ref(0)
const lektionId = computed(() => String(route.params.lektionId))
const niveau = computed<Niveau | null>(() => {
  const n = String(route.params.niveau ?? '')
  return NIVEAUS.some((x) => x.id === n) ? (n as Niveau) : null
})
const lernzielName = (id: string) => LERNZIELE.find((z) => z.id === id)?.name ?? id
const niveauName = computed(() => NIVEAUS.find((x) => x.id === niveau.value)?.name ?? '')

/** Zurück geht immer zur Lektionen-Übersicht des Themas */
const zielThema = computed(() => (lektion.value ? `/schueler/lektionen/${lektion.value.fachId}/${lektion.value.themaId}` : '/schueler/kurse'))

const FRAGEN_IM_CHECKIN = 5
/** Alle Seiten der Reihe nach. Wer den Check-In überspringt, hat seine Seiten nicht in der Liste. */
const seiten = computed<Seite[]>(() => {
  const liste: Seite[] = []
  if (lauf.value?.checkin !== 'uebersprungen') {
    liste.push({ id: 'checkin-start', teil: 'Check-In', titel: 'Was kannst du schon?' })
    for (let i = 1; i <= FRAGEN_IM_CHECKIN; i++) liste.push({ id: `checkin-frage-${i}`, teil: 'Check-In', titel: `Frage ${i}` })
    liste.push({ id: 'checkin-ergebnis', teil: 'Check-In', titel: 'Das hast du schon gekonnt' })
  }
  liste.push({ id: 'uebersicht', teil: 'Grundlagen', titel: 'Was willst du anschauen?' })
  for (const z of ziele.value) liste.push({ id: `grundlage-${z}`, teil: 'Grundlagen', titel: lernzielName(z) })
  liste.push({ id: 'kontrolle', teil: 'Lernkontrolle', titel: 'Kannst du alles?' })
  return liste
})
const seite = computed(() => seiten.value[position.value] ?? null)
const gesehen = computed(() => lauf.value?.gesehen ?? [])
const bearbeitet = computed(() => seiten.value.filter((x) => gesehen.value.includes(x.id)).length)
/** Die Gruppen der Leiste oben (Check-In, Grundlagen, Lernkontrolle) mit ihren Seiten */
const gruppen = computed(() =>
  (['Check-In', 'Grundlagen', 'Lernkontrolle'] as Teil[])
    .map((teil) => ({ teil, seiten: seiten.value.map((x, i) => ({ ...x, i })).filter((x) => x.teil === teil) }))
    .filter((g) => g.seiten.length > 0),
)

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
      /* Weiter geht es bei der ersten Seite, die noch nicht angeschaut ist */
      const erste = seiten.value.findIndex((x) => !lauf.value?.gesehen.includes(x.id))
      position.value = erste === -1 ? seiten.value.length - 1 : erste
    }
    geladen.value = true
  },
  { immediate: true },
)

async function speichern(neu: LektionLauf) {
  const zahl = seiten.value.filter((x) => neu.gesehen.includes(x.id)).length
  lauf.value = { ...neu, prozent: Math.round((zahl / Math.max(1, seiten.value.length)) * 100), erledigt: zahl === seiten.value.length }
  await api.speichereLektionLauf(lauf.value)
}
async function alsGesehen(id: string) {
  if (lauf.value && !lauf.value.gesehen.includes(id)) await speichern({ ...lauf.value, gesehen: [...lauf.value.gesehen, id] })
}
const istErste = computed(() => position.value === 0)
const istLetzte = computed(() => position.value >= seiten.value.length - 1)
async function weiter() {
  if (!seite.value) return
  await alsGesehen(seite.value.id)
  if (istLetzte.value) router.push(zielThema.value)
  else position.value++
}
function zurueck() {
  if (position.value > 0) position.value--
}
function geheZu(id: string) {
  const i = seiten.value.findIndex((x) => x.id === id)
  if (i !== -1) position.value = i
}
async function checkInUeberspringen() {
  if (!lauf.value) return
  await speichern({ ...lauf.value, checkin: 'uebersprungen' })
  geheZu('uebersicht')
}
</script>

<template>
  <div v-if="lektion && lauf && seite" class="lek" :class="fach ? `farbe-${fach.farbe}` : ''">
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

    <!-- Oben: wie viel ist schon bearbeitet. Ein Klick auf ein Stück springt dorthin. -->
    <nav class="lek__leiste" aria-label="Fortschritt in der Lektion">
      <div class="lek__leiste-kopf"><b>{{ bearbeitet }}</b> von {{ seiten.length }} bearbeitet<i>·</i><b>{{ lauf.prozent }} %</b></div>
      <div class="lek__gruppen">
        <div v-for="g in gruppen" :key="g.teil" class="lek__gruppe" :style="{ flexGrow: g.seiten.length }">
          <div class="lek__gruppe-name">{{ g.teil }}</div>
          <div class="lek__stuecke">
            <button
              v-for="x in g.seiten"
              :key="x.id"
              type="button"
              class="lek__stueck"
              :class="{ 'lek__stueck--da': gesehen.includes(x.id), 'lek__stueck--jetzt': x.i === position }"
              :aria-current="x.i === position ? 'step' : undefined"
              :aria-label="x.titel"
              @click="position = x.i"
            ></button>
          </div>
        </div>
      </div>
    </nav>

    <!-- Mitte: die aktuelle Seite -->
    <section :key="seite.id" class="lek__seite" :class="{ 'lek__seite--mitte': seite.id === 'checkin-start' }">
      <div class="lek__art">{{ seite.teil }}</div>
      <h2>{{ seite.titel }}</h2>

      <template v-if="seite.id === 'checkin-start'">
        <p class="lek__text">Du kannst vielleicht schon einiges, was in diesem Unterthema vorkommt. Mit diesem Check findest du heraus, welche Aufgaben du noch brauchst und welche du überspringen kannst.</p>
        <div class="lek__knoepfe">
          <button type="button" class="lek__weiter" @click="weiter">Starten</button>
          <button type="button" class="lek__zweit lek__zweit--breit" @click="checkInUeberspringen">Check-In überspringen</button>
        </div>
      </template>

      <p v-else-if="seite.id.startsWith('checkin-frage')" class="lek__platz">Hier kommt später die Check-In-Frage.</p>
      <p v-else-if="seite.id === 'checkin-ergebnis'" class="lek__platz">Hier siehst du später, was du schon gekonnt hast.</p>

      <template v-else-if="seite.id === 'uebersicht'">
        <p>Such dir aus, was du anschauen willst. Wenn du den Check-In gemacht hast, siehst du hier, was wir dir empfehlen.</p>
        <div class="lek__kacheln">
          <button v-for="id in ziele" :key="id" type="button" class="lek__grundlage" @click="geheZu(`grundlage-${id}`)">
            <span class="lek__grundlage-name">{{ lernzielName(id) }}</span>
            <span v-if="gesehen.includes(`grundlage-${id}`)" class="lek__marke lek__marke--da">Angeschaut</span>
          </button>
        </div>
      </template>

      <p v-else-if="seite.id.startsWith('grundlage-')" class="lek__platz">Hier kommt später der Input der Lehrperson mit Animation und Fragen.</p>
      <p v-else-if="seite.id === 'kontrolle'" class="lek__platz">Hier kommt später die Lernkontrolle.</p>
    </section>

    <!-- Unten: immer vor und zurück -->
    <footer class="lek__unten">
      <button type="button" class="lek__zweit" :disabled="istErste" @click="zurueck">Zurück</button>
      <button type="button" class="lek__weiter" @click="weiter">{{ istLetzte ? 'Fertig' : 'Weiter' }}</button>
    </footer>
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

.lek__leiste { display: flex; flex-direction: column; gap: 8px; padding: var(--abstand-3); border-radius: 12px; background: var(--aufg-karte); box-shadow: var(--aufg-buehne-schatten); }
.lek__leiste-kopf { font-size: 15px; font-weight: 600; color: var(--aufg-text-klein); }
.lek__leiste-kopf i { font-style: normal; margin: 0 8px; opacity: 0.6; }
.lek__leiste-kopf b { color: var(--aufg-frage-text); font-weight: 700; }
.lek__gruppen { display: flex; gap: var(--abstand-3); }
.lek__gruppe { display: flex; flex-direction: column; gap: 6px; flex-basis: 0; min-width: 0; }
.lek__gruppe-name { font-size: var(--text-klein); font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: var(--aufg-text-klein); white-space: nowrap; }
.lek__stuecke { display: flex; gap: 4px; }
.lek__stueck { flex: 1; min-width: 6px; height: 14px; padding: 0; border: 2px solid transparent; border-radius: 999px; background: var(--aufg-zweit-flaeche); }
.lek__stueck--da { background: var(--aufg-richtig-2); }
.lek__stueck--jetzt { border-color: var(--aufg-frage-text); }
.lek__platz { padding: var(--abstand-4); border-radius: 12px; border: 2px dashed var(--aufg-zweit-rand); text-align: center; }
.lek__unten { display: flex; justify-content: space-between; align-items: center; gap: 16px; }
.lek__unten button:disabled { opacity: 0.4; cursor: default; }
@media (max-width: 760px) {
  .lek__titel { font-size: 26px; }
  .lek__kachel { width: 170px; }
  .lek__seite { padding: 16px; min-height: 360px; }
  .lek__seite h2 { font-size: 28px; }
  .lek__weiter, .lek__zweit { width: 100%; }
}
</style>
