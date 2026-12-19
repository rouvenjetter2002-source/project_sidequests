<script setup lang="ts">
/* Erklärung zum Mitmachen für «Regel auswählen».
   Schritt 1: Das Kind tippt die neuen Hölzchen in Figur 3 und Figur 4 an. Es sind immer gleich viele.
   Schritt 2: Es schreibt die Regel auf («Bei jeder neuen Figur kommen _ Hölzchen dazu»).
   Schritt 3 («Jetzt du!»): andere Folge, gleiche Regel. Zwei Versuche: erster Fehler = Tipp, zweiter = Lösung.
   «Weiter» geht erst, wenn der Schritt gelöst ist. */
import { computed, nextTick, ref } from 'vue'
import type { ErklaerungsHoelzchenRegelMitmach } from '../../api'
import { hoelzchenAnzahl, hoelzchenMasse, hoelzchenPlaetze, hoelzchenZuwachs, type HoelzchenForm } from '../../api/hoelzchen'
import HoelzchenFigur from './HoelzchenFigur.vue'

const props = defineProps<{ daten: ErklaerungsHoelzchenRegelMitmach; ohneSperre?: boolean }>()
const emit = defineEmits<{ fertig: [] }>()

const ANZAHL = 3
const schritt = ref(0)
const letzte = computed(() => schritt.value === ANZAHL - 1)
const H = (f: HoelzchenForm, m: number) => hoelzchenAnzahl(f, m)
const form = computed(() => (schritt.value === 2 ? props.daten.frage.form : props.daten.form))
const z = computed(() => hoelzchenZuwachs(form.value))
const zForm = (f: HoelzchenForm) => hoelzchenZuwachs(f)

/** Welche Figuren zeigt der Schritt? */
const figuren = computed(() => (schritt.value === 2 ? [1, 2, 3] : [2, 3, 4]))

/* ---------- Schritt 1: neue Hölzchen antippen ---------- */
const getippt = ref<Record<number, number[]>>({ 3: [], 4: [] })
const meldung = ref('')
const falsch = ref<{ fig: number; i: number } | null>(null)
const neueAnzahl = (fig: number) => hoelzchenPlaetze(props.daten.form, fig).filter((p) => p.fig === fig).length
const schritt1Fertig = computed(() => [3, 4].every((f) => getippt.value[f].length === neueAnzahl(f)))
function tippen(fig: number, i: number, hFig: number, wisch = false) {
  if (schritt1Fertig.value) return
  /* Beim Drüberwischen werden alte Hölzchen einfach übersprungen (keine Fehlermeldung) */
  if (wisch && hFig !== fig) return
  if (hFig !== fig) {
    meldung.value = fig === 2 ? 'Figur 2 vergleichst du mit Figur 1. Tippe bei Figur 3 und Figur 4.' : `Dieses Hölzchen liegt schon in Figur ${fig - 1}.`
    falsch.value = null
    nextTick(() => { falsch.value = { fig, i } })
    setTimeout(() => { if (falsch.value?.fig === fig && falsch.value.i === i) falsch.value = null }, 700)
    return
  }
  if (getippt.value[fig]?.includes(i)) return
  meldung.value = ''
  getippt.value = { ...getippt.value, [fig]: [...getippt.value[fig], i] }
}

/* ---------- Schritt 2 und 3: Regel aufschreiben ---------- */
const eingabe = ref(['', ''])
const stand = ref([
  { fehler: 0, fertig: 'offen' as 'offen' | 'richtig' | 'loesung', meldung: '' },
  { fehler: 0, fertig: 'offen' as 'offen' | 'richtig' | 'loesung', meldung: '' },
])
function nurZiffern(e: Event, k: number) {
  const el = e.target as HTMLInputElement
  el.value = el.value.replace(/\D/g, '').slice(0, 2)
  eingabe.value[k] = el.value
}
function pruefen() {
  const k = schritt.value - 1
  const s = stand.value[k]
  if (s.fertig !== 'offen' || eingabe.value[k] === '') return
  const v = Number(eingabe.value[k])
  if (v === z.value) {
    s.fertig = 'richtig'
    s.meldung = ''
    return
  }
  s.fehler += 1
  if (s.fehler >= 2) {
    eingabe.value[k] = String(z.value)
    s.fertig = 'loesung'
    s.meldung = ''
    return
  }
  const f = form.value
  s.meldung = [1, 2, 3, 4].some((m) => H(f, m) === v)
    ? 'Das sind alle Hölzchen einer Figur. Gesucht sind nur die neuen.'
    : v === z.value + 1 || v === z.value - 1 || v === 2 * z.value
      ? 'Zähle die neuen Hölzchen noch einmal: Was liegt in der Figur mehr als in der Figur davor?'
      : 'Vergleiche zwei Figuren nebeneinander. Wie viele Hölzchen sind es mehr?'
}

