<script setup lang="ts">
/* Erklärung zum Mitmachen für «Strecken mit Buchstaben» (Lernziel tv-4-3).
   Karte 1: Die Stücke liegen oben bereit und fallen nacheinander in die Strecke. Das Kind zählt die Stücke mit dem Buchstaben und tippt die Zahl ein.
   Karte 2: Die fertige Strecke liegt da. Das Kind tippt den Term der ganzen Länge ein.
   Karte 3 («Jetzt du!»): Neue Strecke. Das Kind tippt den Term ein und danach die Länge für eine feste Zahl.
   Zwei Versuche je Frage: erster Fehler = Tipp mit den Zahlen der Aufgabe, zweiter = Lösung. «Weiter» geht erst, wenn alles gelöst ist und sich nichts mehr bewegt. */
import { computed, nextTick, ref, watch } from 'vue'
import type { ErklaerungsStreckeMitmach } from '../../api'
import { linL, streckeAB, SL, SZ, type Stueck } from '../../api/strecke'
import { bereinigeTermFeld, termStimmt } from '../../api/termEingabe'

const props = defineProps<{ daten: ErklaerungsStreckeMitmach; ohneSperre?: boolean }>()
const emit = defineEmits<{ fertig: [] }>()

const ANZAHL = 3
const L = computed(() => (['a', 'x', 'n'] as const)[props.daten.v % 3])
const muster = (m: (string | number)[]): Stueck[] => m.map((z) => (z === 'L' ? SL : SZ(z as number)))
const K1: (string | number)[][] = [['L', 3, 'L'], ['L', 'L', 4], [2, 'L', 'L']]
const K2: (string | number)[][] = [['L', 2, 'L', 'L'], [2, 'L', 'L', 1], ['L', 3, 'L', 2]]
const K3: (string | number)[][] = [['L', 'L', 'L', 2], ['L', 5, 'L'], [4, 'L', 'L']]
const W3 = [3, 3, 2]
const schritt = ref(0)
const letzte = computed(() => schritt.value === ANZAHL - 1)
const v3 = computed(() => props.daten.v % 3)
const stuecke = computed<Stueck[]>(() => muster([K1, K2, K3][schritt.value][v3.value]))
const ab = computed(() => streckeAB(stuecke.value))
const term = computed(() => linL(ab.value.a, ab.value.b, L.value))
const w3 = computed(() => W3[v3.value])
const wert3 = computed(() => ab.value.a * w3.value + ab.value.b)
const zahlenOhne = computed(() => stuecke.value.filter((s) => !s.l).map((s) => s.k).join(' und '))

/* Zustand je Karte; die Karte 3 hat zwei Fragen (q = 0: Term, q = 1: Länge) */
interface Stand { fehler: number; q: number; fertig: 'offen' | 'richtig' | 'loesung'; meldung: string; gelegt: number; angezeigt: string }
const neu = (): Stand => ({ fehler: 0, q: 0, fertig: 'offen', meldung: '', gelegt: 0, angezeigt: '' })
const stands = ref<Stand[]>([neu(), neu(), neu()])
const stand = computed(() => stands.value[schritt.value])
const laeuft = ref(false)
const warte = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))
const eingabe = ref('')
const falschWackeln = ref(false)
const feld = ref<HTMLInputElement | null>(null)

/* Wie viele Stücke liegen schon in der Strecke? Karte 1 legt nacheinander, die anderen Karten haben alles gelegt. */
const gelegt = computed(() => (schritt.value === 0 ? stand.value.gelegt : stuecke.value.length))
const allesGelegt = computed(() => gelegt.value >= stuecke.value.length)
const kannLegen = computed(() => schritt.value === 0 && !allesGelegt.value)
async function legen() {
  if (laeuft.value || !kannLegen.value) return
  laeuft.value = true
  stand.value.gelegt += 1
  await warte(750)
  laeuft.value = false
  if (allesGelegt.value) nextTick(() => feld.value?.focus())
}

/* Breite und Lage der Stücke: Stücke mit Buchstaben sind breiter als Zahlen */
const gewicht = (s: Stueck) => (s.l ? 3 : 2)
const gesamt = computed(() => stuecke.value.reduce((x, s) => x + gewicht(s), 0))
const lage = computed(() => {
  let x = 0
  return stuecke.value.map((s) => { const l = { links: (x / gesamt.value) * 100, breite: (gewicht(s) / gesamt.value) * 100 }; x += gewicht(s); return l })
})
/* Was steht auf den Stücken? Auf Karte 3 wird nach der zweiten Frage der Buchstabe durch die Zahl ersetzt. */
const beschriftung = (s: Stueck) => (s.l ? (schritt.value === 2 && stand.value.fertig !== 'offen' ? String(w3.value) : L.value) : String(s.k))

