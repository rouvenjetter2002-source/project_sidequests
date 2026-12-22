<script setup lang="ts">
/* Station «Doppelt so viele» (Lektion «Terme im Alltag»): Das Kind schätzt mit dem Regler, wo der Preisbalken bei doppelter oder dreifacher Anzahl endet.
   Dann wächst der echte Balken. Danach rechnet es den Preis aus, findet den proportionalen Stand und schreibt den Term. */
import { computed, ref } from 'vue'
import type { Doppelt } from '../../api/lernenL1'
import { standMelden, type StandDaten } from '../../composables/stationStand'
import StationFortschritt from './StationFortschritt.vue'
import WareBild from './WareBild.vue'
import { termGleich } from '../../api/termPruefen'
import { termTipp } from './termTipp'
import { useAufgabenFolge } from './aufgabenFolge'
import { useEinstieg } from './einstieg'

const props = defineProps<{ daten: Doppelt; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const d = props.daten
/* Reihenfolge: schätzen, rechnen, noch einmal schätzen, Stände vergleichen */
const aufgaben = [d.schaetzen[0], d.frage, d.schaetzen[1], ...(d.staende ? [d.staende] : []), d.term]
const STAND = d.staende ? 3 : -1
const TERM = aufgaben.length - 1
/** Länge des ersten Balkens in Prozent: dreimal so lang passt noch ins Bild */
const BASIS = 28
const regler = ref(BASIS)
const gewaehlt = ref<number | null>(null)
const f = useAufgabenFolge({
  start: props.start, anzahl: aufgaben.length, versuche: () => 2, hinweise: (i) => aufgaben[i]?.hinweise ?? [],
  fertig: (ok, h) => emit('fertig', ok, h), naechste: () => { regler.value = BASIS },
})
const { rede, nr, ausgang, tipp, hinweisNr, hinweisText, wackeln, alleFertig } = f
const { saetze, sichtbar, weiterSatz } = useEinstieg(() => d.rede, rede)
const zahl = ref(f.z('zahl', ''))
const term = ref(f.z('term', ''))
const w = d.ware
/** Zu welcher Schätzung gehört das Bild gerade? */
const sNr = computed(() => (nr.value >= 2 ? 1 : 0))
const faktor = computed(() => d.schaetzen[sNr.value].faktor)
const ziel = computed(() => BASIS * faktor.value)
const schaetzt = computed(() => rede.value >= 2 && (nr.value === 0 || nr.value === 2) && ausgang.value[nr.value] === 'offen')
const gezeigt = computed(() => ausgang.value[sNr.value === 0 ? 0 : 2] !== 'offen')
const zeigtStaende = computed(() => !!d.staende && nr.value >= 3)
/* Der Preis steht erst da, wenn er gerechnet ist (oder bei der zweiten Schätzung zum Schluss) */
const preisDa = computed(() => gezeigt.value && (sNr.value === 1 || ausgang.value[1] !== 'offen'))

function pruefenSchaetzung() {
  const ab = regler.value - ziel.value
  if (Math.abs(ab) <= 5) { regler.value = ziel.value; f.richtig(); return }
  f.falsch(`Der Balken ist zu ${ab < 0 ? 'kurz' : 'lang'}. ${aufgaben[nr.value].tipp}`, () => { regler.value = ziel.value })
}
function eintippen(e: Event) { const el = e.target as HTMLInputElement; el.value = el.value.replace(/\D/g, '').slice(0, 4); zahl.value = el.value; tipp.value = '' }
function pruefenZahl() {
  if (zahl.value === '' || ausgang.value[1] !== 'offen') return
  const soll = String(d.frage.felder[0].richtig)
  if (zahl.value === soll) f.richtig()
  else f.falsch(d.frage.tipp, () => { zahl.value = soll })
}
function pruefenStand() {
  if (gewaehlt.value === null || !d.staende) return
  if (gewaehlt.value === d.staende.richtig) f.richtig()
  else f.falsch(d.staende.tipp, () => { gewaehlt.value = d.staende!.richtig })
}
function pruefenTerm() {
  if (term.value.trim() === '' || ausgang.value[TERM] !== 'offen') return
  if (termGleich(term.value, d.term.richtig)) f.richtig()
  else f.falsch(termTipp(term.value, d.term.tipp), () => { term.value = d.term.richtig })
}
const pruefen = () => (nr.value === 1 ? pruefenZahl() : nr.value === STAND ? pruefenStand() : nr.value === TERM ? pruefenTerm() : pruefenSchaetzung())
const kannPruefen = computed(() => (nr.value === 1 ? zahl.value !== '' : nr.value === STAND ? gewaehlt.value !== null : nr.value === TERM ? term.value.trim() !== '' : true))
standMelden(() => ({ ...f.stand(), zahl: zahl.value, term: term.value }), (s) => emit('stand', s))
/** Für die Lehrperson: stellt Regler, Zahl oder Stand richtig ein (Prüfen drückt sie selbst) */
function richtigEinsetzen() {
  if (rede.value < 2) rede.value = 2
  if (alleFertig.value || ausgang.value[nr.value] !== 'offen') return
  if (nr.value === 1) zahl.value = String(d.frage.felder[0].richtig)
  else if (nr.value === TERM) term.value = d.term.richtig
  else if (nr.value === STAND) gewaehlt.value = d.staende!.richtig
  else regler.value = ziel.value
}
defineExpose({ richtigEinsetzen })
</script>

<template>
  <div class="st dp">
    <div class="st-rede" aria-live="polite">
      <p v-for="(t, k) in saetze" :key="k" :class="{ 'st-spaeter': !sichtbar(k) }">{{ t }}</p>
    </div>

    <section class="st-bild dp__bild" :aria-label="daten.bildText">
      <template v-if="!zeigtStaende">
        <div class="dp__reihe">
          <span class="dp__name"><span class="dp__ware"><WareBild :bild="w.bild" /></span>{{ daten.a }} {{ w.viele }}</span>
          <div class="dp__bahn"><span class="dp__balken" :style="{ width: `${BASIS}%` }" /></div>
          <span class="dp__preis">{{ daten.a * w.preis }} Franken</span>
        </div>
        <div class="dp__reihe">
          <span class="dp__name"><span class="dp__ware"><WareBild :bild="w.bild" /></span>{{ faktor * daten.a }} {{ w.viele }}</span>
          <div class="dp__bahn">
            <span class="dp__balken dp__balken--ziel" :class="{ 'dp__balken--da': gezeigt }" :style="{ width: gezeigt ? `${ziel}%` : '0%' }" />
            <span v-if="rede >= 2 && !gezeigt" class="dp__marke" :class="{ 'st-wackel': wackeln }" :style="{ left: `${regler}%` }" />
          </div>
          <span class="dp__preis">{{ preisDa ? `${faktor * daten.a * w.preis} Franken` : '? Franken' }}</span>
        </div>
        <input v-if="schaetzt" class="dp__regler" type="range" min="4" max="98" step="1" :value="regler" aria-label="Länge des Balkens schätzen" @input="(e) => { regler = Number((e.target as HTMLInputElement).value); tipp = '' }" />
      </template>
      <div v-else-if="daten.staende" class="dp__staende" role="radiogroup" aria-label="Stände">
        <button v-for="(p, i) in daten.staende.preise" :key="i" type="button" class="dp__stand" :class="{ 'dp__stand--an': gewaehlt === i, 'dp__stand--ja': ausgang[3] !== 'offen' && i === daten.staende.richtig }" role="radio" :aria-checked="gewaehlt === i" :disabled="ausgang[3] !== 'offen'" @click="gewaehlt = i; tipp = ''">
          <b>Stand {{ 'ABCD'[i] }}</b>
          <span v-for="(m, k) in daten.staende.mengen" :key="m">{{ m }} Stück: {{ p[k] }} Franken</span>
        </button>
      </div>
    </section>
    <button v-if="rede < 2" type="button" class="st-knopf" @click="weiterSatz">Weiter</button>

    <template v-else>
      <section v-for="(a, i) in aufgaben" v-show="i <= nr" :key="i" class="st-aufgabe" :class="{ 'st-aufgabe--aktiv': i === nr, 'st-aufgabe--fertig': i !== nr, 'st-aufgabe--loesung': ausgang[i] === 'loesung' }">
        <p v-if="i === nr" class="st-auftrag st-auftrag--karte">{{ i === 0 ? daten.auftrag : a.text }}</p>
        <p v-if="ausgang[i] !== 'offen'" class="st-satz">{{ a.danach }}</p>
        <template v-else-if="i === nr">
          <p v-if="i === 0" class="st-satz">{{ a.text }}</p>
          <p v-if="i === 1" class="st-satz">{{ daten.frage.felder[0].vor }}<input class="st-eingabe" :class="{ 'st-eingabe--falsch': wackeln }" type="text" inputmode="numeric" autocomplete="off" aria-label="Preis in Franken" :value="zahl" @input="eintippen" @keydown.enter.prevent="pruefenZahl" />{{ daten.frage.nach }}</p>
          <p v-if="i === TERM" class="st-satz">Preis in Franken: <input v-model="term" class="st-eingabe st-eingabe--breit" :class="{ 'st-eingabe--falsch': wackeln }" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="8" aria-label="Term" @input="tipp = ''" @keydown.enter.prevent="pruefen" /></p>
          <div class="st-knoepfe">
            <button type="button" class="st-knopf" :disabled="!kannPruefen" @click="pruefen">Prüfen</button>
            <button type="button" class="st-knopf st-knopf--zweit" :disabled="hinweisNr >= a.hinweise.length" @click="f.hinweis">Hinweis</button>
          </div>
        </template>
        <p v-if="i === nr && hinweisNr > 0 && ausgang[i] === 'offen'" class="st-meldung st-meldung--hinweis">{{ hinweisText }}</p>
        <p v-if="i === nr && tipp" :key="tipp" class="st-meldung st-meldung--tipp">{{ tipp }}</p>
      </section>
      <p v-if="alleFertig" class="st-meldung st-meldung--lob">{{ daten.lob }}</p>
    </template>
    <StationFortschritt :schritte="ausgang" :nr="nr" :vorher="rede < 2" />
  </div>
</template>

<style scoped>
.dp__bild { display: flex; flex-direction: column; justify-content: center; gap: 16px; min-height: 200px; box-sizing: border-box; }
.dp__reihe { display: grid; grid-template-columns: 170px 1fr 112px; align-items: center; gap: 12px; font-size: 18px; font-weight: 700; }
.dp__name { display: flex; align-items: center; gap: 8px; }
.dp__ware { flex: none; width: 34px; height: 34px; }
.dp__bahn { position: relative; height: 42px; border-radius: 8px; background: var(--aufg-chip-flaeche); }
.dp__balken { position: absolute; inset: 0 auto 0 0; border-radius: 8px; background: linear-gradient(180deg, var(--aufg-antwort-a-1), var(--aufg-antwort-a-2)); }
.dp__balken--ziel { background: linear-gradient(180deg, var(--aufg-gold-1), var(--aufg-gold-2)); transition: width 0.45s ease-out; }
.dp__marke { position: absolute; top: -6px; bottom: -6px; width: 0; border-left: 4px dashed var(--aufg-gold-1); }
.dp__preis { text-align: right; white-space: nowrap; }
.dp__regler { width: calc(100% - 306px); margin: 0 0 0 182px; height: 40px; accent-color: var(--aufg-gold-1); cursor: pointer; touch-action: pan-y; }
.dp__staende { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.dp__stand { display: flex; flex-direction: column; gap: 4px; padding: 12px; border-radius: 12px; border: 3px solid var(--aufg-gold-rand); background: var(--aufg-chip-flaeche); color: var(--aufg-frage-text); font: inherit; font-size: 17px; font-weight: 600; cursor: pointer; }
.dp__stand--an { border-color: var(--aufg-gold-1); background: var(--aufg-karte); }
.dp__stand--ja { border-color: var(--aufg-richtig); }
@media (max-width: 760px) {
  .dp__reihe { grid-template-columns: 1fr auto; gap: 6px 10px; font-size: 17px; }
  .dp__bahn { grid-column: 1 / -1; grid-row: 2; }
  .dp__regler { width: 100%; margin: 0; }
  .dp__stand { padding: 10px 6px; font-size: 14px; }
}
@media (prefers-reduced-motion: reduce) { .dp__balken--ziel { transition: none; } }
</style>
