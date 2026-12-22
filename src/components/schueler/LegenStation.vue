<script setup lang="ts">
/* Station «Mit Beuteln legen» (Lektion «Rechtecke und Zahlentricks», Schritt 3): jede Anweisung mit Beuteln und Kugeln auf dem Tisch nachlegen. Hinlegen durch Ziehen oder Antippen, wegnehmen durch Antippen oder Drüberwischen. */
import { computed, ref } from 'vue'
import { mengeText, trickStaende, type Legen, type TrickStand } from '../../api/lernenL5'
import { standMelden, type StandDaten } from '../../composables/stationStand'
import BeutelBild from './BeutelBild.vue'
import TrickFigur from './TrickFigur.vue'
import { useZiehen } from './ziehen'
import StationFortschritt from './StationFortschritt.vue'
import { useAufgabenFolge } from './aufgabenFolge'
import { useEinstieg } from './einstieg'

const props = defineProps<{ daten: Legen; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const d = props.daten, aufgaben = d.aufgaben
const f = useAufgabenFolge({ start: props.start, anzahl: aufgaben.length, versuche: () => 2, hinweise: (i) => aufgaben[i]?.hinweise ?? [], fertig: (ok, h) => emit('fertig', ok, h), naechste: () => { antwort.value = ''; liegt.value = { ...jetzt.value.start } } })
const { rede, nr, ausgang, tipp, hinweisNr, hinweisText, wackeln, alleFertig } = f
const { saetze, sichtbar, weiterSatz } = useEinstieg(() => d.rede, rede)
const jetzt = computed(() => aufgaben[Math.min(nr.value, aufgaben.length - 1)])
const offen = computed(() => rede.value >= 2 && !alleFertig.value && ausgang.value[nr.value] === 'offen')
const staende = trickStaende(d.schritte)
const A_MAX = 4, B_MAX = 20
/** Was auf dem Tisch liegt */
const liegt = ref<TrickStand>(f.z('liegt', { ...jetzt.value.start }))
const antwort = ref(f.z('antwort', ''))
const legt = computed(() => offen.value && jetzt.value.art === 'legen')
const VORRAT: TrickStand[] = [{ a: 1, b: 0 }, { a: 0, b: 1 }, { a: 0, b: 5 }]
function dazu(x: TrickStand) { liegt.value = { a: Math.min(A_MAX, liegt.value.a + x.a), b: Math.min(B_MAX, liegt.value.b + x.b) }; tipp.value = '' }
const { zug, greif, schieb, lassLos, getippt } = useZiehen<number>({ darf: () => legt.value, fallen: (i, ziel) => { if (ziel === 'tisch') dazu(VORRAT[i]) } })

/* Wegnehmen: antippen oder mit gedrücktem Finger drüberwischen. Jedes Stück hat eine Nummer, damit genau das berührte verschwindet */
const wischt = ref(false)
let zuletzt = ''
function nimm(art: 'a' | 'b') { if (liegt.value[art] > 0) { liegt.value = { ...liegt.value, [art]: liegt.value[art] - 1 }; tipp.value = '' } }
function beruehre(e: PointerEvent) {
  const stueck = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-stueck]')?.dataset.stueck ?? ''
  /* Nach dem Wegnehmen rückt das nächste Stück nach: Erst wenn der Finger weiterfährt, zählt es */
  if (stueck && stueck !== zuletzt) { nimm(stueck[0] as 'a' | 'b') }
  zuletzt = stueck
}
function wischStart(e: PointerEvent) { if (!legt.value) return; (e.target as HTMLElement).releasePointerCapture?.(e.pointerId); wischt.value = true; zuletzt = ''; beruehre(e) }
function wische(e: PointerEvent) { if (wischt.value && legt.value) beruehre(e) }

