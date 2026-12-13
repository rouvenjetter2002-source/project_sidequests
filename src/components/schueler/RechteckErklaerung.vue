<script setup lang="ts">
/* Erklärung zum Mitmachen für «Ein Produkt als Rechteck» (Lernziel tv-5-2).
   Karte 1: Rechteck mit Zahlen. Mit dem Knopf wird es geteilt; das Kind tippt die Fläche des linken Teilstücks und dann der ganzen Fläche ein.
   Karte 2: Dasselbe mit einem Buchstaben. Das Kind schreibt Teilstück und Summe als Term.
   Karte 3 («Jetzt du!»): ein geteiltes Rechteck, das Kind schreibt die Fläche als Summe und rechnet danach mit einer Zahl.
   Zwei Versuche je Frage: erster Fehler = Tipp mit den Zahlen der Aufgabe, zweiter = Lösung. «Weiter» geht erst, wenn alles gelöst ist und sich nichts mehr bewegt. */
import { computed, nextTick, ref, watch } from 'vue'
import type { ErklaerungsRechteckMitmach } from '../../api'
import { lin5 } from '../../api/klammer'
import { bereinigeTermFeld, termStimmt } from '../../api/termEingabe'

const props = defineProps<{ daten: ErklaerungsRechteckMitmach; ohneSperre?: boolean }>()
const emit = defineEmits<{ fertig: [] }>()

const ANZAHL = 3
const L = computed(() => (['n', 'a', 'x'] as const)[props.daten.v % 3])
const v3 = computed(() => props.daten.v % 3)
/* Karte 1: Höhe, linke Breite, rechte Breite. Karte 2 und 3: Höhe, Zahl in der Breite. */
const K1: [number, number, number][] = [[3, 4, 2], [2, 5, 3], [4, 3, 2]]
const K2: [number, number][] = [[3, 4], [2, 5], [4, 3]]
const K3: [number, number][] = [[2, 3], [3, 2], [2, 4]]
const k1 = computed(() => K1[v3.value])
const k2 = computed(() => K2[v3.value])
const k3 = computed(() => K3[v3.value])
const schritt = ref(0)
const letzte = computed(() => schritt.value === ANZAHL - 1)
const WERT_AB = 2

interface Stand { fehler: number; q: number; fertig: 'offen' | 'richtig' | 'loesung'; meldung: string; offen: boolean }
const neu = (): Stand => ({ fehler: 0, q: 0, fertig: 'offen', meldung: '', offen: false })
const stands = ref<Stand[]>([neu(), neu(), neu()])
const stand = computed(() => stands.value[schritt.value])
const laeuft = ref(false)
const warte = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))
const eingabe = ref('')
const falschWackeln = ref(false)
const feld = ref<HTMLInputElement | null>(null)

/* Was gerade gezeichnet wird */
const hoehe = computed(() => (schritt.value === 0 ? k1.value[0] : schritt.value === 1 ? k2.value[0] : k3.value[0]))
const kopf = computed(() => (schritt.value === 0 ? `${k1.value[1]} + ${k1.value[2]}` : `${L.value} + ${schritt.value === 1 ? k2.value[1] : k3.value[1]}`))
const unten = computed<[string, string]>(() => (schritt.value === 0 ? [String(k1.value[1]), String(k1.value[2])] : [L.value, String(schritt.value === 1 ? k2.value[1] : k3.value[1])]))
const linkProzent = computed(() => (schritt.value === 0 ? (k1.value[1] / (k1.value[1] + k1.value[2])) * 100 : 56))
const geteilt = computed(() => schritt.value === 2 || stand.value.offen)

/* Lösungen */
const antworten = computed(() => {
  if (schritt.value === 0) {
    const [h, p, q] = k1.value
    return [String(h * p), String(h * (p + q))]
  }
  if (schritt.value === 1) {
    const [h, c] = k2.value
    return [lin5(h, 0, L.value), lin5(h, h * c, L.value)]
  }
  const [h, c] = k3.value
  return [lin5(h, h * c, L.value), String(h * (WERT_AB + c))]
})
const frageArt = computed<'zahl' | 'term'>(() => (schritt.value === 0 ? 'zahl' : schritt.value === 1 ? 'term' : stand.value.q === 0 ? 'term' : 'zahl'))

