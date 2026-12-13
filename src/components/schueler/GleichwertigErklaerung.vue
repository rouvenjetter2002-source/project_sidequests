<script setup lang="ts">
/* Erklärung zum Mitmachen für «Gleichwertige Terme erkennen und widerlegen» (Lernziel tv-4-1).
   Karte 1: Die Tabelle füllt sich Zeile für Zeile. Das Kind rechnet eine Zeile selbst und tippt den Wert ein.
   Karte 2: Das Kind tippt selbst ein n ein, bei dem die Behauptung nicht stimmt.
   Karte 3 («Jetzt du!»): Das Kind sucht das n, bei dem beide Terme gleich sind, und tippt es ein. Die Zeilen kann es sich aufdecken.
   Zwei Versuche: erster Fehler = Tipp mit den Zahlen der Aufgabe, zweiter = Lösung. «Weiter» geht erst, wenn die Karte gelöst ist und sich nichts mehr bewegt. */
import { computed, nextTick, ref, watch } from 'vue'
import type { ErklaerungsGleichwertigMitmach } from '../../api'
import { lin } from '../../api/gleichwertig'
import { termWert } from '../../api/termWert'

const props = defineProps<{ daten: ErklaerungsGleichwertigMitmach; ohneSperre?: boolean }>()
const emit = defineEmits<{ fertig: [] }>()

const ANZAHL = 3
type P = [number, number, number, number]
const P0: P[] = [[3, 1, 1, 5], [2, 4, 4, 0], [4, 2, 2, 6]]
const P1: P[] = [[3, 1, 1, 7], [2, 6, 4, 0], [3, 2, 2, 5]]
const P2: P[] = [[2, 5, 4, 1], [3, 2, 1, 8], [4, 1, 2, 9]]
const stelleVon = (p: P) => (p[3] - p[1]) / (p[0] - p[2])
const schritt = ref(0)
const letzte = computed(() => schritt.value === ANZAHL - 1)
const p = computed<P>(() => [P0, P1, P2][schritt.value][props.daten.v % 3])
const paar = computed<[string, string]>(() => [lin(p.value[0], p.value[1]), lin(p.value[2], p.value[3])])
const n0 = computed(() => stelleVon(p.value))
const zeilenN = computed(() => (schritt.value === 0 ? [1, 2, 3, 4] : schritt.value === 1 ? [1, 2, 3, 4, 5] : [1, 2, 3, 4, 5]))
const wert = (t: string, n: number) => termWert(t, n)
const einsetzen = (term: string, n: number) =>
  term.replace(/(\d)n/g, `$1 ⋅ ${n}`).replace(/n/g, String(n)).replace(/\+/g, ' + ').replace(/−/g, ' − ')

const tipps = ref(0)
const eingabe = ref('')
const falschWackeln = ref(false)
const stands = ref<{ fehler: number; fertig: 'offen' | 'richtig' | 'loesung'; meldung: string; gewaehlt: number | null }[]>([
  { fehler: 0, fertig: 'offen', meldung: '', gewaehlt: null },
  { fehler: 0, fertig: 'offen', meldung: '', gewaehlt: null },
  { fehler: 0, fertig: 'offen', meldung: '', gewaehlt: null },
])
const stand = computed(() => stands.value[schritt.value])
const laeuft = ref(false)
const warte = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

/* Karte 1: Zeilen 1 bis 3 kommen mit dem Knopf, Zeile 4 rechnet das Kind. Karte 2: alle Zeilen da. Karte 3: Zeilen nach Wunsch. */
const maxTipp = computed(() => (schritt.value === 0 ? 3 : schritt.value === 2 ? 4 : 0))
const kannTippen = computed(() => tipps.value < maxTipp.value)
const kindZeile = computed(() => (schritt.value === 0 ? 4 : 0))
const geloestZeile = computed(() => schritt.value === 0 && stand.value.fertig !== 'offen')
const gezeigt = (n: number) => {
  if (schritt.value === 1) return true
  if (schritt.value === 0) return n <= tipps.value || (n === kindZeile.value && geloestZeile.value)
  return n <= tipps.value || stand.value.fertig !== 'offen'
}
const eingabeFrei = computed(() => stand.value.fertig === 'offen' && (schritt.value === 1 || !kannTippen.value || schritt.value === 2))
watch(schritt, () => {
  laeuft.value = false
  eingabe.value = ''
  tipps.value = stand.value.fertig !== 'offen' ? maxTipp.value : 0
}, { immediate: true })
async function tippen() {
  if (laeuft.value || !kannTippen.value) return
  tipps.value += 1
  laeuft.value = true
  await warte(700)
  laeuft.value = false
}

