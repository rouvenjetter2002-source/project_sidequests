<script setup lang="ts">
/* Erklärung zum Mitmachen: Bruch einer Menge (Zähler 1).
   Karte 1: Die Gruppen antippen und zählen: das ist der Nenner.
   Karte 2: Eine Gruppe nehmen und ihre Dinge zählen: der Zähler ist 1.
   Karte 3: Mini-Frage mit anderen Dingen (zwei Versuche). «Weiter» geht erst, wenn die Karte gelöst ist. */
import { computed, nextTick, ref } from 'vue'
import type { ErklaerungsMengeMitmach } from '../../api'

const props = defineProps<{ daten: ErklaerungsMengeMitmach; ohneSperre?: boolean }>()
const emit = defineEmits<{ fertig: [] }>()

const ANZAHL = 3
const schritt = ref(0)

const WOERTER = {
  apfel: { sg: 'Apfel', pl: 'Äpfel', dat: 'Äpfeln' },
  kugel: { sg: 'Kugel', pl: 'Kugeln', dat: 'Kugeln' },
  stern: { sg: 'Stern', pl: 'Sterne', dat: 'Sternen' },
}
const aktuell = computed(() => (schritt.value === 2 ? props.daten.frage : props.daten))
const w = computed(() => WOERTER[aktuell.value.art])
const m = computed(() => aktuell.value.n / aktuell.value.d)
const mDaten = computed(() => props.daten.n / props.daten.d)
const gruppen = computed(() => Array.from({ length: aktuell.value.d }, (_, g) => Array.from({ length: m.value }, (_, i) => g * m.value + i)))

/* ---------- Karte 1 ---------- */
const gruppeGezaehlt = ref<number[]>([])
const alleGruppen = computed(() => gruppeGezaehlt.value.length >= props.daten.d)
/* ---------- Karte 2 ---------- */
const gewaehlteGruppe = ref<number | null>(null)
const dingeGezaehlt = ref<number[]>([])
const alleDinge = computed(() => dingeGezaehlt.value.length >= mDaten.value)
/* ---------- Karte 3 ---------- */
const eingabe = ref('')
const versuche = ref(0)
const ergebnis = ref<'offen' | 'richtig' | 'loesung'>('offen')
const hilfeGruppen = ref(false)
const rueckmeldung = ref('')
const zeigeLoesung = computed(() => ergebnis.value !== 'offen')
const meldung = ref('')
const wackel = ref<string | null>(null)

const geschafft = computed(() => !!props.ohneSperre || [alleGruppen.value, alleDinge.value, zeigeLoesung.value][schritt.value])
const aufforderung = computed(() => [
  'Tippe zuerst alle Gruppen an.',
  'Tippe zuerst alle Dinge einer Gruppe an.',
  'Schreibe zuerst die Zahl und tippe auf «Prüfen».',
][schritt.value])

const funken = ref<{ id: number; x: number; y: number; r: number; c: number; g: number }[]>([])
let funkenNr = 0
function feiern(menge = 16) {
  funken.value = Array.from({ length: menge }, (_, i) => {
    const wi = (Math.PI * 2 * i) / menge + Math.random() * 0.4
    const weite = 70 + Math.random() * 90
    return { id: ++funkenNr, x: Math.round(Math.cos(wi) * weite), y: Math.round(Math.sin(wi) * weite - 20), r: Math.round(Math.random() * 360), c: i % 4, g: 6 + Math.round(Math.random() * 6) }
  })
}
const FUNKEN_FARBEN = ['var(--aufg-antwort-b-1)', 'var(--aufg-antwort-a-1)', 'var(--aufg-antwort-e-1)', 'var(--aufg-antwort-d-1)']
function wackeln(schluessel: string) {
  wackel.value = schluessel
  window.setTimeout(() => { if (wackel.value === schluessel) wackel.value = null }, 500)
}

