<script setup lang="ts">
/* Stationen «Den Trick ausprobieren» und «Gedanken lesen» (Lektion «Rechtecke und Zahlentricks», Schritt 3): eigene Zahlen wählen, Terme zu den Anweisungen schreiben, geheime Zahlen finden. */
import { computed, ref } from 'vue'
import { trickStaende, trickWert, type Trick } from '../../api/lernenL5'
import { istKurzerTerm, termGleich } from '../../api/termPruefen'
import { standMelden, type StandDaten } from '../../composables/stationStand'
import TrickFigur from './TrickFigur.vue'
import StationFortschritt from './StationFortschritt.vue'
import { useAufgabenFolge } from './aufgabenFolge'
import { useEinstieg } from './einstieg'

const props = defineProps<{ daten: Trick; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const d = props.daten, aufgaben = d.aufgaben
const f = useAufgabenFolge({ start: props.start, anzahl: aufgaben.length, versuche: () => 2, hinweise: (i) => aufgaben[i]?.hinweise ?? [], fertig: (ok, h) => emit('fertig', ok, h), naechste: () => { werte.value = ['', '']; wahl.value = -1 } })
const { rede, nr, ausgang, tipp, hinweisNr, hinweisText, wackeln, alleFertig } = f
const { saetze, sichtbar, weiterSatz } = useEinstieg(() => d.rede, rede)
const jetzt = computed(() => aufgaben[Math.min(nr.value, aufgaben.length - 1)])
const offen = computed(() => rede.value >= 2 && !alleFertig.value && ausgang.value[nr.value] === 'offen')
const staende = trickStaende(d.schritte)
const ende = staende[staende.length - 1]
const werte = ref<string[]>(f.z('werte', ['', '']))
const wahl = ref(f.z('wahl', -1))
/** Zahlen, mit denen das Kind den Trick schon gerechnet hat (pro Probe eine Spalte in der Tabelle) */
const proben = ref<number[]>(f.z('proben', []))
const hatProben = aufgaben.some((a) => a.art === 'probe')
const anzeige = (x: number) => String(x)
const lies = (t: string) => { const s = t.trim().replace(',', '.'); return /^\d+(\.\d+)?$/.test(s) ? Number(s) : NaN }
const spalten = computed(() => (hatProben ? Array.from({ length: aufgaben.filter((a) => a.art === 'probe').length }, (_, i) => (proben.value[i] === undefined ? [] : staende.map((s) => anzeige(trickWert(s, proben.value[i]))))) : undefined))
const terme = computed(() => (hatProben ? undefined : (jetzt.value.terme ?? 0) + (rede.value >= 2 && jetzt.value.art === 'term' && !offen.value ? 1 : 0)))

const kannPruefen = computed(() => offen.value && (jetzt.value.art === 'probe' ? werte.value.every((w) => w.trim() !== '') : jetzt.value.art === 'wahl' ? wahl.value >= 0 : werte.value[0].trim() !== ''))
function loesen() {
  const a = jetzt.value
  if (a.art === 'probe') {
    const n = Number.isNaN(lies(werte.value[0])) || frei(lies(werte.value[0])) ? (a.komma ? 2.5 : proben.value.includes(8) ? 20 : 8) : lies(werte.value[0])
    werte.value = [anzeige(n), anzeige(trickWert(ende, n))]
    if (ausgang.value[nr.value] !== 'offen') proben.value.push(n)
  } else if (a.art === 'wahl') wahl.value = a.antworten!.findIndex((x) => x.richtig)
  else werte.value = [a.art === 'satz' ? a.danach.replace('Zum Vergleichen: ', '') : a.richtig!, '']
}
/** Warum eine gewählte Zahl nicht geht (leer = sie geht) */
function frei(n: number): string {
  if (jetzt.value.komma) return Number.isInteger(n) ? 'Das ist eine ganze Zahl. Nimm eine mit einem Punkt, zum Beispiel 3.5.' : n > 50 ? 'Nimm eine Zahl bis 50.' : ''
  if (n < 1 || n > 50 || !Number.isInteger(n)) return 'Nimm eine ganze Zahl von 1 bis 50.'
  return proben.value.includes(n) ? 'Diese Zahl hattest du schon. Nimm eine andere.' : ''
}
function pruefen() {
  if (!kannPruefen.value) return
  const a = jetzt.value
  if (a.art === 'probe') {
    const n = lies(werte.value[0]), e = lies(werte.value[1])
    if (Number.isNaN(n)) { tipp.value = 'Tippe bei deiner Zahl nur eine Zahl ein.'; return }
    const nein = frei(n)
    if (nein) { tipp.value = nein; return }
    if (e === trickWert(ende, n)) { proben.value.push(n); f.richtig(); return }
    f.falsch(`Rechne Zeile für Zeile. Nach den ersten zwei Anweisungen hast du ${anzeige(trickWert(staende[2], n))}.`, loesen)
    return
  }
  if (a.art === 'wahl') { const x = a.antworten![wahl.value]; if (x.richtig) f.richtig(); else f.falsch(x.tipp, loesen); return }
  if (a.art === 'satz') { if (werte.value[0].trim().length < 10) { tipp.value = 'Schreibe einen ganzen Satz.'; return } f.richtig(); return }
  if (a.art === 'zahl') { if (lies(werte.value[0]) === Number(a.richtig)) f.richtig(); else f.falsch(a.tipp, loesen); return }
  if (termGleich(werte.value[0], a.richtig!)) { if (istKurzerTerm(werte.value[0])) f.richtig(); else tipp.value = 'Das stimmt, aber schreibe es kürzer und ohne Klammer.'; return }
  f.falsch(a.falsch?.find(([w]) => termGleich(werte.value[0], w))?.[1] ?? a.tipp, loesen)
}
const probeNr = (i: number) => aufgaben.slice(0, i).filter((a) => a.art === 'probe').length
const danach = (i: number) => (aufgaben[i].art === 'probe' ? (proben.value[probeNr(i)] === undefined ? '' : `Mit ${anzeige(proben.value[probeNr(i)])} kommt ${anzeige(trickWert(ende, proben.value[probeNr(i)]))} heraus.`) : aufgaben[i].danach)
standMelden(() => ({ ...f.stand(), werte: werte.value, wahl: wahl.value, proben: proben.value }), (s) => emit('stand', s))
/** Für die Lehrperson: trägt die Lösung ein (Prüfen drückt sie selbst) */
function richtigEinsetzen() { if (rede.value < 2) rede.value = 2; if (offen.value) loesen() }
defineExpose({ richtigEinsetzen })
</script>

<template>
  <div class="st tr-station">
    <div class="st-rede" aria-live="polite">
      <p v-for="(t, k) in saetze" :key="k" :class="{ 'st-spaeter': !sichtbar(k) }">{{ t }}</p>
    </div>

    <section class="st-bild" :aria-label="d.bildText">
      <TrickFigur :schritte="d.schritte" :mehr-werte="spalten" :terme="terme" :hell="rede >= 2 && !alleFertig ? jetzt.zeile : undefined" />
    </section>
    <button v-if="rede < 2" type="button" class="st-knopf" @click="weiterSatz">Weiter</button>

    <template v-else>
      <section v-for="(a, i) in aufgaben" v-show="i <= nr" :key="i" class="st-aufgabe" :class="{ 'st-aufgabe--aktiv': i === nr, 'st-aufgabe--fertig': i !== nr, 'st-aufgabe--loesung': ausgang[i] === 'loesung' }">
        <p v-if="i === nr" class="st-auftrag st-auftrag--karte">{{ a.text }}</p>
        <p v-if="ausgang[i] !== 'offen'" class="st-satz">{{ danach(i) }}</p>
        <template v-else-if="i === nr">
          <template v-if="a.art === 'probe'">
            <p class="st-satz">Deine Zahl: <input v-model="werte[0]" class="st-eingabe" :class="{ 'st-eingabe--falsch': wackeln }" type="text" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="10" aria-label="Deine Zahl" @input="tipp = ''" @keydown.enter.prevent="pruefen" /></p>
            <p class="st-satz">Am Schluss: <input v-model="werte[1]" class="st-eingabe" :class="{ 'st-eingabe--falsch': wackeln }" type="text" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="10" aria-label="Ergebnis am Schluss" @input="tipp = ''" @keydown.enter.prevent="pruefen" /></p>
          </template>
          <div v-else-if="a.art === 'wahl'" class="tr__wahl" role="radiogroup" aria-label="Deine Antwort">
            <button v-for="(x, k) in a.antworten" :key="k" type="button" class="tr__knopf" :class="{ 'tr__knopf--an': wahl === k }" role="radio" :aria-checked="wahl === k" @click="wahl = k; tipp = ''">{{ x.text }}</button>
          </div>
          <textarea v-else-if="a.art === 'satz'" v-model="werte[0]" class="st-textfeld" rows="3" maxlength="300" placeholder="Schreibe hier einen Satz." aria-label="Dein Satz" @input="tipp = ''" />
          <p v-else class="st-satz">{{ a.vor }} <input v-model="werte[0]" class="st-eingabe st-eingabe--breit" :class="{ 'st-eingabe--falsch': wackeln }" type="text" :inputmode="a.art === 'zahl' ? 'numeric' : 'text'" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="10" aria-label="Antwort" @input="tipp = ''" @keydown.enter.prevent="pruefen" /></p>
          <div class="st-knoepfe">
            <button type="button" class="st-knopf" :disabled="!kannPruefen" @click="pruefen">{{ a.art === 'satz' ? 'Vergleichen' : 'Prüfen' }}</button>
            <button v-if="a.hinweise.length" type="button" class="st-knopf st-knopf--zweit" :disabled="hinweisNr >= a.hinweise.length" @click="f.hinweis">Hinweis</button>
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
.tr__wahl { display: flex; flex-direction: column; gap: 10px; }
.tr__knopf { min-height: 50px; padding: 8px 16px; border: 2px solid var(--aufg-gold-rand); border-radius: 12px; background: var(--st-tafel); color: var(--aufg-frage-text); font: inherit; font-size: 19px; font-weight: 700; text-align: left; cursor: pointer; }
.tr__knopf--an { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
@media (max-width: 760px) { .tr__knopf { font-size: 17px; } }
</style>
