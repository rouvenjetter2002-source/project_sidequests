<script setup lang="ts">
/* Station «Wo kippt es?» (Lektion «Terme im Alltag», Schritt 4): Zwei Preisbalken wachsen mit der Anzahl. Das Kind sucht die Anzahl,
   bei der beide gleich lang sind, rechnet nach und findet, ab wann der andere Stand günstiger ist. Zum Schluss ohne Balken. */
import { computed, ref } from 'vue'
import type { Kipppunkt, Tarif } from '../../api/lernenL1'
import { standMelden, type StandDaten } from '../../composables/stationStand'
import StationFortschritt from './StationFortschritt.vue'
import { useAufgabenFolge } from './aufgabenFolge'
import { useEinstieg } from './einstieg'

const props = defineProps<{ daten: Kipppunkt; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const d = props.daten
const aufgaben = [d.finden, d.preis, d.ab, d.neu]
const f = useAufgabenFolge({ start: props.start, anzahl: aufgaben.length, versuche: () => 2, hinweise: (i) => aufgaben[i]?.hinweise ?? [], fertig: (ok, h) => emit('fertig', ok, h), naechste: () => { zahl.value = '' } })
const { rede, nr, ausgang, tipp, hinweisNr, hinweisText, wackeln, alleFertig } = f
const { saetze, sichtbar, weiterSatz } = useEinstieg(() => d.rede, rede)
const offen = computed(() => rede.value >= 2 && !alleFertig.value && ausgang.value[nr.value] === 'offen')
function ziffern(e: Event): string { const el = e.target as HTMLInputElement; el.value = el.value.replace(/\D/g, '').slice(0, 4); tipp.value = ''; return el.value }
const tarifTerm = (t: Tarif) => `${t.preis}n${t.grund ? `+${t.grund}` : ''}`
const kostet = (t: Tarif, n: number) => t.preis * n + t.grund
const n = ref(f.z('n', 1))
const zahl = ref(f.z('zahl', ''))
const staende = computed(() => (nr.value >= 3 ? d.neu.staende : d.staende))
/** Der längste Balken passt genau ins Bild */
const proFranken = 100 / Math.max(...d.staende.map((t) => kostet(t, d.bis)))
const zeigtPreis = computed(() => ausgang.value[1] !== 'offen')
const kannPruefen = computed(() => offen.value && (nr.value === 0 || zahl.value !== ''))
const frage = computed(() => [d.preis, d.ab, d.neu][Math.max(0, Math.min(nr.value, 3) - 1)])
const stelle = (k: number) => { if (offen.value && nr.value === 0) { n.value = Math.max(1, Math.min(d.bis, k)); tipp.value = '' } }
function loesen() { if (nr.value === 0) n.value = d.gleich; else zahl.value = String(frage.value.felder[0].richtig) }
function pruefen() {
  if (!kannPruefen.value) return
  if (nr.value > 0) { if (zahl.value === String(frage.value.felder[0].richtig)) f.richtig(); else f.falsch(aufgaben[nr.value].tipp, loesen); return }
  if (n.value === d.gleich) { f.richtig(); return }
  const laenger = kostet(d.staende[0], n.value) > kostet(d.staende[1], n.value) ? 0 : 1
  f.falsch(`Bei n = ${n.value} ist der Balken von ${d.staende[laenger].name} noch länger. ${d.finden.tipp}`, loesen)
}
standMelden(() => ({ ...f.stand(), n: n.value, zahl: zahl.value }), (s) => emit('stand', s))
/** Für die Lehrperson: setzt die richtige Antwort ein (Prüfen drückt sie selbst) */
function richtigEinsetzen() { if (rede.value < 2) rede.value = 2; if (offen.value) loesen() }
defineExpose({ richtigEinsetzen })
</script>

<template>
  <div class="st kp">
    <div class="st-rede" aria-live="polite">
      <p v-for="(t, k) in saetze" :key="k" :class="{ 'st-spaeter': !sichtbar(k) }">{{ t }}</p>
    </div>

    <section class="st-bild kp__bild" :aria-label="daten.bildText">
      <template v-if="nr < 3">
        <div v-for="(t, k) in staende" :key="k" class="kp__reihe">
          <span class="kp__name"><b>{{ t.name }}</b>{{ tarifTerm(t) }}</span>
          <div class="kp__bahn">
            <span v-if="t.grund" class="kp__teil kp__teil--grund" :style="{ width: `${t.grund * proFranken}%` }" />
            <span v-for="i in daten.bis" :key="i" class="kp__teil" :class="{ 'kp__teil--weg': i > n }" :style="{ width: i <= n ? `${t.preis * proFranken}%` : '0%' }" />
          </div>
          <span class="kp__preis">{{ zeigtPreis ? `${kostet(t, n)} Fr.` : '? Fr.' }}</span>
        </div>
        <p class="kp__zeichen"><i class="kp__farbe kp__farbe--grund" />Grundpreis <i class="kp__farbe" />ein Stück</p>
        <div class="kp__steller">
          <button type="button" class="kp__schritt" aria-label="Ein Stück weniger" :disabled="!offen || nr > 0 || n <= 1" @click="stelle(n - 1)">−</button>
          <input class="kp__regler" type="range" min="1" :max="daten.bis" step="1" :value="n" :disabled="!offen || nr > 0" aria-label="Anzahl n" @input="(e) => stelle(Number((e.target as HTMLInputElement).value))" />
          <button type="button" class="kp__schritt" aria-label="Ein Stück mehr" :disabled="!offen || nr > 0 || n >= daten.bis" @click="stelle(n + 1)">+</button>
          <b>n = {{ n }}</b>
        </div>
      </template>
      <div v-else class="kp__neu"><span v-for="t in staende" :key="t.name" class="kp__schild"><small>{{ t.name }}</small>{{ tarifTerm(t) }}</span></div>
    </section>
    <button v-if="rede < 2" type="button" class="st-knopf" @click="weiterSatz">Weiter</button>

    <template v-else>
      <section v-for="(a, i) in aufgaben" v-show="i <= nr" :key="i" class="st-aufgabe" :class="{ 'st-aufgabe--aktiv': i === nr, 'st-aufgabe--fertig': i !== nr, 'st-aufgabe--loesung': ausgang[i] === 'loesung' }">
        <p v-if="i === nr" class="st-auftrag st-auftrag--karte">{{ i === 0 ? daten.auftrag : a.text }}</p>
        <p v-if="ausgang[i] !== 'offen'" class="st-satz">{{ a.danach }}</p>
        <template v-else-if="i === nr">
          <p v-if="i === 0" class="st-satz">{{ a.text }}</p>
          <p v-else class="st-satz">{{ frage.felder[0].vor }}<input class="st-eingabe" :class="{ 'st-eingabe--falsch': wackeln }" type="text" inputmode="numeric" autocomplete="off" aria-label="Zahl eintippen" :value="zahl" @input="zahl = ziffern($event)" @keydown.enter.prevent="pruefen" />{{ frage.nach }}</p>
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
.kp__bild { display: flex; flex-direction: column; justify-content: center; gap: 14px; min-height: 230px; box-sizing: border-box; }
.kp__reihe { display: grid; grid-template-columns: 96px 1fr 72px; align-items: center; gap: 12px; font-size: 18px; font-weight: 700; }
.kp__name { display: flex; flex-direction: column; line-height: 1.25; color: var(--aufg-gold-text); }
.kp__name b { color: var(--aufg-frage-text); }
.kp__bahn { display: flex; height: 44px; overflow: hidden; border-radius: 8px; background: var(--aufg-chip-flaeche); box-shadow: inset 0 0 0 1px var(--aufg-chip-rand); }
.kp__teil { flex: none; height: 100%; box-sizing: border-box; border-right: 2px solid transparent; background-clip: padding-box !important; border-radius: 6px; background: var(--st-jedes); transition: width 0.25s ease-out; }
.kp__teil--weg { border-right-width: 0; }
.kp__teil--grund { background: var(--st-einmal); }
.kp__preis { text-align: right; white-space: nowrap; }
.kp__zeichen { margin: 0; font-size: 16px; font-weight: 600; text-align: center; }
.kp__farbe { display: inline-block; width: 16px; height: 16px; margin: 0 6px 0 12px; border-radius: 4px; vertical-align: -2px; background: var(--st-jedes); }
.kp__farbe--grund { background: var(--st-einmal); }
.kp__steller { display: flex; align-items: center; justify-content: center; gap: 12px; font-size: 22px; }
.kp__steller b { min-width: 80px; }
.kp__regler { flex: 1 1 0; width: 0; min-width: 0; max-width: 380px; height: 40px; accent-color: var(--aufg-gold-1); cursor: pointer; touch-action: pan-y; }
.kp__schritt { flex: none; width: 46px; height: 46px; border: 2px solid var(--aufg-gold-1); border-radius: 12px; background: var(--aufg-chip-flaeche); color: var(--aufg-frage-text); font: inherit; font-weight: 800; line-height: 1; cursor: pointer; }
.kp__schritt:disabled { opacity: 0.4; cursor: default; }
.kp__neu { display: flex; justify-content: center; gap: 28px; }
.kp__schild { display: flex; flex-direction: column; align-items: center; min-width: 110px; padding: 10px 14px; border: 2px solid var(--aufg-gold-rand); border-radius: 10px; background: var(--st-tafel); color: var(--aufg-frage-text); font-size: 26px; font-weight: 800; }
.kp__schild small { font-size: 16px; color: var(--aufg-text-leise); }
@media (max-width: 760px) {
  .kp__reihe { grid-template-columns: 1fr auto; gap: 4px 10px; font-size: 17px; }
  .kp__name { flex-direction: row; gap: 10px; }
  .kp__bahn { grid-column: 1 / -1; grid-row: 2; }
  .kp__steller { flex-wrap: wrap; gap: 8px; }
  .kp__steller b { flex-basis: 100%; order: -1; text-align: center; }
  .kp__neu { gap: 12px; }
}
@media (prefers-reduced-motion: reduce) { .kp__teil { transition: none; } }
</style>
