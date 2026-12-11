<script setup lang="ts">
/* Erklärung zum Mitmachen für «Wie viele kommen dazu?».
   Schritt 1: Das Kind vergleicht Figur 2 und Figur 3 und tippt die neuen Hölzchen an (eine Zahl zählt mit).
   Schritt 2: Auf dem Zahlenstrahl tippt es ein, wie viele beim Sprung dazukommen. Danach springt dasselbe noch einmal weiter.
   Schritt 3 («Jetzt du!»): andere Folge. Zwei Versuche: erster Fehler = kurzer Tipp, zweiter Fehler = die Lösung wird gezeigt.
   «Weiter» geht erst, wenn der Schritt gelöst ist. */
import { computed, nextTick, ref } from 'vue'
import type { ErklaerungsHoelzchenDazuMitmach } from '../../api'
import { hoelzchenAnzahl, hoelzchenMasse, hoelzchenPlaetze, hoelzchenZuwachs, type HoelzchenForm } from '../../api/hoelzchen'
import HoelzchenRaster from './HoelzchenRaster.vue'

const props = defineProps<{ daten: ErklaerungsHoelzchenDazuMitmach; ohneSperre?: boolean }>()
const emit = defineEmits<{ fertig: [] }>()

const ANZAHL = 3
const schritt = ref(0)
const letzte = computed(() => schritt.value === ANZAHL - 1)
const form = computed(() => props.daten.form)
const z = computed(() => hoelzchenZuwachs(form.value))
const H = (f: HoelzchenForm, m: number) => hoelzchenAnzahl(f, m)

/* ---------- Schritt 1: neue Hölzchen antippen ---------- */
const plaetze3 = computed(() => hoelzchenPlaetze(form.value, 3))
const neuePlaetze = computed(() => plaetze3.value.map((p, i) => ({ ...p, i })).filter((p) => p.fig === 3))
const getippt = ref<number[]>([])
const meldung = ref('')
const zaehlerPop = ref(0)
const falschNr = ref(-1)
const schritt1Fertig = computed(() => getippt.value.length === neuePlaetze.value.length)
function stockTippen(i: number, fig: number) {
  if (schritt1Fertig.value) return
  if (fig !== 3) {
    meldung.value = 'Dieses Hölzchen liegt schon in Figur 2.'
    falschNr.value = -1
    nextTick(() => { falschNr.value = i })
    setTimeout(() => { if (falschNr.value === i) falschNr.value = -1 }, 700)
    return
  }
  if (getippt.value.includes(i)) return
  meldung.value = ''
  getippt.value = [...getippt.value, i]
  zaehlerPop.value += 1
}
function stockBild(f: number) {
  const m = hoelzchenMasse(form.value, f)
  return { b: m.b * 64 + 36, h: m.h * 64 + 36 }
}
const SK = 64
const RAND = 18
const px = (v: number) => v * SK + RAND
const FAKTOR = computed(() => {
  const platz = Math.min(680, (typeof window !== 'undefined' ? window.innerWidth : 700) - 90) - 56
  return Math.min(1.3, platz / (stockBild(2).b + stockBild(3).b), 150 / Math.max(stockBild(2).h, stockBild(3).h))
})
const grossBreite = computed(() => Math.round(stockBild(3).b * FAKTOR.value))
const figur2Breite = computed(() => Math.round(stockBild(2).b * FAKTOR.value))

/* ---------- Schritt 2: Zahlenstrahl ---------- */
const strahlEingabe = ref('')
const strahl = ref<{ fehler: number; fertig: 'offen' | 'richtig' | 'loesung'; meldung: string }>({ fehler: 0, fertig: 'offen', meldung: '' })
const SPR = 170
const SY = 62
const X0 = 90
const werte2 = computed(() => [H(form.value, 2), H(form.value, 3), H(form.value, 4)])

/* ---------- Schritt 3: Jetzt du ---------- */
const mini = computed(() => props.daten.frage.form)
const mz = computed(() => hoelzchenZuwachs(mini.value))
const frageEingabe = ref('')
const frage = ref<{ fehler: number; fertig: 'offen' | 'richtig' | 'loesung'; meldung: string }>({ fehler: 0, fertig: 'offen', meldung: '' })

function nurZiffern(e: Event, ziel: 'strahl' | 'frage') {
  const el = e.target as HTMLInputElement
  const w = el.value.replace(/\D/g, '').slice(0, 2)
  el.value = w
  if (ziel === 'strahl') strahlEingabe.value = w
  else frageEingabe.value = w
}

