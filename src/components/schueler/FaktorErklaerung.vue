<script setup lang="ts">
/* Erklärung zum Mitmachen für «Gemeinsame Faktoren herausziehen» (Lernziel tv-6-3).
   Karte 1: Zwei Flächen. Das Kind findet die grösste Zahl, durch die sich beide Teile teilen lassen; beide Flächen teilen sich sichtbar auf.
   Karte 2: Klammer schreiben und mit der Probe (ausmultiplizieren) prüfen.
   Karte 3 («Jetzt du!»): Term mit Minus herausziehen, danach einen Wert einsetzen.
   Zwei Versuche je Frage: erster Fehler = Tipp mit den Zahlen der Aufgabe, zweiter = Lösung. «Weiter» geht erst, wenn alles gelöst ist und sich nichts mehr bewegt. */
import { computed, nextTick, ref, watch } from 'vue'
import type { ErklaerungsFaktorMitmach } from '../../api'
import { bereinigeTermFeld, termStimmt } from '../../api/termEingabe'

const props = defineProps<{ daten: ErklaerungsFaktorMitmach; ohneSperre?: boolean }>()
const emit = defineEmits<{ fertig: [] }>()

const ANZAHL = 3
const v3 = computed(() => props.daten.v % 3)
const L = computed(() => ['n', 'a', 'x'][v3.value])
const K1: [number, number, number][] = [[3, 2, 3], [2, 3, 4], [4, 2, 3]]
const K2: [number, number, number][] = [[5, 2, 3], [3, 4, 1], [6, 1, 2]]
const K3: [number, number, number][] = [[5, 3, 2], [4, 3, 2], [3, 5, 2]]
const W3 = 2
const p = computed(() => (schritt.value === 0 ? K1 : schritt.value === 1 ? K2 : K3)[v3.value])
const g = computed(() => p.value[0])
const a = computed(() => p.value[1])
const b = computed(() => p.value[2])
const A = computed(() => g.value * a.value)
const B = computed(() => g.value * b.value)
const mal = (z: number) => (z === 1 ? '' : String(z))
const summe = computed(() => `${mal(A.value)}${L.value}+${B.value}`)
const differenz = computed(() => `${mal(A.value)}${L.value}−${B.value}`)
const innen = computed(() => `${mal(a.value)}${L.value}${schritt.value === 2 ? '−' : '+'}${b.value}`)
const klammerTerm = computed(() => `${g.value}(${innen.value})`)

const schritt = ref(0)
const letzte = computed(() => schritt.value === ANZAHL - 1)
interface Stand { fehler: number; q: number; fertig: 'offen' | 'richtig' | 'loesung'; meldung: string }
const neu = (): Stand => ({ fehler: 0, q: 0, fertig: 'offen', meldung: '' })
const stands = ref<Stand[]>([neu(), neu(), neu()])
const stand = computed(() => stands.value[schritt.value])
const laeuft = ref(false)
const warte = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))
const eingabe = ref('')
const falschWackeln = ref(false)
const feld = ref<HTMLInputElement | null>(null)

/* Fragen: art, Sollwert */
interface Frage { art: 'zahl' | 'term'; soll: string; etikett: string }
const fragen = computed<Frage[]>(() => {
  if (schritt.value === 0) return [
    { art: 'zahl', soll: String(g.value), etikett: 'Zahl:' },
    { art: 'term', soll: `${mal(a.value)}${L.value}`, etikett: 'Ein Teil:' },
  ]
  if (schritt.value === 1) return [
    { art: 'term', soll: innen.value, etikett: 'In der Klammer:' },
    { art: 'term', soll: summe.value, etikett: 'Ausmultipliziert:' },
  ]
  return [
    { art: 'term', soll: klammerTerm.value, etikett: 'Term:' },
    { art: 'zahl', soll: String(g.value * (W3 * a.value - b.value)), etikett: 'Wert:' },
  ]
})
const frage = computed(() => fragen.value[stand.value.q])
const letzteFrage = computed(() => stand.value.q === fragen.value.length - 1)
const eingabeFrei = computed(() => stand.value.fertig === 'offen' && !laeuft.value)

