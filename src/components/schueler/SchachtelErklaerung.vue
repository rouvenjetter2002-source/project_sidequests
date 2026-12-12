<script setup lang="ts">
/* Erklärung zum Mitmachen für «Schachtel mit n Stiften» (3 Karten).
   Karte 1: Die Stifte nacheinander in die Schachtel legen (sie fallen hinein), zählen. Diese Zahl ist n.
   Karte 2: Die Schachteln nacheinander füllen (die Stifte fallen hinein): wie viele Stifte sind es zusammen?
   Karte 3 («Jetzt du!»): Alle Stifte liegen lose, die Schachteln sind leer. n gesucht. Zwei Versuche: erster Fehler = Tipp,
   zweiter = Lösung (die Stifte erscheinen in den Schachteln). */
import { computed, ref } from 'vue'
import type { ErklaerungsSchachtelMitmach } from '../../api'
import SchachtelBild from './SchachtelBild.vue'

const props = defineProps<{ daten: ErklaerungsSchachtelMitmach; ohneSperre?: boolean }>()
const emit = defineEmits<{ fertig: [] }>()

const ANZAHL = 3
const schritt = ref(0)
const letzte = computed(() => schritt.value === ANZAHL - 1)
const d = computed(() => props.daten)

interface Stand { eingabe: string; fehler: number; fertig: 'offen' | 'richtig' | 'loesung'; meldung: string }
const stand = ref<Stand[]>([0, 1, 2].map(() => ({ eingabe: '', fehler: 0, fertig: 'offen', meldung: '' })))
const aktuell = computed(() => stand.value[schritt.value])
/** Wie oft in Karte 1 (Stifte) und Karte 2 (Schachteln) getippt wurde */
const getippt = ref([0, 0])
const sollTippen = computed(() => (schritt.value === 0 ? d.value.beispiel.n1 : schritt.value === 1 ? d.value.verteilen.k : 0))
const bereit = computed(() => schritt.value === 2 || getippt.value[schritt.value] >= sollTippen.value)
function tippe() {
  if (schritt.value < 2 && getippt.value[schritt.value] < sollTippen.value) getippt.value[schritt.value] += 1
}
const gesucht = computed(() => (schritt.value === 0 ? d.value.beispiel.n1 : schritt.value === 1 ? d.value.verteilen.k * d.value.verteilen.n : d.value.frage.n))

function nurZiffern(e: Event) {
  const el = e.target as HTMLInputElement
  el.value = el.value.replace(/\D/g, '').slice(0, 2)
  aktuell.value.eingabe = el.value
}
function pruefen() {
  const s = aktuell.value
  if (s.fertig !== 'offen' || s.eingabe === '') return
  const v = Number(s.eingabe)
  if (v === gesucht.value) { s.fertig = 'richtig'; s.meldung = ''; return }
  s.fehler += 1
  if (s.fehler >= 2) { s.eingabe = String(gesucht.value); s.fertig = 'loesung'; s.meldung = ''; return }
  const { verteilen: vt, frage: f } = d.value
  if (schritt.value === 0) s.meldung = 'Zähle die Stifte in der Schachtel.'
  else if (schritt.value === 1) s.meldung = v === vt.n ? `Das sind die Stifte in 1 Schachtel. Es sind ${vt.k} Schachteln.` : `Rechne ${vt.k} ⋅ ${vt.n}: ${vt.k} Schachteln mit je ${vt.n} Stiften.`
  else s.meldung = v === f.k * f.n ? `${f.k * f.n} sind alle Stifte zusammen. n ist die Zahl in einer Schachtel.` : `Verteile die ${f.k * f.n} Stifte gleichmässig auf ${f.k} Schachteln.`
}

