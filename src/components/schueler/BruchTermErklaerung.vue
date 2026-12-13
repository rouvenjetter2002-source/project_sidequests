<script setup lang="ts">
/* Erklärung zum Mitmachen für «Terme mit Brüchen vereinfachen» (Lernziel tv-7-4).
   Karte 1: Zwei Streifen n/a und n/b. Das Kind findet den gemeinsamen Nenner, die Streifen werden in gleiche Teile zerlegt.
   Karte 2: Zusammenfassen: Das Kind tippt Zähler und Nenner, der Bruch wächst zusammen.
   Karte 3 («Jetzt du!»): Zusammenfassen und vollständig kürzen, danach mit einer Zahl prüfen.
   Zwei Versuche je Frage: erster Fehler = Tipp mit den Zahlen der Aufgabe, zweiter = Lösung. «Weiter» geht erst, wenn alles gelöst ist und sich nichts mehr bewegt. */
import { computed, nextTick, ref, watch } from 'vue'
import type { ErklaerungsBruchTermMitmach } from '../../api'
import { bereinigeZaehlerFeld, bruchTermStatus } from '../../api/bruchTerm'
import BruchText from './BruchText.vue'

const props = defineProps<{ daten: ErklaerungsBruchTermMitmach; ohneSperre?: boolean }>()
const emit = defineEmits<{ fertig: [] }>()

const ANZAHL = 3
const v3 = computed(() => props.daten.v % 3)
const ggt = (a: number, b: number): number => (b === 0 ? a : ggt(b, a % b))
/* Karte 1 und 2: Nenner a und b */
const P12 = computed(() => ([[2, 3], [3, 4], [4, 6]] as [number, number][])[v3.value])
const K12 = computed(() => { const [a, b] = P12.value; return (a * b) / ggt(a, b) })
/* Karte 3: Nenner a und b, Ergebnis gekürzt */
const P3 = computed(() => ([[3, 6], [2, 6], [4, 12]] as [number, number][])[v3.value])
const K3 = computed(() => { const [a, b] = P3.value; return (a * b) / ggt(a, b) })
const Z3 = computed(() => K3.value / P3.value[0] + K3.value / P3.value[1])
const gk = computed(() => ggt(Z3.value, K3.value))
const lz = (c: number) => (c === 1 ? 'n' : `${c}n`)
const E3 = computed(() => `${lz(Z3.value / gk.value)}/${K3.value / gk.value}`)
const N3 = 12
const W3 = computed(() => (Z3.value / gk.value) * N3 / (K3.value / gk.value))

const schritt = ref(0)
const letzte = computed(() => schritt.value === ANZAHL - 1)
interface Stand { fehler: number; q: number; fertig: 'offen' | 'richtig' | 'loesung'; meldung: string }
const neu = (): Stand => ({ fehler: 0, q: 0, fertig: 'offen', meldung: '' })
const stands = ref<Stand[]>([neu(), neu(), neu()])
const stand = computed(() => stands.value[schritt.value])
const laeuft = ref(false)
const warte = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))
const eingabe = ref('')
const eingZ = ref('')
const eingN = ref('')
const falschWackeln = ref(false)
const feld = ref<HTMLInputElement | null>(null)

interface Frage { art: 'zahl' | 'bruch'; soll: string; etikett: string }
const fragen = computed<Frage[]>(() => {
  const [a, b] = P12.value
  const k = K12.value
  if (schritt.value === 0) return [{ art: 'zahl', soll: String(k), etikett: 'Nenner:' }, { art: 'zahl', soll: String(k / a), etikett: `n/${a} = ?n/${k}, Zähler:` }]
  if (schritt.value === 1) return [{ art: 'bruch', soll: `${lz(k / a + k / b)}/${k}`, etikett: '' }]
  return [{ art: 'bruch', soll: E3.value, etikett: '' }, { art: 'zahl', soll: String(W3.value), etikett: `Für n\u00a0=\u00a0${N3}:` }]
})
const frage = computed(() => fragen.value[stand.value.q])
const letzteFrage = computed(() => stand.value.q === fragen.value.length - 1)
const eingabeFrei = computed(() => stand.value.fertig === 'offen' && !laeuft.value)
const bereit = computed(() => (frage.value.art === 'bruch' ? eingZ.value !== '' && eingN.value !== '' : eingabe.value.trim() !== ''))