watch(schritt, () => {
  laeuft.value = false
  eingabe.value = ''
  falschWackeln.value = false
  nextTick(() => feld.value?.focus())
}, { immediate: true })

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
  await warte(900)
  laeuft.value = false
  nextTick(() => feld.value?.focus())
}
function wackeln() {
  falschWackeln.value = false
  nextTick(() => { falschWackeln.value = true; setTimeout(() => { falschWackeln.value = false }, 500) })
}
function tipp(): string {
  const q = stand.value.q
  if (schritt.value === 0) return q === 0 ? `Prüfe, ob ${A.value} und ${B.value} durch dieselbe Zahl teilbar sind.` : `Teile ${A.value}${L.value} durch ${g.value}.`
  if (schritt.value === 1) return q === 0 ? `Teile ${A.value}${L.value} und ${B.value} durch ${g.value}.` : `Rechne ${g.value} ⋅ ${mal(a.value)}${L.value} und ${g.value} ⋅ ${b.value}.`
  return q === 0 ? `Teile ${A.value}${L.value} und ${B.value} durch ${g.value}. Das Minus bleibt.` : `Setze ${L.value} = ${W3} in die Klammer ein: ${a.value} ⋅ ${W3} − ${b.value}. Danach mal ${g.value}.`
}
async function pruefe() {
  const s = stand.value
  const t = eingabe.value.trim()
  if (laeuft.value || s.fertig !== 'offen' || !t) return
  const ok = frage.value.art === 'term' ? termStimmt(t, frage.value.soll) : t === frage.value.soll
  if (ok) return letzteFrage.value ? ende('richtig') : naechsteFrage()
  s.fehler += 1
  wackeln()
  if (s.fehler >= 2) return letzteFrage.value ? ende('loesung') : naechsteFrage()
  s.meldung = tipp()
}

const geloest = computed(() => stand.value.fertig !== 'offen' && !laeuft.value)
const geschafft = computed(() => !!props.ohneSperre || geloest.value)
const titel = computed(() => (['Zwei Flächen', 'Klammer schreiben', 'Jetzt du!'])[schritt.value])
const satz = computed(() => {
  const s = stand.value
  if (schritt.value === 0) {
    if (s.fertig !== 'offen') return `Beide Flächen teilen sich in ${g.value} gleiche Teile.\nDarum kann man ${g.value} herausziehen.`
    return s.q === 0 ? `Die Flächen sind ${A.value}${L.value} und ${B.value}.\nWelche grösste Zahl teilt beide?` : `Die linke Fläche hat ${g.value} gleiche Teile.\nWie gross ist ein Teil?`
  }
  if (schritt.value === 1) {
    if (s.fertig !== 'offen') return `${summe.value} = ${klammerTerm.value}.\nBeim Ausmultiplizieren kommt der Term zurück.`
    return s.q === 0 ? `Schreibe ${summe.value} als Produkt.\nWas steht in der Klammer?` : 'Probe: Multipliziere die Klammer wieder aus.'
  }
  if (s.fertig !== 'offen') return `${differenz.value} = ${klammerTerm.value}.\nDas Minus bleibt in der Klammer.`
  return s.q === 0 ? `Ziehe die grösste Zahl heraus:\n${differenz.value}` : `Setze ${L.value} = ${W3} ein.\nWie gross ist der Wert?`
})
const aufforderung = 'Tippe die Antwort ein und tippe auf «Prüfen».'
const fehlerText = computed(() => (stand.value.fertig === 'offen' ? stand.value.meldung : ''))

/* Bild Karte 1 */
const geteilt = computed(() => schritt.value === 0 && (stand.value.q > 0 || stand.value.fertig !== 'offen'))
const spalte = computed(() => schritt.value === 0 && stand.value.q === 1 && stand.value.fertig === 'offen')
const LINKS = { x: 10, w: 170 }
const RECHTS = { x: 200, w: 120 }
const teiler = (f: { x: number; w: number }) => Array.from({ length: g.value - 1 }, (_, i) => f.x + ((i + 1) * f.w) / g.value)

