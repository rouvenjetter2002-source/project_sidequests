<script setup lang="ts">
/* Station «Wer hat den Fehler gemacht?»: Das Kind tippt die Zahl an, die nicht zur Reihe passt, bestimmt die richtige Zahl,
   wählt, was passiert ist, und setzt die Reihe fort. Zwei Versuche pro Teil: 1. Fehler = Tipp, 2. Fehler = Lösung. */
import { computed, nextTick, onBeforeUnmount, ref } from 'vue'
import type { Fehlersuche } from '../../api/lernenL1'
import { standLesen, standMelden, type StandDaten } from '../../composables/stationStand'
import StationFortschritt from './StationFortschritt.vue'
import { useEinstieg } from './einstieg'

const props = defineProps<{ daten: Fehlersuche; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const z = <T,>(n: string, v: T) => standLesen(props.start, n, v)

const rede = ref(z('rede', 1))
const { saetze, sichtbar, weiterSatz } = useEinstieg(() => props.daten.rede, rede)
const gewaehlt = ref<number | null>(z<number | null>('gewaehlt', null))
const tippen = ref<'offen' | 'richtig' | 'loesung'>(z('tippen', 'offen'))
const versuch = ref(z('versuch', 0))
const tipp = ref(z('tipp', ''))
const hinweisNr = ref(z('hinweisNr', 0))
const hinweiseBenutzt = ref(z('hinweiseBenutzt', 0))
const zeiten: number[] = []
onBeforeUnmount(() => zeiten.forEach((t) => window.clearTimeout(t)))

/* Die Unterschiede zwischen den Zahlen erscheinen nach dem Tippen nacheinander */
const unterschiede = ref(z('unterschiede', 0))
const diffs = computed(() => props.daten.werte.slice(1).map((w, i) => w - props.daten.werte[i]))
function unterschiedeZeigen() {
  const schritt = () => {
    if (unterschiede.value >= diffs.value.length) return
    unterschiede.value += 1
    zeiten.push(window.setTimeout(schritt, 350))
  }
  schritt()
}

function waehlen(i: number) {
  if (tippen.value !== 'offen' || rede.value < 2) return
  gewaehlt.value = gewaehlt.value === i ? null : i
  tipp.value = ''
}
function hinweis() {
  if (hinweisNr.value < props.daten.hinweise.length) { hinweisNr.value += 1; hinweiseBenutzt.value += 1; tipp.value = '' }
}
function pruefenTippen() {
  if (tippen.value !== 'offen' || gewaehlt.value === null) return
  if (gewaehlt.value === props.daten.fehlerIndex) { tippen.value = 'richtig'; unterschiedeZeigen(); nextTick(() => feld.value?.focus()); return }
  versuch.value += 1
  if (versuch.value >= 2) { tippen.value = 'loesung'; tipp.value = ''; unterschiedeZeigen(); nextTick(() => feld.value?.focus()); return }
  tipp.value = props.daten.tippFehler
}

/* Fragen nach dem Tippen */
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
function hinweisFrage() {
  if (qHinweis.value < (frage.value?.hinweise.length ?? 0)) { qHinweis.value += 1; hinweiseBenutzt.value += 1; qTipp.value = '' }
}
const kannPruefen = computed(() => (frage.value?.art === 'wahl' ? auswahl.value !== null : eingabe.value.trim() !== ''))
function pruefenFrage() {
  const f = frage.value
  if (!f || !kannPruefen.value) return
  const gegeben = f.art === 'wahl' ? String(auswahl.value) : eingabe.value
  qGegeben.value[qNr.value] = f.art === 'wahl' ? (f.optionen?.[auswahl.value ?? 0] ?? '') : eingabe.value.trim()
  if (norm(gegeben) === String(f.richtig)) { qAusgang.value[qNr.value] = 'richtig'; weiterFrage(900); return }
  qVersuch.value += 1
  wackeln.value = false
  requestAnimationFrame(() => { wackeln.value = true; window.setTimeout(() => { wackeln.value = false }, 500) })
  if (qVersuch.value >= 2) { qAusgang.value[qNr.value] = 'loesung'; weiterFrage(2400); return }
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
  if (tippen.value !== 'offen') unterschiede.value = diffs.value.length
  if (tippen.value !== 'offen' && qNr.value >= props.daten.fragen.length) {
    fertigGemeldet.value = true
    nextTick(() => emit('fertig', tippen.value === 'richtig' && versuch.value === 0 && qAusgang.value.every((a) => a === 'richtig'), hinweiseBenutzt.value))
  }
}
standMelden(() => ({ rede: rede.value, gewaehlt: gewaehlt.value, tippen: tippen.value, versuch: versuch.value, tipp: tipp.value, hinweisNr: hinweisNr.value, hinweiseBenutzt: hinweiseBenutzt.value, unterschiede: unterschiede.value, qNr: qNr.value, qAusgang: qAusgang.value, qGegeben: qGegeben.value, eingabe: eingabe.value, auswahl: auswahl.value, qVersuch: qVersuch.value, qTipp: qTipp.value, qHinweis: qHinweis.value }), (s) => emit('stand', s))

/** Für die Lehrperson: tippt die falsche Zahl an beziehungsweise trägt die richtige Antwort ein (Prüfen drückt sie selbst) */
function richtigEinsetzen() {
  if (tippen.value === 'offen') { rede.value = 2; gewaehlt.value = props.daten.fehlerIndex; tipp.value = ''; return }
  const f = frage.value
  if (!f) return
  if (f.art === 'wahl') auswahl.value = f.richtig
  else eingabe.value = String(f.richtig)
  qTipp.value = ''
}
defineExpose({ richtigEinsetzen })
const kachelZustand = (i: number) => {
  if (tippen.value === 'offen') return gewaehlt.value === i ? 'an' : ''
  return i === props.daten.fehlerIndex ? 'falsch' : ''
}
</script>

<template>
  <div class="st fs">
    <div class="st-rede" aria-live="polite">
      <p v-for="(t, k) in saetze" :key="k" :class="{ 'st-spaeter': !sichtbar(k) }">{{ t }}</p>
    </div>

    <section class="st-bild" :aria-label="daten.bildText">
      <div class="fs__kette">
        <div v-for="(w, i) in daten.werte" :key="i" class="fs__paar">
          <div v-if="i > 0" class="fs__diff" :class="{ 'fs__diff--da': unterschiede >= i }" aria-hidden="true">{{ diffs[i - 1] >= 0 ? '+' : '−' }}{{ Math.abs(diffs[i - 1]) }}</div>
          <button type="button" class="fs__kachel" :class="`fs__kachel--${kachelZustand(i)}`" :disabled="rede < 2 || tippen !== 'offen'" :aria-pressed="gewaehlt === i" @click="waehlen(i)">
            <b>Figur {{ daten.figuren[i] }}</b><span>{{ w }}</span>
          </button>
        </div>
      </div>
    </section>
    <button v-if="rede < 2" type="button" class="st-knopf" @click="weiterSatz">Weiter</button>
    <section v-if="rede >= 2" class="st-aufgabe st-aufgabe--aktiv">
      <p class="st-auftrag st-auftrag--karte">{{ daten.auftrag }}</p>
      <div v-if="tippen === 'offen'" class="st-knoepfe">
        <button type="button" class="st-knopf" :disabled="gewaehlt === null" @click="pruefenTippen">Prüfen</button>
        <button type="button" class="st-knopf st-knopf--zweit" :disabled="hinweisNr >= daten.hinweise.length" @click="hinweis">Hinweis</button>
      </div>
      <p v-else class="st-meldung" :class="{ 'st-meldung--lob': !(tippen === 'loesung'), 'st-meldung--tipp': tippen === 'loesung' }">{{ tippen === 'richtig' ? daten.tippLob : daten.tippLoesung }}</p>
      <p v-if="hinweisNr > 0 && tippen === 'offen'" class="st-meldung st-meldung--hinweis">{{ daten.hinweise.slice(0, hinweisNr).join(' ') }}</p>
      <p v-if="tipp && tippen === 'offen'" :key="tipp + versuch" class="st-meldung st-meldung--tipp">{{ tipp }}</p>
    </section>

    <template v-if="tippen !== 'offen'">
      <section v-for="(f, i) in daten.fragen" v-show="i <= qNr" :key="i" class="st-aufgabe" :class="{ 'st-aufgabe--aktiv': i === qNr, 'st-aufgabe--fertig': !(i === qNr), 'st-aufgabe--loesung': qAusgang[i] === 'loesung' }">
        <p class="st-satz">{{ f.text }}</p>
        <p v-if="qAusgang[i] === 'richtig'" class="fs__antwort">{{ qGegeben[i] }} ✓</p>
        <p v-else-if="qAusgang[i] === 'loesung'" class="fs__antwort">Richtig ist: <b>{{ f.art === 'wahl' ? f.optionen?.[f.richtig] : f.richtig }}</b></p>
        <form v-else-if="i === qNr" class="fs__eingabe" @submit.prevent="pruefenFrage">
          <div v-if="f.art === 'wahl'" class="fs__optionen" role="radiogroup">
            <button v-for="(o, j) in f.optionen" :key="j" type="button" class="fs__option" :class="{ 'fs__option--an': auswahl === j }" role="radio" :aria-checked="auswahl === j" @click="waehleAntwort(j)">{{ o }}</button>
          </div>
          <template v-else>
            <label class="fs__etikett" :for="`fs-${i}`">{{ f.etikett }}</label>
            <input :id="`fs-${i}`" :ref="(el) => { if (i === qNr) feld = el as HTMLInputElement | null }" class="st-eingabe" :class="{ 'st-eingabe--falsch': wackeln }" type="text" inputmode="numeric" autocomplete="off" :value="eingabe" @input="eintippen" />
          </template>
          <div class="st-knoepfe">
            <button type="submit" class="st-knopf" :disabled="!kannPruefen">Prüfen</button>
            <button type="button" class="st-knopf st-knopf--zweit" :disabled="qHinweis >= f.hinweise.length" @click="hinweisFrage">Hinweis</button>
          </div>
        </form>
        <p v-if="i === qNr && qHinweis > 0 && qAusgang[i] === 'offen'" class="st-meldung st-meldung--hinweis">{{ f.hinweise.slice(0, qHinweis).join(' ') }}</p>
        <p v-if="i === qNr && qTipp" :key="qTipp + qVersuch" class="st-meldung st-meldung--tipp">{{ qTipp }}</p>
      </section>
      <p v-if="alleFragen" class="st-meldung st-meldung--lob">{{ daten.lob }}</p>
    </template>
    <StationFortschritt :schritte="[tippen, ...qAusgang]" :nr="tippen === 'offen' ? 0 : 1 + qNr" :vorher="rede < 2" />
  </div>
</template>

<style scoped>
.fs__kette { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px 4px; }
.fs__paar { display: flex; align-items: center; gap: 4px; }
.fs__diff { min-width: 38px; text-align: center; font-size: 17px; font-weight: 800; color: var(--aufg-gold-text); opacity: 0; transition: opacity 0.4s; }
.fs__diff--da { opacity: 1; }
.fs__kachel { display: flex; flex-direction: column; align-items: center; min-width: 84px; padding: 8px 10px; border-radius: 12px; border: 3px solid var(--aufg-gold-rand); background: transparent; color: var(--aufg-frage-text); font: inherit; cursor: pointer; transition: border-color 0.3s, background 0.3s, transform 0.3s; }
.fs__kachel b { font-size: 15px; }
.fs__kachel span { font-size: 28px; font-weight: 800; }
.fs__kachel:disabled { cursor: default; }
.fs__kachel:hover:not(:disabled) { border-color: var(--aufg-gold-1); }
.fs__kachel--an { border-color: var(--aufg-gold-1); background: color-mix(in srgb, var(--aufg-gold-1) 22%, transparent); transform: translateY(-3px); }
.fs__kachel--falsch { border-color: var(--aufg-falsch-rand); background: var(--aufg-falsch-hinter); }
.fs__antwort { margin: 0; font-size: 22px; font-weight: 700; color: var(--aufg-gold-text); }
.fs__eingabe { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
.fs__etikett { font-size: 20px; font-weight: 700; color: var(--aufg-gold-text); }
.fs__optionen { display: flex; flex-direction: column; gap: 8px; width: 100%; }
.fs__option { text-align: left; padding: 12px 16px; border-radius: 12px; border: 3px solid var(--aufg-gold-rand); background: transparent; color: var(--aufg-frage-text); font: inherit; font-size: 20px; font-weight: 600; cursor: pointer; transition: border-color 0.3s, background 0.3s; }
.fs__option:hover { border-color: var(--aufg-gold-1); }
.fs__option--an { border-color: var(--aufg-gold-1); background: color-mix(in srgb, var(--aufg-gold-1) 22%, transparent); }
@media (max-width: 760px) {
  .fs__option { font-size: 17px; }
  .fs__kachel { min-width: 74px; }
  .fs__kachel span { font-size: 24px; }
}
</style>
