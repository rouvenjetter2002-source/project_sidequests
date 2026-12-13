<script setup lang="ts">
/* Erklärung zum Mitmachen für «Reihenfolge der Rechenschritte» (Lernziel tv-5-3).
   Karte 1: Das Kind tippt im Term den Teil an, der zuerst gerechnet wird, danach den nächsten. Der angetippte Teil wird zur Zahl.
   Karte 2: Schritt für Schritt: Klammer, Mal, Plus. Das Kind tippt jedes Zwischenergebnis ein.
   Karte 3 («Jetzt du!»): Term mit Minus ausrechnen, danach die Probe mit einer anderen Zahl.
   Zwei Versuche je Frage: erster Fehler = Tipp mit den Zahlen der Aufgabe, zweiter = Lösung. «Weiter» geht erst, wenn alles gelöst ist und sich nichts mehr bewegt. */
import { computed, nextTick, ref, watch } from 'vue'
import type { ErklaerungsReihenfolgeMitmach } from '../../api'

const props = defineProps<{ daten: ErklaerungsReihenfolgeMitmach; ohneSperre?: boolean }>()
const emit = defineEmits<{ fertig: [] }>()

const ANZAHL = 3
const L = computed(() => (['n', 'a', 'x'] as const)[props.daten.v % 3])
const v3 = computed(() => props.daten.v % 3)
const K1: [number, number, number, number][] = [[3, 2, 1, 4], [2, 3, 2, 3], [4, 2, 2, 5]]
const K2: [number, number, number, number][] = [[5, 3, 2, 4], [4, 2, 3, 5], [6, 4, 1, 3]]
const K3: [number, number, number, number, number][] = [[2, 3, 4, 4, 6], [3, 1, 5, 3, 5], [2, 2, 3, 5, 2]]
const k1 = computed(() => K1[v3.value])
const k2 = computed(() => K2[v3.value])
const k3 = computed(() => K3[v3.value])
const schritt = ref(0)
const letzte = computed(() => schritt.value === ANZAHL - 1)
const ANZ_FRAGEN = [2, 3, 2]

interface Stand { fehler: number; q: number; fertig: 'offen' | 'richtig' | 'loesung'; meldung: string }
const neu = (): Stand => ({ fehler: 0, q: 0, fertig: 'offen', meldung: '' })
const stands = ref<Stand[]>([neu(), neu(), neu()])
const stand = computed(() => stands.value[schritt.value])
const laeuft = ref(false)
const warte = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))
const eingabe = ref('')
const falschWackeln = ref(false)
const feld = ref<HTMLInputElement | null>(null)

/* Zahlen der Karten */
const z1 = computed(() => { const [a, b, c, n] = k1.value; const k = n + c; return { a, b, c, n, k, p: b * k, tot: a + b * k } })
const z2 = computed(() => { const [a, b, c, n] = k2.value; const k = n + c; return { a, b, c, n, k, p: b * k, tot: a + b * k } })
const z3 = computed(() => { const [b, c, a, N1, N2] = k3.value; return { a, b, c, N1, N2, t1: b * (N1 + c) - a, t2: b * (N2 + c) - a } })
const N = computed(() => (stand.value.q === 0 ? z3.value.N1 : z3.value.N2))

const antworten = computed<string[]>(() => {
  if (schritt.value === 1) return [String(z2.value.k), String(z2.value.p), String(z2.value.tot)]
  return [String(z3.value.t1), String(z3.value.t2)]
})