/* Zeile Karte 2 und 3 */
interface Seg { t: string; aktiv?: boolean; erg?: boolean }
const segmente = computed<Seg[]>(() => {
  const s = stand.value
  const fertig = s.fertig !== 'offen'
  if (schritt.value === 1) {
    if (fertig || s.q === 1) return [{ t: summe.value }, { t: '=' }, { t: klammerTerm.value, aktiv: s.q === 1 && !fertig }]
    return [{ t: summe.value }, { t: '=' }, { t: `${g.value}(` }, { t: '?', aktiv: true }, { t: ')' }]
  }
  if (schritt.value === 2) {
    if (s.q === 0 && !fertig) return [{ t: differenz.value }, { t: '=' }, { t: '?', aktiv: true }]
    const out: Seg[] = [{ t: klammerTerm.value }]
    if (s.q === 1 || fertig) out.push({ t: `bei ${L.value} = ${W3}`, aktiv: !fertig })
    if (fertig) out.push({ t: `= ${g.value * (W3 * a.value - b.value)}`, erg: true })
    return out
  }
  return []
})
const kopf = ''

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
            <div class="rz__formel">{{ kopf || '\u00a0' }}</div>
            <template v-if="schritt === 0">
              <svg class="rz__svg" viewBox="0 0 330 150" role="img" :aria-label="`Zwei Flächen: ${A}${L} und ${B}`">
                <rect :x="LINKS.x" y="40" :width="LINKS.w" height="60" class="fk__f" :class="{ 'fk__f--an': geteilt }" />
                <rect :x="RECHTS.x" y="40" :width="RECHTS.w" height="60" class="fk__f" :class="{ 'fk__f--an': geteilt }" />
                <rect :x="LINKS.x" y="40" :width="LINKS.w / g" height="60" class="fk__sp" :class="{ 'fk__sp--an': spalte }" />
                <line v-for="x in teiler(LINKS)" :key="'l' + x" :x1="x" y1="40" :x2="x" y2="100" class="fk__teil" :class="{ 'fk__teil--an': geteilt }" />
                <line v-for="x in teiler(RECHTS)" :key="'r' + x" :x1="x" y1="40" :x2="x" y2="100" class="fk__teil" :class="{ 'fk__teil--an': geteilt }" />
                <text :x="LINKS.x + LINKS.w / 2" y="28" text-anchor="middle" class="fl__t">{{ A }}{{ L }}</text>
                <text :x="RECHTS.x + RECHTS.w / 2" y="28" text-anchor="middle" class="fl__t">{{ B }}</text>
              </svg>
            </template>
            <div v-else class="rz__zeile" :class="{ 'rz__zeile--falsch': falschWackeln }">
              <span v-for="s in segmente" :key="s.t" class="seg" :class="{ 'seg--aktiv': s.aktiv, 'seg--erg': s.erg }">{{ s.t }}</span>
            </div>
          </div>

          <form v-if="eingabeFrei" class="eingaberei" @submit.prevent="pruefe">
            <label class="etikett2" :for="`fk-eingabe-${schritt}`">{{ frage.etikett }}</label>
            <input
              :id="`fk-eingabe-${schritt}`" :key="schritt + '-' + stand.q" ref="feld" v-model="eingabe" class="eingabe" :class="[{ 'eingabe--falsch': falschWackeln }, { 'eingabe--term': frage.art === 'term' }]" type="text"
              :inputmode="frage.art === 'term' ? 'text' : 'numeric'" :maxlength="frage.art === 'term' ? 10 : 3" autocomplete="off" autocapitalize="off" spellcheck="false" :disabled="laeuft"
              @input="frage.art === 'term' && (eingabe = bereinigeTermFeld(eingabe))"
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
.rz__svg { width: min(330px, 100%); height: 150px; display: block; }
.fk__f { fill: var(--aufg-antwort-a-1); fill-opacity: 0.4; stroke: var(--aufg-gold-rand); stroke-width: 3; transition: fill-opacity 0.5s; }
.fk__f--an { fill-opacity: 0.85; }
.fk__teil { stroke: var(--aufg-gold-rand); stroke-width: 3; stroke-dasharray: 60; stroke-dashoffset: 60; transition: stroke-dashoffset 0.8s ease-out; }
.fk__teil--an { stroke-dashoffset: 0; }
.fk__sp { fill: var(--aufg-antwort-b-1); fill-opacity: 0.0; transition: fill-opacity 0.5s; }
.fk__sp--an { fill-opacity: 0.7; }
.fl__rahmen { fill: var(--aufg-antwort-a-1); fill-opacity: 0.35; stroke: var(--aufg-gold-rand); stroke-width: 3; transition: fill-opacity 0.6s; }
.fl__rahmen--an { fill-opacity: 0.8; }
.fl__seite { stroke: var(--aufg-gold-rand); stroke-width: 6; stroke-linecap: round; transition: stroke 0.4s; }
.fl__seite--an { stroke: var(--aufg-antwort-b-1); stroke-width: 9; }
.fl__t { font-size: 26px; font-weight: 800; fill: var(--aufg-frage-text); font-family: inherit; }
.seg--richtig { background: var(--aufg-richtig); border-color: transparent; color: var(--aufg-knopf-text); }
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
</style>
