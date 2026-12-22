<script setup lang="ts">
/* Station «Kiste sortieren» (Lektion «Terme umformen», Schritt 3): Teile eines Terms in zwei Fächer ziehen, danach den kurzen Term schreiben. */
import { computed, ref } from 'vue'
import { kurzTerm, pruefeKurz, type Sortieren } from '../../api/lernenL4'
import { standMelden, type StandDaten } from '../../composables/stationStand'
import StationFortschritt from './StationFortschritt.vue'
import { useAufgabenFolge } from './aufgabenFolge'
import { useEinstieg } from './einstieg'
import { useZiehen } from './ziehen'

const props = defineProps<{ daten: Sortieren; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const aufgaben = props.daten.aufgaben
const f = useAufgabenFolge({ start: props.start, anzahl: aufgaben.length, versuche: () => 2, hinweise: (i) => aufgaben[i]?.hinweise ?? [], fertig: (ok, h) => emit('fertig', ok, h), naechste: () => naechste() })
const { rede, nr, ausgang, tipp, hinweisNr, hinweisText, wackeln, alleFertig } = f
const { saetze, sichtbar, weiterSatz } = useEinstieg(() => props.daten.rede, rede)
const jetzt = computed(() => aufgaben[Math.min(nr.value, aufgaben.length - 1)])
const offen = computed(() => rede.value >= 2 && !alleFertig.value && ausgang.value[nr.value] === 'offen')
type Ort = 'kiste' | 'n' | 'zahl'
const leer = (i: number): Ort[] => (aufgaben[i]?.teile ?? []).map(() => 'kiste')
/** Wo jedes Teil gerade liegt */
const orte = ref<Ort[]>(f.z('orte', leer(nr.value)))
if (orte.value.length !== jetzt.value.teile.length) orte.value = leer(nr.value)
const term = ref(f.z('term', ''))
const gewaehlt = ref(-1)
const FAECHER: { id: Ort; name: string }[] = [{ id: 'n', name: 'mit n' }, { id: 'zahl', name: 'nur Zahl' }]
function naechste() { orte.value = leer(nr.value); term.value = ''; gewaehlt.value = -1 }
const sortiert = computed(() => orte.value.every((o) => o !== 'kiste'))
const tippt = computed(() => jetzt.value.zu || sortiert.value)
const gehoert = (t: string): Ort => (t.includes('n') ? 'n' : 'zahl')
const { zug, greif, schieb, lassLos, getippt } = useZiehen<number>({ darf: () => offen.value && !jetzt.value.zu, fallen: (i, ziel) => leg(i, (ziel ?? 'kiste') as Ort) })
function leg(i: number, o: Ort) { orte.value[i] = o; gewaehlt.value = -1; tipp.value = '' }
/** Antippen statt ziehen: zuerst das Teil, dann das Fach. Ein Teil im Fach geht zurück in die Kiste. */
function tippe(i: number) { if (orte.value[i] !== 'kiste') leg(i, 'kiste'); else { gewaehlt.value = gewaehlt.value === i ? -1 : i; tipp.value = '' } }
function tippeFach(o: Ort) { if (offen.value && gewaehlt.value >= 0) leg(gewaehlt.value, o) }

const kannPruefen = computed(() => offen.value && tippt.value && term.value.trim() !== '')
function loesen() { orte.value = jetzt.value.teile.map(gehoert); term.value = kurzTerm(jetzt.value) }
function pruefen() {
  if (!kannPruefen.value) return
  const a = jetzt.value
  const daneben = a.zu ? -1 : a.teile.findIndex((t, i) => orte.value[i] !== gehoert(t))
  if (daneben >= 0) { f.falsch(`Das Teil ${a.teile[daneben]} liegt im falschen Fach.`, loesen); return }
  const p = pruefeKurz(term.value, a)
  if (p.ok) f.richtig()
  else if (p.fast) tipp.value = p.tipp
  else f.falsch(p.tipp, loesen)
}
standMelden(() => ({ ...f.stand(), orte: orte.value, term: term.value }), (s) => emit('stand', s))
/** Für die Lehrperson: trägt die Lösung ein (Prüfen drückt sie selbst) */
function richtigEinsetzen() { if (rede.value < 2) rede.value = 2; if (offen.value) loesen() }
defineExpose({ richtigEinsetzen })
</script>

<template>
  <div class="st so-station">
    <div class="st-rede" aria-live="polite">
      <p v-for="(t, k) in saetze" :key="k" :class="{ 'st-spaeter': !sichtbar(k) }">{{ t }}</p>
    </div>

    <section class="st-bild so" :aria-label="daten.bildText" @pointermove="schieb" @pointerup="lassLos" @pointercancel="lassLos">
      <div class="so__kiste" :class="{ 'so__kiste--zu': jetzt.zu }" data-ziel="kiste">
        <span v-if="jetzt.zu" class="so__leer">Die Kiste ist zu</span>
        <template v-for="(t, i) in jetzt.teile" v-else :key="i">
          <button v-if="orte[i] === 'kiste'" type="button" class="so__karte" :class="[`so__karte--${i % 3}`, { 'so__karte--an': gewaehlt === i, 'so__karte--fort': zug?.aktiv && zug.teil === i }]" :disabled="!offen" @pointerdown="greif($event, i)" @click="getippt(() => tippe(i))">{{ t }}</button>
        </template>
        <span v-if="!jetzt.zu && sortiert" class="so__leer">Alles sortiert</span>
      </div>
      <div v-if="!jetzt.zu" class="so__faecher">
        <div v-for="fach in FAECHER" :key="fach.id" class="so__fach" :class="[`so__fach--${fach.id}`, { 'so__fach--ueber': zug?.aktiv && zug.ueber === fach.id, 'so__fach--frei': gewaehlt >= 0 }]" :data-ziel="fach.id">
          <button type="button" class="so__name" :disabled="!offen || gewaehlt < 0" @click="tippeFach(fach.id)">{{ fach.name }}</button>
          <div class="so__inhalt" @click.self="tippeFach(fach.id)">
            <template v-for="(t, i) in jetzt.teile" :key="i"><button v-if="orte[i] === fach.id" type="button" class="so__karte so__karte--da" :class="{ 'so__karte--fort': zug?.aktiv && zug.teil === i }" :disabled="!offen" :aria-label="`${t} zurück in die Kiste`" @pointerdown="greif($event, i)" @click="getippt(() => tippe(i))">{{ t }}</button></template>
          </div>
        </div>
      </div>
      <Teleport to="body"><span v-if="zug?.aktiv" class="so__karte so__hand" :style="{ width: `${zug.breite}px`, transform: `translate(${zug.x}px, ${zug.y}px) translate(-50%, -60%) rotate(-2deg)` }" aria-hidden="true">{{ jetzt.teile[zug.teil] }}</span></Teleport>
    </section>
    <button v-if="rede < 2" type="button" class="st-knopf" @click="weiterSatz">Weiter</button>

    <template v-else>
      <section v-for="(a, i) in aufgaben" v-show="i <= nr" :key="i" class="st-aufgabe" :class="{ 'st-aufgabe--aktiv': i === nr, 'st-aufgabe--fertig': i !== nr, 'st-aufgabe--loesung': ausgang[i] === 'loesung' }">
        <p v-if="i === nr" class="st-auftrag st-auftrag--karte">{{ a.text }}</p>
        <p v-if="ausgang[i] !== 'offen'" class="st-satz">{{ a.danach }}</p>
        <template v-else-if="i === nr">
          <p v-if="!tippt" class="st-satz">{{ a.teile.join('+') }}</p>
          <p v-else class="st-satz">{{ a.teile.join('+') }} = <input v-model="term" class="st-eingabe st-eingabe--breit" :class="{ 'st-eingabe--falsch': wackeln }" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="14" aria-label="Dein Term" @input="tipp = ''" @keydown.enter.prevent="pruefen" /></p>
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
.so { display: flex; flex-direction: column; gap: 16px; }
/* Kiste aus Brettern: dicker Rand, dunkler Boden */
.so__kiste { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 12px 16px; box-sizing: border-box; min-height: 104px; padding: 16px; border: 6px solid var(--aufg-gold-rand); border-radius: 12px; background: var(--aufg-faerbe-leer); }
.so__kiste--zu { background: var(--st-tafel); }
.so__leer { font-size: 17px; font-weight: 600; color: var(--aufg-text-leise); }
.so__karte { display: grid; place-items: center; box-sizing: border-box; min-width: 62px; min-height: 50px; padding: 4px 12px; border: 2px solid var(--aufg-gold-rand); border-radius: 12px; background: var(--st-tafel); color: var(--aufg-frage-text); font: inherit; font-size: 20px; font-weight: 800; white-space: nowrap; cursor: grab; touch-action: none; user-select: none; -webkit-user-select: none; }
.so__karte:disabled { cursor: default; }
.so__karte--an { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
.so__karte--fort { opacity: 0.35; border-style: dashed; }
.so__hand { position: fixed; left: 0; top: 0; z-index: 60; pointer-events: none; border-color: var(--aufg-gold-1); box-shadow: var(--knopf-kopf-schatten); }
.so__karte--0 { transform: rotate(-4deg); }
.so__karte--1 { transform: translateY(4px) rotate(3deg); }
.so__karte--2 { transform: translateY(-3px) rotate(-1deg); }
.so__karte--da { animation: so-da 0.25s ease-out; }
.so__faecher { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.so__fach { display: flex; flex-direction: column; border: 2px dashed var(--aufg-gold-rand); border-radius: 12px; overflow: hidden; }
.so__fach--frei, .so__fach--ueber { border-color: var(--aufg-gold-1); }
.so__fach--ueber { background: var(--aufg-gold-hinter); }
/* Türkis gehört zu n, grau zur Zahl, wie bei den Brettern */
.so__name { min-height: 40px; padding: 4px 8px; border: 0; background: var(--st-einmal); color: var(--aufg-frage-text); font: inherit; font-size: 18px; font-weight: 800; }
.so__name:disabled { opacity: 1; cursor: default; }
.so__fach--n .so__name { background: var(--st-jedes); color: var(--farbe-kopf); }
.so__inhalt { flex: 1; display: flex; flex-wrap: wrap; align-content: center; align-items: center; justify-content: center; gap: 10px; min-height: 76px; padding: 12px; }
@keyframes so-da { from { transform: translateY(-14px); } }
@media (max-width: 760px) { .so__kiste { min-height: 150px; } .so__inhalt { min-height: 128px; padding: 10px 6px; gap: 8px; } .so__karte { min-width: 52px; min-height: 48px; padding: 4px 8px; font-size: 18px; } }
@media (prefers-reduced-motion: reduce) { .so__karte--da { animation: none; } }
</style>