const geloest = computed(() => (schritt.value === 0 ? schritt1Fertig.value : stand.value[schritt.value - 1].fertig !== 'offen'))
const geschafft = computed(() => !!props.ohneSperre || geloest.value)
const aktuell = computed(() => (schritt.value > 0 ? stand.value[schritt.value - 1] : null))
const zeigeMarken = computed(() => schritt.value === 1 || (schritt.value === 2 && geloest.value))

/* ---------- Grössen ---------- */
const boxB = computed(() => Math.min(640, (typeof window !== 'undefined' ? window.innerWidth : 700) - 72))
const breiten = computed(() => {
  const m = figuren.value.map((n) => hoelzchenMasse(form.value, n))
  const b = m.map((v) => v.b * 64 + 36)
  const h = m.map((v) => v.h * 64 + 36)
  const mobil = typeof window !== 'undefined' && window.innerWidth < 760
  const zellB = (boxB.value - 30) / 3
  const zellH = mobil ? 110 : 170
  const sk = Math.min(...b.map((v, i) => Math.min(zellB / v, zellH / h[i])))
  return b.map((v) => Math.round(v * sk))
})

const titel = computed(() => (['Die neuen Hölzchen', 'Die Regel aufschreiben', 'Jetzt du!'])[schritt.value])
const satz = computed(() => {
  if (schritt.value === 0) return schritt1Fertig.value ? `In Figur 3 und in Figur 4 sind es je ${z.value} neue Hölzchen.\nEs kommen immer gleich viele dazu.` : 'Vergleiche die Figuren. Tippe in Figur 3 und in Figur 4 die neuen Hölzchen an.'
  if (schritt.value === 1) return geloest.value ? 'Das ist die Regel der Folge.' : 'Wie viele Hölzchen kommen bei jeder neuen Figur dazu? Trage die Zahl in die Regel ein.'
  return geloest.value ? 'Das ist die Regel dieser Folge.' : 'Eine andere Folge. Trage die Zahl in die Regel ein.'
})
const aufforderung = computed(() => (schritt.value === 0 ? 'Tippe alle neuen Hölzchen an.' : 'Trage die Zahl ein und tippe auf «Prüfen».'))
const gruen = computed(() => geloest.value)
const fehlerText = computed(() => (schritt.value === 0 ? meldung.value : aktuell.value?.fertig === 'offen' ? aktuell.value.meldung : ''))

const weiterVersteckt = ref(false)
function zurueck() {
  if (schritt.value > 0) schritt.value -= 1
}
function weiter() {
  if (!geschafft.value) return
  if (letzte.value) {
    emit('fertig')
    return
  }
  weiterVersteckt.value = true
  schritt.value += 1
  nextTick(() => { weiterVersteckt.value = false })
}
void zForm
</script>