interface Seg { k: string; t: string; klick?: boolean; aktiv?: boolean }
const segmente = computed<Seg[]>(() => {
  const s = stand.value
  const fertig = s.fertig !== 'offen'
  if (schritt.value === 0) {
    const { a, b, c, n, k, p } = z1.value
    if (fertig) return [{ k: 'e', t: `${a} + ${p}` }]
    return s.q === 0
      ? [{ k: 'a', t: `${a} +`, klick: true }, { k: 'b', t: `${b} ⋅`, klick: true }, { k: 'k', t: `(${n} + ${c})`, klick: true }]
      : [{ k: 'a', t: `${a} +`, klick: true }, { k: 'b', t: `${b} ⋅ ${k}`, klick: true }]
  }
  if (schritt.value === 1) {
    const { a, b, c, n, k, p } = z2.value
    if (fertig) return [{ k: 'e', t: `${a} + ${p}` }]
    if (s.q === 0) return [{ k: 'a', t: `${a} +` }, { k: 'b', t: `${b} ⋅` }, { k: 'k', t: `(${n} + ${c})`, aktiv: true }]
    if (s.q === 1) return [{ k: 'a', t: `${a} +` }, { k: 'b', t: `${b} ⋅ ${k}`, aktiv: true }]
    return [{ k: 'e', t: `${a} + ${p}`, aktiv: true }]
  }
  const { a, b, c } = z3.value
  return [{ k: 't', t: `${b}(${L.value}+${c})−${a}` }]
})
const ergebnis = computed(() => {
  if (stand.value.fertig === 'offen') return ''
  return String(schritt.value === 0 ? z1.value.tot : schritt.value === 1 ? z2.value.tot : z3.value.t2)
})

watch(schritt, () => {
  laeuft.value = false
  eingabe.value = ''
  falschWackeln.value = false
  nextTick(() => feld.value?.focus())
}, { immediate: true })

const letzteFrage = computed(() => stand.value.q === ANZ_FRAGEN[schritt.value] - 1)
const eingabeFrei = computed(() => schritt.value > 0 && stand.value.fertig === 'offen' && !laeuft.value)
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
function wackeln() {
  falschWackeln.value = false
  nextTick(() => { falschWackeln.value = true; setTimeout(() => { falschWackeln.value = false }, 500) })
}
/* Fehler zählen: erster Fehler = Tipp, zweiter = Lösung */
async function falsch() {
  const s = stand.value
  s.fehler += 1
  wackeln()
  if (s.fehler >= 2) return letzteFrage.value ? ende('loesung') : naechsteFrage()
  s.meldung = tipp()
}
async function tippe(k: string) {
  const s = stand.value
  if (laeuft.value || s.fertig !== 'offen' || schritt.value !== 0) return
  const soll = s.q === 0 ? 'k' : 'b'
  if (k === soll) return letzteFrage.value ? ende('richtig') : naechsteFrage()
  return falsch()
}
async function pruefe() {
  const s = stand.value
  const t = eingabe.value.trim()
  if (laeuft.value || s.fertig !== 'offen' || schritt.value === 0 || !t) return
  const soll = schritt.value === 1 ? antworten.value[s.q] : antworten.value[s.q]
  if (t === soll) return letzteFrage.value ? ende('richtig') : naechsteFrage()
  return falsch()
}
function tipp(): string {
  const q = stand.value.q
  if (schritt.value === 0) {
    const { n, c, k } = z1.value
    return q === 0 ? `Eine Klammer wird zuerst gerechnet. Suche den Teil mit ${n} und ${c}.` : `Mal kommt vor Plus. Suche das Mal mit der ${k}.`
  }
  if (schritt.value === 1) {
    const { a, b, c, n, k, p } = z2.value
    return q === 0 ? `Rechne ${n} + ${c}.` : q === 1 ? `Rechne ${b} ⋅ ${k}.` : `Rechne ${a} + ${p}.`
  }
  const { a, b, c } = z3.value
  return `Rechne zuerst die Klammer mit ${N.value} und ${c}. Dann mal ${b}, zuletzt minus ${a}.`
}

