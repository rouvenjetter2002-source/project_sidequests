<script setup lang="ts">
/* Station «Fehler im Rechenweg» (Lektion «Terme umformen», Schritt 3): die erste falsche Zeile antippen und das richtige Ergebnis schreiben. */
import { computed, ref } from 'vue'
import { kurzTerm, pruefeKurz, type Rechenweg } from '../../api/lernenL4'
import { standMelden, type StandDaten } from '../../composables/stationStand'
import StationFortschritt from './StationFortschritt.vue'
import { useAufgabenFolge } from './aufgabenFolge'
import { useEinstieg } from './einstieg'

const props = defineProps<{ daten: Rechenweg; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const aufgaben = props.daten.aufgaben
const f = useAufgabenFolge({ start: props.start, anzahl: aufgaben.length, versuche: () => 2, hinweise: (i) => aufgaben[i]?.hinweise ?? [], fertig: (ok, h) => emit('fertig', ok, h), naechste: () => naechste() })
const { rede, nr, ausgang, tipp, hinweisNr, hinweisText, wackeln, alleFertig } = f
const { saetze, sichtbar, weiterSatz } = useEinstieg(() => props.daten.rede, rede)
const jetzt = computed(() => aufgaben[Math.min(nr.value, aufgaben.length - 1)])
const offen = computed(() => rede.value >= 2 && !alleFertig.value && ausgang.value[nr.value] === 'offen')
const wahl = ref(f.z('wahl', 0))
const term = ref(f.z('term', ''))
const satz = ref(f.z('satz', ''))
const muster = ref(f.z('muster', false))
function naechste() { wahl.value = 0; term.value = '' }
const geloest = computed(() => rede.value >= 2 && ausgang.value[Math.min(nr.value, aufgaben.length - 1)] !== 'offen')
const waehlbar = computed(() => offen.value && jetzt.value.art === 'finden')
const kannPruefen = computed(() => waehlbar.value && wahl.value > 0 && term.value.trim() !== '')
function loesen() {
  const a = jetzt.value
  if (a.art === 'satz') { satz.value = a.muster!; muster.value = true; return }
  wahl.value = a.falsch; term.value = kurzTerm(a)
}
function pruefen() {
  if (!kannPruefen.value) return
  const a = jetzt.value
  if (wahl.value !== a.falsch) { f.falsch(wahl.value < a.falsch ? 'Diese Zeile stimmt noch. Vergleiche die nächsten Zeilen.' : 'Der Fehler steckt schon in einer Zeile weiter oben.', loesen); return }
  const p = pruefeKurz(term.value, a)
  if (p.ok) f.richtig()
  else if (p.fast) tipp.value = p.tipp
  else f.falsch(`Die Zeile hast du gefunden. ${p.tipp}`, loesen)
}
standMelden(() => ({ ...f.stand(), wahl: wahl.value, term: term.value, satz: satz.value, muster: muster.value }), (s) => emit('stand', s))
/** Für die Lehrperson: trägt die Lösung ein (Prüfen drückt sie selbst) */
function richtigEinsetzen() { if (rede.value < 2) rede.value = 2; if (offen.value) loesen() }
defineExpose({ richtigEinsetzen })
</script>

<template>
  <div class="st rw-station">
    <div class="st-rede" aria-live="polite">
      <p v-for="(t, k) in saetze" :key="k" :class="{ 'st-spaeter': !sichtbar(k) }">{{ t }}</p>
    </div>

    <section class="st-bild rw" :aria-label="daten.bildText">
      <p class="rw__name">Rechenweg von {{ jetzt.name }}</p>
      <div class="rw__blatt" role="radiogroup" aria-label="Zeilen des Rechenwegs">
        <p class="rw__schritt rw__schritt--fest"><i /><span>{{ jetzt.zeilen[0] }}</span></p>
        <button v-for="(z, k) in jetzt.zeilen.slice(1)" :key="`${nr}-${k}`" type="button" class="rw__schritt" :class="{ 'rw__schritt--an': wahl === k + 1, 'rw__schritt--falsch': geloest && jetzt.falsch === k + 1 }" role="radio" :aria-checked="wahl === k + 1" :disabled="!waehlbar" @click="wahl = k + 1; tipp = ''"><i>=</i><span>{{ z }}</span></button>
        <p v-if="geloest && jetzt.art === 'finden'" class="rw__schritt rw__schritt--richtig"><i>=</i><span>{{ kurzTerm(jetzt) }}</span></p>
      </div>
    </section>
    <button v-if="rede < 2" type="button" class="st-knopf" @click="weiterSatz">Weiter</button>

    <template v-else>
      <section v-for="(a, i) in aufgaben" v-show="i <= nr" :key="i" class="st-aufgabe" :class="{ 'st-aufgabe--aktiv': i === nr, 'st-aufgabe--fertig': i !== nr, 'st-aufgabe--loesung': ausgang[i] === 'loesung' }">
        <p v-if="i === nr" class="st-auftrag st-auftrag--karte">{{ a.text }}</p>
        <p v-if="ausgang[i] !== 'offen'" class="st-satz">{{ a.danach }}</p>
        <template v-else-if="i === nr && a.art === 'satz'">
          <textarea v-model="satz" class="st-textfeld" rows="3" maxlength="300" :disabled="muster" placeholder="Schreibe hier einen Satz." aria-label="Dein Satz" />
          <div v-if="!muster" class="st-knoepfe"><button type="button" class="st-knopf" :disabled="satz.trim().length < 12" @click="muster = true">Fertig</button></div>
          <template v-else>
            <p class="st-meldung"><b>So könnte eine Antwort lauten:</b> {{ a.muster }}</p>
            <p class="st-satz">Sagt dein Satz dasselbe?</p>
            <div class="st-knoepfe">
              <button type="button" class="st-knopf" @click="f.richtig">Ähnlich</button>
              <button type="button" class="st-knopf st-knopf--zweit" @click="f.richtig">Anders</button>
            </div>
          </template>
        </template>
        <template v-else-if="i === nr">
          <p v-if="!wahl" class="st-satz">Welche Zeile ergibt nicht mehr dasselbe?</p>
          <p v-else class="st-satz">{{ a.zeilen[0] }} = <input v-model="term" class="st-eingabe st-eingabe--breit" :class="{ 'st-eingabe--falsch': wackeln }" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="14" aria-label="Dein Term" @input="tipp = ''" @keydown.enter.prevent="pruefen" /></p>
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
.rw { display: flex; flex-direction: column; align-items: center; gap: 12px; }
.rw__name { margin: 0; font-size: 17px; font-weight: 600; color: var(--aufg-text-leise); }
/* Ein Blatt mit Linien. Platz für vier Zeilen und das richtige Ergebnis, damit nichts springt */
.rw__blatt { display: flex; flex-direction: column; box-sizing: border-box; width: min(100%, 420px); min-height: 284px; padding: 10px 14px; border: 1px solid var(--aufg-chip-rand); border-radius: 12px; background: var(--st-tafel); }
.rw__schritt { display: grid; grid-template-columns: 26px auto; align-items: center; justify-content: start; gap: 8px; min-height: 52px; margin: 0; padding: 4px 12px; box-sizing: border-box; border: 2px solid transparent; border-bottom-color: var(--aufg-chip-rand); background: none; color: var(--aufg-frage-text); font: inherit; font-size: 23px; font-weight: 700; text-align: left; cursor: pointer; }
.rw__schritt:disabled, .rw__schritt--fest, .rw__schritt--richtig { cursor: default; opacity: 1; }
.rw__schritt i { font-style: normal; color: var(--aufg-text-leise); }
.rw__schritt--an { border-color: var(--aufg-gold-1); border-radius: 10px; background: var(--aufg-gold-hinter); }
.rw__schritt--falsch { border-color: var(--aufg-falsch); border-radius: 10px; background: none; }
.rw__schritt--falsch span { position: relative; }
.rw__schritt--falsch span::after { content: ''; position: absolute; left: -4px; right: -4px; top: 50%; height: 3px; border-radius: 2px; background: var(--aufg-falsch); transform-origin: left; animation: rw-strich 0.3s ease-out; }
.rw__schritt--richtig { border-color: transparent; color: var(--aufg-richtig); font-weight: 800; }
.rw__schritt--richtig i { color: inherit; }
@keyframes rw-strich { from { transform: scaleX(0); } }
@media (max-width: 760px) { .rw__schritt { font-size: 20px; } }
@media (prefers-reduced-motion: reduce) { .rw__schritt--falsch span::after { animation: none; } }
</style>