watch([schritt], () => {
  laeuft.value = false
  eingabe.value = ''
  falschWackeln.value = false
  nextTick(() => feld.value?.focus())
}, { immediate: true })

async function ende(art: 'richtig' | 'loesung') {
  const s = stand.value
  s.fertig = art
  s.meldung = ''
  laeuft.value = true
  await warte(art === 'richtig' ? 900 : 1000)
  laeuft.value = false
}
async function naechsteFrage() {
  const s = stand.value
  s.q = 1
  s.fehler = 0
  s.meldung = ''
  eingabe.value = ''
  laeuft.value = true
  await warte(700)
  laeuft.value = false
  nextTick(() => feld.value?.focus())
}
function wackeln() {
  falschWackeln.value = false
  nextTick(() => { falschWackeln.value = true; setTimeout(() => { falschWackeln.value = false }, 500) })
}
/* Welche Frage ist gerade dran? */
const frageArt = computed<'anzahl' | 'term' | 'wert'>(() => (schritt.value === 0 ? 'anzahl' : schritt.value === 1 ? 'term' : stand.value.q === 0 ? 'term' : 'wert'))
const eingabeFrei = computed(() => stand.value.fertig === 'offen' && allesGelegt.value && !laeuft.value)
async function pruefe() {
  const s = stand.value
  const t = eingabe.value.trim()
  if (laeuft.value || s.fertig !== 'offen' || !allesGelegt.value || !t) return
  const art = frageArt.value
  const ok = art === 'term' ? termStimmt(t, term.value) : t === String(art === 'anzahl' ? ab.value.a : wert3.value)
  if (ok) {
    if (schritt.value === 2 && art === 'term') return naechsteFrage()
    return ende('richtig')
  }
  s.fehler += 1
  wackeln()
  if (s.fehler >= 2) {
    if (schritt.value === 2 && art === 'term') {
      s.meldung = ''
      s.angezeigt = term.value
      return naechsteFrage()
    }
    return ende('loesung')
  }
  const { a, b } = ab.value
  s.meldung = art === 'anzahl'
    ? `Zähle die blauen Stücke mit ${L.value}. Die orangen Zahlen gehören nicht dazu.`
    : art === 'term'
      ? `Es liegen ${a} Stücke mit ${L.value}. Die Zahlen ohne ${L.value} sind ${zahlenOhne.value}.`
      : `Rechne ${a} ⋅ ${w3.value} und addiere dann ${b}.`
}

