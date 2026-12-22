<script setup lang="ts">
/* Station «Gib einen Rat» (Lektion «Terme im Alltag», Schritt 4): Das Kind schreibt zu einer Situation beide Terme, findet die Anzahl,
   bei der beide gleich viel kosten, setzt einen Rat zusammen und rechnet aus, wie viel jemand spart. Auf schwer antwortet es mit einem eigenen Satz. */
import { computed, ref } from 'vue'
import type { Rat } from '../../api/lernenL1'
import { standMelden, type StandDaten } from '../../composables/stationStand'
import StationFortschritt from './StationFortschritt.vue'
import { termGleich } from '../../api/termPruefen'
import { termTipp } from './termTipp'
import { useAufgabenFolge } from './aufgabenFolge'
import { useEinstieg } from './einstieg'

const props = defineProps<{ daten: Rat; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const d = props.daten
const frei = d.frei ? [{ text: d.frei.aufgabe, tipp: '', hinweise: [] as string[], danach: '' }] : []
const aufgaben = [d.terme, d.gleichViel, d.rat, d.sparen, ...frei]
const f = useAufgabenFolge({ start: props.start, anzahl: aufgaben.length, versuche: () => 2, hinweise: (i) => aufgaben[i]?.hinweise ?? [], fertig: (ok, h) => emit('fertig', ok, h), naechste: () => { zahl.value = '' } })
const { rede, nr, ausgang, tipp, hinweisNr, hinweisText, wackeln, alleFertig } = f
const { saetze, sichtbar, weiterSatz } = useEinstieg(() => d.rede, rede)
const offen = computed(() => rede.value >= 2 && !alleFertig.value && ausgang.value[nr.value] === 'offen')
function ziffern(e: Event): string { const el = e.target as HTMLInputElement; el.value = el.value.replace(/\D/g, '').slice(0, 4); tipp.value = ''; return el.value }
const angebote = [d.einzeln, d.abo]
const richtigeTerme = [`${d.einzeln.preis}n`, `${d.abo.preis}n+${d.abo.grund}`]
const terme = ref<string[]>(f.z('terme', ['', '']))
const zahl = ref(f.z('zahl', ''))
/** Der Rat: bis … ist …, ab … ist … günstiger */
const grenzen = ref<string[]>(f.z('grenzen', ['', '']))
const wer = ref<(number | null)[]>(f.z('wer', [null, null]))
const satz = ref(f.z('satz', ''))
const muster = ref(f.z('muster', false))
const frage = computed(() => (nr.value === 1 ? d.gleichViel : d.sparen))
const kannPruefen = computed(() => offen.value && (nr.value === 0 ? terme.value.every((t) => t.trim() !== '') : nr.value === 2 ? grenzen.value.every((x) => x !== '') && wer.value.every((x) => x !== null) : zahl.value !== ''))
const setzeWer = (stelle: number, k: number) => { wer.value = wer.value.map((x, i) => (i === stelle ? k : x)); tipp.value = '' }
function loesen() {
  if (nr.value === 0) terme.value = [...richtigeTerme]
  else if (nr.value === 2) { grenzen.value = [String(d.gleich - 1), String(d.gleich + 1)]; wer.value = [0, 1] }
  else if (nr.value === 4) { satz.value = d.frei!.muster; muster.value = true }
  else zahl.value = String(frage.value.felder[0].richtig)
}
function pruefen() {
  if (!kannPruefen.value) return
  const a = aufgaben[nr.value]
  if (nr.value === 0) {
    const falsch = terme.value.findIndex((t, i) => !termGleich(t, richtigeTerme[i]))
    if (falsch < 0) f.richtig()
    else f.falsch(`Der Term bei «${angebote[falsch].name}» stimmt nicht. ${/\+/.test(terme.value[falsch]) ? a.tipp : termTipp(terme.value[falsch], a.tipp)}`, loesen)
  } else if (nr.value === 2) {
    const g = grenzen.value.map(Number)
    if (wer.value[0] !== 0 || wer.value[1] !== 1) f.falsch('Überlege zuerst: Was ist bei nur einem Mal günstiger?', loesen)
    /* «Bis 6» und «ab 6» stimmen nicht: Bei dieser Zahl kosten beide gleich viel */
    else if (g[0] === d.gleich || g[1] === d.gleich) f.falsch(`Bei ${d.gleich} kosten beide gleich viel. Dort ist also keines günstiger.`, loesen)
    else if (g[0] === d.gleich - 1 && g[1] === d.gleich + 1) f.richtig()
    else f.falsch(a.tipp, loesen)
  } else if (zahl.value === String(frage.value.felder[0].richtig)) f.richtig()
  else f.falsch(a.tipp, loesen)
}
standMelden(() => ({ ...f.stand(), terme: terme.value, zahl: zahl.value, grenzen: grenzen.value, wer: wer.value, satz: satz.value, muster: muster.value }), (s) => emit('stand', s))
/** Für die Lehrperson: setzt die richtige Antwort ein (Prüfen drückt sie selbst) */
function richtigEinsetzen() { if (rede.value < 2) rede.value = 2; if (offen.value) loesen() }
defineExpose({ richtigEinsetzen })
</script>

<template>
  <div class="st ra">
    <div class="st-rede" aria-live="polite">
      <p v-for="(t, k) in saetze" :key="k" :class="{ 'st-spaeter': !sichtbar(k) }">{{ t }}</p>
    </div>

    <section class="st-bild ra__bild" :aria-label="daten.bildText">
      <b class="ra__titel">{{ daten.situation }}</b>
      <div class="ra__karten">
        <div v-for="(t, k) in angebote" :key="k" class="ra__karte">
          <b>{{ t.name }}</b>
          <span v-if="t.grund">einmal {{ t.grund }} Franken</span>
          <span>{{ t.preis }} Franken pro Mal</span>
          <span class="ra__term">{{ ausgang[0] !== 'offen' ? richtigeTerme[k] : '?' }}</span>
        </div>
      </div>
    </section>
    <button v-if="rede < 2" type="button" class="st-knopf" @click="weiterSatz">Weiter</button>

    <template v-else>
      <section v-for="(a, i) in aufgaben" v-show="i <= nr" :key="i" class="st-aufgabe" :class="{ 'st-aufgabe--aktiv': i === nr, 'st-aufgabe--fertig': i !== nr, 'st-aufgabe--loesung': ausgang[i] === 'loesung' }">
        <p v-if="i === nr" class="st-auftrag st-auftrag--karte">{{ i === 0 ? daten.auftrag : i === 4 ? 'Schreibe eine eigene Antwort.' : a.text }}</p>
        <template v-if="i === 4 && daten.frei">
          <p class="st-satz">{{ daten.frei.aufgabe }}</p>
          <template v-if="i === nr && ausgang[i] === 'offen'">
            <textarea v-model="satz" class="st-textfeld" rows="3" maxlength="300" :disabled="muster" placeholder="Schreibe hier einen Satz." />
            <div v-if="!muster" class="st-knoepfe"><button type="button" class="st-knopf" :disabled="satz.trim().length < 12" @click="muster = true">Fertig</button></div>
            <template v-else>
              <p class="st-meldung"><b>So könnte eine Antwort lauten:</b> {{ daten.frei.muster }}</p>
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
          <template v-if="i === 0">
            <p class="st-satz">{{ a.text }}</p>
            <div class="ra__felder">
              <label v-for="(t, k) in angebote" :key="k">{{ t.name }}: <input v-model="terme[k]" class="st-eingabe st-eingabe--breit" :class="{ 'st-eingabe--falsch': wackeln }" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="10" @input="tipp = ''" @keydown.enter.prevent="pruefen" /></label>
            </div>
          </template>
          <div v-else-if="i === 2" class="ra__rat">
            <div v-for="(wort, s) in ['Bis', 'Ab']" :key="wort" class="ra__teil">
              <p class="st-satz">{{ wort }} <input class="st-eingabe" :class="{ 'st-eingabe--falsch': wackeln }" type="text" inputmode="numeric" autocomplete="off" aria-label="Anzahl" :value="grenzen[s]" @input="grenzen[s] = ziffern($event)" @keydown.enter.prevent="pruefen" /> {{ s === 0 ? daten.mehrzahl : daten.dativ }} ist günstiger:</p>
              <div class="ra__wahl" role="radiogroup"><button v-for="(t, k) in angebote" :key="k" type="button" class="ra__knopf" :class="{ 'ra__knopf--an': wer[s] === k }" role="radio" :aria-checked="wer[s] === k" @click="setzeWer(s, k)">{{ t.name }}</button></div>
            </div>
          </div>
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
.ra__bild { display: flex; flex-direction: column; align-items: center; gap: 14px; }
.ra__titel { font-size: 22px; }
.ra__karten { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; width: 100%; max-width: 560px; }
.ra__karte { display: flex; flex-direction: column; align-items: center; justify-content: flex-end; gap: 4px; min-width: 0; padding: 14px 8px; box-sizing: border-box; border: 2px solid var(--aufg-gold-rand); border-radius: 12px; background: var(--st-tafel); color: var(--aufg-frage-text); font-size: 17px; font-weight: 600; text-align: center; }
.ra__karte b { margin-bottom: auto; font-size: 20px; }
.ra__term { color: var(--aufg-gold-text); margin-top: 6px; font-size: 26px; font-weight: 800; }
.ra__felder { display: flex; flex-direction: column; gap: 10px; }
.ra__felder label { display: flex; align-items: center; justify-content: space-between; gap: 10px; max-width: 400px; font-size: 18px; font-weight: 600; }
.ra__rat { display: flex; flex-direction: column; gap: 14px; }
.ra__wahl { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 6px; }
.ra__knopf { flex: 1 1 0; min-height: 48px; padding: 0 18px; border: 2px solid var(--aufg-gold-rand); border-radius: 12px; background: var(--aufg-faerbe-leer); color: var(--aufg-frage-text); font: inherit; font-size: 18px; font-weight: 700; cursor: pointer; }
.ra__knopf--an { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
@media (max-width: 760px) { .ra__karten { gap: 10px; } .ra__felder label { gap: 6px; font-size: 17px; } .ra__karte { padding: 10px 4px; font-size: 15px; } .ra__karte b { font-size: 16px; } .ra__term { font-size: 22px; } .ra__knopf { flex: 1 1 auto; padding: 0 8px; font-size: 16px; } }
</style>
