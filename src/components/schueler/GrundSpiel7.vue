<script setup lang="ts">
/* Die Spiel-Aufgaben der Grundoperationen, Stufe 7: Was passiert, wenn …?, Ohne langes Rechnen, Widerlege es!, Lange Summen.
   Der Baustein zeichnet und meldet jede Änderung mit «aendern». Geprüft wird auf der Aufgabenseite (grundStufe7.ts). */
import { computed } from 'vue'
import { behauptung, immerText, lueckeText, RICHTUNGEN, summenText, summenWert, summenZahlen, URTEILE, type GrundSpiel7, type SpielMarke } from '../../api'
import { tausender } from '../../api/zahlAnzeige'

const props = defineProps<{ spiel: GrundSpiel7; ein: string[]; marken: SpielMarke[]; gesperrt?: boolean }>()
const emit = defineEmits<{ aendern: [ein: string[]]; pruefen: [] }>()

const marke = (i: number) => (props.marken[i] ? `gs-${props.marken[i]}` : '')
const setze = (i: number, wert: string) => emit('aendern', props.ein.map((x, k) => (k === i ? wert : x)))
function zahl(e: Event, i: number) {
  const el = e.target as HTMLInputElement
  el.value = el.value.replace(/\D/g, '').slice(0, 5)
  setze(i, el.value)
}
/** Eigenschaften, die jedes Zahlenfeld gleich hat */
const feld = (i: number) => ({ type: 'text', inputmode: 'numeric' as const, autocomplete: 'off', maxlength: 6, value: props.ein[i], disabled: props.gesperrt, class: marke(i) })
const taste = (e: KeyboardEvent) => { if (e.key === 'Enter') { e.preventDefault(); emit('pruefen') } }

const waehleRichtung = (r: string) => emit('aendern', [r, r === 'gleich' ? '' : props.ein[1]])
/** Ein neues Urteil beginnt mit leerer Begründung */
const waehleUrteil = (u: string) => { if (u !== props.ein[0]) emit('aendern', [u, '', '']) }

/** Kurze Summe in zwei Zeilen: Die Paare stehen übereinander */
const paare = computed(() => {
  if (props.spiel.art !== 'summe') return []
  const z = summenZahlen(props.spiel)
  return z.slice(0, z.length / 2).map((x, i) => [x, z[z.length - 1 - i]])
})
</script>