function leeren() {
  eingabe.value = ''
  eingZ.value = ''
  eingN.value = ''
}
watch(schritt, () => {
  laeuft.value = false
  leeren()
  falschWackeln.value = false
  nextTick(() => feld.value?.focus())
}, { immediate: true })

async function ende(art: 'richtig' | 'loesung') {
  stand.value.fertig = art
  stand.value.meldung = ''
  laeuft.value = true
  await warte(art === 'richtig' ? 1200 : 1300)
  laeuft.value = false
}
async function naechsteFrage() {
  const s = stand.value
  s.q += 1
  s.fehler = 0
  s.meldung = ''
  leeren()
  laeuft.value = true
  await warte(900)
  laeuft.value = false
  nextTick(() => feld.value?.focus())
}
function wackeln() {
  falschWackeln.value = false
  nextTick(() => { falschWackeln.value = true; setTimeout(() => { falschWackeln.value = false }, 500) })
}
function tipp(ungekuerzt: boolean): string {
  const q = stand.value.q
  const [a, b] = P12.value
  if (ungekuerzt) return 'Du kannst noch kürzen. Teile Zähler und Nenner durch dieselbe Zahl.'
  if (schritt.value === 0) return q === 0 ? `Der Nenner muss in ${a} und in ${b} aufgehen. Zähle in ${a}er- und ${b}er-Schritten.` : `Der Nenner wird von ${a} auf ${K12.value} vergrössert. Der Zähler wird mit derselben Zahl malgenommen.`
  if (schritt.value === 1) return `Beide Brüche haben jetzt den Nenner ${K12.value}. Zähle die beiden Zähler zusammen. Der Nenner bleibt.`
  const [c, d] = P3.value
  return q === 0 ? `Mache zuerst beide Nenner gleich (${K3.value}), zähle die Zähler zusammen und kürze dann.` : `Setze n = ${N3} ein: ${N3} : ${c} und ${N3} : ${d}, dann zusammenzählen.`
}
async function pruefe() {
  const s = stand.value
  if (laeuft.value || s.fertig !== 'offen' || !bereit.value) return
  const f = frage.value
  let ok: boolean
  let ungekuerzt = false
  if (f.art === 'bruch') {
    const st = bruchTermStatus(`${eingZ.value}/${eingN.value}`, f.soll)
    ok = st === 'richtig'
    ungekuerzt = st === 'ungekuerzt'
  } else ok = eingabe.value.trim() === f.soll
  if (ok) return letzteFrage.value ? ende('richtig') : naechsteFrage()
  s.fehler += 1
  wackeln()
  if (s.fehler >= 2) return letzteFrage.value ? ende('loesung') : naechsteFrage()
  s.meldung = tipp(ungekuerzt)
}