const geloest = computed(() => aktuell.value.fertig !== 'offen')
const geschafft = computed(() => !!props.ohneSperre || geloest.value)
const fehlerText = computed(() => (aktuell.value.fertig === 'offen' ? aktuell.value.meldung : ''))
const titel = computed(() => (['Was heisst n?', 'Mehrere Schachteln', 'Jetzt du!'])[schritt.value])
const satz = computed(() => {
  const { beispiel: b, verteilen: v, frage: f } = d.value
  switch (schritt.value) {
    case 0:
      if (geloest.value) return `In der Schachtel liegen ${b.n1} Stifte. Also ist n = ${b.n1}.`
      return bereit.value ? 'Das n ist die Zahl der Stifte in der Schachtel. Zähle die Stifte. Wie gross ist n?' : 'Das n ist die Zahl der Stifte in einer Schachtel. Lege die Stifte nacheinander hinein.'
    case 1:
      if (geloest.value) return `${v.k} ⋅ ${v.n} = ${v.k * v.n}. Es sind ${v.k * v.n} Stifte.`
      return bereit.value ? `Wie viele Stifte sind es in ${v.k} Schachteln?` : `In jeder Schachtel liegen n Stifte. Hier ist n\u00a0=\u00a0${v.n}. Fülle die Schachteln nacheinander.`
    default: return geloest.value ? `${f.k * f.n} : ${f.k} = ${f.n}. Also ist n = ${f.n}.` : `${f.k} Schachteln, in jeder liegen n Stifte. Zusammen sind es ${f.k * f.n} Stifte. Wie gross ist n?`
  }
})
const aufforderung = computed(() => (bereit.value ? 'Trage die Zahl ein und tippe auf «Prüfen».' : schritt.value === 0 ? 'Lege die Stifte hinein.' : 'Fülle die Schachteln.'))
const zeile = computed(() => {
  if (schritt.value === 0) return getippt.value[0] === 0 ? '' : Array(getippt.value[0]).fill(1).join('+')
  if (schritt.value === 1) return getippt.value[1] === 0 ? '' : Array(getippt.value[1]).fill(d.value.verteilen.n).join('+')
  return ''
})
const etikett = computed(() => (schritt.value === 1 ? 'Stifte:' : 'n ='))
const anzahl = computed(() => (schritt.value === 0 ? 1 : schritt.value === 1 ? d.value.verteilen.k : d.value.frage.k))
const schild = computed(() => (schritt.value === 1 ? `n = ${d.value.verteilen.n}` : undefined))
const offen = computed(() => schritt.value < 2 || geloest.value)
const stifte = computed(() => (schritt.value === 0 ? (geloest.value ? d.value.beispiel.n1 : getippt.value[0]) : schritt.value === 1 ? d.value.verteilen.n : d.value.frage.n))

