<script setup lang="ts">
/* Handlungen zu «Teilbarkeit und Primzahlen»: Vielfache antippen, Zahlen eintippen, Rechtecke sammeln, Teilerpaare finden.
   Die Regeln stehen in teilerSpiel.ts. */
import { computed, ref } from 'vue'
import type { SpielMarke, TeilerSpiel } from '../../api'
import { nurZiffern, paareAus, PAARE_MAX } from '../../api/teilerSpiel'
import TeilerBogen from './TeilerBogen.vue'
import TeilerLicht from './TeilerLicht.vue'
import TeilerPlaettchen from './TeilerPlaettchen.vue'

const props = defineProps<{ spiel: TeilerSpiel; ein: string[]; marken: SpielMarke[]; gesperrt?: boolean }>()
const emit = defineEmits<{ aendern: [ein: string[]]; pruefen: [] }>()
const s = computed(() => props.spiel)
const marke = (i: number) => (props.marken[i] ? `ts-${props.marken[i]}` : '')
const setze = (i: number, wert: string) => { if (!props.gesperrt) emit('aendern', props.ein.map((x, k) => (k === i ? wert : x))) }
function zahl(e: Event, i: number) { const el = e.target as HTMLInputElement; el.value = nurZiffern(el.value); setze(i, el.value) }
function taste(e: KeyboardEvent) { if (e.key === 'Enter' && (e.target as HTMLElement).tagName === 'INPUT') { e.preventDefault(); emit('pruefen') } }

/* ---------- Regenbogen mit Lücken: Was eingetippt ist, steht gleich im Bild ---------- */
const luecken = computed(() => {
  if (s.value.art !== 'tZahlen' || !s.value.bogen) return null
  const b = s.value.bogen, offen = b.flatMap((x, i) => (x === null ? [i] : []))
  return { werte: b.map((x, i) => (x === null ? props.ein[offen.indexOf(i)] || '?' : String(x))), neu: offen, boegen: b.slice(0, b.length / 2).map((_, i): [number, number] => [i, b.length - 1 - i]) }
})
/* ---------- Teilerpaare: Der Regenbogen wächst mit ---------- */
const paare = computed(() => paareAus(props.ein))
const eigene = computed(() => {
  const voll = paare.value.filter(([a, b]) => a && b).map(([a, b]) => [Math.min(+a, +b), Math.max(+a, +b)]).sort((p, q) => p[0] - q[0] || q[1] - p[1])
  const werte = [...new Set(voll.flat())].sort((a, b) => a - b), da = [...new Set(voll.map((p) => p.join('|')))]
  return { werte: werte.map(String), boegen: da.map((p) => p.split('|').map((z) => werte.indexOf(Number(z))) as [number, number]) }
})
const mehr = () => emit('aendern', [...props.ein, '', ''])
/* ---------- Rechtecke: Reihen einstellen, volle Rechtecke sammeln ---------- */
const REIHEN_MAX = 10
const reihen = ref(4)
const lage = computed(() => {
  if (s.value.art !== 'tRechtecke') return { voll: false, neu: -1, text: '', da: [] as string[] }
  const n = s.value.n, r = reihen.value, rest = n % r, neu = Math.min(r, n / r) - 1
  const text = rest ? (rest === 1 ? 'Ein Plättchen bleibt übrig.' : `${rest} Plättchen bleiben übrig.`) : props.ein[neu] ? 'Dieses Rechteck hast du schon.' : 'Das ist ein Rechteck.'
  return { voll: !rest, neu, text, da: props.ein.flatMap((x, i) => (x ? [`${i + 1} ⋅ ${n / (i + 1)}`] : [])) }
})
</script>