const geloest = computed(() => stand.value.fertig !== 'offen' && !laeuft.value)
const geschafft = computed(() => !!props.ohneSperre || geloest.value)
const titel = computed(() => (['Gleiche Nenner', 'Zusammenfassen', 'Jetzt du!'])[schritt.value])
const bt = (z: string, n: number | string) => `{${z}|${n}}`
const satz = computed(() => {
  const s = stand.value
  const [a, b] = P12.value
  const k = K12.value
  if (schritt.value === 0) {
    if (s.q === 0) return s.fertig !== 'offen' ? `Beide Streifen sind in ${k} gleiche Teile geteilt.\nSo kann man die Teile zusammenzählen.` : `Hier siehst du n/${a} und n/${b}.\nWelcher Nenner passt zu beiden Streifen?`
    return s.fertig !== 'offen' ? `n/${a} = ${(k / a)}n/${k}. Zähler und Nenner werden mit ${k / a} malgenommen.\nDer Wert bleibt gleich.` : `Der erste Streifen hat jetzt ${k} Teile.\nWie gross ist der Zähler bei n/${a} = ?n/${k}?`
  }
  if (schritt.value === 1) {
    return s.fertig !== 'offen' ? `Die Zähler werden zusammengezählt, der Nenner bleibt.\nSo entsteht ein Bruch.` : `Beide Brüche haben den Nenner ${k}.\nSchreibe die Summe als einen Bruch.`
  }
  const [c, d] = P3.value
  if (s.q === 0) return s.fertig !== 'offen' ? `Gemeinsamer Nenner ${K3.value}, dann kürzen: ${E3.value}.\nDer Bruch ist so einfach wie möglich.` : `Fasse n/${c} + n/${d} zusammen und kürze so weit wie möglich.`
  return s.fertig !== 'offen' ? `${N3} : ${c} + ${N3} : ${d} = ${N3 / c + N3 / d}, und der gekürzte Bruch gibt ${W3.value}.\nBeide Terme geben dasselbe.` : `Prüfe mit einer Zahl.\nWie viel ist das Ergebnis für n\u00a0=\u00a0${N3}?`
})
const aufforderung = 'Tippe die Antwort ein und tippe auf «Prüfen».'
const fehlerText = computed(() => (stand.value.fertig === 'offen' ? stand.value.meldung : ''))

/* Bild Karte 1: zwei Streifen. Nach der Lösung kommen die gemeinsamen Teilstriche. */
const BW = 300
const fertigS = computed(() => stand.value.fertig !== 'offen' || stand.value.q > 0)
const feinStriche = computed(() => Array.from({ length: K12.value - 1 }, (_, i) => ({ x: ((i + 1) * BW) / K12.value, k: i })))
function grobStriche(d: number) { return Array.from({ length: d - 1 }, (_, i) => ({ x: ((i + 1) * BW) / d, k: i })) }
const gefuellt = (d: number) => (BW / d)

