<script setup lang="ts">
/* Station «Das hast du gelernt»: Das Kind füllt Lückensätze mit Wörtern (antippen) und rechnet zum Schluss eine Aufgabe.
   Zwei Versuche pro Satz: 1. Fehler = Tipp, 2. Fehler = Lösung. */
import { computed, nextTick, onBeforeUnmount, ref } from 'vue'
import type { Abschluss } from '../../api/lernenL1'
import { standLesen, standMelden, type StandDaten } from '../../composables/stationStand'
import PlaettchenFigur from './PlaettchenFigur.vue'

const props = defineProps<{ daten: Abschluss; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const z = <T,>(n: string, v: T) => standLesen(props.start, n, v)

const st = computed(() => ({ s: props.daten.s, k: props.daten.k }))
const rede = ref(z('rede', 1))
const hinweiseBenutzt = ref(z('hinweiseBenutzt', 0))
const zeiten: number[] = []
onBeforeUnmount(() => zeiten.forEach((t) => window.clearTimeout(t)))

/* Lückensätze */
const sNr = ref(z('sNr', 0))
const fuell = ref<string[][]>(z('fuell', props.daten.saetze.map(() => [] as string[])))
const sAusgang = ref<('offen' | 'richtig' | 'loesung')[]>(z('sAusgang', props.daten.saetze.map(() => 'offen' as const)))
const sVersuch = ref(z('sVersuch', 0))
const sTipp = ref(z('sTipp', ''))
const sHinweis = ref(z('sHinweis', false))
const wackeln = ref(-1)
const saetzeFertig = computed(() => sNr.value >= props.daten.saetze.length)

function wortSetzen(w: string) {
  const i = sNr.value
  const satz = props.daten.saetze[i]
  if (!satz || sAusgang.value[i] !== 'offen' || rede.value < 2) return
  if (fuell.value[i].length >= satz.richtig.length) return
  fuell.value[i] = [...fuell.value[i], w]
  sTipp.value = ''
  if (fuell.value[i].length === satz.richtig.length) pruefenSatz()
}
function lueckeLeeren(j: number) {
  const i = sNr.value
  if (sAusgang.value[i] !== 'offen') return
  fuell.value[i] = fuell.value[i].slice(0, j)
  sTipp.value = ''
}
function hinweisSatz() { if (!sHinweis.value) { sHinweis.value = true; hinweiseBenutzt.value += 1 } }
function pruefenSatz() {
  const i = sNr.value
  const satz = props.daten.saetze[i]
  if (satz.richtig.every((w, j) => fuell.value[i][j] === w)) { sAusgang.value[i] = 'richtig'; weiterSatz(1100); return }
  sVersuch.value += 1
  wackeln.value = i
  zeiten.push(window.setTimeout(() => { wackeln.value = -1 }, 500))
  if (sVersuch.value >= 2) { fuell.value[i] = [...satz.richtig]; sAusgang.value[i] = 'loesung'; sTipp.value = satz.tipp; weiterSatz(2800); return }
  zeiten.push(window.setTimeout(() => { if (sAusgang.value[i] === 'offen') fuell.value[i] = [] }, 600))
  sTipp.value = satz.tipp
}
function weiterSatz(ms: number) {
  zeiten.push(window.setTimeout(() => {
    sNr.value += 1
    sVersuch.value = 0
    sTipp.value = ''
    sHinweis.value = false
    if (sNr.value >= props.daten.saetze.length) nextTick(() => feld.value?.focus())
  }, ms))
}

/* Rechenaufgaben danach */
const qNr = ref(z('qNr', 0))
const qAusgang = ref<('offen' | 'richtig' | 'loesung')[]>(z('qAusgang', props.daten.fragen.map(() => 'offen' as const)))
const qGegeben = ref<string[]>(z('qGegeben', props.daten.fragen.map(() => '')))
const eingabe = ref(z('eingabe', ''))
const qVersuch = ref(z('qVersuch', 0))
const qTipp = ref(z('qTipp', ''))
const qHinweis = ref(z('qHinweis', 0))
const wackelnQ = ref(false)
const feld = ref<HTMLInputElement | null>(null)
const fertigGemeldet = ref(false)
const frage = computed(() => props.daten.fragen[qNr.value])
const alleFragen = computed(() => qNr.value >= props.daten.fragen.length)
const norm = (s: string) => s.trim().replace(',', '.').replace(/\s+/g, '')
function eintippen(e: Event) {
  const el = e.target as HTMLInputElement
  el.value = el.value.replace(/[^0-9.,]/g, '').slice(0, 4)
  eingabe.value = el.value
  qTipp.value = ''
}
function hinweisFrage() {
  if (qHinweis.value < (frage.value?.hinweise.length ?? 0)) { qHinweis.value += 1; hinweiseBenutzt.value += 1 }
}
function pruefenFrage() {
  const f = frage.value
  if (!f || eingabe.value.trim() === '') return
  qGegeben.value[qNr.value] = eingabe.value.trim()
  if (norm(eingabe.value) === String(f.richtig)) { qAusgang.value[qNr.value] = 'richtig'; weiterFrage(900); return }
  qVersuch.value += 1
  wackelnQ.value = false
  requestAnimationFrame(() => { wackelnQ.value = true; window.setTimeout(() => { wackelnQ.value = false }, 500) })
  if (qVersuch.value >= 2) { qAusgang.value[qNr.value] = 'loesung'; weiterFrage(2400); return }
  qTipp.value = f.fehler.find((x) => norm(x.antwort) === norm(eingabe.value))?.text ?? f.tipp
}
function weiterFrage(ms: number) {
  zeiten.push(window.setTimeout(() => {
    qNr.value += 1
    eingabe.value = ''
    qVersuch.value = 0
    qTipp.value = ''
    qHinweis.value = 0
    if (qNr.value >= props.daten.fragen.length) {
      if (!fertigGemeldet.value) { fertigGemeldet.value = true; emit('fertig', alleRichtig(), hinweiseBenutzt.value) }
    } else nextTick(() => feld.value?.focus())
  }, ms))
}
const alleRichtig = () => sAusgang.value.every((a) => a === 'richtig') && qAusgang.value.every((a) => a === 'richtig')

/** Eine Frage, die vor dem Schliessen schon beantwortet war, gilt als erledigt: es geht bei der nächsten weiter */
if (props.start) {
  if (sNr.value < props.daten.saetze.length && sAusgang.value[sNr.value] !== 'offen') { sNr.value += 1; sVersuch.value = 0; sTipp.value = ''; sHinweis.value = false }
  if (sNr.value >= props.daten.saetze.length && qNr.value < props.daten.fragen.length && qAusgang.value[qNr.value] !== 'offen') { qNr.value += 1; eingabe.value = ''; qVersuch.value = 0; qTipp.value = ''; qHinweis.value = 0 }
  if (qNr.value >= props.daten.fragen.length) { fertigGemeldet.value = true; nextTick(() => emit('fertig', alleRichtig(), hinweiseBenutzt.value)) }
}
standMelden(() => ({ rede: rede.value, hinweiseBenutzt: hinweiseBenutzt.value, sNr: sNr.value, fuell: fuell.value, sAusgang: sAusgang.value, sVersuch: sVersuch.value, sTipp: sTipp.value, sHinweis: sHinweis.value, qNr: qNr.value, qAusgang: qAusgang.value, qGegeben: qGegeben.value, eingabe: eingabe.value, qVersuch: qVersuch.value, qTipp: qTipp.value, qHinweis: qHinweis.value }), (s) => emit('stand', s))

/** Für die Lehrperson: füllt den Satz richtig beziehungsweise trägt die richtige Zahl ein */
function richtigEinsetzen() {
  if (rede.value < 2) { rede.value = 2; return }
  if (!saetzeFertig.value) {
    const satz = props.daten.saetze[sNr.value]
    for (const w of satz.richtig.slice(fuell.value[sNr.value].length)) wortSetzen(w)
    return
  }
  if (frage.value) { eingabe.value = String(frage.value.richtig); qTipp.value = '' }
}
defineExpose({ richtigEinsetzen })
</script>

<template>
  <div class="ab">
    <div class="ab__rede" aria-live="polite">
      <p class="ab__zeile ab__zeile--da">{{ daten.rede }}</p>
      <p class="ab__zeile ab__zeile--auftrag" :class="{ 'ab__zeile--da': rede >= 2 }">{{ daten.auftrag }}</p>
    </div>
    <button v-if="rede < 2" type="button" class="ab__weiter" @click="rede = 2">Weiter</button>

    <template v-if="rede >= 2">
      <section class="ab__kasten ab__vorn" :aria-label="daten.bildText">
        <div v-for="m in [1, 2, 3]" :key="m" class="ab__fig">
          <div class="ab__name">Figur {{ m }}</div>
          <PlaettchenFigur :p="st" :n="m" :platz-n="3" klein />
        </div>
      </section>

      <section v-for="(satz, i) in daten.saetze" v-show="i <= sNr" :key="i" class="ab__satz" :class="{ 'ab__satz--ok': sAusgang[i] === 'richtig', 'ab__satz--loesung': sAusgang[i] === 'loesung', 'ab__satz--aktiv': i === sNr, 'ab__satz--wackel': wackeln === i }">
        <p class="ab__text">
          <template v-for="(teil, j) in satz.teile" :key="j">{{ teil }}<button v-if="j < satz.richtig.length" type="button" class="ab__luecke" :class="{ 'ab__luecke--voll': !!fuell[i][j], 'ab__luecke--naechste': i === sNr && fuell[i].length === j }" :disabled="i !== sNr || sAusgang[i] !== 'offen'" :aria-label="`Lücke ${j + 1}`" @click="lueckeLeeren(j)">{{ fuell[i][j] ?? '' }}</button></template>
        </p>
        <div v-if="i === sNr && sAusgang[i] === 'offen'" class="ab__woerter" role="group" aria-label="Wörter zur Auswahl">
          <button v-for="w in satz.optionen" :key="w" type="button" class="ab__wort" @click="wortSetzen(w)">{{ w }}</button>
          <button type="button" class="ab__hinweisknopf" :disabled="sHinweis" @click="hinweisSatz">Hinweis</button>
        </div>
        <p v-if="i === sNr && sHinweis && sAusgang[i] === 'offen'" class="ab__hinweis">{{ satz.hinweis }}</p>
        <p v-if="i === sNr && sTipp" :key="sTipp + sVersuch" class="ab__tipp">{{ sTipp }}</p>
        <p v-if="sAusgang[i] === 'loesung'" class="ab__tipp">So stimmt der Satz.</p>
      </section>

      <template v-if="saetzeFertig">
        <section v-for="(f, i) in daten.fragen" v-show="i <= qNr" :key="`q${i}`" class="ab__frage" :class="{ 'ab__frage--ok': qAusgang[i] === 'richtig', 'ab__frage--loesung': qAusgang[i] === 'loesung', 'ab__frage--aktiv': i === qNr }">
          <p class="ab__text">{{ f.text }}</p>
          <p v-if="qAusgang[i] === 'richtig'" class="ab__antwort">{{ qGegeben[i] }} ✓</p>
          <p v-else-if="qAusgang[i] === 'loesung'" class="ab__antwort">Richtig ist: <b>{{ f.richtig }}</b></p>
          <form v-else-if="i === qNr" class="ab__eingabe" @submit.prevent="pruefenFrage">
            <label class="ab__etikett" :for="`ab-${i}`">{{ f.etikett }}</label>
            <input :id="`ab-${i}`" :ref="(el) => { if (i === qNr) feld = el as HTMLInputElement | null }" class="ab__zahl" :class="{ 'ab__zahl--falsch': wackelnQ }" type="text" inputmode="numeric" autocomplete="off" :value="eingabe" @input="eintippen" />
            <button type="submit" class="ab__pruefen" :disabled="eingabe.trim() === ''">Prüfen</button>
            <button type="button" class="ab__hinweisknopf" :disabled="qHinweis >= f.hinweise.length" @click="hinweisFrage">Hinweis</button>
          </form>
          <p v-if="i === qNr && qHinweis > 0 && qAusgang[i] === 'offen'" class="ab__hinweis">{{ f.hinweise.slice(0, qHinweis).join(' ') }}</p>
          <p v-if="i === qNr && qTipp" :key="qTipp + qVersuch" class="ab__tipp">{{ qTipp }}</p>
        </section>
        <p v-if="alleFragen" class="ab__schluss">{{ daten.lob }}</p>
      </template>
    </template>
  </div>
</template>

<style scoped>
.ab { width: min(900px, 100%); margin: 0 auto; display: flex; flex-direction: column; gap: 14px; }
.ab__rede { display: flex; flex-direction: column; gap: 10px; }
.ab__zeile { margin: 0; padding: 12px 18px; border-radius: 16px; background: var(--aufg-zweit-flaeche); border: 2px solid var(--aufg-gold-rand); font-size: 21px; font-weight: 600; line-height: 1.4; display: none; }
.ab__zeile--da { display: block; animation: ab-rein 0.45s ease-out; }
.ab__zeile--auftrag { border-color: var(--aufg-gold-1); font-weight: 700; }
.ab__weiter { align-self: flex-start; height: 50px; min-width: 130px; padding: 0 22px; border: 0; border-radius: 12px; font: inherit; font-size: 20px; font-weight: 700; cursor: pointer; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-gold-1), var(--aufg-gold-2)); box-shadow: 0 4px 0 var(--aufg-gold-rand); }
.ab__kasten { padding: 14px; border-radius: var(--radius-kachel); border: 2px solid var(--aufg-gold-rand); background: var(--aufg-zweit-flaeche); animation: ab-rein 0.45s ease-out; }
.ab__vorn { display: flex; gap: 20px; justify-content: center; align-items: flex-end; }
.ab__fig { flex: 1 1 0; max-width: 200px; min-width: 0; }
.ab__name { font-size: 18px; font-weight: 700; color: var(--aufg-gold-text); text-align: center; margin-bottom: 4px; }
.ab__satz { display: flex; flex-direction: column; gap: 12px; padding: 14px 16px; border-radius: var(--radius-kachel); border: 2px solid var(--aufg-gold-rand); animation: ab-rein 0.4s ease-out; }
.ab__satz--aktiv { border-color: var(--aufg-gold-1); }
.ab__satz--ok { border-color: var(--aufg-richtig); }
.ab__satz--loesung { border-color: var(--aufg-falsch-rand); }
.ab__satz--wackel { animation: ab-wackeln 0.45s ease-in-out; }
.ab__text { margin: 0; font-size: 22px; font-weight: 600; line-height: 2; }
.ab__luecke { display: inline-block; vertical-align: baseline; min-width: 96px; height: 40px; margin: 0 4px; padding: 0 10px; box-sizing: border-box; border: 0; border-bottom: 3px solid var(--aufg-gold-rand); border-radius: 8px 8px 0 0; background: color-mix(in srgb, var(--aufg-gold-1) 10%, transparent); color: var(--aufg-gold-text); font: inherit; font-size: 22px; font-weight: 800; cursor: pointer; line-height: 36px; text-align: center; }
.ab__luecke--naechste { border-bottom-color: var(--aufg-gold-1); animation: ab-blink 1.2s ease-in-out infinite; }
.ab__luecke--voll { background: color-mix(in srgb, var(--aufg-antwort-a-1) 25%, transparent); animation: none; }
.ab__luecke:disabled { cursor: default; }
.ab__satz--ok .ab__luecke--voll { background: color-mix(in srgb, var(--aufg-richtig) 25%, transparent); border-bottom-color: var(--aufg-richtig); }
.ab__woerter { display: flex; flex-wrap: wrap; gap: 10px; }
.ab__wort { height: 50px; padding: 0 18px; border-radius: 12px; border: 3px solid var(--aufg-gold-rand); background: transparent; color: var(--aufg-frage-text); font: inherit; font-size: 20px; font-weight: 700; cursor: pointer; transition: border-color 0.2s, transform 0.2s; }
.ab__wort:hover { border-color: var(--aufg-gold-1); transform: translateY(-2px); }
.ab__pruefen { height: 54px; min-width: 140px; padding: 0 24px; border: 0; border-radius: 12px; font: inherit; font-size: 20px; font-weight: 700; cursor: pointer; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-antwort-a-1), var(--aufg-antwort-a-2)); box-shadow: 0 4px 0 var(--aufg-antwort-a-kante); }
.ab__pruefen:disabled { opacity: 0.45; cursor: not-allowed; }
.ab__hinweisknopf { height: 50px; padding: 0 18px; border-radius: 12px; border: 3px solid var(--aufg-gold-rand); background: transparent; color: var(--aufg-frage-text); font: inherit; font-size: 18px; font-weight: 700; cursor: pointer; }
.ab__hinweisknopf:disabled { opacity: 0.4; cursor: default; }
.ab__hinweis, .ab__tipp { margin: 0; padding: 8px 12px; border-radius: 10px; border: 2px solid var(--aufg-gold-rand); background: var(--aufg-zweit-flaeche); font-size: 19px; font-weight: 600; }
.ab__tipp { border-color: var(--aufg-falsch-rand); background: var(--aufg-falsch-hinter); animation: ab-rein 0.3s ease-out; }
.ab__schluss { margin: 0; padding: 12px 18px; border-radius: 16px; font-size: 21px; font-weight: 600; line-height: 1.4; border: 2px solid var(--aufg-richtig); background: color-mix(in srgb, var(--aufg-richtig) 16%, transparent); animation: ab-rein 0.4s ease-out; }
.ab__frage { display: flex; flex-direction: column; gap: 10px; padding: 12px 16px; border-radius: var(--radius-kachel); border: 2px solid var(--aufg-gold-rand); animation: ab-rein 0.4s ease-out; }
.ab__frage--aktiv { border-color: var(--aufg-gold-1); }
.ab__frage--ok { border-color: var(--aufg-richtig); }
.ab__frage--loesung { border-color: var(--aufg-falsch-rand); }
.ab__antwort { margin: 0; font-size: 22px; font-weight: 700; color: var(--aufg-gold-text); }
.ab__eingabe { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
.ab__etikett { font-size: 20px; font-weight: 700; color: var(--aufg-gold-text); }
.ab__zahl { width: 120px; height: 54px; box-sizing: border-box; text-align: center; font: inherit; font-size: 28px; font-weight: 800; color: var(--aufg-frage-text); background: var(--aufg-faerbe-leer); border: 3px solid var(--aufg-gold-rand); border-radius: 12px; outline: none; padding: 0; }
.ab__zahl:focus { border-color: var(--aufg-antwort-e-1); box-shadow: 0 0 0 4px var(--aufg-faerbe-hover); }
.ab__zahl--falsch { border-color: var(--aufg-falsch); animation: ab-wackeln 0.45s ease-in-out; }
@keyframes ab-rein { from { opacity: 0; transform: translateY(8px); } }
@keyframes ab-blink { 50% { background: color-mix(in srgb, var(--aufg-gold-1) 28%, transparent); } }
@keyframes ab-wackeln { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
@media (max-width: 760px) {
  .ab__zeile, .ab__schluss, .ab__text { font-size: 18px; }
  .ab__luecke { min-width: 80px; font-size: 18px; }
  .ab__wort { font-size: 17px; padding: 0 14px; }
  .ab__zahl { width: 100px; font-size: 24px; }
}
@media (prefers-reduced-motion: reduce) { .ab__zeile, .ab__kasten, .ab__tipp, .ab__schluss, .ab__frage, .ab__satz, .ab__luecke--naechste, .ab__zahl--falsch { animation: none; } }
</style>
