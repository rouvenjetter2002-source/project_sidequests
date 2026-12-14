<script setup lang="ts">
/* Station «Rückwärts denken»: Aus der Plättchenzahl die Figurnummer finden. Danach führt ein Rechenweg zum Mitmachen
   (Startstück abziehen, in Gruppen teilen). Zwei Versuche pro Frage: 1. Fehler = Tipp, 2. Fehler = Lösung. */
import { computed, nextTick, onBeforeUnmount, ref } from 'vue'
import type { Rueckwaerts } from '../../api/lernenL1'
import { standLesen, standMelden, type StandDaten } from '../../composables/stationStand'
import PlaettchenFigur from './PlaettchenFigur.vue'

const props = defineProps<{ daten: Rueckwaerts; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const z = <T,>(n: string, v: T) => standLesen(props.start, n, v)

const st = computed(() => ({ s: props.daten.s, k: props.daten.k }))
const rede = ref(z('rede', 1))
const hinweiseBenutzt = ref(z('hinweiseBenutzt', 0))
const zeiten: number[] = []
onBeforeUnmount(() => zeiten.forEach((t) => window.clearTimeout(t)))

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

/* Das Bild «Startstück + Gruppen» erscheint nach der ersten Antwort; das Startstück wird beim Abziehen ausgegraut,
   die Gruppen werden beim Teilen nacheinander durchgezählt */
const beantwortet = (i: number) => qAusgang.value[i] !== 'offen'
const bildDa = computed(() => beantwortet(0))
const abgezogen = computed(() => props.daten.fragen.some((f, i) => f.effekt === 'abziehen' && beantwortet(i)))
const gezaehlt = computed(() => props.daten.fragen.some((f, i) => f.effekt === 'gruppen' && beantwortet(i)))

function eintippen(e: Event) {
  const el = e.target as HTMLInputElement
  el.value = el.value.replace(/[^0-9.,]/g, '').slice(0, 4)
  eingabe.value = el.value
  qTipp.value = ''
}
function waehleAntwort(i: number) {
  if (beantwortet(qNr.value)) return
  auswahl.value = i
  qTipp.value = ''
}
function hinweisFrage() {
  if (qHinweis.value < (frage.value?.hinweise.length ?? 0)) { qHinweis.value += 1; hinweiseBenutzt.value += 1 }
}
const kannPruefen = computed(() => (frage.value?.art === 'wahl' ? auswahl.value !== null : eingabe.value.trim() !== ''))
function pruefenFrage() {
  const f = frage.value
  if (!f || !kannPruefen.value || rede.value < 2) return
  const gegeben = f.art === 'wahl' ? String(auswahl.value) : eingabe.value
  qGegeben.value[qNr.value] = f.art === 'wahl' ? (f.optionen?.[auswahl.value ?? 0] ?? '') : eingabe.value.trim()
  if (norm(gegeben) === String(f.richtig)) { qAusgang.value[qNr.value] = 'richtig'; weiterFrage(f.effekt ? 1800 : 1000); return }
  qVersuch.value += 1
  wackeln.value = false
  requestAnimationFrame(() => { wackeln.value = true; window.setTimeout(() => { wackeln.value = false }, 500) })
  if (qVersuch.value >= 2) { qAusgang.value[qNr.value] = 'loesung'; weiterFrage(f.effekt ? 2800 : 2400); return }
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
      if (!fertigGemeldet.value) { fertigGemeldet.value = true; emit('fertig', qAusgang.value.every((a) => a === 'richtig'), hinweiseBenutzt.value) }
    } else nextTick(() => feld.value?.focus())
  }, ms))
}

