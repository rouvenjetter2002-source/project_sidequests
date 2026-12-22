<script setup lang="ts">
/* Station «Schilder stecken» (Lektion «Rechtecke und Zahlentricks», Schritt 1): Schilder mit Termen zum passenden Beet ziehen (oder antippen), dann Beete für eine Zahl n vergleichen. */
import { computed, ref } from 'vue'
import { flaecheTerm, flaecheWert, type Garten } from '../../api/lernenL5'
import { standMelden, type StandDaten } from '../../composables/stationStand'
import BeetFigur from './BeetFigur.vue'
import StationFortschritt from './StationFortschritt.vue'
import { useAufgabenFolge } from './aufgabenFolge'
import { useEinstieg } from './einstieg'
import { useZiehen } from './ziehen'

const props = defineProps<{ daten: Garten; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const d = props.daten, aufgaben = d.aufgaben
const f = useAufgabenFolge({ start: props.start, anzahl: aufgaben.length, versuche: () => 2, hinweise: (i) => aufgaben[i]?.hinweise ?? [], fertig: (ok, h) => emit('fertig', ok, h), naechste: () => { hand.value = -1; antwort.value = '' } })
const { rede, nr, ausgang, tipp, hinweisNr, hinweisText, wackeln, alleFertig } = f
const { saetze, sichtbar, weiterSatz } = useEinstieg(() => d.rede, rede)
const jetzt = computed(() => aufgaben[Math.min(nr.value, aufgaben.length - 1)])
const offen = computed(() => rede.value >= 2 && !alleFertig.value && ausgang.value[nr.value] === 'offen')
const steckt = computed(() => offen.value && jetzt.value.art === 'stecken')
const waehlt = computed(() => offen.value && jetzt.value.art === 'groesstes')
/** Welches Schild (Nummer) steckt bei welchem Beet */
const beim = ref<number[]>(f.z('beim', d.beete.map(() => -1)))
const hand = ref(-1)
const wahl = ref(f.z('wahl', -1))
const antwort = ref(f.z('antwort', ''))
/** Alle Beete im gleichen Massstab */
const platz = Math.max(...d.beete.map((b) => b.lang * 3.6 + b.kurz))
const frei = (s: number) => !beim.value.includes(s)

function stecke(s: number, b: number) { beim.value = beim.value.map((x, i) => (i === b ? s : x === s ? -1 : x)); hand.value = -1; tipp.value = '' }
const { zug, greif, schieb, lassLos, getippt } = useZiehen<number>({ darf: () => steckt.value, fallen: (s, ziel) => { if (ziel === null) return; if (ziel === 'vorrat') beim.value = beim.value.map((x) => (x === s ? -1 : x)); else stecke(s, Number(ziel)) } })
function tippeSchild(s: number) { if (!steckt.value) return; if (!frei(s) && hand.value === -1) { beim.value = beim.value.map((x) => (x === s ? -1 : x)); return } hand.value = hand.value === s ? -1 : s }
function tippeBeet(b: number) {
  if (steckt.value && hand.value >= 0) stecke(hand.value, b)
  else if (waehlt.value) { wahl.value = b; tipp.value = '' }
}
const kannPruefen = computed(() => offen.value && (jetzt.value.art === 'stecken' ? beim.value.every((s) => s >= 0) : jetzt.value.art === 'groesstes' ? wahl.value >= 0 : antwort.value !== ''))
function loesen() {
  const a = jetzt.value
  if (a.art === 'stecken') beim.value = d.beete.map((_, b) => d.schilder.findIndex((s) => s.beet === b))
  else if (a.art === 'groesstes') wahl.value = a.beet!
  else antwort.value = String(flaecheWert(d.beete[a.beet!], a.n!))
}
function pruefen() {
  if (!kannPruefen.value) return
  const a = jetzt.value
  if (a.art === 'stecken') {
    const falsch = beim.value.map((s, b) => ({ s: d.schilder[s], b })).filter((x) => x.s.beet !== x.b)
    if (!falsch.length) { f.richtig(); return }
    const x = falsch[0], mass = d.beete[x.b]
    /* Falsche Schilder gehen zurück in den Vorrat, die richtigen bleiben stecken */
    const text = x.s.beet < 0 ? (x.s.term.startsWith('n') ? `${x.s.term} ist zusammengezählt. Für die Fläche rechnest du Breite mal Länge.` : `Bei ${x.s.term} fehlt die Klammer. So wird nur n mal die Breite gerechnet.`)
      : `${x.s.term} passt nicht zum Beet mit der Breite ${mass.breit} und der Länge ${mass.kurz ? `${mass.lang === 1 ? '' : mass.lang}n+${mass.kurz}` : 'n'}.`
    beim.value = beim.value.map((s, b) => (d.schilder[s].beet === b ? s : -1))
    f.falsch(text, loesen)
    return
  }
  if (a.art === 'groesstes') { if (wahl.value === a.beet) f.richtig(); else f.falsch(a.tipp, loesen); return }
  if (Number(antwort.value) === flaecheWert(d.beete[a.beet!], a.n!)) f.richtig(); else f.falsch(a.tipp, loesen)
}
function eintippen(e: Event) { const el = e.target as HTMLInputElement; el.value = el.value.replace(/\D/g, '').slice(0, 4); antwort.value = el.value; tipp.value = '' }
standMelden(() => ({ ...f.stand(), beim: beim.value, wahl: wahl.value, antwort: antwort.value }), (s) => emit('stand', s))
/** Für die Lehrperson: steckt alle Schilder oder trägt die Lösung ein (Prüfen drückt sie selbst) */
function richtigEinsetzen() { if (rede.value < 2) rede.value = 2; if (offen.value) loesen() }
defineExpose({ richtigEinsetzen })
</script>

<template>
  <div class="st ga-station">
    <div class="st-rede" aria-live="polite">
      <p v-for="(t, k) in saetze" :key="k" :class="{ 'st-spaeter': !sichtbar(k) }">{{ t }}</p>
    </div>

    <section class="st-bild ga" :aria-label="d.bildText" @pointermove="schieb" @pointerup="lassLos" @pointercancel="lassLos">
      <div class="ga__beete">
        <div v-for="(b, i) in d.beete" :key="i" class="ga__beet" :data-ziel="steckt ? i : undefined" :class="{ 'ga__beet--an': (zug?.aktiv && zug.ueber === String(i)) || (nr >= 1 && wahl === i), 'ga__beet--waehlt': waehlt || (steckt && hand >= 0) }"
          :role="waehlt || (steckt && hand >= 0) ? 'button' : undefined" :tabindex="waehlt || (steckt && hand >= 0) ? 0 : undefined" :aria-label="`Beet ${i + 1}`" @click="tippeBeet(i)" @keydown.enter="tippeBeet(i)">
          <BeetFigur :beet="b" :reihen="b.breit" :platz="platz" klein />
          <button v-if="beim[i] >= 0" type="button" class="ga__schild" :disabled="!steckt" :class="{ 'ga__schild--fort': zug?.aktiv && zug.teil === beim[i] }" @pointerdown="greif($event, beim[i])" @click.stop="getippt(() => (hand >= 0 ? tippeBeet(i) : tippeSchild(beim[i])))">{{ d.schilder[beim[i]].term }}</button>
          <span v-else class="ga__leer" :class="{ 'st-wackel': wackeln }">?</span>
        </div>
      </div>
      <div v-if="nr === 0" class="ga__vorrat" :data-ziel="steckt ? 'vorrat' : undefined" aria-label="Schilder">
        <button v-for="(s, i) in d.schilder" :key="i" type="button" class="ga__schild" :disabled="!steckt || !frei(i)" :class="{ 'ga__schild--weg': !frei(i), 'ga__schild--an': hand === i, 'ga__schild--fort': zug?.aktiv && zug.teil === i }" @pointerdown="greif($event, i)" @click="getippt(() => tippeSchild(i))">{{ s.term }}</button>
      </div>
      <Teleport to="body"><span v-if="zug?.aktiv" class="ga__schild ga__hand" :style="{ width: `${zug.breite}px`, transform: `translate(${zug.x}px, ${zug.y}px) translate(-50%, -60%) rotate(-2deg)` }" aria-hidden="true">{{ d.schilder[zug.teil].term }}</span></Teleport>
    </section>
    <button v-if="rede < 2" type="button" class="st-knopf" @click="weiterSatz">Weiter</button>

    <template v-else>
      <section v-for="(a, i) in aufgaben" v-show="i <= nr" :key="i" class="st-aufgabe" :class="{ 'st-aufgabe--aktiv': i === nr, 'st-aufgabe--fertig': i !== nr, 'st-aufgabe--loesung': ausgang[i] === 'loesung' }">
        <p v-if="i === nr" class="st-auftrag st-auftrag--karte">{{ a.text }}</p>
        <p v-if="ausgang[i] !== 'offen'" class="st-satz">{{ a.danach }}</p>
        <template v-else-if="i === nr">
          <p v-if="a.art === 'stecken'" class="st-satz">Ziehe die Schilder zu den Beeten.</p>
          <p v-if="a.art === 'wert'" class="st-satz">Quadratmeter: <input :value="antwort" class="st-eingabe" :class="{ 'st-eingabe--falsch': wackeln }" type="text" inputmode="numeric" autocomplete="off" aria-label="Quadratmeter" @input="eintippen" @keydown.enter.prevent="pruefen" /></p>
          <p v-if="a.art === 'groesstes'" class="st-satz">{{ wahl < 0 ? 'Noch kein Beet gewählt.' : `Gewählt: ${flaecheTerm(d.beete[wahl])}` }}</p>
          <div class="st-knoepfe">
            <button type="button" class="st-knopf" :disabled="!kannPruefen" @click="pruefen">Prüfen</button>
            <button type="button" class="st-knopf st-knopf--zweit" :disabled="hinweisNr >= a.hinweise.length" @click="f.hinweis">Hinweis</button>
          </div>
        </template>
        <p v-if="i === nr && hinweisNr > 0 && ausgang[i] === 'offen'" class="st-meldung st-meldung--hinweis">{{ hinweisText }}</p>
        <p v-if="i === nr && tipp" :key="tipp" class="st-meldung st-meldung--tipp">{{ tipp }}</p>
      </section>
      <p v-if="alleFertig" class="st-meldung st-meldung--lob">{{ d.lob }}</p>
    </template>
    <StationFortschritt :schritte="ausgang" :nr="nr" :vorher="rede < 2" />
  </div>
</template>

<style scoped>
.ga { display: flex; flex-direction: column; gap: 18px; }
.ga__beete { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
/* Drei Beete: Das letzte steht in der Mitte */
.ga__beet:last-child:nth-child(odd) { grid-column: 1 / -1; justify-self: center; width: calc(50% - 7px); }
.ga__beet { display: flex; flex-direction: column; align-items: center; justify-content: space-between; gap: 10px; box-sizing: border-box; min-width: 0; padding: 12px; border: 2px solid var(--aufg-chip-rand); border-radius: 14px; background: var(--st-tafel); transition: border-color 0.15s, background 0.15s; }
.ga__beet--waehlt { cursor: pointer; }
.ga__beet--waehlt:hover { border-color: var(--aufg-gold-rand); }
.ga__beet--an { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
.ga__schild, .ga__leer { display: grid; place-items: center; box-sizing: border-box; min-width: 116px; min-height: 46px; padding: 4px 12px; border-radius: 10px; font: inherit; font-size: 20px; font-weight: 800; white-space: nowrap; }
.ga__schild { border: 2px solid var(--aufg-gold-rand); background: var(--aufg-karte); color: var(--aufg-frage-text); cursor: grab; touch-action: none; user-select: none; -webkit-user-select: none; }
.ga__schild:disabled { cursor: inherit; }
.ga__leer { border: 2px dashed var(--aufg-chip-rand); color: var(--aufg-text-leise); }
.ga__schild--an { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
.ga__schild--weg { opacity: 0.2; }
.ga__schild--fort { opacity: 0.35; border-style: dashed; }
.ga__hand { position: fixed; left: 0; top: 0; z-index: 60; pointer-events: none; border-color: var(--aufg-gold-1); box-shadow: var(--knopf-kopf-schatten); }
.ga__vorrat { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; padding-top: 16px; border-top: 1px solid var(--aufg-chip-rand); }
@media (max-width: 760px) { .ga__beete { grid-template-columns: minmax(0, 1fr); gap: 8px; } .ga__beet, .ga__beet:last-child:nth-child(odd) { flex-direction: row; justify-self: stretch; width: auto; padding: 8px; } .ga__beet :deep(.bf) { flex: 1; min-width: 0; } .ga__schild, .ga__leer { min-width: 96px; font-size: 18px; } }
</style>