const kannPruefen = computed(() => offen.value && (jetzt.value.art === 'legen' || antwort.value.trim() !== ''))
function loesen() { liegt.value = { ...jetzt.value.soll }; if (jetzt.value.richtig !== undefined) antwort.value = jetzt.value.richtig }
function pruefen() {
  if (!kannPruefen.value) return
  const a = jetzt.value, x = liegt.value, s = d.schritte[a.zeile - 1]
  if (a.art === 'zahl') { if (antwort.value.trim() === a.richtig) f.richtig(); else f.falsch(a.tipp, loesen); return }
  if (x.a === a.soll.a && x.b === a.soll.b) { f.richtig(); return }
  const vorher = `Vorher auf dem Tisch: ${mengeText(a.start)}.`
  /* Noch nichts gelegt: zählt nicht als Versuch */
  if (x.a === a.start.a && x.b === a.start.b) { tipp.value = 'Auf dem Tisch hat sich noch nichts verändert.'; return }
  f.falsch(s.art === 'mal' ? (x.b === a.soll.b ? 'Die Kugeln stimmen. Und die Beutel?' : x.a === a.soll.a ? 'Die Beutel stimmen. Aber auch die Kugeln werden mehr.' : `${vorher} Jetzt muss alles ${s.z}-mal da sein.`)
      : s.art === 'durch' ? (x.a !== a.soll.a ? `${vorher} Wie viele Beutel sind es, wenn du alles gerecht teilst?` : 'Die Beutel stimmen. Teile auch die Kugeln.')
        : s.art === 'weg' ? 'Deine Zahl ist im Beutel. Nimm genau das weg.'
          : x.a !== a.soll.a ? 'Im Beutel ist deine Zahl. Hier geht es nur um einzelne Kugeln.' : `${vorher} Zähle die einzelnen Kugeln nochmals.`, loesen)
}
standMelden(() => ({ ...f.stand(), liegt: liegt.value, antwort: antwort.value }), (s) => emit('stand', s))
/** Für die Lehrperson: trägt die Lösung ein (Prüfen drückt sie selbst) */
function richtigEinsetzen() { if (rede.value < 2) rede.value = 2; if (offen.value) loesen() }
defineExpose({ richtigEinsetzen })
</script>