function gruppeTippen(g: number) {
  meldung.value = ''
  if (schritt.value === 0) {
    if (gruppeGezaehlt.value.includes(g)) return
    gruppeGezaehlt.value = [...gruppeGezaehlt.value, g]
    if (alleGruppen.value) feiern()
  }
}
function dingTippen(g: number, i: number) {
  if (schritt.value !== 1) return
  meldung.value = ''
  if (gewaehlteGruppe.value === null) gewaehlteGruppe.value = g
  if (g !== gewaehlteGruppe.value) {
    wackeln(`d${i}`)
    meldung.value = 'Nimm nur eine Gruppe.'
    return
  }
  if (dingeGezaehlt.value.includes(i) || alleDinge.value) return
  dingeGezaehlt.value = [...dingeGezaehlt.value, i]
  if (alleDinge.value) feiern()
}
function taste(e: KeyboardEvent, aktion: () => void) {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault()
    aktion()
  }
}

const ziffern = (t: string) => t.replace(/[^0-9]/g, '').slice(0, 2)
function pruefen() {
  if (ergebnis.value !== 'offen') return
  if (eingabe.value === '') {
    rueckmeldung.value = 'Schreibe eine Zahl.'
    return
  }
  const z = Number(eingabe.value)
  const { n, d } = props.daten.frage
  const mm = n / d
  if (z === mm) {
    ergebnis.value = 'richtig'
    rueckmeldung.value = ''
    hilfeGruppen.value = true
    feiern(26)
    return
  }
  versuche.value += 1
  hilfeGruppen.value = true
  if (versuche.value >= 2) {
    ergebnis.value = 'loesung'
    rueckmeldung.value = ''
    eingabe.value = String(mm)
    return
  }
  if (z === n) rueckmeldung.value = `Das sind alle ${n}.`
  else if (z === d) rueckmeldung.value = 'Das ist die Anzahl der Gruppen.'
  else rueckmeldung.value = `Teile die ${n} ${WOERTER[props.daten.frage.art].pl} in ${d} gleiche Gruppen.`
}

function zurueck() {
  if (schritt.value === 0) return
  funken.value = []
  meldung.value = ''
  schritt.value -= 1
}
const weiterVersteckt = ref(false)
function weiter() {
  if (!geschafft.value) return
  if (schritt.value === ANZAHL - 1) {
    emit('fertig')
    return
  }
  weiterVersteckt.value = true
  funken.value = []
  meldung.value = ''
  schritt.value += 1
  nextTick(() => { weiterVersteckt.value = false })
}

/* Sind die Gruppen schon getrennt? In der Mini-Frage erst nach einem Fehler. */
const getrennt = computed(() => schritt.value < 2 || hilfeGruppen.value)
const oben = computed(() => (schritt.value === 1 && alleDinge.value ? 1 : null))
const unten = computed(() => (schritt.value === 0 ? (alleGruppen.value ? props.daten.d : null) : schritt.value === 1 ? props.daten.d : null))
const fq = computed(() => props.daten.frage)
const frageText = computed(() => `Wie viele ${WOERTER[fq.value.art].pl} sind 1/${fq.value.d} von ${fq.value.n} ${WOERTER[fq.value.art].dat}?`)
const alleItems = computed(() => Array.from({ length: aktuell.value.n }, (_, i) => i))
const gruppenNr = (g: number) => (schritt.value === 0 && gruppeGezaehlt.value.includes(g) ? gruppeGezaehlt.value.indexOf(g) + 1 : null)
function gruppeKlasse(g: number) {
  return {
    'gr--tippbar': schritt.value === 0 && !gruppeGezaehlt.value.includes(g),
    'gr--n': schritt.value === 0 && gruppeGezaehlt.value.includes(g),
    'gr--gewaehlt': schritt.value === 1 && gewaehlteGruppe.value === g,
    'gr--blass': schritt.value === 1 && alleDinge.value && gewaehlteGruppe.value !== g,
    'gr--loesung': schritt.value === 2 && ergebnis.value !== 'offen' && g === 0,
    'gr--blass2': schritt.value === 2 && ergebnis.value !== 'offen' && g !== 0,
  }
}
function dingZahl(g: number, i: number): number | null {
  if (schritt.value === 1 && gewaehlteGruppe.value === g && dingeGezaehlt.value.includes(i)) return dingeGezaehlt.value.indexOf(i) + 1
  if (schritt.value === 2 && ergebnis.value !== 'offen' && g === 0) return i + 1
  return null
}
</script>