/* Zeilen Karten 2 und 3 */
const zeilen = computed(() => {
  const s = stand.value
  const fertig = s.fertig !== 'offen'
  if (schritt.value === 1) {
    const [a, b] = P12.value
    const k = K12.value
    return [
      { text: `${bt('n', a)} + ${bt('n', b)}`, an: true },
      { text: `= ${bt(lz(k / a), k)} + ${bt(lz(k / b), k)}`, an: true },
      { text: fertig ? `= ${bt(lz(k / a + k / b), k)}` : '=', an: fertig },
    ]
  }
  const [c, d] = P3.value
  const k = K3.value
  const z = Z3.value
  return [
    { text: `${bt('n', c)} + ${bt('n', d)}`, an: true },
    { text: `= ${bt(lz(k / c), k)} + ${bt(lz(k / d), k)} = ${bt(lz(z), k)}`, an: s.q > 0 || fertig },
    { text: s.q > 0 || fertig ? `= ${bt(lz(z / gk.value), k / gk.value)}` : '=', an: s.q > 0 || fertig },
  ]
})
const bildAlt = computed(() => 'Zwei Streifen, die in gleich grosse Teile geteilt werden')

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
          <div class="rz">
            <svg v-if="schritt === 0" class="rz__svg rz__svg--b" viewBox="0 0 330 150" role="img" :aria-label="bildAlt">
              <rect x="15" y="22" :width="BW" height="40" class="sb sb--leer" />
              <rect x="15" y="22" :width="gefuellt(P12[0])" height="40" class="sb" />
              <rect x="15" y="92" :width="BW" height="40" class="sb sb--leer" />
              <rect x="15" y="92" :width="gefuellt(P12[1])" height="40" class="sb sb--b" />
              <line v-for="l in grobStriche(P12[0])" :key="'a' + l.k" :x1="15 + l.x" y1="22" :x2="15 + l.x" y2="62" class="sl sl--fest" />
              <line v-for="l in grobStriche(P12[1])" :key="'b' + l.k" :x1="15 + l.x" y1="92" :x2="15 + l.x" y2="132" class="sl sl--fest" />
              <line v-for="l in feinStriche" :key="'f' + l.k" :x1="15 + l.x" y1="22" :x2="15 + l.x" y2="62" class="sl" :class="{ 'sl--an': fertigS }" />
              <line v-for="l in feinStriche" :key="'g' + l.k" :x1="15 + l.x" y1="92" :x2="15 + l.x" y2="132" class="sl" :class="{ 'sl--an': fertigS }" />
              <text x="15" y="16" class="sbx">n/{{ P12[0] }}</text>
              <text x="15" y="86" class="sbx">n/{{ P12[1] }}</text>
              <text x="165" y="149" text-anchor="middle" class="sbx">{{ fertigS ? `Beide Streifen: ${K12} gleiche Teile` : '' }}</text>
            </svg>
            <div v-else class="zeilen">
              <div v-for="(z, i) in zeilen" :key="i" class="bz" :class="{ 'bz--an': z.an, 'bz--rand': i === 0 }"><BruchText :text="z.text" /></div>
            </div>
          </div>

          <form v-if="eingabeFrei" class="eingaberei" @submit.prevent="pruefe">
            <template v-if="frage.art === 'bruch'">
              <div class="bruchfeld2">
                <input
                  :key="schritt + '-z-' + stand.q" ref="feld" v-model="eingZ" class="eingabe eingabe--term" :class="{ 'eingabe--falsch': falschWackeln }" type="text" inputmode="text" maxlength="10"
                  autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Zähler (oben)" :disabled="laeuft" @input="eingZ = bereinigeZaehlerFeld(eingZ)"
                />
                <span class="bruchfeld2__strich" aria-hidden="true" />
                <input
                  :key="schritt + '-n-' + stand.q" v-model="eingN" class="eingabe" :class="{ 'eingabe--falsch': falschWackeln }" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="2"
                  autocomplete="off" spellcheck="false" aria-label="Nenner (unten)" :disabled="laeuft" @input="eingN = eingN.replace(/\D/g, '')"
                />
              </div>
            </template>
            <template v-else>
              <label class="etikett2" :for="`bt-eingabe-${schritt}`">{{ frage.etikett }}</label>
              <input
                :id="`bt-eingabe-${schritt}`" :key="schritt + '-' + stand.q" ref="feld" v-model="eingabe" class="eingabe" :class="{ 'eingabe--falsch': falschWackeln }" type="text"
                inputmode="numeric" pattern="[0-9]*" maxlength="3" autocomplete="off" spellcheck="false" :disabled="laeuft" @input="eingabe = eingabe.replace(/\D/g, '')"
              />
            </template>
            <button type="submit" class="pruefen pruefen--klein" :disabled="!bereit || laeuft">Prüfen</button>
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
.rz__svg--b { height: 190px; width: 330px; }
@media (max-width: 760px) { .rz__svg--b { height: 150px; width: 100%; } }
.hoch2 { height: 56px; min-width: 60px; padding: 0 12px; box-sizing: border-box; border-radius: 12px; border: 3px solid var(--aufg-gold-rand); background: var(--aufg-zweit-flaeche); color: var(--aufg-frage-text); font: inherit; font-size: 24px; font-weight: 800; cursor: pointer; }
.hoch2:disabled { opacity: 0.5; cursor: not-allowed; }
@media (max-width: 760px) { .hoch2 { height: 50px; min-width: 52px; font-size: 20px; } }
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