<template>
  <div class="st lt-station">
    <div class="st-rede" aria-live="polite">
      <p v-for="(t, k) in saetze" :key="k" :class="{ 'st-spaeter': !sichtbar(k) }">{{ t }}</p>
    </div>

    <section class="st-bild lt" :aria-label="d.bildText" @pointermove="schieb($event); wische($event)" @pointerup="lassLos($event); wischt = false" @pointercancel="lassLos($event); wischt = false" @pointerleave="wischt = false">
      <TrickFigur knapp :schritte="d.schritte" :terme="rede < 2 ? 1 : alleFertig || jetzt.art === 'zahl' ? staende.length : jetzt.zeile + (offen ? 0 : 1)" :hell="rede >= 2 && !alleFertig ? jetzt.zeile : undefined" />
      <div class="lt__tisch" :class="{ 'lt__tisch--an': zug?.aktiv && zug.ueber === 'tisch', 'st-wackel': wackeln && jetzt.art === 'legen' }" data-ziel="tisch" :aria-label="`Auf dem Tisch: ${mengeText(liegt)}`" @pointerdown="wischStart">
        <TransitionGroup name="lt" tag="div" class="lt__beutel">
          <button v-for="k in liegt.a" :key="k" type="button" class="lt__stueck" :data-stueck="`a${k}`" :disabled="!legt" aria-label="Beutel wegnehmen" @keydown.enter.prevent="nimm('a')"><BeutelBild :a="1" :b="0" /></button>
        </TransitionGroup>
        <TransitionGroup name="lt" tag="div" class="lt__kugeln">
          <button v-for="k in liegt.b" :key="k" type="button" class="lt__stueck lt__stueck--kugel" :data-stueck="`b${k}`" :disabled="!legt" aria-label="Kugel wegnehmen" @keydown.enter.prevent="nimm('b')"><BeutelBild :a="0" :b="1" /></button>
        </TransitionGroup>
        <span v-if="!liegt.a && !liegt.b" class="lt__leer">Der Tisch ist leer.</span>
      </div>
      <div class="lt__vorrat" aria-label="Vorrat">
        <button v-for="(v, i) in VORRAT" :key="i" type="button" class="lt__vor" :disabled="!legt" :aria-label="`${mengeText(v)} auf den Tisch legen`" @pointerdown="greif($event, i)" @click="getippt(() => { if (legt) dazu(v) })"><BeutelBild :a="v.a" :b="v.b" /><small>{{ mengeText(v) }}</small></button>
      </div>
      <Teleport to="body"><span v-if="zug?.aktiv" class="lt__hand" :style="{ transform: `translate(${zug.x}px, ${zug.y}px) translate(-50%, -60%)` }" aria-hidden="true"><BeutelBild :a="VORRAT[zug.teil].a" :b="VORRAT[zug.teil].b" /></span></Teleport>
    </section>
    <button v-if="rede < 2" type="button" class="st-knopf" @click="weiterSatz">Weiter</button>

    <template v-else>
      <section v-for="(a, i) in aufgaben" v-show="i <= nr" :key="i" class="st-aufgabe" :class="{ 'st-aufgabe--aktiv': i === nr, 'st-aufgabe--fertig': i !== nr, 'st-aufgabe--loesung': ausgang[i] === 'loesung' }">
        <p v-if="i === nr" class="st-auftrag st-auftrag--karte">{{ a.text }}</p>
        <p v-if="ausgang[i] !== 'offen'" class="st-satz">{{ a.danach }}</p>
        <template v-else-if="i === nr">
          <p v-if="a.art === 'legen'" class="st-satz">Dazulegen: hinaufziehen. Wegnehmen: antippen oder drüberwischen.</p>
          <p v-else class="st-satz">Beutel: <input v-model="antwort" class="st-eingabe" :class="{ 'st-eingabe--falsch': wackeln }" type="text" inputmode="numeric" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="10" aria-label="Anzahl Beutel" @input="tipp = ''" @keydown.enter.prevent="pruefen" /></p>
          <div class="st-knoepfe">
            <button type="button" class="st-knopf" :disabled="!kannPruefen" @click="pruefen">Prüfen</button>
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
.lt { display: flex; flex-direction: column; gap: 12px; }
.lt__tisch { position: relative; display: flex; align-items: center; justify-content: center; gap: 16px; height: 148px; box-sizing: border-box; padding: 10px; border: 2px solid var(--aufg-gold-rand); border-radius: 14px; background: var(--st-tafel); touch-action: none; user-select: none; -webkit-user-select: none; }
.lt__tisch--an { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
.lt__beutel { display: flex; gap: 4px; }
/* Immer 5 Kugeln nebeneinander, damit das Kind nicht einzeln zählen muss */
.lt__kugeln { display: grid; grid-template-columns: repeat(5, 28px); gap: 2px; }
.lt__kugeln:empty, .lt__beutel:empty { display: none; }
.lt__stueck { --bb-mass: 1.4px; flex: none; width: 48px; padding: 0; border: 0; background: none; cursor: pointer; }
.lt__stueck:disabled { cursor: default; }
.lt__stueck--kugel { --bb-mass: 1.7px; width: 28px; height: 28px; }
.lt__leer { font-size: 18px; font-weight: 600; color: var(--aufg-text-leise); }
.lt__vorrat { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
.lt__vor { --bb-mass: 1.1px; display: flex; flex-direction: column; align-items: center; justify-content: space-between; gap: 6px; min-height: 72px; padding: 8px 6px; border: 2px dashed var(--aufg-gold-rand); border-radius: 12px; background: none; color: var(--aufg-frage-text); font: inherit; cursor: grab; touch-action: none; user-select: none; -webkit-user-select: none; }
.lt__vor:disabled { cursor: default; opacity: 0.6; }
.lt__vor small { font-size: 15px; font-weight: 700; white-space: nowrap; }
.lt__hand { --bb-mass: 1.5px; position: fixed; left: 0; top: 0; z-index: 60; width: 120px; display: grid; justify-items: center; pointer-events: none; }
.lt-enter-active { transition: opacity 0.25s, transform 0.25s; }
.lt-enter-from { opacity: 0; transform: translateY(-14px); }
@media (max-width: 760px) { .lt { gap: 8px; } .lt__tisch { gap: 6px; height: 124px; padding: 6px 2px; } .lt__kugeln { grid-template-columns: repeat(5, 22px); } .lt__stueck { --bb-mass: 0.85px; width: 29px; } .lt__stueck--kugel { width: 22px; height: 22px; --bb-mass: 1.35px; } .lt__vor { min-height: 62px; } }
@media (prefers-reduced-motion: reduce) { .lt-enter-active { transition: none; } }
</style>