const feld = ref<HTMLInputElement | null>(null)
async function ende(art: 'richtig' | 'loesung', gewaehlt: number) {
  const s = stand.value
  s.fertig = art
  s.meldung = ''
  s.gewaehlt = gewaehlt
  laeuft.value = true
  await warte(art === 'richtig' ? 900 : 1000)
  laeuft.value = false
}
const erstesVerschieden = computed(() => zeilenN.value.find((n) => wert(paar.value[0], n) !== wert(paar.value[1], n)) ?? 1)
function falsch(text: string) {
  const s = stand.value
  s.fehler += 1
  falschWackeln.value = false
  nextTick(() => { falschWackeln.value = true; setTimeout(() => { falschWackeln.value = false }, 500) })
  if (s.fehler >= 2) {
    if (schritt.value === 0) ende('loesung', wert(paar.value[0], 4))
    else if (schritt.value === 1) ende('loesung', erstesVerschieden.value)
    else ende('loesung', n0.value)
    return
  }
  s.meldung = text
}
function pruefe() {
  const s = stand.value
  const t = eingabe.value.trim()
  if (laeuft.value || s.fertig !== 'offen' || !/^\d{1,3}$/.test(t)) return
  const x = Number(t)
  const [l, r] = paar.value
  if (schritt.value === 0) {
    if (x === wert(l, 4)) ende('richtig', x)
    else falsch(`Setze n = 4 ein: ${einsetzen(l, 4)}.`)
  } else if (schritt.value === 1) {
    if (x >= 1 && wert(l, x) !== wert(r, x)) ende('richtig', x)
    else if (x >= 1) falsch(`Bei n = ${x} ergeben beide ${wert(l, x)}. Suche ein n mit verschiedenen Ergebnissen.`)
    else falsch('Gib eine Zahl ab 1 ein. Rechne beide Terme aus und vergleiche.')
  } else if (x === n0.value) ende('richtig', x)
  else falsch(x >= 1 ? `Bei n = ${x} ergibt ${l} ${wert(l, x)} und ${r} ${wert(r, x)}. Das ist verschieden.` : 'Gib eine Zahl ab 1 ein. Rechne beide Terme aus und vergleiche.')
}

const geloest = computed(() => stand.value.fertig !== 'offen' && !laeuft.value)
const geschafft = computed(() => !!props.ohneSperre || geloest.value)
const titel = computed(() => (['Einsetzen und vergleichen', 'Ein Beispiel widerlegt', 'Jetzt du!'])[schritt.value])
const etikett = computed(() => (schritt.value === 0 ? 'Wert bei n = 4:' : 'n:'))
const satz = computed(() => {
  const s = stand.value
  const [l, r] = paar.value
  if (schritt.value === 0) {
    if (s.fertig !== 'offen') return `${l} und ${r} sind nicht immer gleich.\nDie roten Zeilen zeigen es.`
    if (tipps.value === 0) return `Ist ${l} immer gleich ${r}? Setze Zahlen für n ein.`
    if (tipps.value < 3) return 'Vergleiche die beiden Werte in jeder Zeile.'
    return `Jetzt du: Was ergibt ${l} bei n = 4?`
  }
  if (schritt.value === 1) {
    if (s.fertig !== 'offen') return `Bei n = ${s.gewaehlt} ergibt ${l} ${wert(l, s.gewaehlt ?? 1)} und ${r} ${wert(r, s.gewaehlt ?? 1)}.\nEin solches Beispiel widerlegt die Behauptung.`
    return `Ben sagt: ${l} und ${r} sind immer gleich.\nTippe ein n ein, das zeigt: Es stimmt nicht.`
  }
  if (s.fertig !== 'offen') return `Bei n = ${n0.value} ergeben beide ${wert(l, n0.value)}.\nBei jedem anderen n sind sie verschieden.`
  return `${l} und ${r} sind nur bei einem n gleich. Bei welchem?`
})
const aufforderung = computed(() => (kannTippen.value && schritt.value === 0 ? 'Tippe auf den Knopf.' : 'Tippe die Zahl ein und tippe auf «Prüfen».'))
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
  nextTick(() => { weiterVersteckt.value = false; feld.value?.focus() })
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
          <div class="tab">
            <div class="tab__kopf"><span>n</span><span>{{ paar[0] }}</span><span>{{ paar[1] }}</span></div>
            <div
              v-for="n in zeilenN" :key="n" class="zr"
              :class="{ 'zr--aus': !gezeigt(n), 'zr--gleich': gezeigt(n) && wert(paar[0], n) === wert(paar[1], n), 'zr--anders': gezeigt(n) && wert(paar[0], n) !== wert(paar[1], n), 'zr--treffer': schritt === 1 && stand.fertig !== 'offen' && stand.gewaehlt === n }"
            ><span>{{ n }}</span><span>{{ gezeigt(n) ? wert(paar[0], n) : '' }}</span><span>{{ gezeigt(n) ? wert(paar[1], n) : '' }}</span></div>
          </div>

          <div class="aktion">
            <button v-if="kannTippen && stand.fertig === 'offen'" type="button" class="pruefen pruefen--klein" :disabled="laeuft" @click="tippen">Nächste Zeile</button>
          </div>
          <form v-if="eingabeFrei" class="eingaberei" @submit.prevent="pruefe">
            <label class="etikett" :for="`gw-eingabe-${schritt}`">{{ etikett }}</label>
            <input :id="`gw-eingabe-${schritt}`" ref="feld" v-model="eingabe" class="eingabe" :class="{ 'eingabe--falsch': falschWackeln }" type="text" inputmode="numeric" maxlength="3" autocomplete="off" :disabled="laeuft || (schritt === 0 && kannTippen)" />
            <button type="submit" class="pruefen" :disabled="!eingabe.trim() || laeuft || (schritt === 0 && kannTippen)">Prüfen</button>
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