function pruefenStrahl() {
  const s = strahl.value
  if (s.fertig !== 'offen' || strahlEingabe.value === '') return
  const v = Number(strahlEingabe.value)
  if (v === z.value) {
    s.fertig = 'richtig'
    s.meldung = ''
    return
  }
  s.fehler += 1
  if (s.fehler >= 2) {
    strahlEingabe.value = String(z.value)
    s.fertig = 'loesung'
    s.meldung = ''
    return
  }
  const [a, b] = werte2.value
  s.meldung = v === a || v === b ? `Das ist die Zahl der Hölzchen in einer Figur. Gesucht ist der Sprung von ${a} bis ${b}.` : `Wie viele Hölzchen fehlen von ${a} bis ${b}?`
}
function pruefenFrage() {
  const s = frage.value
  if (s.fertig !== 'offen' || frageEingabe.value === '') return
  const v = Number(frageEingabe.value)
  if (v === mz.value) {
    s.fertig = 'richtig'
    s.meldung = ''
    return
  }
  s.fehler += 1
  if (s.fehler >= 2) {
    frageEingabe.value = String(mz.value)
    s.fertig = 'loesung'
    s.meldung = ''
    return
  }
  s.meldung = [1, 2, 3].some((m) => H(mini.value, m) === v)
    ? 'Das sind alle Hölzchen einer Figur. Zähle nur die neuen.'
    : `Vergleiche Figur 2 und Figur 3: Wie viele Hölzchen sind es mehr?`
}

const geloest = computed(() => (schritt.value === 0 ? schritt1Fertig.value : schritt.value === 1 ? strahl.value.fertig !== 'offen' : frage.value.fertig !== 'offen'))
const geschafft = computed(() => !!props.ohneSperre || geloest.value)
const aktuell = computed(() => (schritt.value === 1 ? strahl.value : schritt.value === 2 ? frage.value : null))