<template>
  <div class="mg">
    <div class="mg__kopf">
      <h3>Erklärung</h3>
      <ol class="punkte" :aria-label="`Schritt ${schritt + 1} von ${ANZAHL}`">
        <li v-for="i in ANZAHL" :key="i" class="punkt" :class="{ 'punkt--jetzt': i - 1 === schritt, 'punkt--da': i - 1 < schritt }" />
      </ol>
    </div>

    <div :key="schritt" class="mg__karte" :class="{ 'mg__karte--weg': weiterVersteckt }" aria-live="polite">
      <div class="mg__text">
        <div class="mg__titel"><span class="nr">{{ schritt + 1 }}</span>
          <template v-if="schritt === 0">In wie viele Gruppen wird geteilt?</template>
          <template v-else-if="schritt === 1">Wie viele sind in einer Gruppe?</template>
          <template v-else>Jetzt du!</template>
        </div>
        <p v-if="schritt === 0 && !alleGruppen" class="mg__satz">{{ daten.n }} {{ w.pl }} sind in gleiche Gruppen geteilt. Tippe jede Gruppe an und zähle mit.</p>
        <p v-else-if="schritt === 0" class="mg__satz mg__satz--rein">Es sind <b class="n">{{ daten.d }} Gruppen</b>. Das ist der <b class="n">Nenner</b>: Er sagt, in wie viele gleiche Gruppen geteilt wird.</p>
        <p v-else-if="schritt === 1 && !alleDinge" class="mg__satz">Tippe eine Gruppe an und zähle ihre {{ w.pl }}.</p>
        <p v-else-if="schritt === 1" class="mg__satz mg__satz--rein">Du nimmst <b class="z">1 Gruppe</b>. Das ist der <b class="z">Zähler</b>. In einer Gruppe {{ mDaten === 1 ? 'liegt' : 'liegen' }} <b class="z">{{ mDaten }} {{ mDaten === 1 ? w.sg : w.pl }}</b>: 1/{{ daten.d }} von {{ daten.n }} ist {{ mDaten }}.</p>
        <p v-else-if="ergebnis === 'offen'" class="mg__satz">{{ frageText }}</p>
        <p v-else-if="ergebnis === 'richtig'" class="mg__satz mg__satz--rein mg__satz--ok"><b>Richtig!</b> {{ fq.n }} : {{ fq.d }} = {{ m }}</p>
        <p v-else class="mg__satz mg__satz--rein mg__satz--loesung">{{ fq.n }} {{ WOERTER[fq.art].pl }} in {{ fq.d }} gleiche Gruppen: In einer Gruppe {{ m === 1 ? 'liegt' : 'liegen' }} <b>{{ m }}</b>.</p>
        <div class="mg__melde" aria-live="polite">
          <p v-if="meldung" :key="meldung" class="mg__meldung">{{ meldung }}</p>
          <p v-else-if="schritt === 2 && rueckmeldung && ergebnis === 'offen'" :key="rueckmeldung + versuche" class="mg__meldung mg__meldung--fehler">{{ rueckmeldung }}</p>
        </div>
      </div>

      <div class="mg__buehne">
        <div class="mengenfeld">
          <div v-if="getrennt" class="gruppen">
            <div v-for="(g, gi) in gruppen" :key="gi" class="gr" :class="gruppeKlasse(gi)" :role="schritt === 0 ? 'button' : undefined" :tabindex="schritt === 0 && gruppeKlasse(gi)['gr--tippbar'] ? 0 : undefined" :aria-label="schritt === 0 ? `Gruppe ${gi + 1} antippen` : undefined" @click="gruppeTippen(gi)" @keydown="taste($event, () => gruppeTippen(gi))">
              <span v-if="gruppenNr(gi)" :key="`n${gi}`" class="gr__nr">{{ gruppenNr(gi) }}</span>
              <span v-for="i in g" :key="i" class="ding" :class="[`ding--${aktuell.art}`, { 'ding--zaehl': dingZahl(gi, i) !== null, 'ding--wackel': wackel === `d${i}`, 'ding--tippbar': schritt === 1 && (gewaehlteGruppe === null || gewaehlteGruppe === gi) && !dingeGezaehlt.includes(i) }]" :role="schritt === 1 ? 'button' : undefined" :tabindex="schritt === 1 ? 0 : undefined" :aria-label="schritt === 1 ? `${w.sg} antippen` : undefined" @click.stop="dingTippen(gi, i)" @keydown="taste($event, () => dingTippen(gi, i))">
                <span v-if="dingZahl(gi, i) !== null" class="ding__zahl">{{ dingZahl(gi, i) }}</span>
              </span>
            </div>
          </div>
          <div v-else class="gruppen gruppen--ein">
            <div class="gr gr--ein">
              <span v-for="i in alleItems" :key="i" class="ding" :class="`ding--${aktuell.art}`" />
            </div>
          </div>
          <div class="funken" aria-hidden="true">
            <span v-for="f in funken" :key="f.id" class="funke" :style="{ '--x': `${f.x}px`, '--y': `${f.y}px`, '--r': `${f.r}deg`, '--g': `${f.g}px`, background: FUNKEN_FARBEN[f.c] }" />
          </div>
        </div>

        <div v-if="schritt <= 1" class="bruch">
          <div class="feld feld--oben" :class="{ 'feld--voll': oben !== null, 'feld--matt': schritt === 0 }"><span v-if="oben !== null" :key="`o${oben}`" class="feld__zahl feld__zahl--z">{{ oben }}</span><span v-else class="feld__leer">?</span></div>
          <span class="strich-b" />
          <div class="feld feld--unten" :class="{ 'feld--voll': unten !== null }"><span v-if="unten !== null" :key="`u${unten}`" class="feld__zahl feld__zahl--n">{{ unten }}</span><span v-else class="feld__leer">?</span></div>
          <span class="etikett etikett--oben" :class="{ 'etikett--aus': oben === null }">Zähler</span>
          <span class="etikett etikett--unten" :class="{ 'etikett--aus': unten === null }">Nenner</span>
        </div>
        <div v-else class="antwortzeile">
          <input v-model="eingabe" class="eingabe" inputmode="numeric" autocomplete="off" maxlength="2" aria-label="Antwort" :disabled="zeigeLoesung" :class="{ 'eingabe--ok': ergebnis === 'richtig', 'eingabe--loesung': ergebnis === 'loesung' }" @input="eingabe = ziffern(eingabe)" @keydown.enter.prevent="pruefen" />
          <button v-if="!zeigeLoesung" type="button" class="pruefen" @click="pruefen">Prüfen</button>
        </div>
      </div>
    </div>

    <div class="mg__fuss">
      <button v-if="schritt > 0" type="button" class="zurueck" @click="zurueck">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
        Zurück
      </button>
      <span v-if="!geschafft" class="mg__sperre">{{ aufforderung }}</span>
      <button type="button" class="weiter" :class="{ 'weiter--frei': geschafft }" :disabled="!geschafft" @click="weiter">
        <svg v-if="geschafft" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
        <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
        {{ schritt === ANZAHL - 1 ? 'Verstanden' : 'Weiter' }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.mg { display: flex; flex-direction: column; gap: 10px; width: 100%; }
.mg__kopf { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.mg h3 { margin: 0; font-size: 30px; color: var(--aufg-gold-text); }
.punkte { list-style: none; margin: 0; padding: 0; display: flex; gap: 8px; }
.punkt { width: 12px; height: 12px; border-radius: 50%; background: var(--aufg-gold-hinter); border: 1.5px solid var(--aufg-gold-rand); transition: background 0.2s, transform 0.2s; }
.punkt--da { background: var(--aufg-gold-rand); }
.punkt--jetzt { background: var(--aufg-gold-1); transform: scale(1.25); }

.mg__karte { display: flex; flex-direction: column; gap: 6px; min-height: 480px; padding: 6px 0; animation: karte-rein 0.35s ease-out; }
.mg__karte--weg { opacity: 0; }
.mg__text { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 8px; color: var(--aufg-frage-text); min-height: 190px; }
.mg__titel { display: flex; align-items: center; justify-content: center; gap: 12px; font-size: 26px; font-weight: 700; color: var(--aufg-gold-text); }
.nr { flex: none; width: 36px; height: 36px; display: grid; place-items: center; border-radius: 50%; background: linear-gradient(180deg, var(--aufg-gold-1), var(--aufg-gold-2)); color: var(--aufg-knopf-text); font-size: 20px; font-weight: 800; animation: nr-pop 0.5s ease-out; }
.mg__satz { margin: 0; font-size: 25px; font-weight: 600; line-height: 1.3; text-wrap: balance; max-width: 760px; }
.mg__satz--rein { animation: satz-rein 0.45s ease-out; }
.mg__satz--ok { color: var(--aufg-richtig); }
.mg__satz b.z { color: var(--aufg-antwort-b-1); }
.mg__satz b.n { color: var(--aufg-antwort-a-1); }
.mg__melde { min-height: 46px; display: flex; align-items: flex-start; justify-content: center; }
.mg__meldung { margin: 0; font-size: 20px; font-weight: 600; color: var(--aufg-antwort-e-1); animation: satz-rein 0.3s ease-out; }
.mg__meldung--fehler { padding: 8px 14px; border-radius: 10px; border: 2px solid var(--aufg-falsch-rand); background: var(--aufg-falsch-hinter); color: var(--aufg-frage-text); }

.mg__buehne { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 22px; flex: 1; }
.mengenfeld { position: relative; width: 100%; display: flex; justify-content: center; }
.gruppen { display: flex; flex-wrap: wrap; justify-content: center; gap: 16px; max-width: 760px; padding-top: 14px; }
.gr { position: relative; display: flex; flex-wrap: wrap; justify-content: center; align-content: center; gap: 6px; min-width: 70px; max-width: 190px; padding: 12px 12px; border: 3px dashed var(--aufg-gold-rand); border-radius: 16px; background: rgba(255, 255, 255, 0.05); transition: background 0.25s, border-color 0.25s, opacity 0.3s; }
.gr--ein { max-width: 560px; border-style: solid; }
.gr--tippbar { cursor: pointer; outline: none; }
.gr--tippbar:hover, .gr--tippbar:focus-visible { background: var(--aufg-faerbe-hover); border-color: var(--aufg-antwort-a-1); }
.gr--n { border-style: solid; border-color: var(--aufg-antwort-a-1); background: rgba(255, 255, 255, 0.12); animation: stueck-pop 0.4s ease-out; }
.gr--gewaehlt { border-style: solid; border-color: var(--aufg-antwort-b-1); background: rgba(255, 255, 255, 0.12); }
.gr--loesung { border-style: solid; border-color: var(--aufg-richtig); }
.gr--blass, .gr--blass2 { opacity: 0.35; }
.gr__nr { position: absolute; top: -16px; left: 50%; transform: translateX(-50%); min-width: 28px; height: 28px; padding: 0 6px; box-sizing: border-box; display: grid; place-items: center; border-radius: 14px; background: var(--aufg-antwort-a-1); color: var(--aufg-knopf-text); font-size: 18px; font-weight: 800; animation: zahl-pop 0.4s ease-out; }

.ding { position: relative; width: 38px; height: 38px; border-radius: 50%; display: grid; place-items: center; transition: transform 0.2s, box-shadow 0.2s; }
.ding--apfel { background: var(--aufg-falsch); }
.ding--kugel { background: var(--aufg-antwort-a-1); }
.ding--stern { background: var(--aufg-gold-1); border-radius: 12px; clip-path: polygon(50% 0, 62% 35%, 98% 35%, 69% 57%, 80% 92%, 50% 71%, 20% 92%, 31% 57%, 2% 35%, 38% 35%); }
.ding--tippbar { cursor: pointer; outline: none; }
.ding--tippbar:hover, .ding--tippbar:focus-visible { transform: scale(1.12); }
.ding--zaehl { box-shadow: 0 0 0 3px var(--aufg-antwort-b-1); animation: stueck-pop 0.4s ease-out; }
.ding--stern.ding--zaehl { box-shadow: none; filter: drop-shadow(0 0 4px var(--aufg-antwort-b-1)); }
.ding--wackel { animation: wackeln 0.45s ease-in-out; }
.ding__zahl { font-size: 20px; font-weight: 800; color: var(--aufg-knopf-text); animation: zahl-pop 0.4s ease-out; }

/* Bruch */
.bruch { position: relative; display: grid; grid-template-columns: auto; align-items: center; justify-items: center; row-gap: 6px; }
.feld { grid-column: 1; min-width: 96px; height: 78px; display: grid; place-items: center; border-radius: 14px; border: 3px dashed var(--aufg-gold-rand); background: var(--aufg-faerbe-leer); color: var(--aufg-frage-text); font-size: 56px; font-weight: 800; box-sizing: border-box; }
.feld--voll { border-style: solid; border-color: transparent; background: transparent; }
.feld--matt { opacity: 0.45; }
.feld__leer { color: var(--aufg-gold-text); opacity: 0.5; }
.feld__zahl { display: block; animation: zahl-gross 0.55s cubic-bezier(0.2, 1.4, 0.4, 1); }
.feld__zahl--z { color: var(--aufg-antwort-b-1); }
.feld__zahl--n { color: var(--aufg-antwort-a-1); }
.strich-b { grid-column: 1; width: 100%; height: 6px; border-radius: 4px; background: var(--aufg-frage-text); }
.feld--oben, .etikett--oben { grid-row: 1; }
.strich-b { grid-row: 2; }
.feld--unten, .etikett--unten { grid-row: 3; }
.etikett { position: absolute; left: 100%; margin-left: 18px; height: 78px; display: flex; align-items: center; white-space: nowrap; font-size: 24px; font-weight: 700; animation: satz-rein 0.4s ease-out; }
.etikett--oben { top: 0; color: var(--aufg-antwort-b-1); }
.etikett--unten { bottom: 0; color: var(--aufg-antwort-a-1); }
.etikett--aus { visibility: hidden; }

.antwortzeile { display: flex; align-items: center; gap: 16px; }
.eingabe { width: 110px; height: 70px; box-sizing: border-box; text-align: center; font: inherit; font-size: 44px; font-weight: 800; color: var(--aufg-frage-text); background: var(--aufg-faerbe-leer); border: 3px solid var(--aufg-gold-rand); border-radius: 14px; outline: none; }
.eingabe:focus { border-color: var(--aufg-antwort-e-1); box-shadow: 0 0 0 4px var(--aufg-faerbe-hover); }
.eingabe--ok { border-color: var(--aufg-richtig-rand); background: var(--aufg-richtig-hinter); }
.eingabe--loesung { border-color: var(--aufg-antwort-e-1); animation: zahl-gross 0.6s cubic-bezier(0.2, 1.4, 0.4, 1); }
.eingabe:disabled { opacity: 1; }
.pruefen { height: 56px; padding: 0 26px; border: 0; border-radius: 14px; font: inherit; font-size: 22px; font-weight: 700; cursor: pointer; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-antwort-a-1), var(--aufg-antwort-a-2)); box-shadow: 0 4px 0 var(--aufg-antwort-a-kante); }
.pruefen:active { transform: translateY(2px); box-shadow: 0 2px 0 var(--aufg-antwort-a-kante); }