/* Das rechte Teilstück zeigt seine Fläche erst, wenn die Frage gelöst ist */
const rechtsWert = computed(() => {
  if (stand.value.fertig === 'offen' || schritt.value === 2) return ''
  if (schritt.value === 0) return String(k1.value[0] * k1.value[2])
  return String(k2.value[0] * k2.value[1])
})
const kannOeffnen = computed(() => schritt.value < 2 && !stand.value.offen)
const hatKnopf = computed(() => schritt.value < 2)
const knopfText = 'Rechteck teilen'
async function oeffnen() {
  if (laeuft.value || !kannOeffnen.value) return
  laeuft.value = true
  stand.value.offen = true
  await warte(1500)
  laeuft.value = false
  nextTick(() => feld.value?.focus())
}

watch(schritt, () => {
  laeuft.value = false
  eingabe.value = ''
  falschWackeln.value = false
  nextTick(() => feld.value?.focus())
}, { immediate: true })

const bereit = computed(() => schritt.value === 2 || stand.value.offen)
const eingabeFrei = computed(() => stand.value.fertig === 'offen' && bereit.value && !laeuft.value)
async function ende(art: 'richtig' | 'loesung') {
  stand.value.fertig = art
  stand.value.meldung = ''
  laeuft.value = true
  await warte(art === 'richtig' ? 900 : 1000)
  laeuft.value = false
}
async function naechsteFrage() {
  const s = stand.value
  s.q += 1
  s.fehler = 0
  s.meldung = ''
  eingabe.value = ''
  laeuft.value = true
  await warte(800)
  laeuft.value = false
  nextTick(() => feld.value?.focus())
}
/* Karten 1 und 2 haben zwei Fragen, Karte 3 auch (Term, dann Wert) */
const letzteFrage = computed(() => stand.value.q === 1)
function wackeln() {
  falschWackeln.value = false
  nextTick(() => { falschWackeln.value = true; setTimeout(() => { falschWackeln.value = false }, 500) })
}
async function pruefe() {
  const s = stand.value
  const t = eingabe.value.trim()
  if (laeuft.value || s.fertig !== 'offen' || !bereit.value || !t) return
  const soll = antworten.value[s.q]
  const ok = frageArt.value === 'term' ? termStimmt(t, soll) : t === soll
  if (ok) return letzteFrage.value ? ende('richtig') : naechsteFrage()
  s.fehler += 1
  wackeln()
  if (s.fehler >= 2) return letzteFrage.value ? ende('loesung') : naechsteFrageNachLoesung()
  s.meldung = tipp()
}
async function naechsteFrageNachLoesung() { return naechsteFrage() }
function tipp(): string {
  const q = stand.value.q
  if (schritt.value === 0) {
    const [h, p, c] = k1.value
    return q === 0 ? `Das linke Teilstück ist ${h} hoch und ${p} breit. Rechne Höhe mal Breite.` : `Das ganze Rechteck ist ${h} hoch und ${p + c} breit. Rechne Höhe mal Breite.`
  }
  if (schritt.value === 1) {
    const [h, c] = k2.value
    return q === 0 ? `Das linke Teilstück ist ${h} hoch und ${L.value} breit. Schreibe es als Term.` : `Zähle das linke Teilstück und das rechte Teilstück (${h} mal ${c}) zusammen.`
  }
  const [h, c] = k3.value
  return q === 0
    ? `Die Höhe ${h} gilt für ${L.value} und für ${c}. Schreibe beide Teilstücke als Summe.`
    : `Setze für ${L.value} die Zahl ${WERT_AB} ein: ${h} ⋅ (${WERT_AB} + ${c}).`
}