<template>
  <div class="gs" @keydown="taste">
    <template v-if="spiel.art === 'wenn'">
      <div class="gs-rechnungen"><b>{{ spiel.a }} {{ spiel.op }} {{ spiel.b }}</b><i class="gs-pfeil" role="img" aria-label="wird zu" /><b>{{ spiel.a + spiel.da }} {{ spiel.op }} {{ spiel.b + spiel.db }}</b></div>
      <div class="gs-wahl wahlgruppe" role="group" aria-label="Das Ergebnis wird">
        <button v-for="(r, i) in RICHTUNGEN" :key="r" type="button" class="wahlknopf" :class="[`wahlknopf--${'abc'[i]}`, ein[0] === r && ['wahlknopf--an', marke(0)]]" :aria-pressed="ein[0] === r" :disabled="gesperrt" @click="waehleRichtung(r)">{{ r }}</button>
      </div>
      <label class="gs-antwort" :class="{ 'gs-aus': ein[0] === 'gleich' }">um <input v-bind="feld(1)" :disabled="gesperrt || ein[0] === 'gleich'" @input="zahl($event, 1)" /></label>
    </template>

    <template v-else-if="spiel.art === 'wennLuecke'">
      <div class="gs-rechnungen"><b>{{ lueckeText(spiel)[0] }}</b><i class="gs-pfeil" role="img" aria-label="wird zu" /><b>{{ lueckeText(spiel)[1] }}</b></div>
      <label class="gs-antwort">□ = <input v-bind="feld(0)" @input="zahl($event, 0)" /></label>
    </template>

    <template v-else-if="spiel.art === 'nachbar'">
      <div class="gs-gleich"><b>{{ spiel.a }} · {{ spiel.b }}</b><b>=</b><b>{{ tausender(spiel.a * spiel.b) }}</b><b>{{ spiel.a + spiel.d }} · {{ spiel.b }}</b><b>=</b><input v-bind="feld(0)" aria-label="Ergebnis" @input="zahl($event, 0)" /></div>
    </template>

    <label v-else-if="spiel.art === 'zusammen'" class="gs-antwort gs-gross"><span>{{ spiel.x }} · {{ spiel.n }} {{ spiel.op }} {{ spiel.y }} · {{ spiel.n }}</span><span>= <input v-bind="feld(0)" aria-label="Ergebnis" @input="zahl($event, 0)" /></span></label>

    <template v-else-if="spiel.art === 'endziffer'">
      <div class="gs-ziffern">
        <span class="gs-klein">Rechnung</span><span class="gs-klein">letzte Ziffer</span>
        <template v-for="n in 4" :key="n">
          <b>{{ Array(n).fill(spiel.basis).join(' · ') }}</b>
          <b v-if="n === 1">{{ spiel.basis }}</b>
          <input v-else v-bind="feld(n - 2)" maxlength="1" :aria-label="`Letzte Ziffer von ${n}-mal die ${spiel.basis}`" @input="zahl($event, n - 2)" />
        </template>
        <span class="gs-klein">…</span><span />
        <b>{{ spiel.anzahl }}-mal die {{ spiel.basis }}</b><input v-bind="feld(3)" maxlength="1" :aria-label="`Letzte Ziffer von ${spiel.anzahl}-mal die ${spiel.basis}`" @input="zahl($event, 3)" />
      </div>
    </template>

    <template v-else-if="spiel.art === 'widerlege'">
      <p class="gs-satz">«{{ behauptung(spiel) }}»</p>
      <label class="gs-antwort">Mein Gegenbeispiel: <input v-bind="feld(0)" @input="zahl($event, 0)" /></label>
    </template>

    <template v-else-if="spiel.art === 'immer'">
      <p class="gs-satz">«{{ immerText(spiel) }}»</p>
      <div class="gs-wahl wahlgruppe" role="group" aria-label="Die Behauptung stimmt">
        <button v-for="(u, i) in URTEILE" :key="u" type="button" class="wahlknopf" :class="[`wahlknopf--${'abc'[i]}`, ein[0] === u && ['wahlknopf--an', marke(0)]]" :aria-pressed="ein[0] === u" :disabled="gesperrt" @click="waehleUrteil(u)">{{ u }}</button>
      </div>
      <template v-if="ein[0] === 'manchmal'">
        <p class="gs-klein">{{ spiel.k ? 'Gib immer die erste der Zahlen ein.' : 'Gib zu beidem ein Beispiel.' }}</p>
        <div class="gs-gleich gs-beispiele">
          <span>Es stimmt mit</span><input v-bind="feld(1)" aria-label="Es stimmt mit" @input="zahl($event, 1)" />
          <span>Es stimmt nicht mit</span><input v-bind="feld(2)" aria-label="Es stimmt nicht mit" @input="zahl($event, 2)" />
        </div>
      </template>
      <div v-else-if="ein[0]" class="gs-gruende wahlgruppe" role="group" aria-label="Begründung">
        <p class="gs-klein">Warum? Wähle die richtige Begründung.</p>
        <button v-for="(g, i) in spiel.gruende" :key="i" type="button" class="wahlknopf wahlknopf--feld" :class="[`wahlknopf--${'abcdef'[i % 6]}`, ein[1] === String(i) && ['wahlknopf--an', marke(1)]]" :aria-pressed="ein[1] === String(i)" :disabled="gesperrt" @click="setze(1, String(i))"><span class="wahlknopf__nr wahlknopf__nr--ab" aria-hidden="true">{{ 'ABCDEF'[i] }}</span><span>{{ g }}</span></button>
      </div>
    </template>

    <template v-else-if="spiel.art === 'summe' && spiel.frage === 'paare'">
      <b class="gs-gross">{{ summenText(spiel) }}</b>
      <div class="gs-paare" role="group" aria-label="Alle Zahlen der Summe, immer zwei übereinander"><span v-for="[x, y] in paare" :key="x"><b>{{ x }}</b><b>{{ y }}</b></span></div>
      <div class="gs-gleich gs-beispiele">
        <span>Ein Paar gibt</span><input v-bind="feld(0)" aria-label="Ein Paar gibt" @input="zahl($event, 0)" />
        <span>Anzahl Paare</span><input v-bind="feld(1)" aria-label="Anzahl Paare" @input="zahl($event, 1)" />
        <span>Ganze Summe</span><input v-bind="feld(2)" aria-label="Ganze Summe" @input="zahl($event, 2)" />
      </div>
    </template>
    <label v-else-if="spiel.art === 'summe' && spiel.frage === 'summe'" class="gs-antwort gs-gross"><span>{{ summenText(spiel) }}</span><span>= <input v-bind="feld(0)" aria-label="Ganze Summe" @input="zahl($event, 0)" /></span></label>
    <template v-else-if="spiel.art === 'summe'">
      <b class="gs-gross">{{ summenText(spiel, '□') }} = {{ tausender(summenWert(spiel)) }}</b>
      <label class="gs-antwort">□ = <input v-bind="feld(0)" @input="zahl($event, 0)" /></label>
    </template>
  </div>
