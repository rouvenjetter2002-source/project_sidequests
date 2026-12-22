<script setup lang="ts">
/* Station «Die Termmauer» (Lektion «Terme umformen», Schritt 3): Jeder Stein ist die Summe der beiden Steine darunter. Zuerst Steine setzen, dann beschriften, dann auch nach unten rechnen. */
import { computed, ref } from 'vue'
import { kurzTerm, pruefeKurz, type Mauer } from '../../api/lernenL4'
import { standMelden, type StandDaten } from '../../composables/stationStand'
import StationFortschritt from './StationFortschritt.vue'
import { useAufgabenFolge } from './aufgabenFolge'
import { useEinstieg } from './einstieg'
import { useZiehen } from './ziehen'

const props = defineProps<{ daten: Mauer; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const aufgaben = props.daten.aufgaben
const f = useAufgabenFolge({ start: props.start, anzahl: aufgaben.length, versuche: () => 2, hinweise: (i) => aufgaben[i]?.hinweise ?? [], fertig: (ok, h) => emit('fertig', ok, h), naechste: () => naechste() })
const { rede, nr, ausgang, tipp, hinweisNr, hinweisText, alleFertig } = f
const { saetze, sichtbar, weiterSatz } = useEinstieg(() => props.daten.rede, rede)
const jetzt = computed(() => aufgaben[Math.min(nr.value, aufgaben.length - 1)])
const offen = computed(() => rede.value >= 2 && !alleFertig.value && ausgang.value[nr.value] === 'offen')
/** Was auf den sechs Steinen steht (nur die leeren zählen) */
const text = ref<string[]>(f.z('text', Array(6).fill('')))
const gewaehlt = ref('')
const rot = ref(-1)
function naechste() { text.value = Array(6).fill(''); gewaehlt.value = ''; rot.value = -1 }
const REIHEN = [[0], [1, 2], [3, 4, 5]]
const leer = (i: number) => rede.value >= 2 && jetzt.value.offen.includes(i)
/** Während der Erklärung leuchten ein Stein und die beiden darunter */
const zeigt = (i: number) => rede.value < 2 && sichtbar(1) && [1, 3, 4].includes(i)
const steht = (i: number) => (leer(i) ? text.value[i] : kurzTerm(jetzt.value.steine[i]))
const spielt = computed(() => offen.value && jetzt.value.art === 'ziehen')
const lose = computed(() => jetzt.value.vorrat.filter((t) => !text.value.includes(t)))

/* ---------- Ziehen: lose Steine auf leere Plätze, zurück oder von Platz zu Platz ---------- */
const { zug, greif, schieb, lassLos, getippt } = useZiehen<string>({ darf: () => spielt.value, fallen: (t, ziel) => setze(t, ziel === null ? -1 : Number(ziel)) })
function setze(t: string, platz: number) {
  const vorher = text.value.indexOf(t)
  if (vorher >= 0) text.value[vorher] = platz >= 0 ? text.value[platz] : ''
  if (platz >= 0) text.value[platz] = t
  gewaehlt.value = ''; tipp.value = ''; rot.value = -1
}
function tippePlatz(i: number) { if (gewaehlt.value) setze(gewaehlt.value, i); else if (text.value[i]) setze(text.value[i], -1) }

const kannPruefen = computed(() => offen.value && jetzt.value.offen.every((i) => text.value[i].trim() !== ''))
function loesen() { rot.value = -1; for (const i of jetzt.value.offen) text.value[i] = kurzTerm(jetzt.value.steine[i]) }
function pruefen() {
  if (!kannPruefen.value) return
  const a = jetzt.value
  for (const i of a.offen) {
    const p = pruefeKurz(text.value[i], a.steine[i])
    if (p.ok) continue
    rot.value = i
    if (p.fast) { tipp.value = `Roter Stein: ${p.tipp}`; return }
    f.falsch(a.art === 'ziehen' ? 'Der rote Stein passt nicht. Zähle die beiden Steine darunter zusammen.' : `Roter Stein: ${p.tipp}`, loesen)
    return
  }
  rot.value = -1; f.richtig()
}
standMelden(() => ({ ...f.stand(), text: text.value }), (s) => emit('stand', s))
/** Für die Lehrperson: trägt die Lösung ein (Prüfen drückt sie selbst) */
function richtigEinsetzen() { if (rede.value < 2) rede.value = 2; if (offen.value) loesen() }
defineExpose({ richtigEinsetzen })
</script>

<template>
  <div class="st ma-station">
    <div class="st-rede" aria-live="polite">
      <p v-for="(t, k) in saetze" :key="k" :class="{ 'st-spaeter': !sichtbar(k) }">{{ t }}</p>
    </div>

    <section class="st-bild ma" :aria-label="daten.bildText" @pointermove="schieb" @pointerup="lassLos" @pointercancel="lassLos">
      <div class="ma__mauer">
        <div v-for="(reihe, k) in REIHEN" :key="k" class="ma__reihe">
          <template v-for="i in reihe" :key="i">
            <input v-if="leer(i) && jetzt.art === 'tippen' && offen" v-model="text[i]" class="ma__stein ma__stein--feld" :class="{ 'ma__stein--rot': rot === i }" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="9" placeholder="?" :aria-label="`Term für Stein ${i + 1}`" @input="tipp = ''; rot = -1" @keydown.enter.prevent="pruefen" />
            <button v-else-if="leer(i) && spielt" type="button" class="ma__stein ma__stein--platz" :class="{ 'ma__stein--rot': rot === i, 'ma__stein--da': text[i], 'ma__stein--ueber': (zug?.aktiv && zug.ueber === String(i)) || gewaehlt }" :data-ziel="i" :aria-label="text[i] ? `${text[i]} wegnehmen` : 'Leerer Platz'" @pointerdown="text[i] && greif($event, text[i])" @click="getippt(() => tippePlatz(i))">{{ text[i] || '?' }}</button>
            <span v-else class="ma__stein" :class="{ 'ma__stein--neu': leer(i), 'ma__stein--zeigt': zeigt(i) }">{{ steht(i) }}</span>
          </template>
        </div>
      </div>
      <div v-if="rede >= 2 && !alleFertig && jetzt.art === 'ziehen'" class="ma__lose" role="group" aria-label="Lose Steine">
        <button v-for="t in lose" :key="t" type="button" class="ma__karte" :disabled="!spielt" :class="{ 'ma__karte--an': gewaehlt === t, 'ma__karte--fort': zug?.aktiv && zug.teil === t }" @pointerdown="greif($event, t)" @click="getippt(() => { gewaehlt = gewaehlt === t ? '' : t; tipp = '' })">{{ t }}</button>
      </div>
      <Teleport to="body"><span v-if="zug?.aktiv" class="ma__karte ma__hand" :style="{ width: `${zug.breite}px`, transform: `translate(${zug.x}px, ${zug.y}px) translate(-50%, -60%) rotate(-2deg)` }" aria-hidden="true">{{ zug.teil }}</span></Teleport>
    </section>
    <button v-if="rede < 2" type="button" class="st-knopf" @click="weiterSatz">Weiter</button>

    <template v-else>
      <section v-for="(a, i) in aufgaben" v-show="i <= nr" :key="i" class="st-aufgabe" :class="{ 'st-aufgabe--aktiv': i === nr, 'st-aufgabe--fertig': i !== nr, 'st-aufgabe--loesung': ausgang[i] === 'loesung' }">
        <p v-if="i === nr" class="st-auftrag st-auftrag--karte">{{ a.text }}</p>
        <p v-if="ausgang[i] !== 'offen'" class="st-satz">{{ a.danach }}</p>
        <template v-else-if="i === nr">
          <p class="st-satz">Jeder Stein ist so viel wie die beiden Steine darunter zusammen.</p>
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
.ma { display: flex; flex-direction: column; gap: 20px; }
.ma__mauer { display: flex; flex-direction: column; gap: 6px; width: min(100%, 520px); margin: 0 auto; }
.ma__reihe { display: flex; justify-content: center; gap: 6px; }
/* Alle Steine sind genau ein Drittel der Mauer breit, so liegt jeder auf der Fuge der unteren */
.ma__stein { display: grid; place-items: center; flex: none; width: calc((100% - 12px) / 3); height: 64px; box-sizing: border-box; margin: 0; padding: 0 4px; border: 2px solid var(--aufg-gold-rand); border-radius: 8px; background: var(--st-einmal); color: var(--aufg-frage-text); font: inherit; font-size: 22px; font-weight: 800; text-align: center; white-space: nowrap; transition: border-color 0.2s, background 0.2s; }
.ma__stein--feld, .ma__stein--platz { background: var(--aufg-faerbe-leer); }
.ma__stein--platz { border-style: dashed; color: var(--aufg-text-leise); touch-action: none; user-select: none; -webkit-user-select: none; }
.ma__stein--feld { display: block; place-items: normal; outline: none; user-select: text; }
.ma__stein--feld::placeholder { text-align: center; color: var(--aufg-text-leise); opacity: 1; }
.ma__stein--feld:focus { border-color: var(--aufg-antwort-e-1); }
.ma__stein--ueber { border-color: var(--aufg-gold-1); }
.ma__stein--da { border-style: solid; background: var(--st-tafel); color: var(--aufg-frage-text); cursor: grab; }
.ma__stein--neu { border-color: var(--aufg-richtig); }
.ma__stein--zeigt { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
.ma__stein--rot { border-color: var(--aufg-falsch); }
.ma__lose { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 10px; min-height: 50px; padding-top: 16px; border-top: 1px solid var(--aufg-chip-rand); }
.ma__karte { display: grid; place-items: center; box-sizing: border-box; min-width: 62px; min-height: 50px; padding: 4px 12px; border: 2px solid var(--aufg-gold-rand); border-radius: 12px; background: var(--st-tafel); color: var(--aufg-frage-text); font: inherit; font-size: 20px; font-weight: 800; white-space: nowrap; cursor: grab; touch-action: none; user-select: none; -webkit-user-select: none; }
.ma__karte:disabled { cursor: default; }
.ma__karte--an { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
.ma__karte--fort { opacity: 0.35; border-style: dashed; }
.ma__hand { position: fixed; left: 0; top: 0; z-index: 60; pointer-events: none; border-color: var(--aufg-gold-1); box-shadow: var(--knopf-kopf-schatten); }
@media (max-width: 760px) { .ma__stein { height: 56px; font-size: 18px; } .ma__karte { min-height: 48px; font-size: 18px; } .ma__lose { min-height: 106px; } }
@media (prefers-reduced-motion: reduce) { .ma__stein { transition: none; } }
</style>
