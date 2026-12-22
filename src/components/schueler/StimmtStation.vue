<script setup lang="ts">
/* Station «Stimmt die Rechnung?» (Lektion «Terme umformen», Schritt 4): aufgelöste Klammern in «stimmt» und «stimmt nicht» sortieren, dann die falschen verbessern. */
import { computed, ref } from 'vue'
import { kurzTerm, pruefeKurz, type Stimmt } from '../../api/lernenL4'
import { standMelden, type StandDaten } from '../../composables/stationStand'
import StationFortschritt from './StationFortschritt.vue'
import { useAufgabenFolge } from './aufgabenFolge'
import { useEinstieg } from './einstieg'
import { useZiehen } from './ziehen'

const props = defineProps<{ daten: Stimmt; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const aufgaben = props.daten.aufgaben
const f = useAufgabenFolge({ start: props.start, anzahl: aufgaben.length, versuche: () => 2, hinweise: (i) => aufgaben[i]?.hinweise ?? [], fertig: (ok, h) => emit('fertig', ok, h), naechste: () => naechste() })
const { rede, nr, ausgang, tipp, hinweisNr, hinweisText, wackeln, alleFertig } = f
const { saetze, sichtbar, weiterSatz } = useEinstieg(() => props.daten.rede, rede)
const jetzt = computed(() => aufgaben[Math.min(nr.value, aufgaben.length - 1)])
const offen = computed(() => rede.value >= 2 && !alleFertig.value && ausgang.value[nr.value] === 'offen')
type Ort = 'stapel' | 'ja' | 'nein'
const karten = props.daten.karten
const orte = ref<Ort[]>(f.z('orte', karten.map(() => 'stapel')))
const gewaehlt = ref(-1)
const falschKarte = ref(-1)
const term = ref(f.z('term', ''))
/** Verbesserte Rechnungen: linke Seite → richtiges Ergebnis */
const verbessert = ref<Record<string, string>>(f.z('verbessert', {}))
const FAECHER: { id: Ort; name: string }[] = [{ id: 'ja', name: '✓ stimmt' }, { id: 'nein', name: '✗ stimmt nicht' }]
function naechste() { term.value = ''; gewaehlt.value = -1 }
const spielt = computed(() => offen.value && jetzt.value.art === 'sortieren')
const sortiert = computed(() => orte.value.every((o) => o !== 'stapel'))
const { zug, greif, schieb, lassLos, getippt } = useZiehen<number>({ darf: () => spielt.value, fallen: (i, ziel) => leg(i, (ziel ?? 'stapel') as Ort) })
function leg(i: number, o: Ort) { orte.value[i] = o; gewaehlt.value = -1; falschKarte.value = -1; tipp.value = '' }
function tippe(i: number) { if (orte.value[i] !== 'stapel') leg(i, 'stapel'); else { gewaehlt.value = gewaehlt.value === i ? -1 : i; tipp.value = '' } }
function tippeFach(o: Ort) { if (spielt.value && gewaehlt.value >= 0) leg(gewaehlt.value, o) }
const richtigerOrt = (i: number): Ort => (karten[i].stimmt ? 'ja' : 'nein')

const kannPruefen = computed(() => offen.value && (jetzt.value.art === 'sortieren' ? sortiert.value : term.value.trim() !== ''))
function loesen() {
  const a = jetzt.value
  falschKarte.value = -1
  if (a.art === 'sortieren') orte.value = karten.map((_, i) => richtigerOrt(i))
  else { term.value = kurzTerm(a.loesung); verbessert.value[a.links] = term.value }
}
function pruefen() {
  if (!kannPruefen.value) return
  const a = jetzt.value
  if (a.art === 'sortieren') {
    const i = karten.findIndex((_, k) => orte.value[k] !== richtigerOrt(k))
    if (i < 0) { f.richtig(); return }
    falschKarte.value = i
    f.falsch(`Die rote Karte liegt falsch. Setze n = 1 in ${karten[i].links} und in ${karten[i].rechts} ein.`, loesen)
    return
  }
  const p = pruefeKurz(term.value, a.loesung)
  if (p.ok) { verbessert.value[a.links] = kurzTerm(a.loesung); f.richtig() }
  else if (p.fast) tipp.value = term.value.includes('(') ? 'Das stimmt, aber die Klammer soll weg.' : p.tipp
  else f.falsch(p.tipp, loesen)
}
standMelden(() => ({ ...f.stand(), orte: orte.value, term: term.value, verbessert: verbessert.value }), (s) => emit('stand', s))
/** Für die Lehrperson: trägt die Lösung ein (Prüfen drückt sie selbst) */
function richtigEinsetzen() { if (rede.value < 2) rede.value = 2; if (offen.value) loesen() }
defineExpose({ richtigEinsetzen })
</script>

<template>
  <div class="st sr-station">
    <div class="st-rede" aria-live="polite">
      <p v-for="(t, k) in saetze" :key="k" :class="{ 'st-spaeter': !sichtbar(k) }">{{ t }}</p>
    </div>

    <section class="st-bild sr" :aria-label="daten.bildText" @pointermove="schieb" @pointerup="lassLos" @pointercancel="lassLos">
      <div v-if="rede < 2 || jetzt.art === 'sortieren'" class="sr__stapel" data-ziel="stapel">
        <template v-for="(k, i) in karten" :key="i"><button v-if="orte[i] === 'stapel'" type="button" class="sr__karte" :class="{ 'sr__karte--an': gewaehlt === i, 'sr__karte--fort': zug?.aktiv && zug.teil === i }" :disabled="!spielt" @pointerdown="greif($event, i)" @click="getippt(() => tippe(i))">{{ k.links }} = {{ k.rechts }}</button></template>
        <span v-if="sortiert" class="sr__leer">Alles sortiert</span>
      </div>
      <div class="sr__faecher">
        <div v-for="fach in FAECHER" :key="fach.id" class="sr__fach" :class="[`sr__fach--${fach.id}`, { 'sr__fach--ueber': zug?.aktiv && zug.ueber === fach.id, 'sr__fach--frei': gewaehlt >= 0 }]" :data-ziel="fach.id">
          <button type="button" class="sr__name" :disabled="!spielt || gewaehlt < 0" @click="tippeFach(fach.id)">{{ fach.name }}</button>
          <div class="sr__inhalt" @click.self="tippeFach(fach.id)">
            <template v-for="(k, i) in karten" :key="i">
              <button v-if="orte[i] === fach.id" type="button" class="sr__karte sr__karte--da" :class="{ 'sr__karte--fort': zug?.aktiv && zug.teil === i, 'sr__karte--rot': falschKarte === i, 'sr__karte--an': jetzt.art === 'verbessern' && jetzt.links === k.links && !alleFertig }" :disabled="!spielt" @pointerdown="greif($event, i)" @click="getippt(() => tippe(i))"><span>{{ k.links }} = <s v-if="verbessert[k.links]">{{ k.rechts }}</s><template v-else>{{ k.rechts }}</template></span><b v-if="verbessert[k.links]">{{ verbessert[k.links] }}</b></button>
            </template>
          </div>
        </div>
      </div>
      <Teleport to="body"><span v-if="zug?.aktiv" class="sr__karte sr__hand" :style="{ width: `${zug.breite}px`, transform: `translate(${zug.x}px, ${zug.y}px) translate(-50%, -60%) rotate(-2deg)` }" aria-hidden="true">{{ karten[zug.teil].links }} = {{ karten[zug.teil].rechts }}</span></Teleport>
    </section>
    <button v-if="rede < 2" type="button" class="st-knopf" @click="weiterSatz">Weiter</button>

    <template v-else>
      <section v-for="(a, i) in aufgaben" v-show="i <= nr" :key="i" class="st-aufgabe" :class="{ 'st-aufgabe--aktiv': i === nr, 'st-aufgabe--fertig': i !== nr, 'st-aufgabe--loesung': ausgang[i] === 'loesung' }">
        <p v-if="i === nr" class="st-auftrag st-auftrag--karte">{{ a.text }}</p>
        <p v-if="ausgang[i] !== 'offen'" class="st-satz">{{ a.danach }}</p>
        <template v-else-if="i === nr">
          <p v-if="a.art === 'sortieren'" class="st-satz">Ziehe jede Karte in ein Fach.</p>
          <p v-else class="st-satz">{{ a.links }} = <input v-model="term" class="st-eingabe st-eingabe--breit" :class="{ 'st-eingabe--falsch': wackeln }" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="14" aria-label="Dein Term" @input="tipp = ''" @keydown.enter.prevent="pruefen" /></p>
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
.sr { display: flex; flex-direction: column; gap: 16px; }
.sr__stapel { display: flex; flex-wrap: wrap; align-content: center; align-items: center; justify-content: center; gap: 10px; min-height: 112px; }
.sr__leer { font-size: 17px; font-weight: 600; color: var(--aufg-text-leise); }
.sr__karte { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 0 8px; box-sizing: border-box; min-height: 48px; padding: 4px 12px; border: 2px solid var(--aufg-gold-rand); border-radius: 12px; background: var(--st-tafel); color: var(--aufg-frage-text); font: inherit; font-size: 18px; font-weight: 800; white-space: nowrap; cursor: grab; touch-action: none; user-select: none; -webkit-user-select: none; }
.sr__karte:disabled { cursor: default; }
.sr__karte--an { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
.sr__karte--fort { opacity: 0.35; border-style: dashed; }
.sr__karte--rot { border-color: var(--aufg-falsch); }
.sr__karte--da { animation: sr-da 0.25s ease-out; }
.sr__karte s { text-decoration-color: var(--aufg-falsch); text-decoration-thickness: 3px; }
.sr__karte b { color: var(--aufg-richtig); }
.sr__faecher { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.sr__fach { display: flex; flex-direction: column; border: 2px dashed var(--aufg-gold-rand); border-radius: 12px; overflow: hidden; }
.sr__fach--frei, .sr__fach--ueber { border-color: var(--aufg-gold-1); }
.sr__fach--ueber { background: var(--aufg-gold-hinter); }
.sr__name { min-height: 40px; padding: 4px 8px; border: 0; background: var(--st-tafel); color: var(--aufg-richtig); font: inherit; font-size: 18px; font-weight: 800; }
.sr__fach--nein .sr__name { color: var(--aufg-falsch); }
.sr__name:disabled { opacity: 1; cursor: default; }
.sr__inhalt { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; min-height: 176px; padding: 10px; box-sizing: border-box; }
.sr__hand { position: fixed; left: 0; top: 0; z-index: 60; pointer-events: none; border-color: var(--aufg-gold-1); box-shadow: var(--knopf-kopf-schatten); }
@keyframes sr-da { from { transform: translateY(-14px); } }
/* Am Handy liegen die Fächer untereinander, damit eine ganze Rechnung hineinpasst */
@media (max-width: 760px) { .sr__stapel { min-height: 164px; gap: 8px; } .sr__karte { padding: 4px 8px; font-size: 17px; } .sr__faecher { grid-template-columns: minmax(0, 1fr); } .sr__inhalt { flex-flow: row wrap; min-height: 72px; padding: 8px; } }
@media (prefers-reduced-motion: reduce) { .sr__karte--da { animation: none; } }
</style>