.funken { position: absolute; left: 50%; top: 50%; width: 0; height: 0; pointer-events: none; }
.funke { position: absolute; left: 0; top: 0; width: var(--g); height: var(--g); border-radius: 30%; opacity: 0; animation: funke 0.9s cubic-bezier(0.15, 0.7, 0.3, 1) both; }

.zurueck { display: inline-flex; align-items: center; gap: 8px; height: 48px; padding: 0 16px; margin-right: auto; border: 0; border-radius: 12px; background: transparent; color: var(--aufg-frage-text); font: inherit; font-size: 19px; font-weight: 600; cursor: pointer; opacity: 0.8; }
.zurueck:hover { opacity: 1; background: var(--aufg-zweit-flaeche); }
.mg__fuss { display: flex; align-items: center; justify-content: flex-end; gap: 14px; }
.mg__sperre { font-size: 18px; font-weight: 600; color: var(--aufg-frage-text); opacity: 0.75; text-align: right; }
.weiter { display: inline-flex; align-items: center; gap: 10px; height: 58px; padding: 0 26px; border: 2px solid var(--aufg-gold-rand); border-radius: 14px; font: inherit; font-size: 22px; font-weight: 700; cursor: not-allowed; color: var(--aufg-frage-text); background: var(--aufg-zweit-flaeche); opacity: 0.8; transition: background 0.25s, color 0.25s, opacity 0.25s; }
.weiter--frei { border-color: transparent; cursor: pointer; opacity: 1; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-gold-1), var(--aufg-gold-2)); box-shadow: 0 4px 0 var(--aufg-gold-kante); animation: bereit 0.9s ease-out; }