<template>
  <div class="er">
    <div class="er__kopf">
      <h3>Erklärung</h3>
      <ol class="punkte" :aria-label="`Schritt ${schritt + 1} von ${ANZAHL}`">
        <li v-for="i in ANZAHL" :key="i" class="punkt" :class="{ 'punkt--jetzt': i - 1 === schritt, 'punkt--da': i - 1 < schritt }" />
      </ol>
    </div>

    <div :key="schritt" class="er__karte" :class="{ 'er__karte--weg': weiterVersteckt }" aria-live="polite">
      <div class="er__text">
        <div class="er__titel"><span class="nr">{{ schritt + 1 }}</span>{{ titel }}</div>
        <p :key="satz" class="er__satz" :class="{ 'er__satz--ok': gruen }">{{ satz }}</p>
        <div class="er__melde" aria-live="polite">
          <p v-if="fehlerText" :key="fehlerText + (aktuell?.fehler ?? 0)" class="er__meldung er__meldung--fehler">{{ fehlerText }}</p>
        </div>
      </div>

      <div class="er__buehne">
        <div class="reihe">
          <div v-for="(fig, k) in figuren" :key="fig" class="spalte">
            <div class="zaehler-platz">
              <span v-if="schritt === 0 && fig >= 3" :key="getippt[fig].length" class="zaehler" :class="{ 'zaehler--voll': getippt[fig].length === neueAnzahl(fig) }">{{ getippt[fig].length }}</span>
            </div>
            <HoelzchenFigur
              :form="form"
              :figur="fig"
              :breite="breiten[k]"
              :neu-fig="schritt === 0 ? undefined : (zeigeMarken && fig > figuren[0] ? fig : undefined)"
              :tippbar="schritt === 0"
              :getippt="schritt === 0 ? (getippt[fig] ?? []) : undefined"
              :falsch-nr="schritt === 0 && falsch?.fig === fig ? falsch.i : undefined"
              @tippen="(i, hf, wisch) => tippen(fig, i, hf, wisch)"
            />
            <span class="figurname">Figur {{ fig }}</span>
          </div>
        </div>

        <div class="regel">
          <span>Bei jeder neuen Figur kommen</span>
          <span v-if="schritt === 0" :key="String(schritt1Fertig)" class="luecke" :class="{ 'luecke--voll': schritt1Fertig }">{{ schritt1Fertig ? z : '?' }}</span>
          <input v-else class="eingabe" :class="{ 'eingabe--falsch': aktuell!.fehler > 0 && aktuell!.fertig === 'offen', 'eingabe--ok': geloest }" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="2" autocomplete="off" :value="eingabe[schritt - 1]" :disabled="aktuell!.fertig !== 'offen'" aria-label="Wie viele Hölzchen kommen dazu?" @input="nurZiffern($event, schritt - 1)" @keydown.enter.prevent="pruefen" />
          <span>Hölzchen dazu.</span>
        </div>
        <button v-if="schritt > 0 && aktuell!.fertig === 'offen'" type="button" class="pruefen" :disabled="eingabe[schritt - 1] === ''" @click="pruefen">Prüfen</button>
      </div>
    </div>

    <div class="er__fuss">
      <button v-if="schritt > 0" type="button" class="zurueck" @click="zurueck">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
        Zurück
      </button>
      <span v-if="!geschafft" class="er__sperre">{{ aufforderung }}</span>
      <button type="button" class="weiter" :class="{ 'weiter--frei': geschafft }" :disabled="!geschafft" @click="weiter">
        <svg v-if="geschafft" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
        <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
        {{ letzte ? 'Verstanden' : 'Weiter' }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.er { display: flex; flex-direction: column; gap: 10px; width: 100%; }
.er__kopf { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.er h3 { margin: 0; font-size: 30px; color: var(--aufg-gold-text); }
.punkte { list-style: none; margin: 0; padding: 0; display: flex; gap: 8px; }
.punkt { width: 12px; height: 12px; border-radius: 50%; background: var(--aufg-gold-hinter); border: 1.5px solid var(--aufg-gold-rand); transition: background 0.2s, transform 0.2s; }
.punkt--da { background: var(--aufg-gold-rand); }
.punkt--jetzt { background: var(--aufg-gold-1); transform: scale(1.25); }

.er__karte { display: flex; flex-direction: column; gap: 8px; padding: 4px 0; animation: karte-rein 0.35s ease-out; }
.er__karte--weg { opacity: 0; }
.er__text { width: 100%; min-width: 0; box-sizing: border-box; display: flex; flex-direction: column; align-items: center; text-align: center; gap: 8px; color: var(--aufg-frage-text); }
.er__titel { display: flex; align-items: center; justify-content: center; gap: 12px; font-size: 26px; font-weight: 700; color: var(--aufg-gold-text); }
.nr { flex: none; width: 30px; height: 30px; display: grid; place-items: center; border-radius: 50%; background: linear-gradient(180deg, var(--aufg-gold-1), var(--aufg-gold-2)); color: var(--aufg-knopf-text); font-size: 17px; font-weight: 800; animation: nr-pop 0.4s ease-out; }
.er__satz { margin: 0; min-height: 68px; font-size: 24px; font-weight: 600; line-height: 1.3; text-wrap: balance; max-width: 760px; white-space: pre-line; overflow-wrap: anywhere; }
.er__satz--ok { color: var(--aufg-richtig); }
.er__melde { min-height: 0; display: flex; align-items: flex-start; justify-content: center; }
.er__meldung { margin: 0; font-size: 20px; font-weight: 600; animation: satz-rein 0.3s ease-out; }
.er__meldung--fehler { padding: 8px 14px; border-radius: 10px; border: 2px solid var(--aufg-falsch-rand); background: var(--aufg-falsch-hinter); color: var(--aufg-frage-text); }

.er__buehne { display: flex; flex-direction: column; align-items: center; justify-content: center; }
.strahlfeld { width: min(680px, 100%); height: 100%; box-sizing: border-box; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; }
.strahlbox { position: relative; width: min(540px, 100%); aspect-ratio: 520 / 360; }
.strahl { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.strahl__figur { position: absolute; top: 0; height: 47%; translate: -50% 0; display: flex; align-items: flex-end; justify-content: center; }
.fig-rein { animation: fig-rein 0.4s ease-out both; }
.hopser { fill: var(--aufg-antwort-a-1); stroke: #fff; stroke-width: 3; filter: drop-shadow(0 3px 3px rgba(0, 0, 0, 0.5)); }
.hopser__ring { fill: var(--aufg-faerbe-hover); }
.landung { fill: none; stroke: var(--aufg-antwort-a-1); stroke-width: 5; transform-box: fill-box; transform-origin: center; animation: landung 0.7s ease-out both; }
.ende--zahl { transform-origin: 0 0; animation: zahl-pop 0.3s ease-out; }
.achse { stroke: var(--aufg-frage-text); stroke-width: 5; stroke-linecap: round; }
.strich { stroke: var(--aufg-frage-text); stroke-width: 4; stroke-linecap: round; }
.bogen { stroke: var(--aufg-antwort-a-1); stroke-width: 5; stroke-linecap: round; stroke-dasharray: 1 1; }
.pfeil { fill: var(--aufg-antwort-a-1); }
.pille { transform-box: fill-box; transform-origin: center; animation: pille-pop 0.45s cubic-bezier(0.2, 1.5, 0.4, 1) both; }
.pille__form { fill: var(--aufg-antwort-a-1); stroke: var(--aufg-antwort-a-kante); stroke-width: 2; }
.pille__zahl { fill: var(--aufg-knopf-text); font-size: 26px; font-weight: 800; }
.ende { fill: var(--aufg-frage-text); font-size: 30px; font-weight: 800; }
.ende--frage { fill: var(--aufg-gold-text); opacity: 0.6; }
.s__figur { fill: var(--aufg-text-klein); font-size: 17px; font-weight: 700; }

.eingabe { width: 96px; height: 78px; box-sizing: border-box; text-align: center; font: inherit; font-size: 48px; font-weight: 800; color: var(--aufg-frage-text); background: var(--aufg-faerbe-leer); border: 3px solid var(--aufg-gold-rand); border-radius: 14px; outline: none; padding: 0; }
.eingabe--strahl { position: absolute; translate: -50% -50%; width: 92px; height: 42px; font-size: 30px; border-radius: 10px; }
.eingabe:focus { border-color: var(--aufg-antwort-e-1); box-shadow: 0 0 0 4px var(--aufg-faerbe-hover); }
.eingabe--falsch { border-color: var(--aufg-falsch); animation: wackeln 0.45s ease-in-out; }
.pruefen { flex: none; height: 56px; min-width: 120px; padding: 0 26px; border: 0; border-radius: 14px; font: inherit; font-size: 22px; font-weight: 700; cursor: pointer; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-antwort-a-1), var(--aufg-antwort-a-2)); box-shadow: 0 4px 0 var(--aufg-antwort-a-kante); }
.sprung { font-size: 28px; font-weight: 800; }
.pruefen:disabled { opacity: 0.45; cursor: not-allowed; }
.pruefen:active:not(:disabled) { transform: translateY(2px); box-shadow: 0 2px 0 var(--aufg-antwort-a-kante); }

.zurueck { display: inline-flex; align-items: center; gap: 8px; height: 48px; padding: 0 16px; margin-right: auto; border: 0; border-radius: 12px; background: transparent; color: var(--aufg-frage-text); font: inherit; font-size: 19px; font-weight: 600; cursor: pointer; opacity: 0.8; }
.zurueck:hover { opacity: 1; background: var(--aufg-zweit-flaeche); }
.er__fuss { display: flex; align-items: center; justify-content: flex-end; gap: 14px; }
.er__sperre { font-size: 18px; font-weight: 600; color: var(--aufg-frage-text); opacity: 0.75; text-align: right; }
.weiter { display: inline-flex; align-items: center; gap: 10px; height: 58px; padding: 0 26px; border: 2px solid var(--aufg-gold-rand); border-radius: 14px; font: inherit; font-size: 22px; font-weight: 700; cursor: not-allowed; color: var(--aufg-frage-text); background: var(--aufg-zweit-flaeche); opacity: 0.7; }
.weiter--frei { border-color: transparent; cursor: pointer; opacity: 1; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-gold-1), var(--aufg-gold-2)); box-shadow: 0 4px 0 var(--aufg-gold-kante); animation: bereit 0.9s ease-out; }