const geloest = computed(() => stand.value.fertig !== 'offen' && !laeuft.value)
const geschafft = computed(() => !!props.ohneSperre || geloest.value)
const titel = computed(() => (['Stücke zusammenlegen', 'Wie lang ist die Strecke?', 'Jetzt du!'])[schritt.value])
const etikett = computed(() => (frageArt.value === 'anzahl' ? `Stücke mit ${L.value}:` : frageArt.value === 'term' ? 'Term:' : 'Länge in cm:'))
const satz = computed(() => {
  const s = stand.value
  const { a, b } = ab.value
  if (schritt.value === 0) {
    if (s.fertig !== 'offen') return `${a} Stücke mit ${L.value} und die Zahl ${b}.\nDie Strecke ist ${term.value} lang.`
    if (!allesGelegt.value) return gelegt.value === 0 ? `Die Stücke liegen oben bereit.\nLege sie der Reihe nach in die Strecke.` : 'Lege das nächste Stück in die Strecke.'
    return `Wie viele Stücke tragen den Buchstaben ${L.value}?\nTippe die Zahl ein.`
  }
  if (schritt.value === 1) {
    if (s.fertig !== 'offen') return `${a} Stücke mit ${L.value} ergeben ${a}${L.value}.\nDie Zahlen ergeben ${b}. Zusammen: ${term.value}.`
    return 'Wie lang ist die ganze Strecke?\nSchreibe sie als Term.'
  }
  if (s.fertig !== 'offen') return `Mit ${L.value} = ${w3.value} ist die Strecke ${wert3.value} cm lang.\nDer Term ${term.value} ergibt ${wert3.value}.`
  if (s.q === 0) return 'Eine neue Strecke.\nWie lang ist sie? Schreibe als Term.'
  return `Jetzt ist ${L.value} = ${w3.value} cm.\nWie lang ist die Strecke in cm?`
})
const aufforderung = computed(() => (kannLegen.value ? 'Tippe auf den Knopf.' : 'Tippe die Antwort ein und tippe auf «Prüfen».'))
const fehlerText = computed(() => (stand.value.fertig === 'offen' ? stand.value.meldung : ''))
const klammerText = computed(() => (stand.value.fertig !== 'offen' && schritt.value !== 2 ? term.value : schritt.value === 2 && stand.value.fertig !== 'offen' ? String(wert3.value) : stand.value.q === 1 && schritt.value === 2 ? term.value : '?'))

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
          <div class="strecke" role="img" :aria-label="`Strecke aus ${stuecke.length} Stücken`">
            <div class="strecke__bahn">
              <div v-for="(_s, i) in stuecke" :key="`slot${i}`" class="platz" :style="{ left: `${lage[i].links}%`, width: `${lage[i].breite}%` }" />
              <div
                v-for="(s, i) in stuecke" :key="`st${i}`" class="stk" :class="[s.l ? 'stk--l' : 'stk--z', i < gelegt ? 'stk--drin' : 'stk--bereit']"
                :style="{ left: `${lage[i].links}%`, width: `${lage[i].breite}%` }"
              ><span :key="beschriftung(s)" class="stk__text">{{ beschriftung(s) }}</span></div>
              <div v-if="allesGelegt" class="klammer"><span :key="klammerText" class="klammer__text">{{ klammerText }}</span></div>
            </div>
          </div>

          <div class="aktion">
            <button v-if="kannLegen" type="button" class="pruefen" :disabled="laeuft" @click="legen">Nächstes Stück</button>
          </div>
          <form v-if="eingabeFrei" class="eingaberei" @submit.prevent="pruefe">
            <label class="etikett2" :for="`st-eingabe-${schritt}`">{{ etikett }}</label>
            <input
              :id="`st-eingabe-${schritt}`" ref="feld" v-model="eingabe" class="eingabe" :class="[{ 'eingabe--falsch': falschWackeln }, { 'eingabe--term': frageArt === 'term' }]" type="text"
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


.item__innen { width: 100%; max-width: 44px; aspect-ratio: 1; display: grid; place-items: center; font-size: 22px; font-weight: 800; color: var(--aufg-knopf-text); transition: box-shadow 0.3s, transform 0.3s; }
.gruppe__text { animation: satz-rein 0.35s ease-out; }
.strecke { width: min(560px, 100%); }
.strecke__bahn { position: relative; width: 100%; height: 190px; }
.platz { position: absolute; top: 112px; height: 60px; box-sizing: border-box; border: 2px dashed var(--aufg-gold-rand); border-radius: 12px; opacity: 0.6; }
.stk { position: absolute; top: 0; height: 60px; box-sizing: border-box; padding: 0 3px; transition: top 0.7s cubic-bezier(0.3, 0.7, 0.3, 1), opacity 0.4s; display: grid; place-items: stretch; }
.stk--bereit { top: 0; opacity: 0.85; }
.stk--drin { top: 112px; opacity: 1; }
.stk__text { display: grid; place-items: center; border-radius: 12px; border: 2px solid var(--aufg-gold-rand); font-size: 26px; font-weight: 800; color: var(--aufg-knopf-text); animation: bereit 0.5s ease-out; }
.stk--l .stk__text { background: var(--aufg-antwort-a-1); }
.stk--z .stk__text { background: var(--aufg-antwort-b-1); }
.klammer { position: absolute; left: 0; right: 0; top: 176px; height: 12px; border: 3px solid var(--aufg-gold-rand); border-top: 0; border-radius: 0 0 10px 10px; box-sizing: border-box; }
.klammer__text { position: absolute; left: 50%; top: 14px; transform: translateX(-50%); font-size: 26px; font-weight: 800; color: var(--aufg-gold-text); white-space: nowrap; animation: satz-rein 0.4s ease-out; }
.eingaberei { display: flex; align-items: center; justify-content: center; gap: 12px; min-height: 60px; flex-wrap: wrap; margin-top: 34px; }
.etikett2 { font-size: 22px; font-weight: 700; color: var(--aufg-gold-text); }
.eingabe { width: 88px; height: 56px; box-sizing: border-box; text-align: center; font: inherit; font-size: 30px; font-weight: 800; color: var(--aufg-frage-text); background: var(--aufg-faerbe-leer); border: 3px solid var(--aufg-gold-rand); border-radius: 14px; outline: none; padding: 0; }
.eingabe--term { width: 150px; }
.eingabe:focus { border-color: var(--aufg-antwort-e-1); box-shadow: 0 0 0 4px var(--aufg-faerbe-hover); }
.eingabe--falsch { border-color: var(--aufg-falsch); animation: wackeln 0.45s ease-in-out; }
.pruefen--klein { min-width: 120px; }
.aktion { min-height: 60px; display: flex; align-items: center; justify-content: center; }