const geloest = computed(() => stand.value.fertig !== 'offen' && !laeuft.value)
const geschafft = computed(() => !!props.ohneSperre || geloest.value)
const titel = computed(() => (['Was wird zuerst gerechnet?', 'Schritt für Schritt', 'Jetzt du!'])[schritt.value])
const etikett = computed(() => (schritt.value === 1 ? ['Klammer:', 'Mal:', 'Plus:'][stand.value.q] : 'Ergebnis:'))
const satz = computed(() => {
  const s = stand.value
  if (schritt.value === 0) {
    const { a, b, p, k, tot } = z1.value
    if (s.fertig !== 'offen') return `${b} ⋅ ${k} sind ${p}. Dann ${a} + ${p} = ${tot}.\nKlammer zuerst, dann Mal, dann Plus.`
    return s.q === 0 ? 'Hier steht eine Klammer.\nTippe auf den Teil, den du zuerst rechnest.' : `Die Klammer ergibt ${k}.\nTippe auf den nächsten Schritt.`
  }
  if (schritt.value === 1) {
    const { a, b, c, n, tot } = z2.value
    if (s.fertig !== 'offen') return `${a} + ${b} ⋅ (${n} + ${c}) = ${tot}.\nKlammer, Mal, Plus: immer in dieser Reihenfolge.`
    return ['Rechne den Term Schritt für Schritt.\nWie viel ergibt die Klammer?', 'Wie viel ergibt das Mal?', 'Wie viel ergibt das Plus?'][s.q]
  }
  const { N1, N2, t1, t2 } = z3.value
  if (s.fertig !== 'offen') return `Bei ${L.value} = ${N1} sind es ${t1}, bei ${L.value} = ${N2} sind es ${t2}.\nDie Reihenfolge bleibt gleich.`
  return s.q === 0 ? `Setze ${L.value} = ${N1} ein und rechne.\nWie gross ist der Term?` : `Probe: Setze ${L.value} = ${N2} ein.\nWie gross ist der Term jetzt?`
})
const aufforderung = computed(() => (schritt.value === 0 ? 'Tippe auf einen Teil des Terms.' : 'Tippe die Antwort ein und tippe auf «Prüfen».'))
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
          <div class="rz" role="img" :aria-label="`Term: ${segmente.map((s) => s.t).join(' ')}`">
            <div class="rz__zeile" :class="{ 'rz__zeile--falsch': falschWackeln }">
              <template v-for="s in segmente" :key="s.k + s.t">
                <button v-if="s.klick" type="button" class="seg seg--klick" :disabled="laeuft || stand.fertig !== 'offen'" @click="tippe(s.k)">{{ s.t }}</button>
                <span v-else class="seg" :class="{ 'seg--aktiv': s.aktiv }">{{ s.t }}</span>
              </template>
              <span v-if="ergebnis" class="seg seg--erg">= {{ ergebnis }}</span>
            </div>
            <div class="rz__wert">{{ schritt === 2 ? `${L} = ${N}` : '' }}</div>
          </div>

          <div class="aktion">
          </div>
          <form v-if="eingabeFrei" class="eingaberei" @submit.prevent="pruefe">
            <label class="etikett2" :for="`rf-eingabe-${schritt}`">{{ etikett }}</label>
            <input
              :id="`rf-eingabe-${schritt}`" ref="feld" v-model="eingabe" class="eingabe" :class="{ 'eingabe--falsch': falschWackeln }" type="text"
              inputmode="numeric" maxlength="3" autocomplete="off" autocapitalize="off" spellcheck="false" :disabled="laeuft"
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



.rz { width: min(600px, 100%); min-height: 150px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; }
.rz__zeile { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 8px; }
.rz__zeile--falsch { animation: wackeln 0.45s ease-in-out; }
.seg { min-width: 54px; height: 60px; padding: 0 14px; box-sizing: border-box; display: grid; place-items: center; border-radius: 14px; border: 3px solid var(--aufg-gold-rand); background: var(--aufg-zweit-flaeche); font: inherit; font-size: 30px; font-weight: 800; color: var(--aufg-frage-text); animation: bereit 0.5s ease-out; transition: background 0.4s, border-color 0.4s; }
.seg--klick { cursor: pointer; background: var(--aufg-antwort-a-1); color: var(--aufg-knopf-text); }
.seg--klick:hover:not(:disabled) { transform: translateY(-2px); }
.seg--klick:disabled { cursor: default; }
.seg--aktiv { background: var(--aufg-antwort-b-1); color: var(--aufg-knopf-text); }
.seg--erg { background: transparent; border-color: transparent; color: var(--aufg-richtig); }
.rz__wert { font-size: 24px; font-weight: 800; color: var(--aufg-gold-text); }

@keyframes karte-rein { from { opacity: 0; transform: translateX(18px); } }
@keyframes satz-rein { from { opacity: 0; transform: translateY(8px); } }
@keyframes nr-pop { 0% { transform: scale(0.3); } 60% { transform: scale(1.25); } }
@keyframes wackeln { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
@keyframes ruft { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
@keyframes bereit { 0% { transform: scale(0.92); } 55% { transform: scale(1.07); } }
@media (prefers-reduced-motion: reduce) { .er__karte, .nr, .er__meldung, .seg { animation: none; } }

@media (max-width: 760px) {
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