.rz { width: min(600px, 100%); min-height: 250px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; }
.rz__zeile { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 8px; }
.rz__zeile--falsch { animation: wackeln 0.45s ease-in-out; }
.seg { min-width: 54px; height: 60px; padding: 0 14px; box-sizing: border-box; display: grid; place-items: center; border-radius: 14px; border: 3px solid var(--aufg-gold-rand); background: var(--aufg-zweit-flaeche); font: inherit; font-size: 30px; font-weight: 800; color: var(--aufg-frage-text); animation: bereit 0.5s ease-out; transition: background 0.4s, border-color 0.4s; }
.seg--klick { cursor: pointer; background: var(--aufg-antwort-a-1); color: var(--aufg-knopf-text); }
.seg--klick:hover:not(:disabled) { transform: translateY(-2px); }
.seg--klick:disabled { cursor: default; }
.seg--aktiv { background: var(--aufg-antwort-b-1); color: var(--aufg-knopf-text); }
.seg--erg { background: transparent; border-color: transparent; color: var(--aufg-richtig); }
.rz__wert { font-size: 24px; font-weight: 800; color: var(--aufg-gold-text); }

.rz__formel { font-size: 28px; font-weight: 800; color: var(--aufg-gold-text); min-height: 36px; }
.zeilen { display: flex; flex-direction: column; align-items: center; gap: 6px; min-height: 170px; justify-content: center; }
.rz__svg { width: min(330px, 100%); height: 150px; display: block; }
.fk__f { fill: var(--aufg-antwort-a-1); fill-opacity: 0.4; stroke: var(--aufg-gold-rand); stroke-width: 3; transition: fill-opacity 0.5s; }
.fk__f--an { fill-opacity: 0.85; }
.fk__teil { stroke: var(--aufg-gold-rand); stroke-width: 3; stroke-dasharray: 60; stroke-dashoffset: 60; transition: stroke-dashoffset 0.8s ease-out; }
.fk__teil--an { stroke-dashoffset: 0; }
.qd { fill: var(--aufg-antwort-a-1); stroke: var(--aufg-gold-rand); stroke-width: 1; transition: fill 0.5s, r 0.5s, opacity 0.5s; }
.qd--neu { fill: var(--aufg-antwort-b-1); }
.qd--aus { opacity: 0; }
.qd--zeile { fill: var(--aufg-richtig); }
.fk__sp { fill: var(--aufg-antwort-b-1); fill-opacity: 0.0; transition: fill-opacity 0.5s; }
.fk__sp--an { fill-opacity: 0.7; }
.fl__rahmen { fill: var(--aufg-antwort-a-1); fill-opacity: 0.35; stroke: var(--aufg-gold-rand); stroke-width: 3; transition: fill-opacity 0.6s; }
.fl__rahmen--an { fill-opacity: 0.8; }
.fl__seite { stroke: var(--aufg-gold-rand); stroke-width: 6; stroke-linecap: round; transition: stroke 0.4s; }
.fl__seite--an { stroke: var(--aufg-antwort-b-1); stroke-width: 9; }
.fl__t { font-size: 26px; font-weight: 800; fill: var(--aufg-frage-text); font-family: inherit; }
.seg--richtig { background: var(--aufg-richtig); border-color: transparent; color: var(--aufg-knopf-text); }
.fig { transition: opacity 0.6s; }
.fig--aus { opacity: 0.0; }
.fk__tt { font-size: 13px; font-weight: 700; fill: var(--aufg-frage-text); font-family: inherit; }
.tab { display: flex; flex-direction: column; gap: 6px; }
.tab__z { display: flex; gap: 6px; align-items: center; }
.tab__k { width: 78px; text-align: right; padding-right: 8px; font-size: 20px; font-weight: 700; color: var(--aufg-gold-text); }
.tab__c { width: 56px; height: 46px; display: grid; place-items: center; border-radius: 10px; border: 2px solid var(--aufg-gold-rand); background: var(--aufg-zweit-flaeche); font-size: 24px; font-weight: 800; color: var(--aufg-frage-text); }
.tab__z:nth-child(3) .tab__c { transition: background 0.6s, opacity 0.6s; opacity: 0.55; }
.tab--fertig .tab__z:nth-child(3) .tab__c { opacity: 1; background: var(--aufg-antwort-b-1); color: var(--aufg-knopf-text); }
@media (max-width: 760px) { .tab__k { width: 62px; font-size: 17px; } .tab__c { width: 46px; height: 42px; font-size: 21px; } }
.bt { stroke: var(--aufg-gold-rand); stroke-width: 3; fill-opacity: 0.35; transition: fill-opacity 0.6s; }
.bt--gross { fill: var(--aufg-antwort-a-1); fill-opacity: 0.8; }
.bt--rechteck { fill: var(--aufg-antwort-b-1); }
.bt--klein { fill: var(--aufg-richtig); }
.bt--an { fill-opacity: 0.9; }
.bt__t { font-size: 22px; font-weight: 800; fill: var(--aufg-frage-text); font-family: inherit; }
.kach { display: flex; flex-direction: column; align-items: center; gap: 12px; }
.kach__kopf { font-size: 30px; font-weight: 800; color: var(--aufg-gold-text); }
.kach__reihe { display: flex; align-items: center; justify-content: center; gap: 6px; }
.kach__plus { font-size: 24px; font-weight: 800; color: var(--aufg-frage-text); }
.kachel { min-width: 56px; height: 56px; padding: 0 10px; box-sizing: border-box; display: grid; place-items: center; border-radius: 12px; border: 3px solid var(--aufg-gold-rand); font-size: 24px; font-weight: 800; color: var(--aufg-knopf-text); animation: bereit 0.5s ease-out; }
.kachel--gross { background: var(--aufg-antwort-a-1); }
.kachel--rechteck { background: var(--aufg-antwort-b-1); }
.kachel--klein { background: var(--aufg-richtig); }
@media (max-width: 760px) { .kachel { min-width: 44px; height: 48px; font-size: 20px; padding: 0 6px; } .kach__kopf { font-size: 24px; } .kach__plus { font-size: 20px; } .kach__reihe { gap: 4px; } }
.loch { fill: var(--aufg-hinter, #1b2437); fill-opacity: 0; stroke: var(--aufg-gold-rand); stroke-width: 3; stroke-dasharray: 6 4; transition: fill-opacity 0.6s, stroke-opacity 0.6s; stroke-opacity: 0; }
.loch--da { fill-opacity: 0.85; stroke-opacity: 1; }
.loch--weg { fill-opacity: 1; }
.zahl--aus { opacity: 0; }
.rechteck--strich { fill: none; stroke: var(--aufg-gold-rand); stroke-width: 3; stroke-dasharray: 8 5; }
.dreieck { fill: var(--aufg-antwort-b-1); fill-opacity: 0.45; stroke: var(--aufg-gold-rand); stroke-width: 3; transition: fill-opacity 0.6s; }
.dreieck--an { fill-opacity: 0.95; }
.hoehe { stroke: var(--aufg-gold-rand); stroke-width: 2; stroke-dasharray: 6 4; }
.kt { fill: var(--aufg-antwort-a-1); fill-opacity: 0.55; stroke: var(--aufg-gold-rand); stroke-width: 3; transition: fill 0.5s, fill-opacity 0.5s; }
.kt--an { fill: var(--aufg-antwort-b-1); fill-opacity: 0.95; }
.kt--neu { fill: var(--aufg-richtig); fill-opacity: 0.95; }
.zl { fill: var(--aufg-antwort-a-1); fill-opacity: 0.85; stroke: var(--aufg-gold-rand); stroke-width: 1.5; transition: fill 0.5s, fill-opacity 0.6s; }
.zl--neu { fill: var(--aufg-antwort-b-1); }
.zl--b { fill: var(--aufg-antwort-b-1); fill-opacity: 0.45; }
.zl--halb { fill-opacity: 0.9; }
.fz { font-size: 30px; font-weight: 800; color: var(--aufg-gold-text); opacity: 0; transition: opacity 0.6s; min-height: 38px; }
.fz--an { opacity: 1; }
.fz--rand { color: var(--aufg-frage-text); }
.gz { fill: var(--aufg-antwort-a-1); fill-opacity: 0.8; stroke: var(--aufg-gold-rand); stroke-width: 1.5; transition: fill-opacity 0.6s, opacity 0.6s; }
.gz--neu { fill: var(--aufg-antwort-b-1); }
.gz--aus { opacity: 0.12; }
.pk { transition: transform 0.7s ease-in-out, opacity 0.5s; }
.pk__r { fill: var(--aufg-antwort-a-1); fill-opacity: 0.85; stroke: var(--aufg-gold-rand); stroke-width: 2.5; }
.pk__r--b { fill: var(--aufg-antwort-b-1); }
.pk__r--c { fill: var(--aufg-richtig); }
.pk--aus { opacity: 0; }
.sch { fill: var(--aufg-antwort-a-1); fill-opacity: 0.7; stroke: var(--aufg-gold-rand); stroke-width: 1.5; opacity: 0; transform: translateY(-14px); transition: opacity 0.5s, transform 0.5s; }
.sch--an { opacity: 1; transform: translateY(0); }
.kk { fill: var(--aufg-antwort-a-1); fill-opacity: 0.8; stroke: var(--aufg-gold-rand); stroke-width: 3; }
.kk--op { fill: var(--aufg-antwort-b-1); }
.kk__w { opacity: 0; transition: opacity 0.5s; }
.kk__w--an { opacity: 1; }
.kk__pf { stroke: var(--aufg-gold-rand); stroke-width: 3; fill: var(--aufg-gold-rand); }
@keyframes karte-rein { from { opacity: 0; transform: translateX(18px); } }
@keyframes satz-rein { from { opacity: 0; transform: translateY(8px); } }
@keyframes nr-pop { 0% { transform: scale(0.3); } 60% { transform: scale(1.25); } }
@keyframes wackeln { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
@keyframes ruft { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
@keyframes bereit { 0% { transform: scale(0.92); } 55% { transform: scale(1.07); } }
@media (prefers-reduced-motion: reduce) { .er__karte, .nr, .er__meldung, .seg { animation: none; } }

@media (max-width: 760px) {
  .rz { min-height: 220px; }
  .rz__svg { height: 100px; }
  .rz { gap: 8px; }
  .rz__zeile--wahl { flex-wrap: nowrap; gap: 6px; }
  .rz__zeile--wahl .seg { font-size: 17px; height: 46px; padding: 0 8px; min-width: 0; white-space: nowrap; flex: none; }
  .er h3 { font-size: 24px; }
  .er__titel { font-size: 22px; }
  .er__satz { font-size: 20px; min-height: 78px; }
  .er__buehne { min-height: 410px; }
  .seg { min-width: 42px; height: 50px; padding: 0 9px; font-size: 24px; }
  .rz__wert { font-size: 20px; }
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

.sb { fill: var(--aufg-antwort-a-1); fill-opacity: 0.85; stroke: var(--aufg-gold-rand); stroke-width: 3; }
.sb--b { fill: var(--aufg-antwort-b-1); }
.sb--leer { fill-opacity: 0.2; }
.sl { stroke: var(--aufg-gold-rand); stroke-width: 3; opacity: 0; transition: opacity 0.7s; }
.sl--an { opacity: 1; }
.sl--fest { opacity: 1; }
.sbx { font-size: 20px; font-weight: 800; fill: var(--aufg-frage-text); font-family: inherit; }
.bz { display: flex; align-items: center; justify-content: center; gap: 10px; flex-wrap: wrap; font-size: 32px; font-weight: 800; color: var(--aufg-gold-text); min-height: 76px; opacity: 0; transition: opacity 0.6s; }
.bz--an { opacity: 1; }
.bz--rand { color: var(--aufg-frage-text); }
.bruchfeld2 { display: flex; flex-direction: column; align-items: center; gap: 6px; }
.bruchfeld2__strich { width: 150px; height: 4px; border-radius: 999px; background: var(--aufg-frage-text); }
.bruchfeld2 .eingabe { width: 150px; }
@media (max-width: 760px) { .bruchfeld2__strich { width: 120px; } .bruchfeld2 .eingabe { width: 120px; } .bz { font-size: 26px; min-height: 64px; } }
</style>