.pruefen { height: 56px; min-width: 220px; padding: 0 26px; border: 0; border-radius: 14px; font: inherit; font-size: 22px; font-weight: 700; cursor: pointer; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-antwort-a-1), var(--aufg-antwort-a-2)); box-shadow: 0 4px 0 var(--aufg-antwort-a-kante); }.eingaberei { display: flex; align-items: center; justify-content: center; gap: 12px; min-height: 60px; flex-wrap: wrap; }
.etikett2 { font-size: 22px; font-weight: 700; color: var(--aufg-gold-text); }
.eingabe { width: 88px; height: 56px; box-sizing: border-box; text-align: center; font: inherit; font-size: 30px; font-weight: 800; color: var(--aufg-frage-text); background: var(--aufg-faerbe-leer); border: 3px solid var(--aufg-gold-rand); border-radius: 14px; outline: none; padding: 0; }
.eingabe--term { width: 150px; }
.eingabe:focus { border-color: var(--aufg-antwort-e-1); box-shadow: 0 0 0 4px var(--aufg-faerbe-hover); }
.eingabe--falsch { border-color: var(--aufg-falsch); animation: wackeln 0.45s ease-in-out; }
.pruefen--klein { min-width: 120px; }
.pruefen:disabled { opacity: 0.45; cursor: not-allowed; }

.zurueck { display: inline-flex; align-items: center; gap: 8px; height: 48px; padding: 0 16px; margin-right: auto; border: 0; border-radius: 12px; background: transparent; color: var(--aufg-frage-text); font: inherit; font-size: 19px; font-weight: 600; cursor: pointer; opacity: 0.8; }
.zurueck:hover { opacity: 1; background: var(--aufg-zweit-flaeche); }
.er__fuss { display: flex; align-items: center; justify-content: flex-end; gap: 14px; }
.er__sperre { font-size: 18px; font-weight: 600; color: var(--aufg-frage-text); opacity: 0.75; text-align: right; }
.er__sperre--ruft { opacity: 1; color: var(--aufg-gold-1); animation: ruft 0.45s ease-in-out 2; }
.weiter { display: inline-flex; align-items: center; gap: 10px; height: 58px; padding: 0 26px; border: 2px solid var(--aufg-gold-rand); border-radius: 14px; font: inherit; font-size: 22px; font-weight: 700; cursor: not-allowed; color: var(--aufg-frage-text); background: var(--aufg-zweit-flaeche); opacity: 0.7; }
.weiter--frei { border-color: transparent; cursor: pointer; opacity: 1; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-gold-1), var(--aufg-gold-2)); box-shadow: 0 4px 0 var(--aufg-gold-kante); animation: bereit 0.9s ease-out; }

@keyframes karte-rein { from { opacity: 0; transform: translateX(18px); } }
@keyframes satz-rein { from { opacity: 0; transform: translateY(8px); } }
@keyframes nr-pop { 0% { transform: scale(0.3); } 60% { transform: scale(1.25); } }
@keyframes wackeln { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
@keyframes ruft { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
@keyframes bereit { 0% { transform: scale(0.92); } 55% { transform: scale(1.07); } }
@media (prefers-reduced-motion: reduce) { .er__karte, .nr, .er__meldung, .klammer__text, .stk__text { animation: none; } .stk { transition: none; } }

@media (max-width: 760px) {
  .er h3 { font-size: 24px; }
  .er__titel { font-size: 22px; }
  .er__satz { font-size: 20px; min-height: 78px; }
  .er__buehne { min-height: 410px; }
  .stk__text { font-size: 21px; }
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