const geloest = computed(() => stand.value.fertig !== 'offen' && !laeuft.value)
const geschafft = computed(() => !!props.ohneSperre || geloest.value)
const titel = computed(() => (['Ein Rechteck teilen', 'Mit einem Buchstaben', 'Jetzt du!'])[schritt.value])
const etikett = computed(() => (frageArt.value === 'term' ? 'Term:' : schritt.value === 2 ? 'Fläche:' : 'Fläche:'))
const satz = computed(() => {
  const s = stand.value
  if (schritt.value === 0) {
    const [h, p, c] = k1.value
    if (s.fertig !== 'offen') return `${h} mal ${p} sind ${h * p}. ${h} mal ${c} sind ${h * c}.\nZusammen: ${h * (p + c)}. Das ist ${h} mal ${p + c}.`
    if (!s.offen) return `Dieses Rechteck ist ${h} hoch und ${p}+${c} breit.\nTeile es mit dem Knopf.`
    return s.q === 0 ? 'Das Rechteck ist geteilt.\nWie gross ist das linke Teilstück?' : 'Und das ganze Rechteck?\nZähle beide Teilstücke zusammen.'
  }
  if (schritt.value === 1) {
    const [h, c] = k2.value
    if (s.fertig !== 'offen') return `${h}(${L.value}+${c}) ist ${h}${L.value}+${h * c}.\nDie Höhe gilt für beide Teile der Breite.`
    if (!s.offen) return `Dieses Rechteck ist ${h} hoch und ${L.value}+${c} breit.\nTeile es mit dem Knopf.`
    return s.q === 0 ? `Wie gross ist das linke Teilstück?\nSchreibe es als Term.` : `Und die ganze Fläche?\nSchreibe sie als Summe.`
  }
  const [h, c] = k3.value
  if (s.fertig !== 'offen') return `${h}(${L.value}+${c}) ist ${antworten.value[0]}.\nBei ${L.value} = ${WERT_AB} sind es ${antworten.value[1]}.`
  return s.q === 0 ? `Dieses Rechteck ist ${h} hoch und ${L.value}+${c} breit.\nSchreibe die Fläche als Summe.` : `Probe: Wie gross ist die Fläche\nbei ${L.value} = ${WERT_AB}?`
})
const aufforderung = computed(() => (kannOeffnen.value ? 'Tippe auf den Knopf.' : 'Tippe die Antwort ein und tippe auf «Prüfen».'))
const fehlerText = computed(() => (stand.value.fertig === 'offen' ? stand.value.meldung : ''))

