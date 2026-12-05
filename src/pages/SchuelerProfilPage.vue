<script setup lang="ts">
/* Profil = Sammlung (Garderobe): oben die Vorschau, darunter Reiter mit allem, was man ausrüsten kann. */
import { computed, inject, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { api, darstellung, KATALOG, KATEGORIEN, type Ausruestung, type Gegenstand, type Kategorie, type Seltenheit } from '../api'
import { konfetti } from '../composables/konfetti'
import { startKey, testSchuelerId } from '../composables/testSchueler'
import AbzeichenMedaille from '../components/schueler/AbzeichenMedaille.vue'
import AufgabeBuehne from '../components/schueler/AufgabeBuehne.vue'
import FortschrittsLeiste from '../components/schueler/FortschrittsLeiste.vue'
import GegenstandBild from '../components/schueler/GegenstandBild.vue'
import HeldKarte from '../components/schueler/HeldKarte.vue'
import LeerFeld from '../components/schueler/LeerFeld.vue'

const start = inject(startKey)

const gespeichert = ref<Ausruestung | null>(null)
/** Was gerade angeprobiert wird (noch nicht gespeichert) */
const anprobe = ref<Ausruestung | null>(null)
const besitz = ref<Set<string>>(new Set())
const tab = ref<Kategorie>('figur')
const meldung = ref('')

async function laden() {
  const stand = await api.getGarderobe(testSchuelerId.value)
  gespeichert.value = stand.ausruestung
  anprobe.value = { ...stand.ausruestung }
  besitz.value = new Set(stand.besitz)
}
onMounted(laden)
watch(testSchuelerId, laden)

/** Startseite und Aufgabenseite lesen die Ausrüstung beim Laden der Startdaten */
async function startNeuLaden() {
  if (start) start.value = await api.getSchuelerStart(testSchuelerId.value)
}

const look = computed(() => (anprobe.value ? darstellung(anprobe.value) : null))
const vorschauStart = computed(() => {
  if (!start?.value || !look.value) return null
  return { ...start.value, schueler: { ...start.value.schueler, figur: look.value.figur, hintergrund: look.value.hintergrund } }
})

const geaendert = computed(() => !!anprobe.value && !!gespeichert.value && KATEGORIEN.some((k) => anprobe.value![k.id] !== gespeichert.value![k.id]))
const istBasis = computed(() => !!gespeichert.value && KATEGORIEN.every((k) => gespeichert.value![k.id] === BASIS(k.id)))
const BASIS = (k: Kategorie) => KATALOG.find((g) => g.kategorie === k && g.quelle === 'basis')?.id ?? ''

const gegenstaende = computed(() => {
  const liste = KATALOG.filter((g) => g.kategorie === tab.value)
  /* Basis zuerst */
  return [...liste].sort((a, b) => Number(b.quelle === 'basis') - Number(a.quelle === 'basis'))
})
const tabInfo = computed(() => KATEGORIEN.find((k) => k.id === tab.value)!)
const zaehlung = (k: Kategorie) => {
  const alle = KATALOG.filter((g) => g.kategorie === k)
  return { besitz: alle.filter((g) => besitz.value.has(g.id)).length, alle: alle.length }
}
const zaehlerTab = computed(() => zaehlung(tab.value))
const gesamt = computed(() => ({ besitz: KATALOG.filter((g) => besitz.value.has(g.id)).length, alle: KATALOG.length }))

const SELTENHEIT: Record<Seltenheit, string> = { gewoehnlich: 'Gewöhnlich', selten: 'Selten', episch: 'Episch', legendaer: 'Legendär' }
const markeText = (g: Gegenstand) => (g.quelle === 'basis' ? 'Basis' : SELTENHEIT[g.seltenheit])
const gesperrtText = (g: Gegenstand) => (g.quelle === 'lootbox' ? 'In Loot-Box' : 'Im Shop')

function anprobieren(g: Gegenstand) {
  if (!anprobe.value || !besitz.value.has(g.id)) return
  anprobe.value = { ...anprobe.value, [g.kategorie]: g.id }
}
async function ausruesten(g: Gegenstand) {
  const neu = await api.ruesteAus(testSchuelerId.value, g.kategorie, g.id)
  if (!neu || !anprobe.value) return
  gespeichert.value = neu
  anprobe.value = { ...anprobe.value, [g.kategorie]: g.id }
  await startNeuLaden()
}
async function alleAusruesten() {
  if (!anprobe.value || !gespeichert.value) return
  let stand: Ausruestung | null = gespeichert.value
  for (const k of KATEGORIEN) {
    if (anprobe.value[k.id] !== gespeichert.value[k.id]) stand = (await api.ruesteAus(testSchuelerId.value, k.id, anprobe.value[k.id])) ?? stand
  }
  gespeichert.value = stand
  await startNeuLaden()
}
function verwerfen() {
  if (gespeichert.value) anprobe.value = { ...gespeichert.value }
}
async function zuruecksetzen() {
  const basis = await api.setzeAusruestungZurueck(testSchuelerId.value)
  gespeichert.value = basis
  anprobe.value = { ...basis }
  await startNeuLaden()
}

/* Vorschau der Aufgabenseite: der Fortschritt läuft in einer Schleife durch zehn Aufgaben */
const ruhig = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
const position = ref(ruhig ? 3 : 0)
let takt: number | undefined
onMounted(() => {
  if (ruhig) return
  takt = window.setInterval(() => (position.value = (position.value + 1) % 11), 1300)
})
onBeforeUnmount(() => window.clearInterval(takt))
const verlauf = computed<('richtig' | 'falsch' | null)[]>(() => Array.from({ length: 10 }, (_, i) => (i < position.value ? (i === 2 ? 'falsch' : 'richtig') : null)))

function rundenendeAnsehen() {
  if (look.value?.effekt === 'konfetti') {
    konfetti(90)
    meldung.value = ''
  } else {
    meldung.value = 'Mit «Kein Effekt» passiert am Ende nichts.'
    window.setTimeout(() => (meldung.value = ''), 2500)
  }
}
</script>

<template>
  <section class="sammlung">
    <header class="kopf">
      <h1>Sammlung</h1>
      <p class="zaehler">{{ gesamt.besitz }} von {{ gesamt.alle }} im Besitz</p>
    </header>

    <div v-if="vorschauStart && look" class="vorschau" aria-label="Vorschau">
      <h2 class="klein">So sieht deine Startseite aus</h2>
      <div class="startvorschau"><HeldKarte :start="vorschauStart" /></div>

      <div class="vorschau__kopf">
        <h2 class="klein">So sieht deine Aufgabenseite aus</h2>
        <button type="button" class="knopf knopf--leise" @click="rundenendeAnsehen">Rundenende ansehen</button>
      </div>
      <AufgabeBuehne v-if="look.fortschritt === 'weg'" :verlauf="verlauf" :stufe="1" :figur="look.figur" :hintergrund="look.hintergrund" :position="position" />
      <FortschrittsLeiste v-else :verlauf="verlauf" :stufe="1" :position="position" />
      <p v-if="meldung" class="meldung" role="status">{{ meldung }}</p>
    </div>

    <div v-if="geaendert" class="anprobe" role="status">
      <span>Du probierst gerade etwas an. Es ist noch nicht gespeichert.</span>
      <span class="anprobe__knoepfe">
        <button type="button" class="knopf knopf--leise" @click="verwerfen">Zurück</button>
        <button type="button" class="knopf" @click="alleAusruesten">Ausrüsten</button>
      </span>
    </div>

    <div class="reiter" role="tablist" aria-label="Bereiche der Sammlung">
      <button v-for="k in KATEGORIEN" :id="`reiter-${k.id}`" :key="k.id" type="button" role="tab" class="reiter__eintrag" :class="{ 'reiter__eintrag--aktiv': tab === k.id }" :aria-selected="tab === k.id" @click="tab = k.id">
        {{ k.name }}
      </button>
    </div>

    <div class="bereich" role="tabpanel" :aria-labelledby="`reiter-${tab}`">
      <template v-if="tab === 'abzeichen'">
        <LeerFeld v-if="!start?.abzeichen.length" icon="abzeichen" text="Noch keine Abzeichen" />
        <div v-else class="abzeichen"><AbzeichenMedaille v-for="a in start.abzeichen" :key="a.id" :abzeichen="a" /></div>
      </template>
      <template v-else>
        <p class="zaehler zaehler--tab">{{ zaehlerTab.besitz }} von {{ zaehlerTab.alle }} im Besitz</p>
        <ul class="karten">
          <li v-for="g in gegenstaende" :key="g.id" class="karte" :class="{ 'karte--anprobe': anprobe?.[g.kategorie] === g.id, 'karte--gesperrt': !besitz.has(g.id) }">
            <button type="button" class="karte__bild" :disabled="!besitz.has(g.id)" :aria-label="`${g.name} anprobieren`" @click="anprobieren(g)">
              <GegenstandBild :id="g.id" />
            </button>
            <div class="karte__text">
              <span class="marke" :class="{ 'marke--basis': g.quelle === 'basis' }">{{ markeText(g) }}</span>
              <strong>{{ g.name }}</strong>
              <span class="beschreibung">{{ g.text }}</span>
            </div>
            <span v-if="!besitz.has(g.id)" class="knopf knopf--gesperrt">{{ gesperrtText(g) }}</span>
            <span v-else-if="gespeichert?.[g.kategorie] === g.id" class="knopf knopf--aktiv">Ausgerüstet</span>
            <button v-else type="button" class="knopf" @click="ausruesten(g)">Ausrüsten</button>
          </li>
        </ul>
        <p class="leer">{{ tabInfo.leerText }}</p>
      </template>
    </div>

    <button type="button" class="knopf knopf--leise zurueck" :disabled="istBasis && !geaendert" @click="zuruecksetzen">Alles auf Basis zurücksetzen</button>
  </section>
</template>

<style scoped>
.sammlung { display: flex; flex-direction: column; gap: 18px; min-width: 0; }
.kopf { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
h1 { margin: 0; font-size: var(--text-seite); font-weight: 700; }
h2.klein { margin: 0; font-size: 15px; font-weight: 600; color: var(--aufg-text-klein); }
.zaehler { margin: 0; color: var(--aufg-text-klein); font-size: 15px; }
.zaehler--tab { margin-bottom: 12px; }

.vorschau { display: flex; flex-direction: column; gap: 12px; }
.vorschau__kopf { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-top: 6px; }
.startvorschau { display: flex; flex-direction: column; height: var(--hoehe-held); }
.meldung { margin: 0; color: var(--aufg-text-klein); font-size: 14px; }

.anprobe { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; padding: 12px 16px; border-radius: var(--sammlung-radius); border: 1px solid var(--sammlung-anprobe); background: var(--sammlung-karte); font-size: 15px; }
.anprobe__knoepfe { display: flex; gap: 8px; }

.reiter { display: flex; gap: 6px; overflow-x: auto; scrollbar-width: none; border-bottom: 1px solid var(--sammlung-rand); }
.reiter::-webkit-scrollbar { display: none; }
.reiter__eintrag { flex: none; padding: 12px 14px; border: 0; border-bottom: 3px solid transparent; background: none; color: var(--aufg-text-klein); font: inherit; font-weight: 600; cursor: pointer; }
.reiter__eintrag--aktiv { color: var(--farbe-text); border-bottom-color: var(--sammlung-aktiv); }
.reiter__eintrag:focus-visible, .karte__bild:focus-visible, .knopf:focus-visible { outline: 2px solid var(--farbe-fokus); outline-offset: 2px; }

.karten { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 14px; }
.karte { display: flex; flex-direction: column; gap: 10px; padding: 10px; border-radius: var(--sammlung-radius); background: var(--sammlung-karte); border: 2px solid var(--sammlung-rand); }
.karte--anprobe { border-color: var(--sammlung-anprobe); }
.karte--gesperrt { opacity: 0.55; }
.karte__bild { display: block; aspect-ratio: 4 / 3; padding: 0; border: 0; border-radius: 8px; overflow: hidden; cursor: pointer; background: none; }
.karte__bild:disabled { cursor: default; }
.karte__text { display: flex; flex-direction: column; gap: 3px; flex: 1; }
.karte__text strong { font-size: 17px; }
.beschreibung { font-size: 13px; color: var(--aufg-text-klein); line-height: 1.35; }
.marke { font-size: 12px; font-weight: 600; letter-spacing: 0.04em; text-transform: uppercase; color: var(--aufg-text-klein); }
.marke--basis { color: var(--sammlung-aktiv); }

.knopf { display: inline-flex; align-items: center; justify-content: center; padding: 9px 16px; border-radius: 10px; border: 1px solid transparent; background: var(--aufg-richtig-2); color: var(--farbe-text); font: inherit; font-weight: 700; font-size: 14px; cursor: pointer; }
.knopf--leise { background: none; border-color: var(--sammlung-rand); color: var(--farbe-text-leise); }
.knopf--aktiv, .knopf--gesperrt { background: none; border-color: var(--sammlung-rand); color: var(--aufg-text-klein); cursor: default; }
.knopf:disabled { opacity: 0.45; cursor: default; }
.zurueck { align-self: flex-start; }
.leer { margin: 14px 0 0; color: var(--aufg-text-klein); font-size: 14px; }
.abzeichen { display: flex; flex-wrap: wrap; gap: 16px; }

@media (max-width: 760px) {
  h1 { font-size: 28px; }
  .startvorschau { height: auto; }
  .karten { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
  .beschreibung { display: none; }
}
</style>
