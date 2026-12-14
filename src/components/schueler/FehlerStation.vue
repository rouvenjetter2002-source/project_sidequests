<script setup lang="ts">
/* Station «Wer hat den Fehler gemacht?»: Das Kind tippt die Zahl an, die nicht zur Reihe passt, bestimmt die richtige Zahl,
   wählt, was passiert ist, und setzt die Reihe fort. Zwei Versuche pro Teil: 1. Fehler = Tipp, 2. Fehler = Lösung. */
import { computed, nextTick, onBeforeUnmount, ref } from 'vue'
import type { Fehlersuche } from '../../api/lernenL1'
import { standLesen, standMelden, type StandDaten } from '../../composables/stationStand'

const props = defineProps<{ daten: Fehlersuche; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const z = <T,>(n: string, v: T) => standLesen(props.start, n, v)

const rede = ref(z('rede', 1))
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
  if (hinweisNr.value < props.daten.hinweise.length) { hinweisNr.value += 1; hinweiseBenutzt.value += 1 }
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
  if (qHinweis.value < (frage.value?.hinweise.length ?? 0)) { qHinweis.value += 1; hinweiseBenutzt.value += 1 }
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
  <div class="fs">
    <div class="fs__rede" aria-live="polite">
      <p class="fs__zeile fs__zeile--da">{{ daten.rede }}</p>
      <p class="fs__zeile fs__zeile--auftrag" :class="{ 'fs__zeile--da': rede >= 2 }">{{ daten.auftrag }}</p>
    </div>
    <button v-if="rede < 2" type="button" class="fs__weiter" @click="rede = 2">Weiter</button>

    <section v-if="rede >= 2" class="fs__kasten" :aria-label="daten.bildText">
      <div class="fs__kette">
        <div v-for="(w, i) in daten.werte" :key="i" class="fs__paar">
          <div v-if="i > 0" class="fs__diff" :class="{ 'fs__diff--da': unterschiede >= i }" aria-hidden="true">{{ diffs[i - 1] >= 0 ? '+' : '−' }}{{ Math.abs(diffs[i - 1]) }}</div>
          <button type="button" class="fs__kachel" :class="`fs__kachel--${kachelZustand(i)}`" :disabled="tippen !== 'offen'" :aria-pressed="gewaehlt === i" @click="waehlen(i)">
            <b>Figur {{ daten.figuren[i] }}</b><span>{{ w }}</span>
          </button>
        </div>
      </div>
      <p v-if="hinweisNr > 0 && tippen === 'offen'" class="fs__hinweis">{{ daten.hinweise.slice(0, hinweisNr).join(' ') }}</p>
      <p v-if="tipp && tippen === 'offen'" :key="tipp + versuch" class="fs__tipp">{{ tipp }}</p>
      <div v-if="tippen === 'offen'" class="fs__knoepfe">
        <button type="button" class="fs__pruefen" :disabled="gewaehlt === null" @click="pruefenTippen">Prüfen</button>
        <button type="button" class="fs__hinweisknopf" :disabled="hinweisNr >= daten.hinweise.length" @click="hinweis">Hinweis</button>
      </div>
      <p v-else class="fs__schluss" :class="{ 'fs__schluss--loesung': tippen === 'loesung' }">{{ tippen === 'richtig' ? daten.tippLob : daten.tippLoesung }}</p>
    </section>

    <template v-if="tippen !== 'offen'">
      <section v-for="(f, i) in daten.fragen" v-show="i <= qNr" :key="i" class="fs__frage" :class="{ 'fs__frage--ok': qAusgang[i] === 'richtig', 'fs__frage--loesung': qAusgang[i] === 'loesung', 'fs__frage--aktiv': i === qNr }">
        <p class="fs__text">{{ f.text }}</p>
        <p v-if="qAusgang[i] === 'richtig'" class="fs__antwort">{{ qGegeben[i] }} ✓</p>
        <p v-else-if="qAusgang[i] === 'loesung'" class="fs__antwort">Richtig ist: <b>{{ f.art === 'wahl' ? f.optionen?.[f.richtig] : f.richtig }}</b></p>
        <form v-else-if="i === qNr" class="fs__eingabe" @submit.prevent="pruefenFrage">
          <div v-if="f.art === 'wahl'" class="fs__optionen" role="radiogroup">
            <button v-for="(o, j) in f.optionen" :key="j" type="button" class="fs__option" :class="{ 'fs__option--an': auswahl === j }" role="radio" :aria-checked="auswahl === j" @click="waehleAntwort(j)">{{ o }}</button>
          </div>
          <template v-else>
            <label class="fs__etikett" :for="`fs-${i}`">{{ f.etikett }}</label>
            <input :id="`fs-${i}`" :ref="(el) => { if (i === qNr) feld = el as HTMLInputElement | null }" class="fs__zahl" :class="{ 'fs__zahl--falsch': wackeln }" type="text" inputmode="numeric" autocomplete="off" :value="eingabe" @input="eintippen" />
          </template>
          <div class="fs__knoepfe">
            <button type="submit" class="fs__pruefen" :disabled="!kannPruefen">Prüfen</button>
            <button type="button" class="fs__hinweisknopf" :disabled="qHinweis >= f.hinweise.length" @click="hinweisFrage">Hinweis</button>
          </div>
        </form>
        <p v-if="i === qNr && qHinweis > 0 && qAusgang[i] === 'offen'" class="fs__hinweis">{{ f.hinweise.slice(0, qHinweis).join(' ') }}</p>
        <p v-if="i === qNr && qTipp" :key="qTipp + qVersuch" class="fs__tipp">{{ qTipp }}</p>
      </section>
      <p v-if="alleFragen" class="fs__schluss">{{ daten.lob }}</p>
    </template>
  </div>
</template>

<style scoped>
.fs { width: min(900px, 100%); margin: 0 auto; display: flex; flex-direction: column; gap: 14px; }
.fs__rede { display: flex; flex-direction: column; gap: 10px; }
.fs__zeile { margin: 0; padding: 12px 18px; border-radius: 16px; background: var(--aufg-zweit-flaeche); border: 2px solid var(--aufg-gold-rand); font-size: 21px; font-weight: 600; line-height: 1.4; display: none; }
.fs__zeile--da { display: block; animation: fs-rein 0.45s ease-out; }
.fs__zeile--auftrag { border-color: var(--aufg-gold-1); font-weight: 700; }
.fs__weiter { align-self: flex-start; height: 50px; min-width: 130px; padding: 0 22px; border: 0; border-radius: 12px; font: inherit; font-size: 20px; font-weight: 700; cursor: pointer; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-gold-1), var(--aufg-gold-2)); box-shadow: 0 4px 0 var(--aufg-gold-rand); }
.fs__kasten { display: flex; flex-direction: column; gap: 14px; padding: 14px; border-radius: var(--radius-kachel); border: 2px solid var(--aufg-gold-rand); background: var(--aufg-zweit-flaeche); animation: fs-rein 0.45s ease-out; }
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
.fs__knoepfe { display: flex; gap: 10px; flex-wrap: wrap; }
.fs__pruefen { height: 54px; min-width: 140px; padding: 0 24px; border: 0; border-radius: 12px; font: inherit; font-size: 20px; font-weight: 700; cursor: pointer; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-antwort-a-1), var(--aufg-antwort-a-2)); box-shadow: 0 4px 0 var(--aufg-antwort-a-kante); }
.fs__pruefen:disabled { opacity: 0.45; cursor: not-allowed; }
.fs__hinweisknopf { height: 54px; padding: 0 18px; border-radius: 12px; border: 3px solid var(--aufg-gold-rand); background: transparent; color: var(--aufg-frage-text); font: inherit; font-size: 18px; font-weight: 700; cursor: pointer; }
.fs__hinweisknopf:disabled { opacity: 0.4; cursor: default; }
.fs__hinweis, .fs__tipp { margin: 0; padding: 8px 12px; border-radius: 10px; border: 2px solid var(--aufg-gold-rand); background: var(--aufg-zweit-flaeche); font-size: 19px; font-weight: 600; }
.fs__tipp { border-color: var(--aufg-falsch-rand); background: var(--aufg-falsch-hinter); animation: fs-rein 0.3s ease-out; }
.fs__schluss { margin: 0; padding: 12px 18px; border-radius: 16px; font-size: 21px; font-weight: 600; line-height: 1.4; border: 2px solid var(--aufg-richtig); background: color-mix(in srgb, var(--aufg-richtig) 16%, transparent); animation: fs-rein 0.4s ease-out; }
.fs__schluss--loesung { border-color: var(--aufg-falsch-rand); background: var(--aufg-falsch-hinter); }
.fs__frage { display: flex; flex-direction: column; gap: 10px; padding: 12px 16px; border-radius: var(--radius-kachel); border: 2px solid var(--aufg-gold-rand); animation: fs-rein 0.4s ease-out; }
.fs__frage--aktiv { border-color: var(--aufg-gold-1); }
.fs__frage--ok { border-color: var(--aufg-richtig); }
.fs__frage--loesung { border-color: var(--aufg-falsch-rand); }
.fs__text { margin: 0; font-size: 22px; font-weight: 600; line-height: 1.35; }
.fs__antwort { margin: 0; font-size: 22px; font-weight: 700; color: var(--aufg-gold-text); }
.fs__eingabe { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
.fs__etikett { font-size: 20px; font-weight: 700; color: var(--aufg-gold-text); }
.fs__zahl { width: 120px; height: 54px; box-sizing: border-box; text-align: center; font: inherit; font-size: 28px; font-weight: 800; color: var(--aufg-frage-text); background: var(--aufg-faerbe-leer); border: 3px solid var(--aufg-gold-rand); border-radius: 12px; outline: none; padding: 0; }
.fs__zahl:focus { border-color: var(--aufg-antwort-e-1); box-shadow: 0 0 0 4px var(--aufg-faerbe-hover); }
.fs__zahl--falsch { border-color: var(--aufg-falsch); animation: fs-wackeln 0.45s ease-in-out; }
.fs__optionen { display: flex; flex-direction: column; gap: 8px; width: 100%; }
.fs__option { text-align: left; padding: 12px 16px; border-radius: 12px; border: 3px solid var(--aufg-gold-rand); background: transparent; color: var(--aufg-frage-text); font: inherit; font-size: 20px; font-weight: 600; cursor: pointer; transition: border-color 0.3s, background 0.3s; }
.fs__option:hover { border-color: var(--aufg-gold-1); }
.fs__option--an { border-color: var(--aufg-gold-1); background: color-mix(in srgb, var(--aufg-gold-1) 22%, transparent); }
@keyframes fs-rein { from { opacity: 0; transform: translateY(8px); } }
@keyframes fs-wackeln { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
@media (max-width: 760px) {
  .fs__zeile, .fs__schluss, .fs__text { font-size: 18px; }
  .fs__option { font-size: 17px; }
  .fs__zahl { width: 100px; font-size: 24px; }
  .fs__kachel { min-width: 74px; }
  .fs__kachel span { font-size: 24px; }
}
@media (prefers-reduced-motion: reduce) { .fs__zeile, .fs__kasten, .fs__tipp, .fs__schluss, .fs__frage, .fs__zahl--falsch { animation: none; } }
</style>