.tab { width: min(420px, 100%); display: flex; flex-direction: column; gap: 6px; color: var(--aufg-frage-text); min-height: 300px; }
.tab__kopf, .zr { display: grid; grid-template-columns: 0.6fr 1.2fr 1.2fr; align-items: center; text-align: center; font-size: 22px; font-weight: 800; }
.tab__kopf { height: 40px; color: var(--aufg-gold-text); }
.zr { height: 44px; border: 2px solid transparent; border-radius: 12px; background: var(--aufg-zweit-flaeche); transition: opacity 0.4s, transform 0.4s, background 0.4s, border-color 0.3s; }
.zr--aus { opacity: 0.35; }
.zr--gleich { background: var(--aufg-richtig-hinter); border-color: var(--aufg-richtig-rand); }
.zr--anders { background: var(--aufg-falsch-hinter); border-color: var(--aufg-falsch-rand); }
.zr--treffer { animation: bereit 0.6s ease-out; border-color: var(--aufg-richtig); }
.pruefen--klein { height: 48px; min-width: 180px; font-size: 19px; }
.eingaberei { display: flex; align-items: center; justify-content: center; gap: 12px; min-height: 60px; }
.etikett { font-size: 22px; font-weight: 700; color: var(--aufg-gold-text); }
.eingabe { width: 88px; height: 56px; box-sizing: border-box; text-align: center; font: inherit; font-size: 30px; font-weight: 800; color: var(--aufg-frage-text); background: var(--aufg-faerbe-leer); border: 3px solid var(--aufg-gold-rand); border-radius: 14px; outline: none; padding: 0; }
.eingabe:focus { border-color: var(--aufg-antwort-e-1); box-shadow: 0 0 0 4px var(--aufg-faerbe-hover); }
.eingabe:disabled { opacity: 0.5; }
.eingabe--falsch { border-color: var(--aufg-falsch); animation: wackeln 0.45s ease-in-out; }
.aktion { min-height: 52px; display: flex; align-items: center; justify-content: center; }

.wahl { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; }
.wahl__knopf { min-width: 72px; height: 56px; padding: 0 14px; border: 0; border-radius: 14px; font: inherit; font-size: 26px; font-weight: 800; cursor: pointer; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-antwort-a-1), var(--aufg-antwort-a-2)); box-shadow: 0 4px 0 var(--aufg-antwort-a-kante); }
.wahl__knopf--text { font-size: 20px; }
.wahl__knopf:disabled { cursor: default; }
.wahl__knopf--ok { background: var(--aufg-richtig); animation: bereit 0.6s ease-out; }
.wahl__knopf--blass { opacity: 0.35; }
.wahl__knopf--falsch { opacity: 0.45; animation: wackeln 0.45s ease-in-out; }
.pruefen { height: 56px; min-width: 220px; padding: 0 26px; border: 0; border-radius: 14px; font: inherit; font-size: 22px; font-weight: 700; cursor: pointer; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-antwort-a-1), var(--aufg-antwort-a-2)); box-shadow: 0 4px 0 var(--aufg-antwort-a-kante); }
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
@media (prefers-reduced-motion: reduce) { .er__karte, .nr, .er__meldung, .eingabe--falsch { animation: none; } .zr { transition: none; } }

@media (max-width: 760px) {
  .er h3 { font-size: 24px; }
  .er__titel { font-size: 22px; }
  .er__satz { font-size: 20px; min-height: 78px; }
  .er__buehne { min-height: 430px; }
  .tab__kopf, .zr { font-size: 19px; }
  .zr { height: 42px; }
  .eingabe { width: 76px; height: 50px; font-size: 26px; }
  .etikett { font-size: 18px; }
  .wahl { gap: 8px; }
  .wahl__knopf { min-width: 58px; height: 52px; font-size: 24px; }
  .wahl__knopf--text { font-size: 17px; padding: 0 10px; }
  .pruefen { min-width: 200px; font-size: 20px; }
  .weiter { flex: 1; justify-content: center; height: 56px; font-size: 20px; }
  .zurueck { height: 56px; }
  .er__fuss { flex-wrap: wrap; justify-content: stretch; }
  .er__sperre { width: 100%; text-align: center; font-size: 16px; }
}
</style>
