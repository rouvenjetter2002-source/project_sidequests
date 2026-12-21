<script setup lang="ts">
/* Station «Genau bezahlen» (Lektion «Terme im Alltag»): Das Kind legt Noten und Münzen hin, auch als Rückgeld.
   Es sieht, wie viel schon daliegt; den richtigen Betrag rechnet es selbst aus. */
import { computed, ref } from 'vue'
import type { Bezahlen } from '../../api/lernenL1'
import { standMelden, type StandDaten } from '../../composables/stationStand'
import StationFortschritt from './StationFortschritt.vue'
import WareBild from './WareBild.vue'
import { useAufgabenFolge } from './aufgabenFolge'
import { useEinstieg } from './einstieg'

const props = defineProps<{ daten: Bezahlen; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const aufgaben = props.daten.kaeufe
const liegt = ref<number[]>([])
const f = useAufgabenFolge({
  start: props.start, anzahl: aufgaben.length, versuche: () => 2, hinweise: (i) => aufgaben[i]?.hinweise ?? [],
  fertig: (ok, h) => emit('fertig', ok, h), naechste: () => { liegt.value = [] },
})
const { rede, nr, ausgang, tipp, hinweisNr, hinweisText, wackeln, alleFertig } = f
const { saetze, sichtbar, weiterSatz } = useEinstieg(() => props.daten.rede, rede)
if (!props.start || ausgang.value[nr.value] === 'offen') liegt.value = f.z('liegt', [])
const jetzt = computed(() => aufgaben[Math.min(nr.value, aufgaben.length - 1)])
const summe = computed(() => liegt.value.reduce((a, b) => a + b, 0))
const offen = computed(() => rede.value >= 2 && !alleFertig.value && ausgang.value[nr.value] === 'offen')
/** So wenige Stücke wie möglich: immer das grösste, das noch passt */
function wenigste(betrag: number): number[] {
  const l: number[] = []
  for (const g of [...props.daten.geld].sort((a, b) => b - a)) while (betrag >= g) { l.push(g); betrag -= g }
  return l
}
function lege(g: number) { if (offen.value && liegt.value.length < 14) { liegt.value = [...liegt.value, g].sort((a, b) => b - a); tipp.value = '' } }
function nimm(i: number) { if (offen.value) { liegt.value = liegt.value.filter((_, k) => k !== i); tipp.value = '' } }
function pruefen() {
  if (!offen.value || !liegt.value.length) return
  const a = jetzt.value
  const loesen = () => { liegt.value = wenigste(a.soll) }
  if (summe.value !== a.soll) f.falsch(`Das ist zu ${summe.value < a.soll ? 'wenig' : 'viel'}. ${a.tipp}`, loesen)
  else if (a.wenige && liegt.value.length > wenigste(a.soll).length) f.falsch('Der Betrag stimmt. Es geht aber mit weniger Noten und Münzen.', loesen)
  else f.richtig()
}
standMelden(() => ({ ...f.stand(), liegt: liegt.value }), (s) => emit('stand', s))
/** Für die Lehrperson: legt den richtigen Betrag hin (Prüfen drückt sie selbst) */
function richtigEinsetzen() { if (rede.value < 2) rede.value = 2; if (!alleFertig.value && ausgang.value[nr.value] === 'offen') liegt.value = wenigste(jetzt.value.soll) }
defineExpose({ richtigEinsetzen })
</script>

<template>
  <div class="st bz">
    <div class="st-rede" aria-live="polite">
      <p v-for="(t, k) in saetze" :key="k" :class="{ 'st-spaeter': !sichtbar(k) }">{{ t }}</p>
    </div>

    <section class="st-bild bz__stand" :aria-label="daten.bildText">
      <div class="bz__kauf">
        <span class="bz__ware"><WareBild :bild="daten.ware.bild" /></span>
        <b>{{ jetzt.anzahl }} {{ daten.ware.viele }}</b>
        <span class="bz__schild">{{ daten.ware.preis }} Franken pro Stück</span>
        <span v-if="jetzt.note" class="bz__note">Bezahlt mit {{ jetzt.note }} Franken</span>
      </div>
      <div class="bz__brett" :class="{ 'st-wackel': wackeln }">
        <TransitionGroup name="bz-geld" tag="div" class="bz__liegt" aria-label="Hingelegtes Geld">
          <button v-for="(g, i) in liegt" :key="`${g}-${liegt.slice(0, i).filter((x) => x === g).length}`" type="button" class="bz__geld" :class="g >= 10 ? 'bz__geld--note' : 'bz__geld--muenze'" :disabled="!offen" :aria-label="`${g} Franken wegnehmen`" @click="nimm(i)">{{ g }}</button>
        </TransitionGroup>
        <p class="bz__summe" aria-live="polite">{{ jetzt.note ? 'Rückgeld' : 'Hingelegt' }}: <b>{{ summe }} Franken</b></p>
      </div>
    </section>
    <button v-if="rede < 2" type="button" class="st-knopf" @click="weiterSatz">Weiter</button>

    <template v-else>
      <section v-for="(a, i) in aufgaben" v-show="i <= nr" :key="i" class="st-aufgabe" :class="{ 'st-aufgabe--aktiv': i === nr, 'st-aufgabe--fertig': i !== nr, 'st-aufgabe--loesung': ausgang[i] === 'loesung' }">
        <p v-if="i === nr" class="st-auftrag st-auftrag--karte">{{ i === 0 ? daten.auftrag : a.text }}</p>
        <p v-if="ausgang[i] !== 'offen'" class="st-satz">{{ a.danach }}</p>
        <template v-else-if="i === nr">
          <p v-if="i === 0" class="st-satz">{{ a.text }}</p>
          <div class="bz__beutel" role="group" aria-label="Geldbeutel">
            <button v-for="g in daten.geld" :key="g" type="button" class="bz__geld" :class="g >= 10 ? 'bz__geld--note' : 'bz__geld--muenze'" :aria-label="`${g} Franken hinlegen`" @click="lege(g)">{{ g }}</button>
          </div>
          <div class="st-knoepfe">
            <button type="button" class="st-knopf" :disabled="!liegt.length" @click="pruefen">Prüfen</button>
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
.bz__stand { display: flex; flex-direction: column; gap: 14px; }
.bz__kauf { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 8px 14px; font-size: 21px; }
.bz__ware { width: 48px; height: 48px; }
.bz__schild { padding: 6px 12px; border-radius: 8px; background: var(--aufg-gold-1); color: var(--farbe-kopf); font-size: 17px; font-weight: 800; }
.bz__note { font-size: 17px; font-weight: 700; color: var(--aufg-gold-text); }
.bz__brett { display: flex; flex-direction: column; border-radius: 14px; border: 2px solid var(--aufg-chip-rand); background: var(--aufg-chip-flaeche); }
.bz__liegt { display: flex; flex-wrap: wrap; align-items: center; align-content: center; justify-content: center; gap: 10px; min-height: 132px; padding: 12px; box-sizing: border-box; }
.bz__summe { margin: 0; padding: 8px; text-align: center; font-size: 18px; font-weight: 600; border-top: 1px solid var(--aufg-chip-rand); }
.bz__beutel { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
.bz__geld { flex: none; border: 2px solid var(--farbe-kopf); color: var(--farbe-kopf); font: inherit; font-size: 20px; font-weight: 800; cursor: pointer; }
.bz__geld:disabled { cursor: default; }
.bz__geld--note { width: 88px; height: 46px; border-radius: 6px; background: var(--aufg-antwort-a-1); box-shadow: inset 0 0 0 3px var(--aufg-antwort-a-2); }
.bz__geld--muenze { width: 50px; height: 50px; padding: 0; border-radius: 50%; background: var(--farbe-text); box-shadow: inset 0 0 0 3px var(--aufg-text-klein); }
.bz-geld-enter-active { transition: transform 0.3s ease-out, opacity 0.2s; }
.bz-geld-enter-from { transform: translateY(46px); opacity: 0; }
@media (max-width: 760px) { .bz__geld--note { width: 68px; height: 44px; } .bz__geld--muenze { width: 46px; height: 46px; } .bz__kauf { font-size: 19px; } }
@media (prefers-reduced-motion: reduce) { .bz-geld-enter-active { transition: none; } }
</style>