const sperreRuft = ref(false)
const weiterVersteckt = ref(false)
function zurueck() {
  if (schritt.value > 0) schritt.value -= 1
}
function weiter() {
  if (!geschafft.value) {
    sperreRuft.value = false
    nextTick(() => { sperreRuft.value = true; setTimeout(() => { sperreRuft.value = false }, 900) })
    return
  }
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
        <p :key="satz" class="er__satz" :class="{ 'er__satz--ok': geloest }">{{ satz }}</p>
        <div class="er__melde" aria-live="polite">
          <p v-if="fehlerText" :key="fehlerText + stand.fehler" class="er__meldung er__meldung--fehler">{{ fehlerText }}</p>
        </div>
      </div>

      <div class="er__buehne">
        <div class="feld">
          <div class="rk" role="img" :aria-label="`Rechteck ${hoehe} hoch, Breite ${kopf}`">
            <div class="rk__kopf">{{ kopf }}</div>
            <div class="rk__hoehe">{{ hoehe }}</div>
            <div class="rk__flaeche">
              <div class="rk__teil" :class="geteilt ? 'rk__teil--l' : 'rk__teil--aus'" :style="{ width: `${geteilt ? linkProzent : 100}%` }">
                <span v-if="stand.fertig !== 'offen' && !(schritt === 2)" :key="`a${stand.fertig}`" class="rk__frage">{{ antworten[0] }}</span>
                <span v-else-if="geteilt && stand.q === 0 && stand.fertig === 'offen'" class="rk__frage">?</span>
              </div>
              <div class="rk__teil rk__teil--z" :class="{ 'rk__teil--aus': !geteilt }" :style="{ width: `${geteilt ? 100 - linkProzent : 0}%` }">
                <span v-if="rechtsWert" :key="`r${stand.fertig}`" class="rk__frage">{{ rechtsWert }}</span>
              </div>
              <div class="rk__linie" :class="{ 'rk__linie--da': geteilt }" :style="{ left: `${linkProzent}%` }" />
            </div>
            <div class="rk__unten" :class="{ 'rk__unten--da': geteilt }" :style="{ left: 0, width: `${linkProzent}%` }">{{ unten[0] }}</div>
            <div class="rk__unten" :class="{ 'rk__unten--da': geteilt }" :style="{ left: `${linkProzent}%`, width: `${100 - linkProzent}%` }">{{ unten[1] }}</div>
          </div>
          <div class="rk__platz" />

          <div class="aktion">
            <button v-if="hatKnopf && kannOeffnen" type="button" class="pruefen" :disabled="laeuft" @click="oeffnen">{{ knopfText }}</button>
          </div>
          <form v-if="eingabeFrei" class="eingaberei" @submit.prevent="pruefe">
            <label class="etikett2" :for="`rk-eingabe-${schritt}`">{{ etikett }}</label>
            <input
              :id="`rk-eingabe-${schritt}`" ref="feld" v-model="eingabe" class="eingabe" :class="[{ 'eingabe--falsch': falschWackeln }, { 'eingabe--term': frageArt === 'term' }]" type="text"
              :inputmode="frageArt === 'term' ? 'text' : 'numeric'" :maxlength="frageArt === 'term' ? 10 : 3" autocomplete="off" autocapitalize="off" spellcheck="false" :disabled="laeuft"
              @input="frageArt === 'term' && (eingabe = bereinigeTermFeld(eingabe))"
            />
            <button type="submit" class="pruefen pruefen--klein" :disabled="!eingabe.trim() || laeuft">Prüfen</button>
          </form>
          <div v-else class="eingaberei eingaberei--leer" />
        </div>
      </div>
    </div>

    <div class="er__fuss">
      <button v-if="schritt > 0" type="button" class="zurueck" @click="zurueck">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
        Zurück
      </button>
      <span v-if="!geschafft" class="er__sperre" :class="{ 'er__sperre--ruft': sperreRuft }">{{ aufforderung }}</span>
      <button type="button" class="weiter" :class="{ 'weiter--frei': geschafft }" :aria-disabled="!geschafft" @click="weiter">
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
.er__melde { display: flex; align-items: flex-start; justify-content: center; }
.er__meldung { margin: 0; font-size: 20px; font-weight: 600; animation: satz-rein 0.3s ease-out; }
.er__meldung--fehler { padding: 8px 14px; border-radius: 10px; border: 2px solid var(--aufg-falsch-rand); background: var(--aufg-falsch-hinter); color: var(--aufg-frage-text); }

.er__buehne { display: flex; flex-direction: column; align-items: center; justify-content: flex-start; min-height: 440px; }
.feld { width: min(640px, 100%); box-sizing: border-box; display: flex; flex-direction: column; align-items: center; gap: 8px; }


.eingaberei { display: flex; align-items: center; justify-content: center; gap: 12px; min-height: 60px; flex-wrap: wrap; margin-top: 34px; }
.etikett2 { font-size: 22px; font-weight: 700; color: var(--aufg-gold-text); }
.eingabe { width: 88px; height: 56px; box-sizing: border-box; text-align: center; font: inherit; font-size: 30px; font-weight: 800; color: var(--aufg-frage-text); background: var(--aufg-faerbe-leer); border: 3px solid var(--aufg-gold-rand); border-radius: 14px; outline: none; padding: 0; }
.eingabe--term { width: 150px; }
.eingabe:focus { border-color: var(--aufg-antwort-e-1); box-shadow: 0 0 0 4px var(--aufg-faerbe-hover); }
.eingabe--falsch { border-color: var(--aufg-falsch); animation: wackeln 0.45s ease-in-out; }
.pruefen--klein { min-width: 120px; }
.eingaberei { display: flex; align-items: center; justify-content: center; gap: 12px; min-height: 60px; flex-wrap: wrap; margin-top: 12px; }
.aktion { min-height: 60px; display: flex; align-items: center; justify-content: center; }

.pruefen { height: 56px; min-width: 220px; padding: 0 26px; border: 0; border-radius: 14px; font: inherit; font-size: 22px; font-weight: 700; cursor: pointer; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-antwort-a-1), var(--aufg-antwort-a-2)); box-shadow: 0 4px 0 var(--aufg-antwort-a-kante); }
.pruefen:disabled { opacity: 0.45; cursor: not-allowed; }