@keyframes karte-rein { from { opacity: 0; transform: translateX(18px); } }
@keyframes satz-rein { from { opacity: 0; transform: translateY(8px); } }
@keyframes nr-pop { 0% { transform: scale(0.3); } 60% { transform: scale(1.25); } }
@keyframes stueck-pop { 0% { opacity: 0.6; } 100% { opacity: 1; } }
@keyframes zahl-pop { 0% { opacity: 0; transform: scale(0.2); } 65% { opacity: 1; transform: scale(1.35); } 100% { transform: scale(1); } }
@keyframes zahl-gross { 0% { opacity: 0; transform: scale(0.2) rotate(-12deg); } 100% { opacity: 1; transform: scale(1) rotate(0); } }
@keyframes wackeln { 0%, 100% { transform: translateX(0); } 20% { transform: translateX(-7px); } 40% { transform: translateX(7px); } 60% { transform: translateX(-4px); } 80% { transform: translateX(4px); } }
@keyframes funke { 0% { opacity: 1; transform: translate(0, 0) rotate(0) scale(1); } 100% { opacity: 0; transform: translate(var(--x), calc(var(--y) + 50px)) rotate(var(--r)) scale(0.4); } }
@keyframes bereit { 0% { transform: scale(0.92); } 55% { transform: scale(1.07); } }