<template>
  <div class="ts" @keydown="taste">
    <div v-if="s.art === 'tTippen'" class="ts-feld" :class="{ 'ts-feld--viel': s.zahlen.length > 6 }" role="group" aria-label="Zahlen zum Antippen">
      <button v-for="(z, i) in s.zahlen" :key="z" type="button" class="ts-karte" :class="[{ 'ts-karte--an': ein[i] }, marke(i)]" :disabled="gesperrt" :aria-pressed="!!ein[i]" @click="setze(i, ein[i] ? '' : 'x')">{{ z }}</button>
    </div>

    <template v-else-if="s.art === 'tRechtecke'">
      <TeilerPlaettchen :n="s.n" :reihen="reihen" />
      <p class="ts-klein" aria-live="polite">{{ lage.text }}</p>
      <div class="ts-stellen">
        <button type="button" class="ts-knopf" :disabled="gesperrt || reihen === 1" aria-label="Eine Reihe weniger" @click="reihen--">−</button>
        <span class="ts-reihen">{{ reihen }} {{ reihen === 1 ? 'Reihe' : 'Reihen' }}</span>
        <button type="button" class="ts-knopf" :disabled="gesperrt || reihen === REIHEN_MAX" aria-label="Eine Reihe mehr" @click="reihen++">+</button>
        <button type="button" class="ts-knopf ts-knopf--breit" :disabled="gesperrt || !lage.voll || !!ein[lage.neu]" @click="setze(lage.neu, 'x')">Sammeln</button>
      </div>
      <div class="ts-sammlung" role="group" aria-label="Gesammelte Rechtecke">
        <span v-for="r in lage.da" :key="r" class="ts-chip">{{ r }}</span><span v-if="!lage.da.length" class="ts-klein">Noch kein Rechteck gesammelt.</span>
      </div>
    </template>

    <template v-else-if="s.art === 'tPaare'">
      <TeilerBogen :werte="eigene.werte" :boegen="eigene.boegen" />
      <div class="ts-paare">
        <div v-for="(_, i) in paare" :key="i" class="ts-paar">
          <input type="text" inputmode="numeric" autocomplete="off" :aria-label="`Paar ${i + 1}, erste Zahl`" :value="ein[2 * i]" :disabled="gesperrt" :class="marke(2 * i)" @input="zahl($event, 2 * i)" /><span>⋅</span>
          <input type="text" inputmode="numeric" autocomplete="off" :aria-label="`Paar ${i + 1}, zweite Zahl`" :value="ein[2 * i + 1]" :disabled="gesperrt" :class="marke(2 * i + 1)" @input="zahl($event, 2 * i + 1)" /><span>= {{ s.n }}</span>
        </div>
      </div>
      <button type="button" class="ts-knopf ts-knopf--breit" :class="{ 'ts-unsichtbar': gesperrt || paare.length >= PAARE_MAX }" :disabled="gesperrt" @click="mehr">+ Noch ein Paar</button>
    </template>

    <template v-else>
      <TeilerLicht v-if="s.licht" :zahlen="[1, 2, 3].map((i) => i * (s.art === 'tZahlen' ? s.licht! : 0))" :an="3" weiter />
      <TeilerPlaettchen v-if="s.haufen" :n="s.haufen.n" :reihen="gesperrt ? s.haufen.reihen : 0" />
      <TeilerBogen v-if="luecken" :werte="luecken.werte" :boegen="luecken.boegen" :neu="luecken.neu" />
      <div class="ts-zahlen">
        <div v-for="(f, i) in s.felder" :key="f.name" class="ts-antwort">
          <label :for="`ts-feld-${i}`">{{ f.name }}:</label>
          <input :id="`ts-feld-${i}`" type="text" inputmode="numeric" autocomplete="off" :value="ein[i]" :disabled="gesperrt" :class="marke(i)" @input="zahl($event, i)" /><span v-if="f.einheit">{{ f.einheit }}</span>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.ts { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-4); width: 100%; color: var(--aufg-frage-text); font-size: var(--spiel-geschichte); }
.ts p { margin: 0; }
button { font: inherit; color: inherit; }
.ts-klein { text-align: center; font-size: var(--text-normal); }
.ts-unsichtbar { visibility: hidden; }
.ts-feld { display: grid; grid-template-columns: repeat(3, 84px); gap: var(--abstand-3); }
.ts-feld--viel { grid-template-columns: repeat(10, minmax(0, 56px)); gap: var(--abstand-2); }
.ts-karte { height: 56px; padding: 0; font-weight: var(--gewicht-fett); background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-chip-rand); border-radius: var(--radius-klein); }
.ts-karte--an { background: var(--aufg-antwort-a-kante); border-color: var(--aufg-antwort-a-1); }
.ts-karte:disabled { opacity: 1; }
.ts-stellen { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: var(--abstand-3); }
.ts-reihen { min-width: 5.6em; text-align: center; font-weight: var(--gewicht-fett); }
.ts-knopf { min-width: 52px; min-height: 52px; font-weight: var(--gewicht-fett); background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); }
.ts-knopf--breit { padding: 0 var(--abstand-4); }
.ts-knopf:disabled { opacity: 0.45; }
.ts-sammlung { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: var(--abstand-2); min-height: 48px; }
.ts-chip { padding: var(--abstand-2) var(--abstand-3); font-weight: var(--gewicht-fett); background: var(--aufg-antwort-a-kante); border: var(--linie-mittel) solid var(--aufg-antwort-a-1); border-radius: var(--radius-klein); }
.ts-paare { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--abstand-3) var(--abstand-5); }
.ts-paar, .ts-antwort { display: flex; align-items: center; justify-content: center; gap: var(--abstand-2); font-weight: var(--gewicht-fett); }
.ts-zahlen { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--abstand-3) var(--abstand-5); }
input {
  box-sizing: border-box; width: 4em; height: 2.3em; padding: 0; text-align: center; font: inherit; font-weight: var(--gewicht-fett); color: inherit;
  background: var(--aufg-zweit-flaeche); border: var(--linie-aktiv) solid var(--aufg-gold-rand); border-radius: var(--radius-klein);
}
input:focus { outline: var(--linie-aktiv) solid var(--aufg-gold-1); outline-offset: var(--fokus-abstand); }
input:disabled { opacity: 1; -webkit-text-fill-color: currentColor; }
.ts-richtig { border-color: var(--aufg-richtig); }
.ts-fast { border-color: var(--aufg-fast-ring); background: var(--aufg-fast-flaeche); }
.ts-loesung { border-color: var(--aufg-richtig); border-style: dashed; }
@media (max-width: 600px) { .ts-feld--viel { grid-template-columns: repeat(6, minmax(0, 1fr)); width: 100%; } .ts-feld--viel .ts-karte { height: 48px; } .ts-paare { flex-direction: column; } }
</style>
