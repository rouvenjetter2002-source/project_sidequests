<script setup lang="ts">
/* Station «Das Budget» (Lektion «Terme im Alltag», Schritt 3): Wie viele Stück reichen für das Geld? Das Kind stellt eine Anzahl ein.
   Nach «Prüfen» zeigt der Balken, ob das Geld reicht. Danach Restgeld, ein zweites Budget und die Begründung. */
import { computed, ref } from 'vue'
import type { Budget } from '../../api/lernenL1'
import { standMelden, type StandDaten } from '../../composables/stationStand'
import StationFortschritt from './StationFortschritt.vue'
import WareBild from './WareBild.vue'
import { useAufgabenFolge } from './aufgabenFolge'
import { useEinstieg } from './einstieg'

const props = defineProps<{ daten: Budget; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const d = props.daten
const frei = d.frei ? [{ text: d.frei.aufgabe, tipp: '', hinweise: [] as string[], danach: '' }] : []
const aufgaben = [d.probieren, d.rest, d.zweites, ...(d.warum ? [d.warum] : []), ...frei]
const FREI = d.frei ? aufgaben.length - 1 : -1
const f = useAufgabenFolge({ start: props.start, anzahl: aufgaben.length, versuche: () => 2, hinweise: (i) => aufgaben[i]?.hinweise ?? [], fertig: (ok, h) => emit('fertig', ok, h), naechste: () => { zahl.value = '' } })
const { rede, nr, ausgang, tipp, hinweisNr, hinweisText, wackeln, alleFertig } = f
const { saetze, sichtbar, weiterSatz } = useEinstieg(() => d.rede, rede)
const offen = computed(() => rede.value >= 2 && !alleFertig.value && ausgang.value[nr.value] === 'offen')
function ziffern(e: Event): string { const el = e.target as HTMLInputElement; el.value = el.value.replace(/\D/g, '').slice(0, 4); tipp.value = ''; return el.value }
const p = d.ware.preis
const anzahl = ref(f.z('anzahl', 1))
/** Diese Anzahl zeigt der Balken (erst nach dem Prüfen) */
const gezeigt = ref<number | null>(f.z<number | null>('gezeigt', null))
const zahl = ref(f.z('zahl', ''))
const grund = ref<number | null>(null)
const satz = ref(f.z('satz', ''))
const muster = ref(f.z('muster', false))
/** Das Budget nimmt 72 Prozent der Breite ein, darüber sieht man, wenn es zu viel wird */
const proFranken = 72 / d.geld
const kosten = (k: number) => p * k + d.grund
const stelle = (um: number) => { if (offen.value) { anzahl.value = Math.max(1, Math.min(40, anzahl.value + um)); tipp.value = '' } }
const kannPruefen = computed(() => offen.value && (nr.value === 0 || (nr.value < 3 ? zahl.value !== '' : grund.value !== null)))
function loesen() {
  if (nr.value === 0) { anzahl.value = d.probieren.n; if (ausgang.value[0] !== 'offen') gezeigt.value = d.probieren.n }
  else if (nr.value < 3) zahl.value = String((nr.value === 1 ? d.rest : d.zweites).felder[0].richtig)
  else if (nr.value === FREI) { satz.value = d.frei!.muster; muster.value = true }
  else grund.value = d.warum!.richtig
}
function pruefen() {
  if (!kannPruefen.value) return
  const a = aufgaben[nr.value]
  if (nr.value === 0) {
    const k = anzahl.value
    gezeigt.value = k
    if (k === d.probieren.n) f.richtig()
    else f.falsch(`${k} Stück ${k === 1 ? 'kostet' : 'kosten'} ${kosten(k)} Franken. ${k > d.probieren.n ? 'Das ist zu viel.' : 'Es reicht noch für mehr.'}`, loesen)
  } else if (nr.value < 3 ? zahl.value === String((nr.value === 1 ? d.rest : d.zweites).felder[0].richtig) : grund.value === d.warum!.richtig) f.richtig()
  else f.falsch(a.tipp, loesen)
}
standMelden(() => ({ ...f.stand(), anzahl: anzahl.value, gezeigt: gezeigt.value, zahl: zahl.value, satz: satz.value, muster: muster.value }), (s) => emit('stand', s))
/** Für die Lehrperson: setzt die richtige Antwort ein (Prüfen drückt sie selbst) */
function richtigEinsetzen() { if (rede.value < 2) rede.value = 2; if (offen.value) loesen() }
defineExpose({ richtigEinsetzen })
</script>

<template>
  <div class="st bu">
    <div class="st-rede" aria-live="polite">
      <p v-for="(t, k) in saetze" :key="k" :class="{ 'st-spaeter': !sichtbar(k) }">{{ t }}</p>
    </div>

    <section class="st-bild bu__bild" :aria-label="daten.bildText">
      <p class="bu__kopf"><span class="bu__ware"><WareBild :bild="daten.ware.bild" /></span>Term: <b>{{ p }}n+{{ daten.grund }}</b></p>
      <div class="bu__bahn">
        <span class="bu__geld" :style="{ width: '72%' }"><b>{{ daten.geld }} Franken</b></span>
        <div class="bu__balken">
          <template v-if="gezeigt !== null">
            <span class="bu__teil bu__teil--grund" :style="{ width: `${daten.grund * proFranken}%` }" />
            <TransitionGroup name="bu-teil"><span v-for="k in gezeigt" :key="k" class="bu__teil" :style="{ width: `${p * proFranken}%` }" /></TransitionGroup>
          </template>
        </div>
        <span class="bu__grenze" />
      </div>
      <p class="bu__text"><template v-if="gezeigt === null"><span class="bu__ganz"><i class="bu__farbe bu__farbe--grund" />Lieferung: {{ daten.grund }} Franken</span> <span class="bu__ganz"><i class="bu__farbe" />1 {{ daten.ware.eins }}: {{ p }} Franken</span></template><template v-else><i class="bu__farbe bu__farbe--grund" />Lieferung <i class="bu__farbe" />{{ gezeigt }} {{ gezeigt === 1 ? daten.ware.eins : daten.ware.viele }}: {{ kosten(gezeigt) }} Franken</template></p>
    </section>
    <button v-if="rede < 2" type="button" class="st-knopf" @click="weiterSatz">Weiter</button>

    <template v-else>
      <section v-for="(a, i) in aufgaben" v-show="i <= nr" :key="i" class="st-aufgabe" :class="{ 'st-aufgabe--aktiv': i === nr, 'st-aufgabe--fertig': i !== nr, 'st-aufgabe--loesung': ausgang[i] === 'loesung' }">
        <p v-if="i === nr" class="st-auftrag st-auftrag--karte">{{ i === 0 ? daten.auftrag : i === FREI ? 'Schreibe einen eigenen Satz.' : a.text }}</p>
        <template v-if="i === FREI && daten.frei">
          <p class="st-satz">{{ daten.frei.aufgabe }}</p>
          <template v-if="i === nr && ausgang[i] === 'offen'">
            <textarea v-model="satz" class="st-textfeld" rows="3" maxlength="300" :disabled="muster" placeholder="Schreibe hier einen Satz." />
            <div v-if="!muster" class="st-knoepfe"><button type="button" class="st-knopf" :disabled="satz.trim().length < 12" @click="muster = true">Fertig</button></div>
            <template v-else>
              <p class="st-meldung"><b>So könnte ein Satz lauten:</b> {{ daten.frei.muster }}</p>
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
            <div class="bu__waehler"><button type="button" class="bu__schritt" aria-label="Ein Stück weniger" :disabled="anzahl <= 1" @click="stelle(-1)">−</button><b>{{ anzahl }}</b><button type="button" class="bu__schritt" aria-label="Ein Stück mehr" @click="stelle(1)">+</button></div>
          </template>
          <p v-else-if="i < 3" class="st-satz">{{ (i === 1 ? daten.rest : daten.zweites).felder[0].vor }}<input class="st-eingabe" :class="{ 'st-eingabe--falsch': wackeln }" type="text" inputmode="numeric" autocomplete="off" aria-label="Zahl eintippen" :value="zahl" @input="zahl = ziffern($event)" @keydown.enter.prevent="pruefen" />{{ (i === 1 ? daten.rest : daten.zweites).nach }}</p>
          <div v-else class="bu__gruende" role="radiogroup">
            <button v-for="(g, k) in daten.warum?.antworten" :key="k" type="button" class="bu__grund" :class="{ 'bu__grund--an': grund === k }" role="radio" :aria-checked="grund === k" @click="grund = k; tipp = ''">{{ g }}</button>
          </div>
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
.bu__bild { display: flex; flex-direction: column; gap: 14px; }
.bu__bild p { margin: 0; }
.bu__kopf { display: flex; align-items: center; justify-content: center; gap: 10px; font-size: 20px; font-weight: 700; }
.bu__kopf b { font-size: 26px; color: var(--aufg-gold-1); }
.bu__ware { width: 40px; height: 40px; }
.bu__bahn { position: relative; padding-top: 38px; }
.bu__geld { position: absolute; top: 0; left: 0; height: 30px; box-sizing: border-box; border-bottom: 4px solid var(--aufg-richtig); text-align: center; font-size: 18px; }
.bu__balken { display: flex; height: 48px; overflow: hidden; border-radius: 8px; background: var(--aufg-chip-flaeche); box-shadow: inset 0 0 0 1px var(--aufg-chip-rand); }
.bu__teil { flex: none; height: 100%; box-sizing: border-box; border-right: 2px solid transparent; background-clip: padding-box !important; border-radius: 6px; background: var(--st-jedes); }
.bu__teil--grund { background: var(--st-einmal); }
.bu__grenze { position: absolute; top: 26px; bottom: -6px; left: 72%; border-left: 4px dashed var(--aufg-richtig); }
.bu__text { min-height: 26px; text-align: center; font-size: 17px; font-weight: 600; }
.bu__ganz { display: inline-block; white-space: nowrap; }
.bu__farbe { display: inline-block; width: 16px; height: 16px; margin: 0 6px 0 10px; border-radius: 4px; vertical-align: -2px; background: var(--st-jedes); }
.bu__farbe--grund { background: var(--st-einmal); }
.bu__waehler { display: flex; align-items: center; gap: 16px; font-size: 28px; }
.bu__waehler b { min-width: 48px; text-align: center; }
.bu__schritt { width: 52px; height: 52px; border: 2px solid var(--aufg-gold-1); border-radius: 12px; background: var(--aufg-chip-flaeche); color: var(--aufg-frage-text); font: inherit; font-weight: 800; line-height: 1; cursor: pointer; }
.bu__gruende { display: flex; flex-direction: column; gap: 8px; }
.bu__grund { padding: 12px 16px; border-radius: 12px; border: 2px solid var(--aufg-gold-rand); background: var(--aufg-faerbe-leer); color: var(--aufg-frage-text); font: inherit; font-size: 18px; font-weight: 600; text-align: left; cursor: pointer; }
.bu__grund--an { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
.bu-teil-enter-active { transition: transform 0.35s ease-out, opacity 0.35s; }
.bu-teil-enter-from { opacity: 0; transform: translateX(24px); }
@media (max-width: 760px) { .bu__text { min-height: 48px; font-size: 16px; } .bu__grund { font-size: 17px; } }
@media (prefers-reduced-motion: reduce) { .bu-teil-enter-active { transition: none; } }
</style>