const titel = computed(() => (['Was ist neu?', 'Auf dem Zahlenstrahl', 'Jetzt du!'])[schritt.value])
const satz = computed(() => {
  if (schritt.value === 0) return schritt1Fertig.value ? `Es kommen ${z.value} Hölzchen dazu.` : 'Vergleiche Figur 2 und Figur 3. Tippe die neuen Hölzchen an.'
  if (schritt.value === 1) {
    const [a, b] = werte2.value
    if (strahl.value.fertig === 'offen') return `Figur 2 hat ${a} Hölzchen, Figur 3 hat ${b}. Wie viele kommen dazu?`
    return `${b} − ${a} = ${z.value}\nVon Figur 3 zu Figur 4 kommen wieder ${z.value} dazu.`
  }
  if (frage.value.fertig === 'offen') return 'Eine andere Folge. Wie viele Hölzchen kommen bei jeder neuen Figur dazu?'
  return `${H(mini.value, 3)} − ${H(mini.value, 2)} = ${mz.value}\nBei jeder neuen Figur kommen gleich viele Hölzchen dazu.`
})
const aufforderung = computed(() => (schritt.value === 0 ? 'Tippe alle neuen Hölzchen an.' : 'Tippe die Zahl ein und dann auf «Prüfen».'))
const gruen = computed(() => (schritt.value === 0 ? schritt1Fertig.value : (aktuell.value?.fertig ?? 'offen') !== 'offen'))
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
        <p class="er__satz" :class="{ 'er__satz--ok': gruen }">{{ satz }}</p>
        <div class="er__melde" aria-live="polite">
          <p v-if="fehlerText" :key="fehlerText + (aktuell?.fehler ?? getippt.length)" class="er__meldung er__meldung--fehler">{{ fehlerText }}</p>
        </div>
      </div>

      <div class="er__buehne">
        <!-- Schritt 1: Figur 2 und Figur 3, die neuen Hölzchen antippen -->
        <div v-if="schritt === 0" class="paar">
          <div class="paar__figur">
            <svg class="stoecke" :viewBox="`0 0 ${stockBild(2).b} ${stockBild(2).h}`" :style="{ width: `${figur2Breite}px` }" role="img" aria-label="Figur 2">
              <g v-for="(p, i) in hoelzchenPlaetze(form, 2)" :key="i" class="holz">
                <line class="holz__rand" :x1="px(p.x1)" :y1="px(p.y1)" :x2="px(p.x2)" :y2="px(p.y2)" stroke-width="15" stroke-linecap="round" />
                <line class="holz__koerper" :x1="px(p.x1)" :y1="px(p.y1)" :x2="px(p.x2)" :y2="px(p.y2)" stroke-width="12" stroke-linecap="round" />
                <line class="holz__glanz" :x1="px(p.x1)" :y1="px(p.y1)" :x2="px(p.x2)" :y2="px(p.y2)" stroke-width="3" stroke-linecap="round" />
              </g>
            </svg>
            <span class="paar__name">Figur 2</span>
          </div>
          <div class="paar__figur">
            <div class="bildfeld">
              <svg class="stoecke" :viewBox="`0 0 ${stockBild(3).b} ${stockBild(3).h}`" :style="{ width: `${grossBreite}px` }" role="group" aria-label="Figur 3: Tippe die neuen Hölzchen an">
                <g v-for="(p, i) in plaetze3" :key="i" class="holz" :class="{ 'holz--neu': getippt.includes(i), 'holz--tippbar': !schritt1Fertig, 'holz--falsch': falschNr === i }" @click="stockTippen(i, p.fig)">
                  <line class="holz__rand" :x1="px(p.x1)" :y1="px(p.y1)" :x2="px(p.x2)" :y2="px(p.y2)" stroke-width="15" stroke-linecap="round" />
                  <line class="holz__koerper" :x1="px(p.x1)" :y1="px(p.y1)" :x2="px(p.x2)" :y2="px(p.y2)" stroke-width="12" stroke-linecap="round" />
                  <line class="holz__glanz" :x1="px(p.x1)" :y1="px(p.y1)" :x2="px(p.x2)" :y2="px(p.y2)" stroke-width="3" stroke-linecap="round" />
                  <line class="holz__treffer" :x1="px(p.x1)" :y1="px(p.y1)" :x2="px(p.x2)" :y2="px(p.y2)" stroke-width="34" stroke-linecap="round" role="button" :aria-label="`Hölzchen ${i + 1} antippen`" tabindex="0" @keydown.enter.prevent="stockTippen(i, p.fig)" @keydown.space.prevent="stockTippen(i, p.fig)" />
                </g>
              </svg>
              <span class="zaehler" aria-live="polite"><span :key="zaehlerPop" class="zaehler__zahl">{{ getippt.length }}</span></span>
            </div>
            <span class="paar__name">Figur 3</span>
          </div>
        </div>

        <!-- Schritt 2: Zahlenstrahl, der Sprung ist ein farbiges Stück mit der Zahl darin -->
        <div v-else-if="schritt === 1" class="strahlfeld">
          <div class="strahlbox">
            <svg class="strahl" viewBox="0 0 520 150" role="img" aria-hidden="true">
              <line x1="20" x2="500" :y1="SY" :y2="SY" class="achse" />
              <rect :x="X0 + 6" :y="SY - 32" :width="SPR - 12" height="64" rx="10" class="band" :class="{ 'band--leer': strahl.fertig === 'offen' }" />
              <rect v-if="strahl.fertig !== 'offen'" :x="X0 + SPR + 6" :y="SY - 32" :width="SPR - 12" height="64" rx="10" class="band band--zweit" />
              <text v-if="strahl.fertig !== 'offen'" :x="X0 + SPR / 2" :y="SY + 12" class="band__zahl" text-anchor="middle">+{{ z }}</text>
              <text v-if="strahl.fertig !== 'offen'" :x="X0 + SPR * 1.5" :y="SY + 12" class="band__zahl band__zahl--zweit" text-anchor="middle">+{{ z }}</text>
              <g v-for="(w, i) in werte2" :key="i">
                <line :x1="X0 + i * SPR" :x2="X0 + i * SPR" :y1="SY - 26" :y2="SY + 26" class="strich" />
                <text :x="X0 + i * SPR" :y="SY + 66" class="ende" text-anchor="middle">{{ w }}</text>
                <text :x="X0 + i * SPR" :y="SY + 90" class="s__figur" text-anchor="middle">Figur {{ i + 2 }}</text>
              </g>
            </svg>
            <input v-if="strahl.fertig === 'offen'" class="eingabe eingabe--strahl" :class="{ 'eingabe--falsch': strahl.fehler > 0 }" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="2" autocomplete="off" :value="strahlEingabe" aria-label="Wie viele Hölzchen kommen dazu?" :style="{ left: `${((X0 + SPR / 2) / 520) * 100}%`, top: `${((SY - 22) / 150) * 100}%` }" @input="nurZiffern($event, 'strahl')" @keydown.enter.prevent="pruefenStrahl" />
          </div>
          <button v-if="strahl.fertig === 'offen'" type="button" class="pruefen" :disabled="strahlEingabe === ''" @click="pruefenStrahl">Prüfen</button>
        </div>

        <!-- Schritt 3: Jetzt du -->
        <div v-else class="jetzt">
          <ul class="folge" aria-label="Die Figurenfolge">
            <li v-for="f in [1, 2, 3]" :key="f" class="folge__figur">
              <HoelzchenRaster :form="mini" :figur="f" :skala="0.8" :hell="frage.fertig !== 'offen' && f === 3 ? 3 : 0" />
              <span class="paar__name">Figur {{ f }}</span>
            </li>
          </ul>
          <div class="frage">
            <span class="frage__name">Dazu:</span>
            <input class="eingabe" :class="{ 'eingabe--falsch': frage.fehler > 0 && frage.fertig === 'offen', 'eingabe--ok': frage.fertig === 'richtig', 'eingabe--loesung': frage.fertig === 'loesung' }" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="2" autocomplete="off" :value="frageEingabe" :disabled="frage.fertig !== 'offen'" aria-label="Wie viele Hölzchen kommen dazu?" @input="nurZiffern($event, 'frage')" @keydown.enter.prevent="pruefenFrage" />
            <button v-if="frage.fertig === 'offen'" type="button" class="pruefen" :disabled="frageEingabe === ''" @click="pruefenFrage">Prüfen</button>
          </div>
        </div>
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
.er__satz { margin: 0; min-height: 66px; font-size: 24px; font-weight: 600; line-height: 1.3; text-wrap: balance; max-width: 760px; white-space: pre-line; overflow-wrap: anywhere; }
.er__satz--ok { color: var(--aufg-richtig); }
.er__melde { min-height: 46px; display: flex; align-items: flex-start; justify-content: center; }
.er__meldung { margin: 0; font-size: 20px; font-weight: 600; animation: satz-rein 0.3s ease-out; }
.er__meldung--fehler { padding: 8px 14px; border-radius: 10px; border: 2px solid var(--aufg-falsch-rand); background: var(--aufg-falsch-hinter); color: var(--aufg-frage-text); }

