<script setup lang="ts">
/* Station «Was bedeutet was?» (Lektion «Terme im Alltag», Schritt 2): Schilder an die Teile eines Terms hängen.
   Schild antippen, dann den Teil antippen (oder umgekehrt). Danach den Term an eine Preisänderung anpassen, auf schwer ein eigener Satz. */
import { computed, ref } from 'vue'
import type { Schilder } from '../../api/lernenL1'
import { termGleich } from '../../api/termPruefen'
import { standMelden, type StandDaten } from '../../composables/stationStand'
import StationFortschritt from './StationFortschritt.vue'
import { useAufgabenFolge } from './aufgabenFolge'
import { useEinstieg } from './einstieg'

const props = defineProps<{ daten: Schilder; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const d = props.daten
const S = d.situationen.length
const freiAufgabe = d.frei ? [{ text: d.frei.aufgabe, tipp: '', hinweise: [] as string[], danach: '' }] : []
const aufgaben = [...d.situationen.map((s) => s.aufgabe), d.aendern, ...freiAufgabe]
const f = useAufgabenFolge({ start: props.start, anzahl: aufgaben.length, versuche: () => 2, hinweise: (i) => aufgaben[i]?.hinweise ?? [], fertig: (ok, h) => emit('fertig', ok, h), naechste: () => { hand.value = null; teilWahl.value = null } })
const { rede, nr, ausgang, tipp, hinweisNr, hinweisText, wackeln, alleFertig } = f
const { saetze, sichtbar, weiterSatz } = useEinstieg(() => d.rede, rede)
const offen = computed(() => rede.value >= 2 && !alleFertig.value && ausgang.value[nr.value] === 'offen')
/** Welches Schild hängt an welchem Teil (pro Situation) */
const haengt = ref<(number | null)[][]>(f.z('haengt', d.situationen.map((s) => s.aufgabe.teile.map(() => null))))
const hand = ref<number | null>(null)
const teilWahl = ref<number | null>(null)
const term = ref(f.z('term', ''))
const satz = ref(f.z('satz', ''))
const muster = ref(f.z('muster', false))
/** Das Bild zeigt die aktuelle Situation, danach bleibt die letzte stehen */
const sNr = computed(() => Math.min(nr.value, S - 1))
const jetzt = computed(() => d.situationen[sNr.value])
const haengtOffen = computed(() => offen.value && nr.value < S)
function haenge(teil: number, schild: number) {
  haengt.value[sNr.value] = haengt.value[sNr.value].map((x, k) => (k === teil ? schild : x === schild ? null : x))
  hand.value = null; teilWahl.value = null; tipp.value = ''
}
function nimmSchild(k: number) { if (!haengtOffen.value) return; if (teilWahl.value !== null) haenge(teilWahl.value, k); else hand.value = hand.value === k ? null : k }
function tippeTeil(k: number) {
  if (!haengtOffen.value) return
  if (hand.value !== null) { haenge(k, hand.value); return }
  if (haengt.value[sNr.value][k] !== null) { haengt.value[sNr.value] = haengt.value[sNr.value].map((x, i) => (i === k ? null : x)); tipp.value = ''; return }
  teilWahl.value = teilWahl.value === k ? null : k
}
const kannPruefen = computed(() => offen.value && (nr.value < S ? haengt.value[nr.value].every((x) => x !== null) : term.value.trim() !== ''))
function loesen() { if (nr.value < S) haengt.value[nr.value] = jetzt.value.aufgabe.teile.map((t) => t.schild); else if (nr.value === S) term.value = d.aendern.richtig }
function pruefen() {
  if (!kannPruefen.value) return
  const a = aufgaben[nr.value]
  if (nr.value < S) {
    const falsch = jetzt.value.aufgabe.teile.filter((t, k) => haengt.value[nr.value][k] !== t.schild)
    if (!falsch.length) f.richtig()
    else f.falsch(`${falsch.length === 1 ? 'Ein Schild hängt' : `${falsch.length} Schilder hängen`} am falschen Ort. ${a.tipp}`, loesen)
  } else if (termGleich(term.value, d.aendern.richtig)) f.richtig()
  else f.falsch(a.tipp, loesen)
}
standMelden(() => ({ ...f.stand(), haengt: haengt.value, term: term.value, satz: satz.value, muster: muster.value }), (s) => emit('stand', s))
/** Für die Lehrperson: hängt die Schilder richtig auf oder trägt den Term ein (Prüfen drückt sie selbst) */
function richtigEinsetzen() { if (rede.value < 2) rede.value = 2; if (!offen.value) return; if (nr.value <= S) loesen(); else { satz.value = d.frei?.muster ?? ''; muster.value = true } }
defineExpose({ richtigEinsetzen })
</script>

<template>
  <div class="st sd">
    <div class="st-rede" aria-live="polite">
      <p v-for="(t, k) in saetze" :key="k" :class="{ 'st-spaeter': !sichtbar(k) }">{{ t }}</p>
    </div>

    <section class="st-bild sd__bild" :aria-label="daten.bildText">
      <p class="sd__situation">{{ jetzt.text }}</p>
      <div class="sd__term" :class="{ 'st-wackel': wackeln }">
        <template v-for="(t, k) in jetzt.aufgabe.teile" :key="`${sNr}-${k}`">
          <span v-if="k > 0 && t.t !== 'n'" class="sd__plus">+</span>
          <button type="button" class="sd__teil" :class="{ 'sd__teil--an': teilWahl === k, 'sd__teil--frei': haengtOffen && haengt[sNr][k] === null }" :disabled="!haengtOffen" :aria-label="`Teil ${t.t}`" @click="tippeTeil(k)">
            <b>{{ t.t }}</b>
            <span class="sd__faden" aria-hidden="true" />
            <span class="sd__schild" :class="{ 'sd__schild--leer': haengt[sNr][k] === null }">{{ haengt[sNr][k] === null ? '?' : jetzt.aufgabe.schilder[haengt[sNr][k]!] }}</span>
          </button>
        </template>
      </div>
    </section>
    <button v-if="rede < 2" type="button" class="st-knopf" @click="weiterSatz">Weiter</button>

    <template v-else>
      <section v-for="(a, i) in aufgaben" v-show="i <= nr" :key="i" class="st-aufgabe" :class="{ 'st-aufgabe--aktiv': i === nr, 'st-aufgabe--fertig': i !== nr, 'st-aufgabe--loesung': ausgang[i] === 'loesung' }">
        <p v-if="i === nr" class="st-auftrag st-auftrag--karte">{{ i === 0 ? daten.auftrag : i > S ? 'Schreibe einen eigenen Satz.' : a.text }}</p>
        <template v-if="i > S && daten.frei">
          <p class="st-satz">{{ daten.frei.aufgabe }}</p>
          <template v-if="i === nr && ausgang[i] === 'offen'">
            <textarea v-model="satz" class="st-textfeld" rows="3" maxlength="300" :disabled="muster" placeholder="Schreibe hier einen Satz." />
            <div v-if="!muster" class="st-knoepfe"><button type="button" class="st-knopf" :disabled="satz.trim().length < 12" @click="muster = true">Fertig</button></div>
            <template v-else>
              <p class="st-meldung"><b>So könnte ein Satz lauten:</b> {{ daten.frei.muster }}</p>
              <p class="st-satz">{{ daten.frei.vergleich }}</p>
              <div class="st-knoepfe">
                <button type="button" class="st-knopf" @click="f.richtig">Ähnlich</button>
                <button type="button" class="st-knopf st-knopf--zweit" @click="f.richtig">Anders</button>
              </div>
            </template>
          </template>
          <p v-else class="st-satz st-fest">{{ satz }}</p>
        </template>
        <p v-else-if="ausgang[i] !== 'offen'" class="st-satz">{{ a.danach }}</p>
        <template v-else-if="i === nr">
          <p v-if="i === 0" class="st-satz">{{ a.text }}</p>
          <div v-if="i < S" class="sd__stapel" role="group" aria-label="Schilder">
            <button v-for="(t, k) in jetzt.aufgabe.schilder" :key="k" type="button" class="sd__schild sd__schild--lose" :class="{ 'sd__schild--an': hand === k, 'sd__schild--weg': haengt[sNr].includes(k) }" :disabled="haengt[sNr].includes(k)" :aria-pressed="hand === k" @click="nimmSchild(k)">{{ t }}</button>
          </div>
          <p v-else class="st-satz">Neuer Term: <input v-model="term" class="st-eingabe st-eingabe--breit" :class="{ 'st-eingabe--falsch': wackeln }" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="10" aria-label="Term" @input="tipp = ''" @keydown.enter.prevent="pruefen" /></p>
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
.sd__bild { display: flex; flex-direction: column; align-items: center; gap: 18px; }
.sd__situation { margin: 0; text-align: center; font-size: 19px; font-weight: 700; line-height: 1.4; }
.sd__term { display: flex; justify-content: center; align-items: flex-start; gap: 6px; }
.sd__plus { padding-top: 8px; font-size: 40px; font-weight: 800; line-height: 1; }
.sd__teil { display: flex; flex-direction: column; align-items: center; min-width: 96px; padding: 4px 2px; border: 2px solid transparent; border-radius: 12px; background: none; color: var(--aufg-frage-text); font: inherit; cursor: pointer; }
.sd__teil:disabled { cursor: default; }
.sd__teil b { font-size: 44px; line-height: 1.1; }
.sd__teil--an { border-color: var(--aufg-gold-1); }
.sd__faden { width: 2px; height: 22px; background: var(--aufg-gold-rand); }
.sd__schild { display: grid; place-items: center; width: 128px; min-height: 58px; padding: 6px 8px; box-sizing: border-box; border: 2px solid var(--aufg-gold-rand); border-radius: 8px; background: var(--st-tafel); color: var(--aufg-gold-text); font-size: 16px; font-weight: 800; line-height: 1.2; }
.sd__schild--leer { background: transparent; border: 2px dashed var(--aufg-gold-rand); color: var(--aufg-gold-text); font-size: 24px; }
.sd__stapel { display: flex; flex-wrap: wrap; gap: 10px; }
.sd__schild--lose { font-family: inherit; cursor: pointer; }
.sd__schild--an { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); transform: translateY(-4px); }
.sd__schild--weg { opacity: 0.25; cursor: default; }
@media (max-width: 760px) {
  .sd__situation { font-size: 17px; }
  .sd__term { width: 100%; gap: 3px; }
  .sd__teil { flex: 1 1 0; min-width: 0; padding: 2px 0; }
  .sd__teil b { font-size: 34px; }
  .sd__plus { font-size: 28px; }
  .sd__teil .sd__schild { width: 100%; padding: 4px 1px; font-size: 13px; hyphens: auto; }
  .sd__schild--lose { width: calc(50% - 5px); }
}
</style>
