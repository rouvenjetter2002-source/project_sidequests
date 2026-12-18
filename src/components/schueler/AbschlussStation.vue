<script setup lang="ts">
/* Station «Das hast du gelernt»: Das Kind füllt Lückensätze mit Wörtern (antippen) und rechnet zum Schluss eine Aufgabe.
   Zwei Versuche pro Satz: 1. Fehler = Tipp, 2. Fehler = Lösung. */
import { computed, nextTick, onBeforeUnmount, ref } from 'vue'
import type { Abschluss } from '../../api/lernenL1'
import { standLesen, standMelden, type StandDaten } from '../../composables/stationStand'
import LueckenDropdown from './LueckenDropdown.vue'
import PlaettchenFigur from './PlaettchenFigur.vue'
import StationFortschritt from './StationFortschritt.vue'
import { useEinstieg } from './einstieg'

const props = defineProps<{ daten: Abschluss; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const z = <T,>(n: string, v: T) => standLesen(props.start, n, v)

const st = computed(() => ({ s: props.daten.s, k: props.daten.k }))
const rede = ref(z('rede', 1))
const { saetze, sichtbar, weiterSatz: weiterEinstieg } = useEinstieg(() => props.daten.rede, rede)
const hinweiseBenutzt = ref(z('hinweiseBenutzt', 0))
const zeiten: number[] = []
onBeforeUnmount(() => zeiten.forEach((t) => window.clearTimeout(t)))

/* Lückensätze */
const sNr = ref(z('sNr', 0))
const leereLuecken = (i: number) => props.daten.saetze[i].richtig.map(() => '')
/* Jede Lücke hat einen Platz (leer = ''); ältere gespeicherte Stände werden aufgefüllt */
const fuell = ref<string[][]>(z<string[][]>('fuell', []).length ? z<string[][]>('fuell', []).map((f, i) => leereLuecken(i).map((_, j) => f[j] ?? '')) : props.daten.saetze.map((_, i) => leereLuecken(i)))
const sAusgang = ref<('offen' | 'richtig' | 'loesung')[]>(z('sAusgang', props.daten.saetze.map(() => 'offen' as const)))
const sVersuch = ref(z('sVersuch', 0))
const sTipp = ref(z('sTipp', ''))
const sHinweis = ref(z('sHinweis', false))
const wackeln = ref(-1)
const saetzeFertig = computed(() => sNr.value >= props.daten.saetze.length)

function setzen(j: number, w: string) {
  const i = sNr.value
  if (sAusgang.value[i] !== 'offen' || rede.value < 2) return
  fuell.value[i][j] = w
  sTipp.value = ''
}
const kannPruefen = computed(() => !saetzeFertig.value && fuell.value[sNr.value].every((w) => w !== ''))
function hinweisSatz() { if (!sHinweis.value) { sHinweis.value = true; hinweiseBenutzt.value += 1; sTipp.value = '' } }
function pruefenSatz() {
  if (!kannPruefen.value) return
  const i = sNr.value
  const satz = props.daten.saetze[i]
  if (satz.richtig.every((w, j) => fuell.value[i][j] === w)) { sAusgang.value[i] = 'richtig'; weiterSatz(1100); return }
  sVersuch.value += 1
  wackeln.value = i
  zeiten.push(window.setTimeout(() => { wackeln.value = -1 }, 500))
  if (sVersuch.value >= 2) { fuell.value[i] = [...satz.richtig]; sAusgang.value[i] = 'loesung'; sTipp.value = satz.tipp; weiterSatz(2800); return }
  zeiten.push(window.setTimeout(() => { if (sAusgang.value[i] === 'offen') fuell.value[i] = leereLuecken(i) }, 600))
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
  if (qHinweis.value < (frage.value?.hinweise.length ?? 0)) { qHinweis.value += 1; hinweiseBenutzt.value += 1; qTipp.value = '' }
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
    fuell.value[sNr.value] = [...satz.richtig]
    sTipp.value = ''
    return
  }
  if (frage.value) { eingabe.value = String(frage.value.richtig); qTipp.value = '' }
}
defineExpose({ richtigEinsetzen })
</script>

