<script setup lang="ts">
/* Stationen «Pakete auspacken» und «Klammer und mehr» (Lektion «Terme umformen», Schritt 4): Pakete auf den Tisch ziehen, der Inhalt fällt heraus. Danach den Term ohne Klammer schreiben. Bei einem Minus kommt das Paket auf die Latte und nimmt etwas weg. */
import { computed, ref } from 'vue'
import { kurzTerm, pruefeKurz, type Auspacken } from '../../api/lernenL4'
import { standMelden, type StandDaten } from '../../composables/stationStand'
import StationFortschritt from './StationFortschritt.vue'
import { useAufgabenFolge } from './aufgabenFolge'
import { useEinstieg } from './einstieg'
import { termGleich } from '../../api/termPruefen'
import { useZiehen } from './ziehen'

const props = defineProps<{ daten: Auspacken; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const aufgaben = props.daten.aufgaben
const f = useAufgabenFolge({ start: props.start, anzahl: aufgaben.length, versuche: () => 2, hinweise: (i) => aufgaben[i]?.hinweise ?? [], fertig: (ok, h) => emit('fertig', ok, h), naechste: () => naechste() })
const { rede, nr, ausgang, tipp, hinweisNr, hinweisText, wackeln, alleFertig } = f
const { saetze, sichtbar, weiterSatz } = useEinstieg(() => props.daten.rede, rede)
const jetzt = computed(() => aufgaben[Math.min(nr.value, aufgaben.length - 1)])
const offen = computed(() => rede.value >= 2 && !alleFertig.value && ausgang.value[nr.value] === 'offen')
/** Nummern der schon geöffneten Pakete */
const auf = ref<number[]>(f.z('auf', []))
const term = ref(f.z('term', ''))
const satz = ref(f.z('satz', ''))
const muster = ref(f.z('muster', false))
function naechste() { auf.value = []; term.value = '' }
const mitPaket = computed(() => jetzt.value.art === 'auspacken' || jetzt.value.art === 'minus')
const alleAuf = computed(() => auf.value.length >= jetzt.value.anzahl)
const { zug, greif, schieb, lassLos, getippt } = useZiehen<number>({ darf: () => offen.value && mitPaket.value, fallen: (i, ziel) => { if (ziel) oeffne(i) } })
function oeffne(i: number) { if (offen.value && !auf.value.includes(i)) { auf.value.push(i); tipp.value = '' } }
/** Was auf dem Tisch liegt: links alles mit n, rechts die Zahlen */
const tisch = computed(() => {
  const a = jetzt.value, n = a.inhalt.lang === 1 ? 'n' : `${a.inhalt.lang}n`
  const ist = (t: string) => t.includes('n')
  return [
    [...a.lose.filter(ist).map((t) => ({ t, k: `lose${t}` })), ...auf.value.map((i) => ({ t: n, k: `n${i}` }))],
    [...a.lose.filter((t) => !ist(t)).map((t) => ({ t, k: `lose${t}` })), ...auf.value.map((i) => ({ t: String(a.inhalt.kurz), k: `z${i}` }))],
  ]
})
/** n ist auf der Latte absichtlich kein ganzer Zentimeter breit */
const N_BREIT = 3.4
const teilBreite = (cm: number) => `${(cm / (jetzt.value.ganz ?? 1)) * 100}%`

const kannPruefen = computed(() => offen.value && (!mitPaket.value || alleAuf.value) && term.value.trim() !== '')
function loesen() {
  const a = jetzt.value
  if (a.art === 'satz') { satz.value = a.muster!; muster.value = true; return }
  if (mitPaket.value) auf.value = Array.from({ length: a.anzahl }, (_, i) => i)
  term.value = kurzTerm(a.loesung)
}
function pruefen() {
  if (!kannPruefen.value) return
  const a = jetzt.value, p = pruefeKurz(term.value, a.loesung)
  if (p.ok) f.richtig()
  else if (p.fast) tipp.value = term.value.includes('(') ? 'Das stimmt, aber die Klammer soll weg.' : p.tipp
  else f.falsch(a.typisch.find((t) => termGleich(term.value, t.term))?.tipp ?? p.tipp, loesen)
}
standMelden(() => ({ ...f.stand(), auf: auf.value, term: term.value, satz: satz.value, muster: muster.value }), (s) => emit('stand', s))
/** Für die Lehrperson: trägt die Lösung ein (Prüfen drückt sie selbst) */
function richtigEinsetzen() { if (rede.value < 2) rede.value = 2; if (offen.value) loesen() }
defineExpose({ richtigEinsetzen })
</script>

<template>
  <div class="st pk-station">
    <div class="st-rede" aria-live="polite">
      <p v-for="(t, k) in saetze" :key="k" :class="{ 'st-spaeter': !sichtbar(k) }">{{ t }}</p>
    </div>

    <section class="st-bild pk" :aria-label="daten.bildText" @pointermove="schieb" @pointerup="lassLos" @pointercancel="lassLos">
      <p class="pk__rechnung">{{ jetzt.rechnung }}</p>
      <template v-if="mitPaket">
        <div class="pk__reihe">
          <div v-for="i in jetzt.anzahl" :key="`${nr}-${i}`" class="pk__platz">
            <button v-if="!auf.includes(i - 1)" type="button" class="pk__paket pk__paket--zu" :class="{ 'pk__paket--fort': zug?.aktiv && zug.teil === i - 1 }" :disabled="!offen" :aria-label="`Paket ${i} mit ${kurzTerm(jetzt.inhalt)} öffnen`" @pointerdown="greif($event, i - 1)" @click="getippt(() => oeffne(i - 1))">{{ kurzTerm(jetzt.inhalt) }}</button>
          </div>
        </div>
        <div v-if="jetzt.art === 'auspacken'" class="pk__tisch" :class="{ 'pk__tisch--ueber': zug?.aktiv && zug.ueber }" data-ziel="tisch">
          <span v-if="!auf.length && !jetzt.lose.length" class="pk__leer">{{ offen ? 'Ziehe die Pakete hierher' : 'Hier packst du aus' }}</span>
          <template v-else>
            <div v-for="(seite, s) in tisch" :key="s" class="pk__seite"><span v-for="x in seite" :key="x.k" class="pk__teil" :class="{ 'pk__teil--n': x.t.includes('n') }">{{ x.t }}</span></div>
          </template>
        </div>
        <div v-else class="pk__tisch pk__tisch--latte" :class="{ 'pk__tisch--ueber': zug?.aktiv && zug.ueber }" data-ziel="latte">
          <div class="pk__latte">
            <span v-for="k in jetzt.ganz" :key="k" class="st-brett st-brett--kurz"><i /></span>
            <template v-if="auf.length">
              <span class="pk__weg pk__weg--n" :style="{ width: teilBreite(N_BREIT), right: 0 }">−n</span>
              <span class="pk__weg" :style="{ width: teilBreite(jetzt.inhalt.kurz), right: teilBreite(N_BREIT) }">−{{ jetzt.inhalt.kurz }}</span>
            </template>
          </div>
          <span class="pk__leer">{{ auf.length ? 'Was bleibt, ist der Rest links.' : `Latte: ${jetzt.ganz} cm. Ziehe das Paket hierher.` }}</span>
        </div>
      </template>
      <Teleport to="body"><span v-if="zug?.aktiv" class="pk__paket pk__hand" :style="{ width: `${zug.breite}px`, transform: `translate(${zug.x}px, ${zug.y}px) translate(-50%, -60%) rotate(-2deg)` }" aria-hidden="true">{{ kurzTerm(jetzt.inhalt) }}</span></Teleport>
    </section>
    <button v-if="rede < 2" type="button" class="st-knopf" @click="weiterSatz">Weiter</button>

    <template v-else>
      <section v-for="(a, i) in aufgaben" v-show="i <= nr" :key="i" class="st-aufgabe" :class="{ 'st-aufgabe--aktiv': i === nr, 'st-aufgabe--fertig': i !== nr, 'st-aufgabe--loesung': ausgang[i] === 'loesung' }">
        <p v-if="i === nr" class="st-auftrag st-auftrag--karte">{{ a.text }}</p>
        <p v-if="ausgang[i] !== 'offen'" class="st-satz">{{ a.danach }}</p>
        <template v-else-if="i === nr && a.art === 'satz'">
          <textarea v-model="satz" class="st-textfeld" rows="3" maxlength="300" :disabled="muster" placeholder="Schreibe hier einen Satz." aria-label="Dein Satz" />
          <div v-if="!muster" class="st-knoepfe"><button type="button" class="st-knopf" :disabled="satz.trim().length < 12" @click="muster = true">Fertig</button></div>
          <template v-else>
            <p class="st-meldung"><b>So könnte eine Antwort lauten:</b> {{ a.muster }}</p>
            <p class="st-satz">Sagt dein Satz dasselbe?</p>
            <div class="st-knoepfe">
              <button type="button" class="st-knopf" @click="f.richtig">Ähnlich</button>
              <button type="button" class="st-knopf st-knopf--zweit" @click="f.richtig">Anders</button>
            </div>
          </template>
        </template>
        <template v-else-if="i === nr">
          <p v-if="mitPaket && !alleAuf" class="st-satz">{{ a.art === 'minus' ? 'Ziehe das Paket auf die Latte.' : 'Ziehe jedes Paket auf den Tisch.' }}</p>
          <p v-else class="st-satz">{{ a.rechnung }} = <input v-model="term" class="st-eingabe st-eingabe--breit" :class="{ 'st-eingabe--falsch': wackeln }" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="14" aria-label="Dein Term" @input="tipp = ''" @keydown.enter.prevent="pruefen" /></p>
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
.pk { display: flex; flex-direction: column; gap: 16px; }
.pk__rechnung { margin: 0; text-align: center; font-size: 26px; font-weight: 800; color: var(--aufg-frage-text); }
.pk__reihe { display: flex; justify-content: center; gap: 14px; }
/* Der leere Platz bleibt stehen, damit nichts springt */
.pk__platz { width: 112px; height: 84px; box-sizing: border-box; border: 2px dashed var(--aufg-chip-rand); border-radius: 10px; }
.pk__platz .pk__paket { width: calc(100% + 4px); margin: -2px; }
/* Ein Paket: Schachtel mit Band, darauf der Inhalt */
.pk__paket { position: relative; display: grid; place-items: center; box-sizing: border-box; width: 112px; height: 84px; padding: 22px 4px 4px; border: 2px solid var(--aufg-gold-rand); border-radius: 10px; background: linear-gradient(180deg, var(--aufg-gold-rand) 0 18px, transparent 18px), var(--st-tafel); color: var(--aufg-frage-text); font: inherit; font-size: 20px; font-weight: 800; white-space: nowrap; user-select: none; -webkit-user-select: none; }
.pk__paket::before { content: ''; position: absolute; top: 0; left: 50%; width: 16px; height: 18px; margin-left: -8px; background: var(--aufg-gold-1); }
.pk__paket--zu { cursor: grab; touch-action: none; }
.pk__paket--zu:disabled { cursor: default; }
.pk__paket--fort { opacity: 0.35; }
.pk__tisch { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); align-items: center; box-sizing: border-box; min-height: 124px; padding: 12px; border: 2px dashed var(--aufg-gold-rand); border-radius: 12px; }
.pk__tisch--ueber { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
.pk__tisch--latte { grid-template-columns: minmax(0, 1fr); gap: 10px; }
.pk__leer { grid-column: 1 / -1; text-align: center; font-size: 17px; font-weight: 600; color: var(--aufg-text-leise); }
.pk__seite { display: flex; flex-wrap: wrap; align-content: center; justify-content: center; gap: 8px; }
.pk__seite + .pk__seite { align-self: stretch; border-left: 1px solid var(--aufg-chip-rand); }
.pk__teil { display: grid; place-items: center; box-sizing: border-box; min-width: 42px; height: 42px; padding: 0 8px; border: 2px solid var(--aufg-gold-rand); border-radius: 8px; background: var(--st-einmal); color: var(--aufg-frage-text); font: inherit; font-size: 18px; font-weight: 800; }
.pk__teil--n { background: var(--st-jedes); color: var(--farbe-kopf); }
.pk__teil { animation: pk-fall 0.4s ease-in; }
.pk__latte { position: relative; display: flex; }
.pk__latte .st-brett { flex: 1 1 0; min-width: 0; }
/* Weggenommenes: blass und schraffiert über der Latte */
.pk__weg { position: absolute; top: 0; bottom: 0; display: grid; place-items: center; box-sizing: border-box; border: 2px solid var(--aufg-falsch); border-radius: 5px; background: repeating-linear-gradient(135deg, var(--aufg-chip-rand) 0 3px, transparent 3px 10px), var(--st-tafel); color: var(--aufg-frage-text); font-size: 18px; font-weight: 800; animation: pk-fall 0.4s ease-in; }
.pk__weg--n { background: repeating-linear-gradient(135deg, var(--st-jedes) 0 3px, transparent 3px 10px), var(--st-tafel); }
.pk__hand { position: fixed; left: 0; top: 0; z-index: 60; pointer-events: none; border-color: var(--aufg-gold-1); box-shadow: var(--knopf-kopf-schatten); }
@keyframes pk-fall { from { transform: translateY(-46px); opacity: 0; } }
@media (max-width: 760px) { .pk__reihe { gap: 8px; } .pk__platz { flex: 1 1 0; max-width: 104px; min-width: 0; height: 74px; } .pk__paket { height: 74px; font-size: 17px; } .pk__rechnung { font-size: 23px; } .pk__tisch { padding: 10px 6px; } }
@media (prefers-reduced-motion: reduce) { .pk__teil, .pk__weg { animation: none; } }
</style>