.zurueck { display: inline-flex; align-items: center; gap: 8px; height: 48px; padding: 0 16px; margin-right: auto; border: 0; border-radius: 12px; background: transparent; color: var(--aufg-frage-text); font: inherit; font-size: 19px; font-weight: 600; cursor: pointer; opacity: 0.8; }
.zurueck:hover { opacity: 1; background: var(--aufg-zweit-flaeche); }
.er__fuss { display: flex; align-items: center; justify-content: flex-end; gap: 14px; }
.er__sperre { font-size: 18px; font-weight: 600; color: var(--aufg-frage-text); opacity: 0.75; text-align: right; }
.er__sperre--ruft { opacity: 1; color: var(--aufg-gold-1); animation: ruft 0.45s ease-in-out 2; }
.weiter { display: inline-flex; align-items: center; gap: 10px; height: 58px; padding: 0 26px; border: 2px solid var(--aufg-gold-rand); border-radius: 14px; font: inherit; font-size: 22px; font-weight: 700; cursor: not-allowed; color: var(--aufg-frage-text); background: var(--aufg-zweit-flaeche); opacity: 0.7; }
.weiter--frei { border-color: transparent; cursor: pointer; opacity: 1; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-gold-1), var(--aufg-gold-2)); box-shadow: 0 4px 0 var(--aufg-gold-kante); animation: bereit 0.9s ease-out; }


.rk { position: relative; width: min(520px, 100%); margin: 40px 0 0 34px; width: calc(min(520px, 100%) - 34px); }
.rk__kopf { position: absolute; left: 0; right: 0; top: -34px; text-align: center; font-size: 24px; font-weight: 800; color: var(--aufg-frage-text); border-bottom: 3px solid var(--aufg-gold-rand); padding-bottom: 2px; }
.rk__hoehe { position: absolute; left: -34px; top: 0; bottom: 0; width: 28px; display: grid; place-items: center; font-size: 24px; font-weight: 800; color: var(--aufg-frage-text); }
.rk__flaeche { position: relative; display: flex; height: 130px; border: 3px solid var(--aufg-gold-rand); border-radius: 8px; overflow: hidden; background: var(--aufg-zweit-flaeche); }
.rk__teil { height: 100%; display: grid; place-items: center; transition: background 0.8s; }
.rk__teil--l { background: var(--aufg-antwort-a-1); }
.rk__teil--z { background: var(--aufg-antwort-b-1); }
.rk__teil--aus { background: transparent; }
.rk__frage { font-size: 34px; font-weight: 800; color: var(--aufg-knopf-text); animation: satz-rein 0.4s ease-out; }
.rk__linie { position: absolute; top: 0; width: 0; height: 0; border-left: 4px dashed var(--aufg-frage-text); transition: height 0.9s ease-in-out; }
.rk__linie--da { height: 100%; }
.rk__unten { position: absolute; top: 100%; height: 36px; display: grid; place-items: center; font-size: 24px; font-weight: 800; color: var(--aufg-frage-text); opacity: 0; transition: opacity 0.6s 0.7s; }
.rk__unten--da { opacity: 1; }
.rk__platz { height: 40px; }
.gleichung { min-height: 40px; }

@keyframes karte-rein { from { opacity: 0; transform: translateX(18px); } }
@keyframes satz-rein { from { opacity: 0; transform: translateY(8px); } }
@keyframes nr-pop { 0% { transform: scale(0.3); } 60% { transform: scale(1.25); } }
@keyframes wackeln { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
@keyframes ruft { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
@keyframes bereit { 0% { transform: scale(0.92); } 55% { transform: scale(1.07); } }
@media (prefers-reduced-motion: reduce) { .er__karte, .nr, .er__meldung, .gl__t { animation: none; } .rk__linie, .rk__teil, .rk__unten { transition: none; } }

@media (max-width: 760px) {
  .er h3 { font-size: 24px; }
  .er__titel { font-size: 22px; }
  .er__satz { font-size: 20px; min-height: 78px; }
  .er__buehne { min-height: 410px; }
  .eingabe { width: 76px; height: 50px; font-size: 26px; }
  .etikett2 { font-size: 18px; }
  .eingabe { width: 76px; height: 50px; font-size: 26px; }
  .etikett2 { font-size: 18px; }
  .pruefen { min-width: 200px; font-size: 20px; }
  .pruefen--klein { min-width: 110px; }
  .weiter { flex: 1; justify-content: center; height: 56px; font-size: 20px; }
  .zurueck { height: 56px; }
  .er__fuss { flex-wrap: wrap; justify-content: stretch; }
  .er__sperre { width: 100%; text-align: center; font-size: 16px; }
}
</style>
