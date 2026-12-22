<script setup lang="ts">
/* Station «Fehler auf dem Zettel» (Lektion «Terme im Alltag»): Das Kind schreibt den Term, prüft damit die Zeilen, tippt die falsche an, verbessert sie und findet heraus, wie der Fehler passiert ist.
   Auf schwer schreibt es zum Schluss einen eigenen Satz (keine Note). */
import { computed, ref } from 'vue'
import type { ZettelFehler } from '../../api/lernenL1'
import { standMelden, type StandDaten } from '../../composables/stationStand'
import StationFortschritt from './StationFortschritt.vue'
import WareBild from './WareBild.vue'
import { termGleich } from '../../api/termPruefen'
import { termTipp } from './termTipp'
import { useAufgabenFolge } from './aufgabenFolge'
import { useEinstieg } from './einstieg'

const props = defineProps<{ daten: ZettelFehler; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const d = props.daten
const freiAufgabe = d.frei ? [{ text: d.frei.aufgabe, tipp: '', hinweise: [] as string[], danach: '' }] : []
const aufgaben = [d.term, d.finden, d.frage, d.grund, ...freiAufgabe]
const f = useAufgabenFolge({ start: props.start, anzahl: aufgaben.length, versuche: () => 2, hinweise: (i) => aufgaben[i]?.hinweise ?? [], fertig: (ok, h) => emit('fertig', ok, h) })
const { rede, nr, ausgang, tipp, hinweisNr, hinweisText, wackeln, alleFertig } = f
const { saetze, sichtbar, weiterSatz } = useEinstieg(() => d.rede, rede)
const zeile = ref<number | null>(f.z<number | null>('zeile', null))
const term = ref(f.z('term', ''))
const zahl = ref(f.z('zahl', ''))
const grund = ref<number | null>(f.z<number | null>('grund', null))
const satz = ref(f.z('satz', ''))
const muster = ref(f.z('muster', false))
const kannTippen = computed(() => rede.value >= 2 && nr.value === 1 && ausgang.value[1] === 'offen')
const gefunden = computed(() => ausgang.value[1] !== 'offen')
const verbessert = computed(() => ausgang.value[2] !== 'offen')
const soll = d.frage.felder[0].richtig
const kannPruefen = computed(() => [term.value.trim() !== '', zeile.value !== null, zahl.value !== '', grund.value !== null][nr.value] ?? false)
function eintippen(e: Event) { const el = e.target as HTMLInputElement; el.value = el.value.replace(/\D/g, '').slice(0, 4); zahl.value = el.value; tipp.value = '' }
function loesen() { if (nr.value === 0) term.value = d.term.richtig; else if (nr.value === 1) zeile.value = d.falsch; else if (nr.value === 2) zahl.value = String(soll); else if (nr.value === 3) grund.value = d.grund.richtig }
function pruefen() {
  if (!kannPruefen.value || ausgang.value[nr.value] !== 'offen') return
  const ok = [termGleich(term.value, d.term.richtig), zeile.value === d.falsch, zahl.value === String(soll), grund.value === d.grund.richtig][nr.value]
  if (ok) f.richtig()
  else f.falsch(nr.value === 0 ? termTipp(term.value, d.term.tipp) : aufgaben[nr.value].tipp, loesen)
}
standMelden(() => ({ ...f.stand(), term: term.value, zeile: zeile.value, zahl: zahl.value, grund: grund.value, satz: satz.value, muster: muster.value }), (s) => emit('stand', s))
/** Für die Lehrperson: trägt den Term ein, wählt die Zeile, die Zahl oder den Grund richtig aus (Prüfen drückt sie selbst) */
function richtigEinsetzen() {
  if (rede.value < 2) rede.value = 2
  if (alleFertig.value || ausgang.value[nr.value] !== 'offen') return
  if (nr.value < 4) loesen()
  else { satz.value = d.frei?.muster ?? ''; muster.value = true }
}
defineExpose({ richtigEinsetzen })
</script>

<template>
  <div class="st zf">
    <div class="st-rede" aria-live="polite">
      <p v-for="(t, k) in saetze" :key="k" :class="{ 'st-spaeter': !sichtbar(k) }">{{ t }}</p>
    </div>

    <section class="st-bild zf__bild" :aria-label="daten.bildText">
      <div class="zf__ware"><span class="zf__warenbild"><WareBild :bild="daten.ware.bild" /></span><b>{{ daten.ware.preis }} Franken pro Stück</b><b v-if="ausgang[0] !== 'offen'" class="zf__term">Term: {{ daten.term.richtig }}</b></div>
      <div class="zf__zettel">
        <b class="zf__kopf">Kassenzettel</b>
        <button v-for="(z, i) in daten.zeilen" :key="i" type="button" class="zf__posten" :class="{ 'zf__posten--an': zeile === i && !gefunden, 'zf__posten--fehler': gefunden && i === daten.falsch, 'zf__posten--gut': verbessert && i === daten.falsch, 'st-wackel': wackeln && nr === 1 && zeile === i }" :disabled="!kannTippen" @click="zeile = i; tipp = ''">
          <span>{{ z.anzahl }} {{ daten.ware.viele }}</span>
          <span><span :class="{ 'zf__durch': verbessert && i === daten.falsch }">{{ z.preis }}</span><b v-if="verbessert && i === daten.falsch" class="zf__neu"> {{ soll }}</b></span>
        </button>
        <small>Preise in Franken</small>
      </div>
    </section>
    <button v-if="rede < 2" type="button" class="st-knopf" @click="weiterSatz">Weiter</button>

    <template v-else>
      <section v-for="(a, i) in aufgaben" v-show="i <= nr" :key="i" class="st-aufgabe" :class="{ 'st-aufgabe--aktiv': i === nr, 'st-aufgabe--fertig': i !== nr, 'st-aufgabe--loesung': ausgang[i] === 'loesung' }">
        <p v-if="i === nr" class="st-auftrag st-auftrag--karte">{{ i === 0 ? daten.auftrag : i === 4 ? 'Schreibe einen eigenen Satz.' : a.text }}</p>
        <template v-if="i === 4 && daten.frei">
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
          <p v-if="i === 0" class="st-satz">Preis in Franken: <input v-model="term" class="st-eingabe st-eingabe--breit" :class="{ 'st-eingabe--falsch': wackeln }" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="8" aria-label="Term" @input="tipp = ''" @keydown.enter.prevent="pruefen" /></p>
          <p v-if="i === 2" class="st-satz">{{ daten.frage.felder[0].vor }}<input class="st-eingabe" :class="{ 'st-eingabe--falsch': wackeln }" type="text" inputmode="numeric" autocomplete="off" aria-label="Richtiger Preis" :value="zahl" @input="eintippen" @keydown.enter.prevent="pruefen" />{{ daten.frage.nach }}</p>
          <div v-if="i === 3" class="zf__gruende" role="radiogroup">
            <button v-for="(g, k) in daten.grund.antworten" :key="k" type="button" class="zf__grund" :class="{ 'zf__grund--an': grund === k }" role="radio" :aria-checked="grund === k" @click="grund = k; tipp = ''">{{ g }}</button>
          </div>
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
.zf__bild { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 16px 44px; }
.zf__ware { display: flex; flex-direction: column; align-items: center; gap: 8px; font-size: 18px; }
.zf__term { color: var(--aufg-gold-1); font-size: 22px; }
.zf__warenbild { width: 84px; height: 84px; }
.zf__zettel { display: flex; flex-direction: column; gap: 2px; width: 300px; max-width: 100%; padding: 14px 10px; box-sizing: border-box; border: 1px solid var(--aufg-chip-rand); border-radius: var(--radius); background: var(--st-tafel); color: var(--aufg-frage-text); }
.zf__kopf { color: var(--aufg-gold-text); margin-bottom: 4px; padding-bottom: 6px; text-align: center; border-bottom: 2px dashed var(--aufg-chip-rand); }
.zf__posten { display: flex; justify-content: space-between; padding: 9px 10px; border: 2px solid transparent; border-radius: 8px; background: none; color: inherit; font: inherit; font-size: 18px; font-weight: 700; font-variant-numeric: tabular-nums; }
.zf__posten:not(:disabled) { cursor: pointer; }
.zf__posten--an { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
.zf__posten--fehler { border-color: var(--aufg-falsch-rand); }
.zf__posten--gut { border-color: var(--aufg-richtig-kante, var(--aufg-richtig)); }
.zf__durch { text-decoration: line-through; }
.zf__neu { display: inline-block; margin-left: 8px; animation: zf-neu 0.4s ease-out; }
.zf__zettel small { padding: 4px 10px 0; font-size: 14px; color: var(--aufg-text-leise); }
.zf__gruende { display: flex; flex-direction: column; gap: 8px; }
.zf__grund { padding: 12px 16px; border-radius: 12px; border: 2px solid var(--aufg-gold-rand); background: var(--aufg-faerbe-leer); color: var(--aufg-frage-text); font: inherit; font-size: 18px; font-weight: 600; text-align: left; cursor: pointer; }
.zf__grund--an { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
@keyframes zf-neu { from { opacity: 0; transform: translateY(-14px); } }
@media (max-width: 760px) { .zf__ware { flex-direction: row; flex-wrap: wrap; justify-content: center; } .zf__warenbild { width: 48px; height: 48px; } .zf__grund { font-size: 17px; } }
@media (prefers-reduced-motion: reduce) { .zf__neu { animation: none; } }
</style>