@keyframes karte-rein { from { opacity: 0; transform: translateX(18px); } }
@keyframes satz-rein { from { opacity: 0; transform: translateY(8px); } }
@keyframes nr-pop { 0% { transform: scale(0.3); } 60% { transform: scale(1.25); } }
@keyframes fig-rein { from { opacity: 0; transform: translateY(10px); } }
@keyframes pille-pop { from { opacity: 0; transform: scale(0.3); } }
@keyframes zahl-pop { 0% { transform: scale(0.5); } 60% { transform: scale(1.3); } }
@keyframes landung { from { opacity: 1; transform: scale(0.4); } to { opacity: 0; transform: scale(2.6); } }
@keyframes band-rein { from { opacity: 0; transform: scale(0.6); } to { opacity: 1; transform: scale(1); } }
@keyframes wackeln { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
@keyframes bereit { 0% { transform: scale(0.92); } 55% { transform: scale(1.07); } }

@media (prefers-reduced-motion: reduce) {
  .er__karte, .nr, .er__meldung, .pille, .fig-rein, .ende--zahl, .landung { animation: none; }
}

@media (max-width: 760px) {
  .er h3 { font-size: 24px; }
  .er__titel { font-size: 22px; }
  .er__satz { font-size: 20px; min-height: 78px; }
  .eingabe { width: 84px; height: 66px; font-size: 40px; }
  .eingabe--strahl { width: 58px; height: 36px; font-size: 24px; }
  .weiter { flex: 1; justify-content: center; height: 56px; font-size: 20px; }
  .zurueck { height: 56px; }
  .er__fuss { flex-wrap: wrap; justify-content: stretch; }
  .er__sperre { width: 100%; text-align: center; font-size: 16px; }
}
.reihe { display: flex; align-items: flex-end; justify-content: center; gap: 22px; }
.spalte { display: flex; flex-direction: column; align-items: center; justify-content: flex-end; gap: 8px; }
.zaehler-platz { height: 54px; display: grid; place-items: center; }
.zaehler { min-width: 54px; height: 54px; padding: 0 8px; box-sizing: border-box; display: grid; place-items: center; border-radius: 50%; font-size: 30px; font-weight: 800; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-gold-1), var(--aufg-gold-2)); box-shadow: 0 3px 0 var(--aufg-gold-kante); animation: zahl-pop 0.35s ease-out; }
.zaehler--voll { animation: zahl-pop 0.5s ease-out; }
.figurname { font-size: 17px; font-weight: 700; color: var(--aufg-text-klein); }
.regel { margin-top: 18px; display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 10px 14px; font-size: 26px; font-weight: 700; color: var(--aufg-frage-text); text-align: center; }
.luecke { width: 96px; height: 78px; box-sizing: border-box; display: grid; place-items: center; border: 3px dashed var(--aufg-gold-rand); border-radius: 14px; font-size: 48px; font-weight: 800; color: var(--aufg-gold-text); animation: zahl-pop 0.4s ease-out; }
.luecke--voll { border-style: solid; border-color: var(--aufg-richtig-ring); color: var(--aufg-frage-text); }
.eingabe--ok { border-color: var(--aufg-richtig-ring); }
.er__buehne { gap: 0; min-height: 300px; }
.pruefen { margin-top: 16px; }
@keyframes zahl-pop { 0% { transform: scale(0.4); } 60% { transform: scale(1.25); } }
@media (max-width: 760px) {
  .regel { font-size: 20px; }
  .reihe { gap: 12px; }
}
</style>