/** Eine Frage, die vor dem Schliessen schon beantwortet war, gilt als erledigt: es geht bei der nächsten weiter */
if (props.start) {
  if (qNr.value < props.daten.fragen.length && qAusgang.value[qNr.value] !== 'offen') { qNr.value += 1; eingabe.value = ''; auswahl.value = null; qVersuch.value = 0; qTipp.value = ''; qHinweis.value = 0 }
  if (qNr.value >= props.daten.fragen.length) {
    fertigGemeldet.value = true
    nextTick(() => emit('fertig', qAusgang.value.every((a) => a === 'richtig'), hinweiseBenutzt.value))
  }
}
standMelden(() => ({ rede: rede.value, hinweiseBenutzt: hinweiseBenutzt.value, qNr: qNr.value, qAusgang: qAusgang.value, qGegeben: qGegeben.value, eingabe: eingabe.value, auswahl: auswahl.value, qVersuch: qVersuch.value, qTipp: qTipp.value, qHinweis: qHinweis.value }), (s) => emit('stand', s))

/** Für die Lehrperson: trägt die richtige Antwort ein (Prüfen drückt sie selbst) */
function richtigEinsetzen() {
  if (rede.value < 2) { rede.value = 2; return }
  const f = frage.value
  if (!f) return
  if (f.art === 'wahl') auswahl.value = f.richtig
  else eingabe.value = String(f.richtig)
  qTipp.value = ''
}
defineExpose({ richtigEinsetzen })
</script>

<template>
  <div class="rs">
    <div class="rs__rede" aria-live="polite">
      <p class="rs__zeile rs__zeile--da">{{ daten.rede }}</p>
      <p class="rs__zeile rs__zeile--auftrag" :class="{ 'rs__zeile--da': rede >= 2 }">{{ daten.auftrag }}</p>
    </div>
    <button v-if="rede < 2" type="button" class="rs__weiter" @click="rede = 2">Weiter</button>

    <template v-if="rede >= 2">
      <section class="rs__kasten rs__vorn" :aria-label="daten.bildText">
        <div v-for="m in [1, 2, 3]" :key="m" class="rs__fig">
          <div class="rs__name">Figur {{ m }}</div>
          <PlaettchenFigur :p="st" :n="m" :platz-n="3" klein />
        </div>
      </section>

      <section class="rs__kasten rs__bild" :class="{ 'rs__bild--da': bildDa }" aria-label="Startstück und Gruppen">
        <p class="rs__bildtext">{{ bildDa ? `Figur ${daten.n} besteht aus dem Startstück und ${daten.n} Gruppen:` : 'Hier erscheint gleich ein Bild zur Figur.' }}</p>
        <div class="rs__boxen" aria-hidden="true">
          <div class="rs__box rs__box--start" :class="{ 'rs__box--weg': abgezogen }">{{ daten.s }}</div>
          <div v-for="i in daten.n" :key="i" class="rs__box rs__box--gruppe" :class="{ 'rs__box--gezaehlt': gezaehlt }" :style="{ animationDelay: `${i * 90}ms` }">
            <span class="rs__nr">{{ gezaehlt ? i : '' }}</span>{{ daten.k }}
          </div>
        </div>
      </section>

      <section v-for="(f, i) in daten.fragen" v-show="i <= qNr" :key="i" class="rs__frage" :class="{ 'rs__frage--ok': qAusgang[i] === 'richtig', 'rs__frage--loesung': qAusgang[i] === 'loesung', 'rs__frage--aktiv': i === qNr }">
        <p class="rs__text">{{ f.text }}</p>
        <p v-if="qAusgang[i] === 'richtig'" class="rs__antwort">{{ qGegeben[i] }} ✓</p>
        <p v-else-if="qAusgang[i] === 'loesung'" class="rs__antwort">Richtig ist: <b>{{ f.art === 'wahl' ? f.optionen?.[f.richtig] : f.richtig }}</b></p>
        <form v-else-if="i === qNr" class="rs__eingabe" @submit.prevent="pruefenFrage">
          <div v-if="f.art === 'wahl'" class="rs__optionen" role="radiogroup">
            <button v-for="(o, j) in f.optionen" :key="j" type="button" class="rs__option" :class="{ 'rs__option--an': auswahl === j }" role="radio" :aria-checked="auswahl === j" @click="waehleAntwort(j)">{{ o }}</button>
          </div>
          <template v-else>
            <label class="rs__etikett" :for="`rs-${i}`">{{ f.etikett }}</label>
            <input :id="`rs-${i}`" :ref="(el) => { if (i === qNr) feld = el as HTMLInputElement | null }" class="rs__zahl" :class="{ 'rs__zahl--falsch': wackeln }" type="text" inputmode="numeric" autocomplete="off" :value="eingabe" @input="eintippen" />
          </template>
          <div class="rs__knoepfe">
            <button type="submit" class="rs__pruefen" :disabled="!kannPruefen">Prüfen</button>
            <button type="button" class="rs__hinweisknopf" :disabled="qHinweis >= f.hinweise.length" @click="hinweisFrage">Hinweis</button>
          </div>
        </form>
        <p v-if="i === qNr && qHinweis > 0 && qAusgang[i] === 'offen'" class="rs__hinweis">{{ f.hinweise.slice(0, qHinweis).join(' ') }}</p>
        <p v-if="i === qNr && qTipp" :key="qTipp + qVersuch" class="rs__tipp">{{ qTipp }}</p>
      </section>
      <p v-if="alleFragen" class="rs__schluss">{{ daten.lob }}</p>
    </template>
  </div>