function zurueck() { if (schritt.value > 0) schritt.value -= 1 }
function weiter() {
  if (!geschafft.value) return
  if (letzte.value) { emit('fertig'); return }
  schritt.value += 1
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

    <div :key="schritt" class="er__karte" aria-live="polite">
      <div class="er__text">
        <div class="er__titel"><span class="nr">{{ schritt + 1 }}</span>{{ titel }}</div>
        <p :key="satz" class="er__satz" :class="{ 'er__satz--ok': geloest }">{{ satz }}</p>
        <div class="er__melde" aria-live="polite">
          <p v-if="fehlerText" :key="fehlerText + aktuell.fehler" class="er__meldung er__meldung--fehler">{{ fehlerText }}</p>
        </div>
      </div>

      <div class="er__buehne">
        <SchachtelBild klein :flug="schritt < 2" :anzahl="anzahl" :schild="schild" :stifte="stifte" :offen="offen" :gefuellt="schritt === 1 ? getippt[1] : undefined" :verteilen="schritt === 2" :verteilt="geloest" />
        <p v-if="schritt < 2" :key="zeile" class="term" :class="{ 'term--leer': !zeile }">{{ zeile || '\u00a0' }}</p>
        <div v-if="schritt === 0 && !bereit" class="nreihe">
          <button type="button" class="pruefen aktion" @click="tippe">Stift hineinlegen</button>
        </div>
        <div v-if="schritt === 1 && !bereit" class="nreihe" role="group" aria-label="Schachteln füllen">
          <button v-for="i in d.verteilen.k" :key="i" type="button" class="chip" :class="{ 'chip--dran': i - 1 === getippt[1], 'chip--fertig': i - 1 < getippt[1] }" :disabled="i - 1 !== getippt[1]" @click="tippe">Schachtel füllen</button>
        </div>
        <div v-if="bereit" class="rechnung">
          <span class="rechnung__teil">{{ etikett }}</span>
          <input class="eingabe" :class="{ 'eingabe--falsch': aktuell.fehler > 0 && aktuell.fertig === 'offen', 'eingabe--ok': geloest }" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="2" autocomplete="off" :value="aktuell.eingabe" :disabled="geloest" :aria-label="etikett" @input="nurZiffern" @keydown.enter.prevent="pruefen" />
          <button v-if="!geloest" type="button" class="pruefen" :disabled="aktuell.eingabe === ''" @click="pruefen">Prüfen</button>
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

.pruefen { margin-top: 16px; }
@keyframes zahl-pop { 0% { transform: scale(0.4); } 60% { transform: scale(1.25); } }
@media (max-width: 760px) {
  .regel { font-size: 20px; }
  .reihe { gap: 8px; }
}

.er__buehne { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 350px; gap: 0; }
.reihe { display: flex; align-items: flex-end; justify-content: center; gap: 22px; }
.spalte { display: flex; flex-direction: column; align-items: center; justify-content: flex-end; gap: 4px; }
.spr { height: 34px; display: grid; place-items: center; font-size: 26px; font-weight: 800; color: var(--aufg-gold-text); }
.figknopf { display: grid; place-items: end center; padding: 4px; margin: 0; border: 0; background: transparent; border-radius: 14px; cursor: pointer; font: inherit; }
.figknopf:disabled, div.figknopf { cursor: default; }
.figknopf--offen { animation: laden 1.4s ease-in-out infinite; }
@keyframes laden { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-4px); } }
.figurname { font-size: 17px; font-weight: 700; color: var(--aufg-text-klein); }
.rechnung { margin-top: 14px; min-height: 52px; display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 4px 10px; font-size: 34px; font-weight: 800; color: var(--aufg-frage-text); text-align: center; }
.rechnung--lang { margin-top: 10px; min-height: 0; font-size: 26px; opacity: 0.8; }
.rechnung__teil { white-space: pre; }
.rechnung__leer { width: 64px; height: 48px; display: grid; place-items: center; border: 3px dashed var(--aufg-gold-rand); border-radius: 12px; color: var(--aufg-gold-text); }
.pop { animation: zahl-pop 0.4s ease-out; }
.eingabe { width: 76px; height: 58px; font-size: 38px; }
.pruefen { margin-top: 12px; }
.aktion { margin-top: 14px; }
@media (max-width: 760px) {
  .er__buehne { height: auto; min-height: 0; gap: 4px; padding-bottom: 8px; }
  .rechnung { font-size: 26px; gap: 4px 6px; }
  .rechnung--lang { font-size: 20px; }
  .eingabe { width: 60px; height: 48px; font-size: 30px; }
}

.er__buehne { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 330px; gap: 14px; }
.rechnung { display: flex; align-items: center; justify-content: center; gap: 12px; font-size: 30px; font-weight: 800; color: var(--aufg-frage-text); }
.eingabe { width: 84px; height: 58px; font-size: 38px; }
@media (max-width: 760px) {
  .er__buehne { min-height: 0; height: auto; }
  .rechnung { font-size: 22px; gap: 8px; }
  .eingabe { width: 64px; height: 48px; font-size: 30px; }
}
.term { margin: 8px 0 0; min-height: 44px; font-size: 34px; font-weight: 800; color: var(--aufg-gold-text); text-align: center; white-space: pre; animation: satz-rein 0.3s ease-out; }
.term--leer { opacity: 0.3; }
.nreihe { display: flex; gap: 10px; margin-top: 10px; flex-wrap: wrap; justify-content: center; min-height: 56px; align-items: center; }
.chip { height: 52px; padding: 0 16px; font: inherit; font-size: 20px; font-weight: 700; color: var(--aufg-frage-text); background: var(--aufg-zweit-flaeche); border: 3px solid var(--aufg-gold-rand); border-radius: 12px; cursor: pointer; }
.chip:disabled { cursor: default; opacity: 0.5; }
.chip--dran { opacity: 1; border-color: var(--aufg-antwort-a-1); background: var(--aufg-faerbe-hover); animation: chip-puls 1.1s ease-in-out infinite; }
.chip--fertig { opacity: 1; border-color: var(--aufg-richtig-ring); color: var(--aufg-richtig); }
@keyframes chip-puls { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.06); } }
@media (prefers-reduced-motion: reduce) { .chip--dran, .term { animation: none; } }
@media (max-width: 760px) { .term { font-size: 26px; min-height: 36px; } .chip { height: 46px; font-size: 17px; } }
</style>