@media (prefers-reduced-motion: reduce) {
  .mg__karte, .nr, .mg__satz--rein, .mg__meldung, .gr--n, .gr__nr, .ding--zaehl, .ding--wackel, .ding__zahl, .feld__zahl, .eingabe--loesung, .etikett, .funke, .weiter--frei { animation: none; }
  .funke { display: none; }
}

@media (max-width: 760px) {
  .mg h3 { font-size: 24px; }
  .mg__titel { font-size: 22px; }
  .mg__satz { font-size: 21px; }
  .mg__karte { min-height: 0; }
  .mg__text { min-height: 0; }
  .mg__melde { min-height: 40px; }
  .gruppen { gap: 12px; }
  .gr { padding: 10px 8px; gap: 4px; max-width: 140px; min-width: 54px; }
  .ding { width: 30px; height: 30px; }
  .ding__zahl { font-size: 16px; }
  .feld { min-width: 80px; height: 66px; font-size: 44px; }
  .etikett { font-size: 19px; height: 66px; margin-left: 12px; }
  .weiter { flex: 1; justify-content: center; height: 56px; font-size: 20px; }
  .zurueck { height: 56px; }
  .mg__fuss { flex-wrap: wrap; justify-content: stretch; }
  .mg__sperre { width: 100%; text-align: center; font-size: 16px; }
}
</style>
