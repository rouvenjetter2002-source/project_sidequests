<script setup lang="ts">
/* Station «Was kommt dazu?»: Die Lehrperson spricht (das Kind klickt selbst auf «Weiter»), das Kind tippt die neuen Plättchen an,
   bestimmt den Zuwachs und wendet ihn an. Zwei Versuche pro Teil: 1. Fehler = Tipp, 2. Fehler = Lösung. */
import { computed, nextTick, onBeforeUnmount, ref } from 'vue'
import type { Zuwachs } from '../../api/lernenL1'
import PlaettchenFigur from './PlaettchenFigur.vue'
import { standLesen, standMelden, type StandDaten } from '../../composables/stationStand'
import StationFortschritt from './StationFortschritt.vue'
import { useEinstieg } from './einstieg'

const props = defineProps<{ daten: Zuwachs; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const z = <T,>(n: string, v: T) => standLesen(props.start, n, v)

const rede = ref(z('rede', 1))
const { saetze, sichtbar, weiterSatz } = useEinstieg(() => props.daten.rede, rede)
const getippt = ref<number[]>(z('getippt', []))
const tippen = ref<'offen' | 'richtig' | 'loesung'>(z('tippen', 'offen'))
const versuch = ref(z('versuch', 0))
const tipp = ref(z('tipp', ''))
const hinweisNr = ref(z('hinweisNr', 0))
const hinweiseBenutzt = ref(z('hinweiseBenutzt', 0))
const zeiten: number[] = []
onBeforeUnmount(() => zeiten.forEach((t) => window.clearTimeout(t)))

/** Nummern der neuen Plättchen der grossen Figur (die letzte Gruppe) */
const neue = computed(() => (props.daten.modus === 'fest'
  ? Array.from({ length: props.daten.s }, (_, j) => j)
  : Array.from({ length: props.daten.k }, (_, j) => props.daten.s + (props.daten.n - 1) * props.daten.k + j)))

function umschalten(i: number) {
  if (tippen.value !== 'offen' || rede.value < 2) return
  getippt.value = getippt.value.includes(i) ? getippt.value.filter((x) => x !== i) : [...getippt.value, i].sort((a, b) => a - b)
  tipp.value = ''
}
function hinweis() {
  if (hinweisNr.value < props.daten.hinweise.length) { hinweisNr.value += 1; hinweiseBenutzt.value += 1; tipp.value = '' }
}
const falschGetippt = computed(() => (tippen.value === 'loesung' ? getippt.value.filter((i) => !neue.value.includes(i)) : []))
function pruefenTippen() {
  if (tippen.value !== 'offen' || getippt.value.length === 0) return
  const fehlt = neue.value.filter((i) => !getippt.value.includes(i)).length
  const zuViel = getippt.value.filter((i) => !neue.value.includes(i)).length
  if (fehlt === 0 && zuViel === 0) { tippen.value = 'richtig'; nextTick(() => feld.value?.focus()); return }
  versuch.value += 1
  if (versuch.value >= 2) { tippen.value = 'loesung'; tipp.value = ''; nextTick(() => feld.value?.focus()); return }
  const fest = props.daten.modus === 'fest'
  tipp.value = fehlt > 0 && zuViel > 0
    ? (fest ? 'Einige Plättchen gehören nicht zum Startstück, und es fehlen noch welche. Vergleiche die drei Figuren.' : 'Einige Plättchen sind nicht neu, und es fehlen noch neue. Vergleiche mit der kleinen Figur.')
    : fehlt > 0 ? (fest ? 'Es fehlen noch Plättchen vom Startstück.' : 'Es fehlen noch neue Plättchen.')
    : (fest ? 'Dieses Plättchen kommt erst später dazu. Tippe es noch einmal an, um es abzuwählen.' : 'Ein Plättchen war schon bei der Figur davor da. Tippe es noch einmal an, um es abzuwählen.')
}

/* Zahlfragen */
const qNr = ref(z('qNr', 0))
const qAusgang = ref<('offen' | 'richtig' | 'loesung')[]>(z('qAusgang', props.daten.fragen.map(() => 'offen' as const)))
const qGegeben = ref<string[]>(z('qGegeben', props.daten.fragen.map(() => '')))
const eingabe = ref(z('eingabe', ''))
const auswahl = ref<number | null>(z<number | null>('auswahl', null))
const qVersuch = ref(z('qVersuch', 0))
const qTipp = ref(z('qTipp', ''))
const qHinweis = ref(z('qHinweis', 0))
const wackeln = ref(false)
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
function waehleAntwort(i: number) {
  if (qAusgang.value[qNr.value] !== 'offen') return
  auswahl.value = i
  qTipp.value = ''
}
const kannPruefen = computed(() => (frage.value?.art === 'wahl' ? auswahl.value !== null : eingabe.value.trim() !== ''))
function hinweisFrage() {
  if (qHinweis.value < (frage.value?.hinweise.length ?? 0)) { qHinweis.value += 1; hinweiseBenutzt.value += 1; qTipp.value = '' }
}
function pruefenFrage() {
  const f = frage.value
  if (!f || !kannPruefen.value) return
  const wahl = f.art === 'wahl'
  const gegeben = wahl ? String(auswahl.value) : eingabe.value
  qGegeben.value[qNr.value] = wahl ? (f.optionen?.[auswahl.value ?? 0] ?? '') : eingabe.value.trim()
  if (norm(gegeben) === String(f.richtig)) { qAusgang.value[qNr.value] = 'richtig'; weiterFrage(500); return }
  qVersuch.value += 1
  wackeln.value = false
  requestAnimationFrame(() => { wackeln.value = true; window.setTimeout(() => { wackeln.value = false }, 500) })
  if (qVersuch.value >= 2) { qAusgang.value[qNr.value] = 'loesung'; weiterFrage(1600); return }
  qTipp.value = f.fehler.find((x) => norm(x.antwort) === norm(gegeben))?.text ?? f.tipp
}
function weiterFrage(ms: number) {
  zeiten.push(window.setTimeout(() => {
    qNr.value += 1
    eingabe.value = ''
    auswahl.value = null
    qVersuch.value = 0
    qTipp.value = ''
    qHinweis.value = 0
    if (qNr.value >= props.daten.fragen.length) {
      if (!fertigGemeldet.value) { fertigGemeldet.value = true; emit('fertig', tippen.value === 'richtig' && versuch.value === 0 && qAusgang.value.every((a) => a === 'richtig'), hinweiseBenutzt.value) }
    } else nextTick(() => feld.value?.focus())
  }, ms))
}

/** Eine Frage, die vor dem Schliessen schon beantwortet war, gilt als erledigt: es geht bei der nächsten weiter */
if (props.start) {
  if (qNr.value < props.daten.fragen.length && qAusgang.value[qNr.value] !== 'offen') { qNr.value += 1; eingabe.value = ''; auswahl.value = null; qVersuch.value = 0; qTipp.value = ''; qHinweis.value = 0 }
  if (tippen.value !== 'offen' && qNr.value >= props.daten.fragen.length) {
    fertigGemeldet.value = true
    nextTick(() => emit('fertig', tippen.value === 'richtig' && versuch.value === 0 && qAusgang.value.every((a) => a === 'richtig'), hinweiseBenutzt.value))
  }
}
standMelden(() => ({ rede: rede.value, getippt: getippt.value, tippen: tippen.value, versuch: versuch.value, tipp: tipp.value, hinweisNr: hinweisNr.value, hinweiseBenutzt: hinweiseBenutzt.value, qNr: qNr.value, auswahl: auswahl.value, qAusgang: qAusgang.value, qGegeben: qGegeben.value, eingabe: eingabe.value, qVersuch: qVersuch.value, qTipp: qTipp.value, qHinweis: qHinweis.value }), (s) => emit('stand', s))

/** Für die Lehrperson: wählt die neuen Plättchen aus beziehungsweise trägt die richtige Zahl ein (Prüfen drückt sie selbst) */
function richtigEinsetzen() {
  if (tippen.value === 'offen') { rede.value = 2; getippt.value = [...neue.value]; tipp.value = '' }
  else if (frage.value) { if (frage.value.art === 'wahl') auswahl.value = frage.value.richtig; else eingabe.value = String(frage.value.richtig); qTipp.value = '' }
}
defineExpose({ richtigEinsetzen })
</script>

<template>
  <div class="st zs">
    <div class="st-rede" aria-live="polite">
      <p v-for="(t, k) in saetze" :key="k" :class="{ 'st-spaeter': !sichtbar(k) }">{{ t }}</p>
    </div>

    <section class="st-bild zs__figuren" :aria-label="daten.bildText">
      <div v-if="daten.modus === 'fest'" class="zs__vorreihe">
        <div v-for="m in [1, 2]" :key="m" class="zs__vorfig">
          <div class="zs__name">Figur {{ m }}</div>
          <PlaettchenFigur :p="{ s: daten.s, k: daten.k }" :n="m" :einfarbig="daten.einfarbig" klein />
        </div>
      </div>
      <div v-else class="zs__vor">
        <div class="zs__name">Figur {{ daten.n - 1 }}</div>
        <PlaettchenFigur :p="{ s: daten.s, k: daten.k }" :n="daten.n - 1" klein />
      </div>
      <div class="zs__gross">
        <div class="zs__name">Figur {{ daten.n }} <span v-if="rede >= 2 && tippen === 'offen'" class="zs__klein">· {{ daten.tippLabel ?? 'Tippe die neuen Plättchen an' }}</span></div>
        <PlaettchenFigur
          :p="{ s: daten.s, k: daten.k }" :n="daten.n" :einfarbig="daten.einfarbig" :tippbar="rede >= 2 && tippen === 'offen'" :markiert="tippen === 'offen' ? getippt : []"
          :loesung="tippen === 'loesung' ? neue : tippen === 'richtig' ? neue : []" :falsch="falschGetippt" @tippen="umschalten"
        />
      </div>
    </section>
    <button v-if="rede < 2" type="button" class="st-knopf" @click="weiterSatz">Weiter</button>
    <section v-if="rede >= 2" class="st-aufgabe st-aufgabe--aktiv">
      <p class="st-auftrag st-auftrag--karte">{{ daten.auftrag }}</p>
      <div v-if="tippen === 'offen'" class="st-knoepfe">
        <button type="button" class="st-knopf" :disabled="getippt.length === 0" @click="pruefenTippen">Prüfen</button>
        <button type="button" class="st-knopf st-knopf--zweit" :disabled="hinweisNr >= daten.hinweise.length" @click="hinweis">Hinweis</button>
      </div>
      <p v-if="hinweisNr > 0 && tippen === 'offen'" class="st-meldung st-meldung--hinweis">{{ daten.hinweise.slice(0, hinweisNr).join(' ') }}</p>
      <p v-if="tipp && tippen === 'offen'" :key="tipp + versuch" class="st-meldung st-meldung--tipp">{{ tipp }}</p>
      <p v-if="tippen !== 'offen'" class="st-meldung" :class="tippen === 'richtig' ? 'st-meldung--lob' : 'st-meldung--tipp'">{{ tippen === 'richtig' ? daten.tippLob : daten.tippLoesung }}</p>
    </section>

    <template v-if="tippen !== 'offen'">
      <section v-for="(f, i) in daten.fragen" v-show="i <= qNr" :key="i" class="st-aufgabe" :class="{ 'st-aufgabe--aktiv': i === qNr, 'st-aufgabe--fertig': !(i === qNr), 'st-aufgabe--loesung': qAusgang[i] === 'loesung' }">
        <p class="st-satz">{{ f.text }}</p>
        <p v-if="qAusgang[i] === 'richtig'" class="zs__antwort">{{ qGegeben[i] }} ✓</p>
        <p v-else-if="qAusgang[i] === 'loesung'" class="zs__antwort">Richtig ist: <b>{{ f.art === 'wahl' ? f.optionen?.[f.richtig] : f.richtig }}</b></p>
        <form v-else-if="i === qNr" class="zs__eingabe" @submit.prevent="pruefenFrage">
          <div v-if="f.art === 'wahl'" class="zs__optionen" role="radiogroup">
            <button v-for="(o, j) in f.optionen" :key="j" type="button" class="zs__option" :class="{ 'zs__option--an': auswahl === j }" role="radio" :aria-checked="auswahl === j" @click="waehleAntwort(j)">{{ o }}</button>
          </div>
          <template v-else>
            <label class="zs__etikett" :for="`zs-${i}`">{{ f.etikett }}</label>
            <input :id="`zs-${i}`" :ref="(el) => { if (i === qNr) feld = el as HTMLInputElement | null }" class="st-eingabe" :class="{ 'st-eingabe--falsch': wackeln }" type="text" inputmode="decimal" autocomplete="off" :value="eingabe" @input="eintippen" />
          </template>
          <button type="submit" class="st-knopf" :disabled="!kannPruefen">Prüfen</button>
          <button type="button" class="st-knopf st-knopf--zweit" :disabled="qHinweis >= f.hinweise.length" @click="hinweisFrage">Hinweis</button>
        </form>
        <p v-if="i === qNr && qHinweis > 0 && qAusgang[i] === 'offen'" class="st-meldung st-meldung--hinweis">{{ f.hinweise.slice(0, qHinweis).join(' ') }}</p>
        <p v-if="i === qNr && qTipp" :key="qTipp + qVersuch" class="st-meldung st-meldung--tipp">{{ qTipp }}</p>
        <p v-if="qAusgang[i] !== 'offen' && f.danach" class="st-meldung st-meldung--lob">{{ f.danach }}</p>
      </section>
      <p v-if="alleFragen" class="st-meldung st-meldung--lob">{{ daten.lob }}</p>
    </template>
    <StationFortschritt :schritte="[tippen, ...qAusgang]" :nr="tippen === 'offen' ? 0 : 1 + qNr" :vorher="rede < 2" />
  </div>
</template>

<style scoped>
.zs__figuren { display: flex; flex-direction: column; gap: var(--st-abstand); }
.zs__vor { max-width: 360px; width: 100%; margin: 0 auto; }
.zs__vorreihe { display: flex; gap: 24px; justify-content: center; align-items: flex-end; }
.zs__vorfig { flex: 1 1 0; max-width: 240px; min-width: 0; }
.zs__gross { max-width: 560px; width: 100%; margin: 0 auto; }
.zs__name { font-size: 18px; font-weight: 700; color: var(--aufg-gold-text); text-align: center; margin-bottom: 4px; }
.zs__klein { font-weight: 500; opacity: 0.85; }
.zs__antwort { margin: 0; font-size: 22px; font-weight: 700; color: var(--aufg-gold-text); }
.zs__eingabe { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
.zs__etikett { font-size: 20px; font-weight: 700; color: var(--aufg-gold-text); }
@media (max-width: 760px) {
}
.zs__optionen { display: flex; flex-direction: column; gap: 8px; width: 100%; }
.zs__option { text-align: left; padding: 12px 16px; border-radius: 12px; border: 3px solid var(--aufg-gold-rand); background: transparent; color: var(--aufg-frage-text); font: inherit; font-size: 20px; font-weight: 600; cursor: pointer; transition: border-color 0.3s, background 0.3s; }
.zs__option:hover { border-color: var(--aufg-gold-1); }
.zs__option--an { border-color: var(--aufg-gold-1); background: color-mix(in srgb, var(--aufg-gold-1) 22%, transparent); }
@media (max-width: 760px) { .zs__option { font-size: 17px; } }
</style>
