<script setup lang="ts">
/* Station «Dein eigenes Angebot» (Lektion «Terme im Alltag», Schritt 2): Zu einem Term ein Preisschild schreiben (Ware und Grundpreis frei wählbar),
   ausrechnen, was eine Kundin zahlt, und zum Schluss ein ganz eigenes Angebot erfinden und als Term schreiben. */
import { computed, ref } from 'vue'
import type { Angebot } from '../../api/lernenL1'
import { termGleich } from '../../api/termPruefen'
import { standMelden, type StandDaten } from '../../composables/stationStand'
import StationFortschritt from './StationFortschritt.vue'
import WareBild from './WareBild.vue'
import { useAufgabenFolge } from './aufgabenFolge'
import { useEinstieg } from './einstieg'

const props = defineProps<{ daten: Angebot; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const d = props.daten
const aufgaben = [d.schild, d.kunde, d.eigenes]
const f = useAufgabenFolge({ start: props.start, anzahl: aufgaben.length, versuche: () => 2, hinweise: (i) => aufgaben[i]?.hinweise ?? [], fertig: (ok, h) => emit('fertig', ok, h), naechste: () => naechste() })
const { rede, nr, ausgang, tipp, hinweisNr, hinweisText, wackeln, alleFertig } = f
const { saetze, sichtbar, weiterSatz } = useEinstieg(() => d.rede, rede)
const offen = computed(() => rede.value >= 2 && !alleFertig.value && ausgang.value[nr.value] === 'offen')
const ware = ref(f.z('ware', 0))
const grundName = ref(f.z('grundName', 0))
const preis = ref(f.z('preis', ''))
const grund = ref(f.z('grund', ''))
const zahl = ref(f.z('zahl', ''))
const term = ref(f.z('term', ''))
const w = computed(() => d.waren[ware.value])
const schreibt = computed(() => offen.value && nr.value !== 1)
function naechste() { if (nr.value === 2) { preis.value = ''; grund.value = '' } }
function ziffern(e: Event, max: number): string { const el = e.target as HTMLInputElement; el.value = el.value.replace(/\D/g, '').slice(0, max); tipp.value = ''; return el.value }
const zahlen = computed(() => ({ p: Number(preis.value), g: Number(grund.value) }))
const eigenerTerm = computed(() => `${zahlen.value.p}n+${zahlen.value.g}`)
const kannPruefen = computed(() => offen.value && (nr.value === 1 ? zahl.value !== '' : preis.value !== '' && grund.value !== '' && (nr.value === 0 || term.value.trim() !== '')))
function loesen() {
  if (nr.value === 0) { preis.value = String(d.preis); grund.value = String(d.grund) }
  else if (nr.value === 1) zahl.value = String(d.kunde.felder[0].richtig)
  else { if (zahlen.value.p < 2) preis.value = '6'; if (zahlen.value.g < 1) grund.value = '9'; term.value = eigenerTerm.value }
}
function pruefen() {
  if (!kannPruefen.value) return
  const { p, g } = zahlen.value
  if (nr.value === 0) {
    if (p === d.preis && g === d.grund) f.richtig()
    else f.falsch(p === d.grund && g === d.preis ? 'Die beiden Zahlen sind vertauscht. Welche gehört zu jedem einzelnen Stück?' : d.schild.tipp, loesen)
  } else if (nr.value === 1) { if (zahl.value === String(d.kunde.felder[0].richtig)) f.richtig(); else f.falsch(d.kunde.tipp, loesen) }
  /* Eigene Preise: 1 oder 0 Franken geben keinen richtigen Term zum Üben. Das zählt nicht als Fehler. */
  else if (p < 2 || g < 1) tipp.value = 'Wähle mindestens 2 Franken pro Stück und mindestens 1 Franken Grundpreis.'
  else if (termGleich(term.value, eigenerTerm.value)) f.richtig()
  else f.falsch(d.eigenes.tipp, loesen)
}
standMelden(() => ({ ...f.stand(), ware: ware.value, grundName: grundName.value, preis: preis.value, grund: grund.value, zahl: zahl.value, term: term.value }), (s) => emit('stand', s))
/** Für die Lehrperson: füllt das Schild oder die Zahl aus (Prüfen drückt sie selbst) */
function richtigEinsetzen() { if (rede.value < 2) rede.value = 2; if (offen.value) loesen() }
defineExpose({ richtigEinsetzen })
</script>

<template>
  <div class="st an">
    <div class="st-rede" aria-live="polite">
      <p v-for="(t, k) in saetze" :key="k" :class="{ 'st-spaeter': !sichtbar(k) }">{{ t }}</p>
    </div>

    <section class="st-bild an__bild" :aria-label="daten.bildText">
      <p class="an__term"><template v-if="nr < 2">Term: <b>{{ daten.preis }}n+{{ daten.grund }}</b></template><template v-else>Dein eigenes Angebot</template></p>
      <div class="an__schild">
        <span class="an__ware"><WareBild :bild="w.bild" /></span>
        <b class="an__titel">{{ w.viele }}</b>
        <p>1 {{ w.eins }}: <b>{{ preis || '?' }} Franken</b></p>
        <p>{{ daten.gruende[grundName] }}, nur einmal: <b>{{ grund || '?' }} Franken</b></p>
      </div>
    </section>
    <button v-if="rede < 2" type="button" class="st-knopf" @click="weiterSatz">Weiter</button>

    <template v-else>
      <section v-for="(a, i) in aufgaben" v-show="i <= nr" :key="i" class="st-aufgabe" :class="{ 'st-aufgabe--aktiv': i === nr, 'st-aufgabe--fertig': i !== nr, 'st-aufgabe--loesung': ausgang[i] === 'loesung' }">
        <p v-if="i === nr" class="st-auftrag st-auftrag--karte">{{ i === 0 ? daten.auftrag : a.text }}</p>
        <p v-if="ausgang[i] !== 'offen'" class="st-satz">{{ i === 2 ? `Dein Angebot: ${w.viele}, Term ${eigenerTerm}. 10 Stück kosten ${10 * zahlen.p + zahlen.g} Franken.` : a.danach }}</p>
        <template v-else-if="i === nr">
          <p v-if="i === 0" class="st-satz">{{ a.text }}</p>
          <template v-if="schreibt">
            <div class="an__wahl" role="radiogroup" aria-label="Was verkaufst du?">
              <button v-for="(x, k) in daten.waren" :key="k" type="button" class="an__ding" :class="{ 'an__ding--an': ware === k }" role="radio" :aria-checked="ware === k" :aria-label="x.viele" @click="ware = k"><WareBild :bild="x.bild" /></button>
            </div>
            <div class="an__wahl" role="radiogroup" aria-label="Wofür ist der Grundpreis?">
              <button v-for="(x, k) in daten.gruende" :key="k" type="button" class="an__ding an__ding--text" :class="{ 'an__ding--an': grundName === k }" role="radio" :aria-checked="grundName === k" @click="grundName = k">{{ x }}</button>
            </div>
            <div class="an__felder">
              <label>Preis für 1 {{ w.eins }} <input class="st-eingabe" :class="{ 'st-eingabe--falsch': wackeln }" type="text" inputmode="numeric" autocomplete="off" :value="preis" @input="preis = ziffern($event, 2)" /></label>
              <label>{{ daten.gruende[grundName] }} (nur einmal) <input class="st-eingabe" :class="{ 'st-eingabe--falsch': wackeln }" type="text" inputmode="numeric" autocomplete="off" :value="grund" @input="grund = ziffern($event, 2)" /></label>
              <label v-if="i === 2">Dein Term <input v-model="term" class="st-eingabe st-eingabe--breit" :class="{ 'st-eingabe--falsch': wackeln }" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="10" @input="tipp = ''" @keydown.enter.prevent="pruefen" /></label>
            </div>
          </template>
          <p v-else class="st-satz">{{ daten.kunde.felder[0].vor }}<input class="st-eingabe" :class="{ 'st-eingabe--falsch': wackeln }" type="text" inputmode="numeric" autocomplete="off" aria-label="Preis in Franken" :value="zahl" @input="zahl = ziffern($event, 4)" @keydown.enter.prevent="pruefen" />{{ daten.kunde.nach }}</p>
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
.an__bild { display: flex; flex-direction: column; align-items: center; gap: 14px; }
.an__term { margin: 0; font-size: 20px; font-weight: 700; }
.an__term b { font-size: 30px; color: var(--aufg-gold-1); }
.an__schild { display: flex; flex-direction: column; align-items: center; gap: 4px; width: 340px; max-width: 100%; padding: 16px; box-sizing: border-box; border-radius: 12px; background: var(--st-tafel); color: var(--aufg-frage-text); border: 2px solid var(--aufg-gold-rand); }
.an__schild p { margin: 0; font-size: 18px; text-align: center; }
.an__ware { width: 60px; height: 60px; }
.an__titel { font-size: 24px; }
.an__schild p b { white-space: nowrap; color: var(--aufg-gold-text); }
.an__wahl { display: flex; flex-wrap: wrap; gap: 8px; }
.an__ding { width: 54px; height: 54px; padding: 6px; border-radius: 10px; border: 2px solid var(--aufg-gold-rand); background: var(--aufg-chip-flaeche); color: var(--aufg-frage-text); font: inherit; font-size: 16px; font-weight: 700; cursor: pointer; }
.an__ding--text { width: auto; height: 46px; padding: 0 14px; }
.an__ding--an { border-color: var(--aufg-gold-1); background: var(--aufg-karte); }
.an__felder { display: flex; flex-direction: column; gap: 8px; }
.an__felder label { display: flex; align-items: center; justify-content: space-between; max-width: 420px; gap: 10px; font-size: 18px; font-weight: 600; }
@media (max-width: 760px) { .an__ding:not(.an__ding--text) { width: 48px; height: 48px; } .an__ding--text { padding: 0 10px; font-size: 15px; } .an__felder label { font-size: 16px; } .an__schild p { font-size: 16px; } }
</style>
