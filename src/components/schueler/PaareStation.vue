<script setup lang="ts">
/* Station «Paare finden» (Lektion «Terme umformen», Schritt 2): gleiche Terme aufeinanderziehen (oder nacheinander antippen). Eine Karte bleibt übrig und bekommt einen eigenen Partner. */
import { computed, ref } from 'vue'
import type { Paare } from '../../api/lernenL4'
import { termGleich, termWert } from '../../api/termPruefen'
import { standMelden, type StandDaten } from '../../composables/stationStand'
import StationFortschritt from './StationFortschritt.vue'
import { useAufgabenFolge } from './aufgabenFolge'
import { useEinstieg } from './einstieg'
import { useZiehen } from './ziehen'

const props = defineProps<{ daten: Paare; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const aufgaben = props.daten.aufgaben
const f = useAufgabenFolge({ start: props.start, anzahl: aufgaben.length, versuche: (i) => (i === 0 ? 3 : 2), hinweise: (i) => aufgaben[i]?.hinweise ?? [], fertig: (ok, h) => emit('fertig', ok, h), naechste: () => naechste() })
const { rede, nr, ausgang, tipp, hinweisNr, hinweisText, wackeln, alleFertig } = f
const { saetze, sichtbar, weiterSatz } = useEinstieg(() => props.daten.rede, rede)
const jetzt = computed(() => aufgaben[Math.min(nr.value, aufgaben.length - 1)])
const offen = computed(() => rede.value >= 2 && !alleFertig.value && ausgang.value[nr.value] === 'offen')
const karten = props.daten.karten
/** Nummern der gefundenen Paare, in der Reihenfolge des Findens */
const gefunden = ref<number[]>(f.z('gefunden', []))
const gewaehlt = ref(-1)
const falschKarten = ref<number[]>([])
const term = ref(f.z('term', ''))
const eigen = ref(f.z('eigen', ''))
const anzahlPaare = (karten.length - 1) / 2
function naechste() { gewaehlt.value = -1 }
const paarTerme = (p: number) => karten.filter((k) => k.paar === p).map((k) => k.term)
const spielt = computed(() => offen.value && nr.value === 0)
const weg = (i: number) => karten[i].paar >= 0 && gefunden.value.includes(karten[i].paar)

const { zug, greif, schieb, lassLos, getippt } = useZiehen<number>({ darf: () => spielt.value, fallen: (i, ziel) => { if (ziel !== null && Number(ziel) !== i) verbinde(i, Number(ziel)) } })
function tippe(i: number) {
  if (!spielt.value || weg(i)) return
  if (gewaehlt.value === -1 || gewaehlt.value === i) { gewaehlt.value = gewaehlt.value === i ? -1 : i; tipp.value = ''; return }
  verbinde(gewaehlt.value, i)
}
function verbinde(a: number, b: number) {
  gewaehlt.value = -1; tipp.value = ''
  const [x, y] = [karten[a], karten[b]]
  if (x.paar >= 0 && x.paar === y.paar) { gefunden.value.push(x.paar); if (gefunden.value.length === anzahlPaare) f.richtig(); return }
  falschKarten.value = [a, b]; f.spaeter(() => { falschKarten.value = [] }, 500)
  /* Der Tipp ist ein Gegenbeispiel: eine Zahl, bei der die beiden Karten nicht dasselbe ergeben */
  const zahl = [2, 3, 1].find((n) => termWert(x.term, n) !== termWert(y.term, n))!
  f.falsch(`Setze n = ${zahl} ein: ${x.term} ergibt ${termWert(x.term, zahl)}, ${y.term} ergibt ${termWert(y.term, zahl)}. Das ist kein Paar.`, loesen)
}
const kannPruefen = computed(() => offen.value && nr.value === 1 && term.value.trim() !== '')
const schlicht = (t: string) => t.toLowerCase().replace(/\s+/g, '')
function loesen() {
  if (nr.value === 0) { for (let p = 0; p < anzahlPaare; p++) if (!gefunden.value.includes(p)) gefunden.value.push(p) }
  else { term.value = props.daten.restPartner; eigen.value = term.value }
}
/** Bei den Paaren prüft sich jeder Zug selbst; der Knopf braucht es nur für die Lösung der Lehrperson */
function pruefen() {
  if (nr.value === 0) { if (offen.value && gefunden.value.length === anzahlPaare) f.richtig(); return }
  if (!kannPruefen.value) return
  if (schlicht(term.value) === schlicht(props.daten.rest)) { tipp.value = 'Das ist genau derselbe Term. Schreibe ihn anders auf.'; return }
  if (termGleich(term.value, props.daten.rest)) { eigen.value = schlicht(term.value); f.richtig() } else f.falsch(jetzt.value.tipp, loesen)
}
standMelden(() => ({ ...f.stand(), gefunden: gefunden.value, term: term.value, eigen: eigen.value }), (s) => emit('stand', s))
/** Für die Lehrperson: trägt die Lösung ein (Prüfen drückt sie selbst) */
function richtigEinsetzen() { if (rede.value < 2) rede.value = 2; if (offen.value) loesen() }
defineExpose({ richtigEinsetzen })
</script>

<template>
  <div class="st pa-station">
    <div class="st-rede" aria-live="polite">
      <p v-for="(t, k) in saetze" :key="k" :class="{ 'st-spaeter': !sichtbar(k) }">{{ t }}</p>
    </div>

    <section class="st-bild pa" :aria-label="daten.bildText" @pointermove="schieb" @pointerup="lassLos" @pointercancel="lassLos">
      <div class="pa__tisch" :class="{ 'pa__tisch--rest': nr >= 1 }">
        <button
          v-for="(k, i) in karten" :key="i" type="button" class="pa__karte" :data-ziel="spielt && !weg(i) ? i : undefined" :disabled="!spielt || weg(i)"
          :class="{ 'pa__karte--weg': weg(i), 'pa__karte--an': gewaehlt === i || (zug?.aktiv && zug.ueber === String(i) && zug.teil !== i), 'pa__karte--fort': zug?.aktiv && zug.teil === i, 'pa__karte--rest': nr >= 1 && k.paar < 0, 'st-wackel': falschKarten.includes(i) }"
          @pointerdown="greif($event, i)" @click="getippt(() => tippe(i))"
        >{{ k.term }}</button>
      </div>
      <ul class="pa__paare" aria-label="Gefundene Paare">
        <li v-for="p in anzahlPaare" :key="p" :class="{ 'pa__paar--da': gefunden[p - 1] !== undefined }">
          <template v-if="gefunden[p - 1] !== undefined">{{ paarTerme(gefunden[p - 1])[0] }} <i>=</i> {{ paarTerme(gefunden[p - 1])[1] }}</template><template v-else>Paar {{ p }}</template>
        </li>
      </ul>
      <Teleport to="body"><span v-if="zug?.aktiv" class="pa__karte pa__hand" :style="{ width: `${zug.breite}px`, transform: `translate(${zug.x}px, ${zug.y}px) translate(-50%, -60%) rotate(-2deg)` }" aria-hidden="true">{{ karten[zug.teil].term }}</span></Teleport>
    </section>
    <button v-if="rede < 2" type="button" class="st-knopf" @click="weiterSatz">Weiter</button>

    <template v-else>
      <section v-for="(a, i) in aufgaben" v-show="i <= nr" :key="i" class="st-aufgabe" :class="{ 'st-aufgabe--aktiv': i === nr, 'st-aufgabe--fertig': i !== nr, 'st-aufgabe--loesung': ausgang[i] === 'loesung' }">
        <p v-if="i === nr" class="st-auftrag st-auftrag--karte">{{ a.text }}</p>
        <p v-if="ausgang[i] !== 'offen'" class="st-satz">{{ i === 1 ? `${daten.rest} = ${eigen}` : a.danach }}</p>
        <template v-else-if="i === nr">
          <p v-if="i === 1" class="st-satz">{{ daten.rest }} = <input v-model="term" class="st-eingabe st-eingabe--breit" :class="{ 'st-eingabe--falsch': wackeln }" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="16" aria-label="Dein Term" @input="tipp = ''" @keydown.enter.prevent="pruefen" /></p>
          <div class="st-knoepfe">
            <button v-if="i === 1 || gefunden.length === anzahlPaare" type="button" class="st-knopf" :disabled="i === 1 && !kannPruefen" @click="pruefen">Prüfen</button>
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
.pa { display: flex; flex-direction: column; gap: 18px; }
.pa__tisch { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
/* Eine Term-Karte: im Stapel, beim Ziehen und am Ziel gleich */
.pa__karte { display: grid; place-items: center; box-sizing: border-box; min-height: 54px; padding: 6px 10px; border: 2px solid var(--aufg-gold-rand); border-radius: 12px; background: var(--st-tafel); color: var(--aufg-frage-text); font: inherit; font-size: 20px; font-weight: 800; white-space: nowrap; cursor: grab; touch-action: none; user-select: none; -webkit-user-select: none; }
.pa__karte:disabled { cursor: default; }
.pa__hand { position: fixed; left: 0; top: 0; z-index: 60; pointer-events: none; border-color: var(--aufg-gold-1); box-shadow: var(--knopf-kopf-schatten); }
.pa__karte { transition: opacity 0.3s, border-color 0.15s, background 0.15s; }
.pa__karte--an { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
.pa__karte--fort { opacity: 0.35; border-style: dashed; }
.pa__karte--weg { opacity: 0; }
/* Sind alle Paare gefunden, bleibt nur die übrige Karte in der Mitte */
.pa__tisch--rest { display: flex; justify-content: center; }
.pa__tisch--rest .pa__karte--weg { display: none; }
.pa__tisch--rest .pa__karte { min-width: 150px; }
.pa__karte--rest { border-color: var(--aufg-gold-1); color: var(--aufg-gold-text); }
.pa__paare { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px 12px; margin: 0; padding: 14px 0 0; border-top: 1px solid var(--aufg-chip-rand); list-style: none; }
.pa__paare li { display: flex; align-items: center; justify-content: center; gap: 8px; min-height: 42px; box-sizing: border-box; padding: 4px 8px; border: 2px dashed var(--aufg-chip-rand); border-radius: 10px; font-size: 16px; font-weight: 600; color: var(--aufg-text-leise); }
.pa__paare .pa__paar--da { border: 2px solid var(--aufg-richtig); font-size: 18px; font-weight: 800; color: var(--aufg-frage-text); animation: pa-da 0.35s ease-out; }
.pa__paare i { font-style: normal; color: var(--aufg-richtig); }
@keyframes pa-da { from { transform: translateY(-26px); opacity: 0; } }
@media (max-width: 760px) { .pa__tisch { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; } .pa__karte { min-height: 48px; font-size: 18px; } .pa__paare { grid-template-columns: minmax(0, 1fr); } .pa__paare .pa__paar--da { font-size: 17px; } }
@media (prefers-reduced-motion: reduce) { .pa__karte { transition: none; } .pa__paare .pa__paar--da { animation: none; } }
</style>