</template>

<style scoped>
.rs { width: min(900px, 100%); margin: 0 auto; display: flex; flex-direction: column; gap: 14px; }
.rs__rede { display: flex; flex-direction: column; gap: 10px; }
.rs__zeile { margin: 0; padding: 12px 18px; border-radius: 16px; background: var(--aufg-zweit-flaeche); border: 2px solid var(--aufg-gold-rand); font-size: 21px; font-weight: 600; line-height: 1.4; display: none; }
.rs__zeile--da { display: block; animation: rs-rein 0.45s ease-out; }
.rs__zeile--auftrag { border-color: var(--aufg-gold-1); font-weight: 700; }
.rs__weiter { align-self: flex-start; height: 50px; min-width: 130px; padding: 0 22px; border: 0; border-radius: 12px; font: inherit; font-size: 20px; font-weight: 700; cursor: pointer; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-gold-1), var(--aufg-gold-2)); box-shadow: 0 4px 0 var(--aufg-gold-rand); }
.rs__kasten { padding: 14px; border-radius: var(--radius-kachel); border: 2px solid var(--aufg-gold-rand); background: var(--aufg-zweit-flaeche); animation: rs-rein 0.45s ease-out; }
.rs__vorn { display: flex; gap: 20px; justify-content: center; align-items: flex-end; }
.rs__fig { flex: 1 1 0; max-width: 200px; min-width: 0; }
.rs__name { font-size: 18px; font-weight: 700; color: var(--aufg-gold-text); text-align: center; margin-bottom: 4px; }
.rs__bild { display: flex; flex-direction: column; gap: 10px; min-height: 120px; opacity: 0.55; transition: opacity 0.5s; }
.rs__bild--da { opacity: 1; }
.rs__bildtext { margin: 0; font-size: 19px; font-weight: 700; text-align: center; }
.rs__boxen { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; min-height: 56px; }
.rs__box { position: relative; min-width: 46px; height: 46px; padding: 0 8px; box-sizing: border-box; display: flex; align-items: center; justify-content: center; border-radius: 10px; font-size: 22px; font-weight: 800; border: 2px solid var(--aufg-gold-rand); }
.rs__box--start { background: color-mix(in srgb, var(--aufg-hinter, #5a6577) 55%, transparent); transition: opacity 0.6s, border-style 0.6s; }
.rs__box--weg { opacity: 0.25; border-style: dashed; text-decoration: line-through; }
.rs__box--gruppe { background: color-mix(in srgb, var(--aufg-antwort-a-1) 30%, transparent); }
.rs__box--gezaehlt { animation: rs-zaehl 0.5s ease-out both; }
.rs__nr { position: absolute; top: -9px; left: 4px; font-size: 12px; font-weight: 700; color: var(--aufg-gold-text); }
.rs__eingabe { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
.rs__etikett { font-size: 20px; font-weight: 700; color: var(--aufg-gold-text); }
.rs__zahl { width: 120px; height: 54px; box-sizing: border-box; text-align: center; font: inherit; font-size: 28px; font-weight: 800; color: var(--aufg-frage-text); background: var(--aufg-faerbe-leer); border: 3px solid var(--aufg-gold-rand); border-radius: 12px; outline: none; padding: 0; }
.rs__zahl:focus { border-color: var(--aufg-antwort-e-1); box-shadow: 0 0 0 4px var(--aufg-faerbe-hover); }
.rs__zahl--falsch { border-color: var(--aufg-falsch); animation: rs-wackeln 0.45s ease-in-out; }
.rs__knoepfe { display: flex; gap: 10px; flex-wrap: wrap; }
.rs__pruefen { height: 54px; min-width: 140px; padding: 0 24px; border: 0; border-radius: 12px; font: inherit; font-size: 20px; font-weight: 700; cursor: pointer; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-antwort-a-1), var(--aufg-antwort-a-2)); box-shadow: 0 4px 0 var(--aufg-antwort-a-kante); }
.rs__pruefen:disabled { opacity: 0.45; cursor: not-allowed; }
.rs__hinweisknopf { height: 54px; padding: 0 18px; border-radius: 12px; border: 3px solid var(--aufg-gold-rand); background: transparent; color: var(--aufg-frage-text); font: inherit; font-size: 18px; font-weight: 700; cursor: pointer; }
.rs__hinweisknopf:disabled { opacity: 0.4; cursor: default; }
.rs__hinweis, .rs__tipp { margin: 0; padding: 8px 12px; border-radius: 10px; border: 2px solid var(--aufg-gold-rand); background: var(--aufg-zweit-flaeche); font-size: 19px; font-weight: 600; }
.rs__tipp { border-color: var(--aufg-falsch-rand); background: var(--aufg-falsch-hinter); animation: rs-rein 0.3s ease-out; }
.rs__schluss { margin: 0; padding: 12px 18px; border-radius: 16px; font-size: 21px; font-weight: 600; line-height: 1.4; border: 2px solid var(--aufg-richtig); background: color-mix(in srgb, var(--aufg-richtig) 16%, transparent); animation: rs-rein 0.4s ease-out; }
.rs__frage { display: flex; flex-direction: column; gap: 10px; padding: 12px 16px; border-radius: var(--radius-kachel); border: 2px solid var(--aufg-gold-rand); animation: rs-rein 0.4s ease-out; }
.rs__frage--aktiv { border-color: var(--aufg-gold-1); }
.rs__frage--ok { border-color: var(--aufg-richtig); }
.rs__frage--loesung { border-color: var(--aufg-falsch-rand); }
.rs__text { margin: 0; font-size: 22px; font-weight: 600; line-height: 1.35; }
.rs__antwort { margin: 0; font-size: 22px; font-weight: 700; color: var(--aufg-gold-text); }
.rs__optionen { display: flex; flex-direction: column; gap: 8px; width: 100%; }
.rs__option { text-align: left; padding: 12px 16px; border-radius: 12px; border: 3px solid var(--aufg-gold-rand); background: transparent; color: var(--aufg-frage-text); font: inherit; font-size: 20px; font-weight: 600; cursor: pointer; transition: border-color 0.3s, background 0.3s; }
.rs__option:hover { border-color: var(--aufg-gold-1); }
.rs__option--an { border-color: var(--aufg-gold-1); background: color-mix(in srgb, var(--aufg-gold-1) 22%, transparent); }
@keyframes rs-rein { from { opacity: 0; transform: translateY(8px); } }
@keyframes rs-zaehl { from { opacity: 0.3; transform: scale(0.85); } }
@keyframes rs-wackeln { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
@media (max-width: 760px) {
  .rs__zeile, .rs__schluss, .rs__text { font-size: 18px; }
  .rs__option { font-size: 17px; }
  .rs__zahl { width: 100px; font-size: 24px; }
  .rs__box { min-width: 38px; height: 38px; font-size: 18px; }
}
@media (prefers-reduced-motion: reduce) { .rs__zeile, .rs__kasten, .rs__tipp, .rs__schluss, .rs__frage, .rs__zahl--falsch, .rs__box--gezaehlt { animation: none; } }
</style>