.er__buehne { display: flex; flex-direction: column; align-items: center; justify-content: center; height: 290px; }
.paar, .strahlfeld, .jetzt { width: min(680px, 100%); height: 100%; box-sizing: border-box; display: flex; align-items: center; justify-content: center; gap: 20px; }
.paar { gap: 56px; }
.paar__figur { display: flex; flex-direction: column; align-items: center; gap: 14px; }
.paar__name { font-size: 17px; font-weight: 700; color: var(--aufg-text-klein); }
.bildfeld { position: relative; }
.stoecke { display: block; max-width: 100%; height: auto; overflow: visible; }
.zaehler { position: absolute; top: -34px; right: -22px; width: 54px; height: 54px; border-radius: 50%; display: grid; place-items: center; background: linear-gradient(180deg, var(--aufg-gold-1), var(--aufg-gold-2)); color: var(--aufg-knopf-text); box-shadow: 0 3px 0 var(--aufg-gold-kante); font-size: 28px; font-weight: 800; }
.zaehler__zahl { display: block; animation: nr-pop 0.35s ease-out; }

.holz { transform-box: fill-box; transform-origin: center; filter: drop-shadow(0 2px 2px rgba(0, 0, 0, 0.45)); }
.holz__rand { stroke: var(--hoelzchen-rand); transition: stroke 0.2s; }
.holz__koerper { stroke: var(--hoelzchen); transition: stroke 0.2s; }
.holz__glanz { stroke: var(--hoelzchen-glanz); opacity: 0.7; transform: translateY(-1.5px); }
.holz__treffer { stroke: transparent; outline: none; }
.holz--tippbar { cursor: pointer; }
.holz--tippbar:hover .holz__koerper, .holz__treffer:focus-visible ~ .holz__koerper { stroke: var(--aufg-antwort-a-2); }
.holz--neu { filter: drop-shadow(0 0 8px var(--aufg-faerbe-glanz)); animation: holz-pop 0.4s ease-out; }
.holz--neu .holz__koerper { stroke: var(--aufg-antwort-a-1); }
.holz--neu .holz__rand { stroke: var(--aufg-antwort-a-kante); }
.holz--neu .holz__glanz { stroke: #fff; opacity: 0.8; }
.holz--falsch { animation: wackeln 0.45s ease-in-out; }
.holz--falsch .holz__koerper { stroke: var(--aufg-falsch); }

.strahlfeld { flex-direction: column; gap: 26px; }
.strahlbox { position: relative; width: min(600px, 96%); }
.strahl { display: block; width: 100%; height: auto; overflow: visible; }
.achse { stroke: var(--aufg-frage-text); stroke-width: 5; stroke-linecap: round; }
.strich { stroke: var(--aufg-frage-text); stroke-width: 4; stroke-linecap: round; }
.band { fill: var(--aufg-antwort-a-1); animation: stueck-pop 0.4s ease-out; transform-box: fill-box; transform-origin: center; }
.band--leer { fill: none; stroke: var(--aufg-gold-rand); stroke-width: 3; stroke-dasharray: 8 6; animation: none; }
.band--zweit { animation: band-rein 0.5s ease-out 0.5s both; }
.band__zahl { fill: var(--aufg-knopf-text); font-size: 32px; font-weight: 800; animation: nr-pop 0.4s ease-out; transform-box: fill-box; transform-origin: center; }
.band__zahl--zweit { animation: band-rein 0.5s ease-out 0.7s both; }
.ende { fill: var(--aufg-frage-text); font-size: 30px; font-weight: 800; }
.s__figur { fill: var(--aufg-text-klein); font-size: 17px; font-weight: 700; }

.eingabe { width: 96px; height: 78px; box-sizing: border-box; text-align: center; font: inherit; font-size: 48px; font-weight: 800; color: var(--aufg-frage-text); background: var(--aufg-faerbe-leer); border: 3px solid var(--aufg-gold-rand); border-radius: 14px; outline: none; padding: 0; }
.eingabe--strahl { position: absolute; translate: -50% 0; width: 84px; height: 44px; font-size: 30px; border-radius: 10px; }
.eingabe:focus { border-color: var(--aufg-antwort-e-1); box-shadow: 0 0 0 4px var(--aufg-faerbe-hover); }
.eingabe--falsch { border-color: var(--aufg-falsch); animation: wackeln 0.45s ease-in-out; }
.eingabe--ok { border-color: var(--aufg-richtig-rand); background: var(--aufg-richtig-hinter); }
.eingabe--loesung { border-color: var(--aufg-antwort-e-1); }
.eingabe:disabled { opacity: 1; }
.jetzt { flex-direction: column; gap: 18px; }
.folge { display: flex; align-items: flex-end; justify-content: center; gap: 34px; list-style: none; margin: 0; padding: 0; }
.folge__figur { display: flex; flex-direction: column; align-items: center; gap: 6px; }
.frage { display: flex; align-items: center; gap: 14px; }
.frage__name { font-size: 26px; font-weight: 700; color: var(--aufg-gold-text); }
.pruefen { height: 56px; padding: 0 26px; border: 0; border-radius: 14px; font: inherit; font-size: 22px; font-weight: 700; cursor: pointer; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-antwort-a-1), var(--aufg-antwort-a-2)); box-shadow: 0 4px 0 var(--aufg-antwort-a-kante); }
.pruefen:disabled { opacity: 0.5; cursor: not-allowed; }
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
@keyframes holz-pop { 0% { transform: scale(0.8); } 55% { transform: scale(1.18); } }
@keyframes band-rein { from { opacity: 0; transform: scale(0.6); } to { opacity: 1; transform: scale(1); } }
@keyframes stueck-pop { 0% { transform: scale(0.85); } 60% { transform: scale(1.06); } }
@keyframes wackeln { 0%, 100% { translate: 0; } 25% { translate: -6px; } 75% { translate: 6px; } }
@keyframes bereit { 0% { transform: scale(0.92); } 55% { transform: scale(1.07); } }

@media (prefers-reduced-motion: reduce) {
  .er__karte, .nr, .er__meldung, .holz--neu, .zaehler__zahl, .band, .band__zahl { animation: none; }
}

@media (max-width: 760px) {
  .er h3 { font-size: 24px; }
  .er__titel { font-size: 22px; }
  .er__satz { font-size: 20px; min-height: 78px; }
  .er__buehne { height: 250px; }
  .paar { gap: 22px; }
  .zaehler { right: -14px; width: 46px; height: 46px; font-size: 24px; top: -30px; }
  .eingabe { width: 84px; height: 66px; font-size: 40px; }
  .eingabe--strahl { width: 64px; height: 36px; font-size: 24px; }
  .frage__name { font-size: 22px; }
  .weiter { flex: 1; justify-content: center; height: 56px; font-size: 20px; }
  .zurueck { height: 56px; }
  .er__fuss { flex-wrap: wrap; justify-content: stretch; }
  .er__sperre { width: 100%; text-align: center; font-size: 16px; }
}
</style>