</template>

<style scoped>
.gs { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-4); width: 100%; color: var(--aufg-frage-text); font-size: var(--spiel-geschichte); }
button { font: inherit; color: inherit; }
input {
  box-sizing: border-box; width: 4em; height: 2.3em; padding: 0; text-align: center; font: inherit; font-weight: var(--gewicht-fett); color: inherit;
  background: var(--aufg-zweit-flaeche); border: var(--linie-aktiv) solid var(--aufg-gold-rand); border-radius: var(--radius-klein);
}
input:focus { outline: var(--linie-aktiv) solid var(--aufg-gold-1); outline-offset: var(--fokus-abstand); }
input:disabled { opacity: 1; -webkit-text-fill-color: currentColor; }
.gs-antwort { display: flex; align-items: center; gap: var(--abstand-2); font-weight: var(--gewicht-fett); white-space: nowrap; }
.gs-gross { flex-wrap: wrap; justify-content: center; font-size: 1.2em; text-align: center; }
.gs-aus { opacity: 0.35; }
.gs-klein { margin: 0; text-align: center; font-size: var(--text-normal); color: var(--aufg-text-klein); }

.gs-rechnungen { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: var(--abstand-2) var(--abstand-4); font-size: 1.3em; white-space: nowrap; }
.gs-pfeil { width: 0; height: 0; border: 0.4em solid transparent; border-left-color: var(--aufg-gold-rand); border-right-width: 0; }
.gs-wahl { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--abstand-3); width: var(--spiel-kartenliste); }
.gs-wahl button, .gs-gruende button {
  min-height: var(--spiel-zeile); padding: var(--abstand-2);
}
.gs-wahl button { font-weight: var(--gewicht-fett); }
.gs-gruende { display: grid; gap: var(--abstand-3); width: var(--spiel-tafel); }
.gs-gruende button { padding: var(--abstand-2) var(--abstand-3); text-align: left; font-size: var(--text-normal); }

.gs-gleich { display: grid; grid-template-columns: repeat(3, auto); align-items: center; justify-items: center; gap: var(--abstand-2) var(--abstand-3); font-size: 1.2em; }
.gs-beispiele { grid-template-columns: repeat(2, auto); justify-items: start; font-size: 1em; }
.gs-ziffern { display: grid; grid-template-columns: repeat(2, auto); align-items: center; justify-items: center; gap: var(--abstand-1) var(--abstand-5); }
.gs-ziffern input { width: 2.6em; height: 2em; }
.gs-satz { box-sizing: border-box; width: var(--spiel-tafel); margin: 0; padding: var(--abstand-3) var(--abstand-4); text-align: center; font-weight: var(--gewicht-fett); background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-trenner); border-radius: var(--radius); }

.gs-paare { display: flex; justify-content: center; gap: var(--abstand-1); }
.gs-paare > span { display: grid; gap: var(--abstand-3); min-width: 2em; padding: var(--abstand-2) 0; text-align: center; background: var(--aufg-gold-hinter); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); }

.gs .gs-richtig { border-color: var(--aufg-richtig); }
.gs .gs-fast { border-color: var(--aufg-fast-ring); background: var(--aufg-fast-flaeche); }
.gs .gs-loesung { border-color: var(--aufg-richtig); border-style: dashed; }
</style>