<template>
  <div class="st ab">
    <div class="st-rede" aria-live="polite">
      <p v-for="(t, k) in saetze" :key="k" :class="{ 'st-spaeter': !sichtbar(k) }">{{ t }}</p>
    </div>
    <section class="st-bild ab__kasten ab__vorn" :aria-label="daten.bildText">
      <div v-for="m in [1, 2, 3]" :key="m" class="ab__fig">
        <div class="ab__name">Figur {{ m }}</div>
        <PlaettchenFigur :p="st" :n="m" :platz-n="3" klein />
      </div>
    </section>
    <button v-if="rede < 2" type="button" class="st-knopf" @click="weiterEinstieg">Weiter</button>

    <template v-if="rede >= 2">

      <section v-for="(satz, i) in daten.saetze" v-show="i <= sNr" :key="i" class="st-aufgabe" :class="{ 'st-aufgabe--aktiv': i === sNr, 'st-aufgabe--fertig': !(i === sNr), 'st-aufgabe--loesung': sAusgang[i] === 'loesung', 'st-wackel': wackeln === i }">
        <p v-if="i === sNr" class="st-auftrag st-auftrag--karte">{{ daten.auftrag }}</p>
        <p class="st-satz">
          <template v-for="(teil, j) in satz.teile" :key="j">{{ teil }}<template v-if="j < satz.richtig.length"><LueckenDropdown v-if="i === sNr && sAusgang[i] === 'offen'" :optionen="satz.optionen" :model-value="fuell[i][j] === '' ? null : satz.optionen.indexOf(fuell[i][j])" :beschriftung="`Lücke ${j + 1}`" :class="{ 'ab__wackel': wackeln === i }" @update:model-value="(k: number) => setzen(j, satz.optionen[k])" /><b v-else class="ab__wort-fest">{{ fuell[i][j] }}</b></template></template>
        </p>
        <div v-if="i === sNr && sAusgang[i] === 'offen'" class="st-knoepfe">
          <button type="button" class="st-knopf" :disabled="!kannPruefen" @click="pruefenSatz">Prüfen</button>
          <button type="button" class="st-knopf st-knopf--zweit" :disabled="sHinweis" @click="hinweisSatz">Hinweis</button>
        </div>
        <p v-if="i === sNr && sHinweis && sAusgang[i] === 'offen'" class="st-meldung st-meldung--hinweis">{{ satz.hinweis }}</p>
        <p v-if="i === sNr && sTipp" :key="sTipp + sVersuch" class="st-meldung st-meldung--tipp">{{ sTipp }}</p>
        <p v-if="i === sNr && sAusgang[i] === 'loesung'" class="st-meldung st-meldung--tipp">So stimmt der Satz.</p>
      </section>

      <template v-if="saetzeFertig">
        <section v-for="(f, i) in daten.fragen" v-show="i <= qNr" :key="`q${i}`" class="st-aufgabe" :class="{ 'st-aufgabe--aktiv': i === qNr, 'st-aufgabe--fertig': !(i === qNr), 'st-aufgabe--loesung': qAusgang[i] === 'loesung' }">
          <p class="st-satz">{{ f.text }}</p>
          <p v-if="qAusgang[i] === 'richtig'" class="ab__antwort">{{ qGegeben[i] }} ✓</p>
          <p v-else-if="qAusgang[i] === 'loesung'" class="ab__antwort">Richtig ist: <b>{{ f.richtig }}</b></p>
          <form v-else-if="i === qNr" class="ab__eingabe" @submit.prevent="pruefenFrage">
            <label class="ab__etikett" :for="`ab-${i}`">{{ f.etikett }}</label>
            <input :id="`ab-${i}`" :ref="(el) => { if (i === qNr) feld = el as HTMLInputElement | null }" class="st-eingabe" :class="{ 'st-eingabe--falsch': wackelnQ }" type="text" inputmode="numeric" autocomplete="off" :value="eingabe" @input="eintippen" />
            <button type="submit" class="st-knopf" :disabled="eingabe.trim() === ''">Prüfen</button>
            <button type="button" class="st-knopf st-knopf--zweit" :disabled="qHinweis >= f.hinweise.length" @click="hinweisFrage">Hinweis</button>
          </form>
          <p v-if="i === qNr && qHinweis > 0 && qAusgang[i] === 'offen'" class="st-meldung st-meldung--hinweis">{{ f.hinweise.slice(0, qHinweis).join(' ') }}</p>
          <p v-if="i === qNr && qTipp" :key="qTipp + qVersuch" class="st-meldung st-meldung--tipp">{{ qTipp }}</p>
        </section>
        <p v-if="alleFragen" class="st-meldung st-meldung--lob">{{ daten.lob }}</p>
      </template>
    </template>
    <StationFortschritt :schritte="[...sAusgang, ...qAusgang]" :nr="sNr < daten.saetze.length ? sNr : daten.saetze.length + qNr" :vorher="rede < 2" />
  </div>
</template>

<style scoped>
.ab__vorn { display: flex; gap: 20px; justify-content: center; align-items: flex-end; }
.ab__fig { flex: 1 1 0; max-width: 200px; min-width: 0; }
.ab__name { font-size: 18px; font-weight: 700; color: var(--aufg-gold-text); text-align: center; margin-bottom: 4px; }
.ab__antwort { margin: 0; font-size: 22px; font-weight: 700; color: var(--aufg-gold-text); }
.ab__eingabe { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
.ab__etikett { font-size: 20px; font-weight: 700; color: var(--aufg-gold-text); }
@keyframes ab-blink { 50% { background: color-mix(in srgb, var(--aufg-gold-1) 28%, transparent); } }
@media (max-width: 760px) {
}
.ab__wort-fest { color: var(--aufg-gold-text); }
.ab__wackel { animation: ab-wackeln 0.45s ease-in-out; }
</style>
