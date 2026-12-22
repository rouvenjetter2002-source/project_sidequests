<script setup lang="ts">
/* Station «Pakete packen» (Lektion «Terme umformen», Schritt 4): den Vorrat gerecht auf gleiche Pakete verteilen. Was in ein Paket gelegt wird, kommt in alle. Danach mit Klammer schreiben. */
import { computed, ref } from 'vue'
import { istKlammerTerm, kurzTerm, pruefeKurz, type Packen } from '../../api/lernenL4'
import { standMelden, type StandDaten } from '../../composables/stationStand'
import StationFortschritt from './StationFortschritt.vue'
import { useAufgabenFolge } from './aufgabenFolge'
import { useEinstieg } from './einstieg'
import { useZiehen } from './ziehen'

const props = defineProps<{ daten: Packen; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const aufgaben = props.daten.aufgaben
const f = useAufgabenFolge({ start: props.start, anzahl: aufgaben.length, versuche: () => 2, hinweise: (i) => aufgaben[i]?.hinweise ?? [], fertig: (ok, h) => emit('fertig', ok, h), naechste: () => naechste() })
const { rede, nr, ausgang, tipp, hinweisNr, hinweisText, wackeln, alleFertig } = f
const { saetze, sichtbar, weiterSatz } = useEinstieg(() => props.daten.rede, rede)
const jetzt = computed(() => aufgaben[Math.min(nr.value, aufgaben.length - 1)])
const offen = computed(() => rede.value >= 2 && !alleFertig.value && ausgang.value[nr.value] === 'offen')
type Sorte = 'lang' | 'kurz'
/** Inhalt von einem Paket, bisher */
const drin = ref<{ lang: number; kurz: number }>(f.z('drin', { lang: 0, kurz: 0 }))
const term = ref(f.z('term', ''))
/** Bei der freien Aufgabe bleibt der eigene Term stehen */
const eigen = ref(f.z('eigen', ''))
function naechste() { drin.value = { lang: 0, kurz: 0 }; term.value = '' }
const packt = computed(() => jetzt.value.art === 'packen')
const uebrig = (s: Sorte) => jetzt.value.ganz[s] - drin.value[s] * jetzt.value.anzahl
const leer = computed(() => uebrig('lang') === 0 && uebrig('kurz') === 0)
const SORTEN: { s: Sorte; t: string }[] = [{ s: 'lang', t: 'n' }, { s: 'kurz', t: '1' }]
/* Aus dem Vorrat in ein Paket, oder aus dem Paket wieder hinaus */
const { zug, greif, schieb, lassLos, getippt } = useZiehen<{ s: Sorte; raus: boolean }>({ darf: () => offen.value && packt.value, fallen: (x, ziel) => { if (!x.raus && ziel === 'paket') lege(x.s); else if (x.raus && ziel !== 'paket') nimm(x.s) } })
function lege(s: Sorte) { if (offen.value && uebrig(s) >= jetzt.value.anzahl) { drin.value[s] += 1; tipp.value = '' } }
function nimm(s: Sorte) { if (offen.value && drin.value[s] > 0) { drin.value[s] -= 1; tipp.value = '' } }

const kannPruefen = computed(() => offen.value && (!packt.value || leer.value) && term.value.trim() !== '')
function loesen() { const a = jetzt.value; if (packt.value) drin.value = { ...a.inhalt }; term.value = a.art === 'frei' ? `${a.anzahl}(${kurzTerm(a.inhalt)})` : kurzTerm(a.inhalt); eigen.value = '' }
function pruefen() {
  if (!kannPruefen.value) return
  const a = jetzt.value
  if (a.art === 'frei') {
    if (istKlammerTerm(term.value, a.ganz)) { eigen.value = term.value.replace(/\s+/g, ''); f.richtig(); return }
    if (!/^\s*\d+\s*\(.+\)\s*$/.test(term.value) || /^\s*[01]\s*\(/.test(term.value)) { tipp.value = 'Schreibe eine Zahl ab 2 vor die Klammer, zum Beispiel so: 2(n+1).'; return }
    f.falsch('Packe deine Pakete zur Kontrolle wieder aus. Es muss der ganze Term herauskommen.', loesen)
    return
  }
  const p = pruefeKurz(term.value, a.inhalt)
  if (p.ok) f.richtig()
  else if (p.fast) tipp.value = p.tipp
  else f.falsch(`Packe zur Kontrolle ${a.anzahl} solche Pakete aus. Kommt ${kurzTerm(a.ganz)} heraus?`, loesen)
}
standMelden(() => ({ ...f.stand(), drin: drin.value, term: term.value, eigen: eigen.value }), (s) => emit('stand', s))
/** Für die Lehrperson: trägt die Lösung ein (Prüfen drückt sie selbst) */
function richtigEinsetzen() { if (rede.value < 2) rede.value = 2; if (offen.value) loesen() }
defineExpose({ richtigEinsetzen })
</script>

<template>
  <div class="st pp-station">
    <div class="st-rede" aria-live="polite">
      <p v-for="(t, k) in saetze" :key="k" :class="{ 'st-spaeter': !sichtbar(k) }">{{ t }}</p>
    </div>

    <section class="st-bild pp" :aria-label="daten.bildText" @pointermove="schieb" @pointerup="lassLos" @pointercancel="lassLos">
      <template v-if="packt">
        <div class="pp__vorrat" role="group" aria-label="Vorrat">
          <template v-for="x in SORTEN" :key="x.s"><button v-for="k in uebrig(x.s)" :key="`${x.s}${k}`" type="button" class="pp__teil" :class="{ 'pp__teil--n': x.s === 'lang' }" :disabled="!offen" :aria-label="`${x.t} in die Pakete legen`" @pointerdown="greif($event, { s: x.s, raus: false })" @click="getippt(() => lege(x.s))">{{ x.t }}</button></template>
          <!-- Leere Plätze bleiben stehen, damit nichts springt -->
          <i v-for="k in jetzt.ganz.lang + jetzt.ganz.kurz - uebrig('lang') - uebrig('kurz')" :key="`weg${k}`" class="pp__teil pp__teil--weg" />
        </div>
        <div class="pp__pakete">
          <div v-for="i in jetzt.anzahl" :key="`${nr}-${i}`" class="pp__schachtel" :class="{ 'pp__schachtel--ueber': zug?.aktiv && !zug.teil.raus && zug.ueber === 'paket' }" data-ziel="paket">
            <template v-for="x in SORTEN" :key="x.s"><button v-for="k in drin[x.s]" :key="`${x.s}${k}`" type="button" class="pp__teil pp__teil--drin" :class="{ 'pp__teil--n': x.s === 'lang' }" :disabled="!offen" :aria-label="`${x.t} wieder hinausnehmen`" @pointerdown="greif($event, { s: x.s, raus: true })" @click="getippt(() => nimm(x.s))">{{ x.t }}</button></template>
          </div>
        </div>
      </template>
      <p v-else class="pp__rechnung">{{ kurzTerm(jetzt.ganz) }} = {{ jetzt.art === 'kopf' ? `${jetzt.anzahl}( ? )` : '? ( ? )' }}</p>
      <Teleport to="body"><span v-if="zug?.aktiv" class="pp__teil pp__hand" :class="{ 'pp__teil--n': zug.teil.s === 'lang' }" :style="{ width: `${zug.breite}px`, transform: `translate(${zug.x}px, ${zug.y}px) translate(-50%, -60%) rotate(-2deg)` }" aria-hidden="true">{{ zug.teil.s === 'lang' ? 'n' : '1' }}</span></Teleport>
    </section>
    <button v-if="rede < 2" type="button" class="st-knopf" @click="weiterSatz">Weiter</button>

    <template v-else>
      <section v-for="(a, i) in aufgaben" v-show="i <= nr" :key="i" class="st-aufgabe" :class="{ 'st-aufgabe--aktiv': i === nr, 'st-aufgabe--fertig': i !== nr, 'st-aufgabe--loesung': ausgang[i] === 'loesung' }">
        <p v-if="i === nr" class="st-auftrag st-auftrag--karte">{{ a.text }}</p>
        <p v-if="ausgang[i] !== 'offen'" class="st-satz">{{ a.art === 'frei' && eigen ? `${kurzTerm(a.ganz)} = ${eigen}` : a.danach }}</p>
        <template v-else-if="i === nr">
          <p v-if="a.art === 'packen' && !leer" class="st-satz">Im Vorrat ist noch etwas übrig.</p>
          <p v-else class="st-satz">{{ kurzTerm(a.ganz) }} = {{ a.art === 'frei' ? '' : `${a.anzahl}(` }}<input v-model="term" class="st-eingabe st-eingabe--breit" :class="{ 'st-eingabe--falsch': wackeln }" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="14" :aria-label="a.art === 'frei' ? 'Dein Term mit Klammer' : 'Inhalt von einem Paket'" @input="tipp = ''" @keydown.enter.prevent="pruefen" />{{ a.art === 'frei' ? '' : ')' }}</p>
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
.pp { display: flex; flex-direction: column; justify-content: center; gap: 18px; min-height: 180px; }
.pp__vorrat { display: flex; flex-wrap: wrap; align-content: center; align-items: center; justify-content: center; gap: 8px; min-height: 92px; }
.pp__teil { display: grid; place-items: center; box-sizing: border-box; min-width: 42px; height: 42px; padding: 0 8px; border: 2px solid var(--aufg-gold-rand); border-radius: 8px; background: var(--st-einmal); color: var(--aufg-frage-text); font: inherit; font-size: 18px; font-weight: 800; }
.pp__teil--n { background: var(--st-jedes); color: var(--farbe-kopf); }
.pp__vorrat .pp__teil, .pp__teil--drin { cursor: grab; touch-action: none; user-select: none; -webkit-user-select: none; }
.pp__teil:disabled { cursor: default; }
.pp__teil--drin { min-width: 34px; height: 34px; padding: 0 4px; font-size: 16px; animation: pp-rein 0.3s ease-out; }
.pp__teil--weg { border: 2px dashed var(--aufg-chip-rand); background: none; }
.pp__pakete { display: flex; justify-content: center; gap: 12px; }
/* Offene Schachtel: oben kein Rand, damit man hineinlegen kann */
.pp__schachtel { display: flex; flex-wrap: wrap; align-content: flex-end; justify-content: center; gap: 5px; flex: 0 1 140px; min-width: 0; min-height: 132px; padding: 8px 5px; box-sizing: border-box; border: 4px solid var(--aufg-gold-rand); border-top: 0; border-radius: 0 0 12px 12px; background: var(--aufg-faerbe-leer); }
.pp__schachtel--ueber { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
.pp__rechnung { margin: 0; text-align: center; font-size: 28px; font-weight: 800; color: var(--aufg-frage-text); }
.pp__hand { position: fixed; left: 0; top: 0; z-index: 60; pointer-events: none; border-color: var(--aufg-gold-1); box-shadow: var(--knopf-kopf-schatten); }
@keyframes pp-rein { from { transform: translateY(-40px); opacity: 0; } }
@media (max-width: 760px) { .pp__vorrat { min-height: 142px; } .pp__pakete { gap: 7px; } .pp__schachtel { min-height: 136px; padding: 6px 2px; } .pp__teil--drin { min-width: 30px; } .pp__rechnung { font-size: 24px; } }
@media (prefers-reduced-motion: reduce) { .pp__teil--drin { animation: none; } }
</style>
