<script setup lang="ts">
/* Station «Der Preisturm» (Lektion «Terme im Alltag», Schritt 2): Klötze stapeln. Unten die Lieferung (nur einmal), darauf ein Klotz pro Stück.
   Jeder Klotz ist so hoch wie sein Preis. */
import { computed, ref } from 'vue'
import type { Turm } from '../../api/lernenL1'
import { termGleich } from '../../api/termPruefen'
import { standMelden, type StandDaten } from '../../composables/stationStand'
import StationFortschritt from './StationFortschritt.vue'
import WareBild from './WareBild.vue'
import { useAufgabenFolge } from './aufgabenFolge'
import { useEinstieg } from './einstieg'

const props = defineProps<{ daten: Turm; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const d = props.daten
const aufgaben = [d.bauen, d.frage, d.betrag, d.term]
const f = useAufgabenFolge({ start: props.start, anzahl: aufgaben.length, versuche: () => 2, hinweise: (i) => aufgaben[i]?.hinweise ?? [], fertig: (ok, h) => emit('fertig', ok, h), naechste: () => naechste() })
const { rede, nr, ausgang, tipp, hinweisNr, hinweisText, wackeln, alleFertig } = f
const { saetze, sichtbar, weiterSatz } = useEinstieg(() => d.rede, rede)
const offen = computed(() => rede.value >= 2 && !alleFertig.value && ausgang.value[nr.value] === 'offen')
const p = d.ware.preis
const unten = ref(f.z('unten', 0))
const oben = ref(f.z('oben', 0))
const zahl = ref(f.z('zahl', ''))
const term = ref(f.z('term', ''))
/** Massstab: Der höchste Turm der Station passt genau in den Platz */
const PLATZ = 280
const proFranken = computed(() => PLATZ / (d.grund + p * (Math.max(d.bauen.stueck, d.frage.stueck, d.betrag.stueck) + 1)))
const summe = computed(() => unten.value * d.grund + oben.value * p)
const baut = computed(() => offen.value && (nr.value === 0 || nr.value === 2))
function lege(art: 'unten' | 'oben') {
  if (!baut.value || (summe.value + (art === 'unten' ? d.grund : p)) * proFranken.value > PLATZ + 1) return
  if (art === 'unten') unten.value += 1
  else oben.value += 1
  tipp.value = ''
}
function nimm(art: 'unten' | 'oben') { if (!baut.value) return; if (art === 'unten') unten.value -= 1; else oben.value -= 1; tipp.value = '' }
function naechste() {
  if (nr.value === 1) f.spaeter(() => { unten.value = 1; oben.value = d.frage.stueck }, 250)
  else if (nr.value === 2) { unten.value = 0; oben.value = 0 }
}
if (props.start && nr.value === 1) { unten.value = 1; oben.value = d.frage.stueck }
function eintippen(e: Event) { const el = e.target as HTMLInputElement; el.value = el.value.replace(/\D/g, '').slice(0, 4); zahl.value = el.value; tipp.value = '' }
const kannPruefen = computed(() => offen.value && (nr.value === 1 ? zahl.value !== '' : nr.value === 3 ? term.value.trim() !== '' : unten.value + oben.value > 0))
function loesen() {
  if (nr.value === 0) { unten.value = 1; oben.value = d.bauen.stueck }
  else if (nr.value === 1) zahl.value = String(d.frage.felder[0].richtig)
  else if (nr.value === 2) { unten.value = 1; oben.value = d.betrag.stueck }
  else term.value = d.term.richtig
}
function pruefen() {
  if (!kannPruefen.value) return
  if (nr.value === 0 || nr.value === 2) {
    const soll = nr.value === 0 ? d.bauen.stueck : d.betrag.stueck
    if (unten.value === 1 && oben.value === soll) f.richtig()
    else f.falsch(unten.value === 0 ? 'Die Lieferung fehlt noch. Sie gehört zu jedem Turm.' : unten.value > 1 ? 'Die Lieferung bezahlt man nur einmal, egal wie viele Stück es sind.'
      : nr.value === 0 ? `In deinem Turm ${oben.value === 1 ? `steckt 1 ${d.ware.eins}` : `stecken ${oben.value} ${d.ware.viele}`}. Bestellt sind ${soll}.` : `Dein Turm ist ${summe.value} Franken hoch. Gesucht sind ${d.betrag.franken} Franken.`, loesen)
  } else if (nr.value === 1) { if (zahl.value === String(d.frage.felder[0].richtig)) f.richtig(); else f.falsch(d.frage.tipp, loesen) }
  else if (termGleich(term.value, d.term.richtig)) f.richtig()
  else f.falsch(d.term.tipp, loesen)
}
standMelden(() => ({ ...f.stand(), unten: unten.value, oben: oben.value, zahl: zahl.value, term: term.value }), (s) => emit('stand', s))
/** Für die Lehrperson: baut den Turm oder trägt die Lösung ein (Prüfen drückt sie selbst) */
function richtigEinsetzen() { if (rede.value < 2) rede.value = 2; if (offen.value) loesen() }
defineExpose({ richtigEinsetzen })
</script>

<template>
  <div class="st tu">
    <div class="st-rede" aria-live="polite">
      <p v-for="(t, k) in saetze" :key="k" :class="{ 'st-spaeter': !sichtbar(k) }">{{ t }}</p>
    </div>

    <section class="st-bild tu__bild" :aria-label="daten.bildText">
      <div class="tu__vorrat">
        <button type="button" class="tu__klotz tu__klotz--unten" :disabled="!baut" @click="lege('unten')"><b>Lieferung</b><span>{{ daten.grund }} Franken</span></button>
        <button type="button" class="tu__klotz tu__klotz--oben" :disabled="!baut" @click="lege('oben')"><span class="tu__ware"><WareBild :bild="daten.ware.bild" /></span><b>1 {{ daten.ware.eins }}</b><span>{{ p }} Franken</span></button>
        <small v-if="baut">Tippe einen Klotz im Turm an, dann ist er wieder weg.</small>
      </div>
      <div class="tu__platz" :class="{ 'st-wackel': wackeln }" :style="{ height: `${PLATZ + 8}px` }">
        <span v-if="!unten && !oben" class="tu__leer">Hier entsteht der Turm</span>
        <TransitionGroup name="tu-fall">
          <button v-for="i in unten" :key="`u${i}`" type="button" class="tu__stein tu__stein--unten" :style="{ height: `${daten.grund * proFranken}px` }" :disabled="!baut" aria-label="Lieferung wegnehmen" @click="nimm('unten')">Lieferung {{ daten.grund }}</button>
          <button v-for="i in oben" :key="`o${i}`" type="button" class="tu__stein tu__stein--oben" :style="{ height: `${p * proFranken}px` }" :disabled="!baut" :aria-label="`1 ${daten.ware.eins} wegnehmen`" @click="nimm('oben')">{{ p }}</button>
        </TransitionGroup>
      </div>
    </section>
    <button v-if="rede < 2" type="button" class="st-knopf" @click="weiterSatz">Weiter</button>

    <template v-else>
      <section v-for="(a, i) in aufgaben" v-show="i <= nr" :key="i" class="st-aufgabe" :class="{ 'st-aufgabe--aktiv': i === nr, 'st-aufgabe--fertig': i !== nr, 'st-aufgabe--loesung': ausgang[i] === 'loesung' }">
        <p v-if="i === nr" class="st-auftrag st-auftrag--karte">{{ i === 0 ? daten.auftrag : a.text }}</p>
        <p v-if="ausgang[i] !== 'offen'" class="st-satz">{{ a.danach }}</p>
        <template v-else-if="i === nr">
          <p v-if="i === 0" class="st-satz">{{ a.text }}</p>
          <p v-if="i === 1" class="st-satz">{{ daten.frage.felder[0].vor }}<input class="st-eingabe" :class="{ 'st-eingabe--falsch': wackeln }" type="text" inputmode="numeric" autocomplete="off" aria-label="Preis in Franken" :value="zahl" @input="eintippen" @keydown.enter.prevent="pruefen" />{{ daten.frage.nach }}</p>
          <p v-if="i === 3" class="st-satz">Preis in Franken: <input v-model="term" class="st-eingabe st-eingabe--breit" :class="{ 'st-eingabe--falsch': wackeln }" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="10" aria-label="Term" @input="tipp = ''" @keydown.enter.prevent="pruefen" /></p>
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
.tu__bild { display: grid; grid-template-columns: 200px minmax(0, 1fr); align-items: end; gap: 24px; }
.tu__vorrat { align-self: center; display: flex; flex-direction: column; gap: 12px; }
.tu__vorrat small { font-size: 16px; line-height: 1.35; color: var(--aufg-text-leise); }
.tu__leer { display: grid; place-items: center; width: 190px; max-width: 100%; height: 88px; padding: 6px; box-sizing: border-box; border: 2px dashed var(--aufg-gold-rand); border-bottom: 0; border-radius: 8px 8px 0 0; font-size: 17px; font-weight: 600; text-align: center; color: var(--aufg-text-leise); }
.tu__klotz { display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 10px; border: 1.5px solid var(--aufg-gold-rand); border-radius: 10px; color: var(--farbe-kopf); font: inherit; font-size: 17px; cursor: pointer; }
.tu__klotz:disabled { cursor: default; opacity: 0.6; }
.tu__klotz--unten, .tu__stein--unten { background: var(--st-einmal); color: var(--aufg-frage-text); }
.tu__klotz--oben, .tu__stein--oben { background: var(--st-jedes); }
.tu__ware { width: 36px; height: 36px; }
.tu__platz { display: flex; flex-direction: column-reverse; align-items: center; border-bottom: 6px solid var(--st-einmal); }
.tu__stein { flex: none; width: 190px; max-width: 100%; padding: 0; box-sizing: border-box; border: 1.5px solid var(--aufg-gold-rand); border-radius: 6px; color: var(--farbe-kopf); font: inherit; font-size: 16px; font-weight: 800; line-height: 1; cursor: pointer; }
.tu__stein--unten { color: var(--aufg-frage-text); }
.tu__stein:disabled { cursor: default; }
.tu-fall-enter-active { transition: transform 0.35s cubic-bezier(0.4, 0, 0.7, 1), opacity 0.15s; }
.tu-fall-enter-from { transform: translateY(-70px); opacity: 0; }
@media (max-width: 760px) { .tu__bild { grid-template-columns: 104px minmax(0, 1fr); gap: 10px; } .tu__stein { width: 100%; font-size: 14px; } .tu__klotz { font-size: 15px; padding: 8px 4px; } .tu__vorrat small { font-size: 14px; } .tu__leer { width: 100%; font-size: 16px; } }
@media (prefers-reduced-motion: reduce) { .tu-fall-enter-active { transition: none; } }
</style>
