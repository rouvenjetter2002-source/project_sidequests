<script setup lang="ts">
/* Handlungen zu «Teilbarkeit und Primzahlen»: Vielfache antippen, Zahlen eintippen, Rechtecke sammeln, Teilerpaare finden.
   Die Regeln stehen in teilerSpiel.ts. */
import { computed, ref } from 'vue'
import type { SpielMarke, TeilerSpiel } from '../../api'
import { ggt, GRUENDE, kgv, kreisPrim, nurZiffern, paareAus, PAARE_MAX, primfaktoren, WOCHENTAGE, ziffernMax } from '../../api/teilerSpiel'
import TeilerBaum from './TeilerBaum.vue'
import TeilerBoden from './TeilerBoden.vue'
import TeilerBogen from './TeilerBogen.vue'
import TeilerHuepfen from './TeilerHuepfen.vue'
import TeilerKisten from './TeilerKisten.vue'
import TeilerKreise from './TeilerKreise.vue'
import TeilerLegen from './TeilerLegen.vue'
import TeilerLicht from './TeilerLicht.vue'
import TeilerPlaettchen from './TeilerPlaettchen.vue'
import TeilerRaeder from './TeilerRaeder.vue'
import TeilerSaeckli from './TeilerSaeckli.vue'
import TeilerRunde from './TeilerRunde.vue'
import TeilerSchachteln from './TeilerSchachteln.vue'
import TeilerSchraenke from './TeilerSchraenke.vue'
import TeilerSchere from './TeilerSchere.vue'
import TeilerSteine from './TeilerSteine.vue'
import TeilerTafel from './TeilerTafel.vue'
import TeilerTausch from './TeilerTausch.vue'
import TeilerZiffern from './TeilerZiffern.vue'

const props = defineProps<{ spiel: TeilerSpiel; ein: string[]; marken: SpielMarke[]; gesperrt?: boolean }>()
const emit = defineEmits<{ aendern: [ein: string[]]; pruefen: [] }>()
const s = computed(() => props.spiel)
const marke = (i: number) => (props.marken[i] ? `ts-${props.marken[i]}` : '')
const setze = (i: number, wert: string) => { if (!props.gesperrt) emit('aendern', props.ein.map((x, k) => (k === i ? wert : x))) }
function zahl(e: Event, i: number) { const el = e.target as HTMLInputElement; el.value = nurZiffern(el.value, ziffernMax(s.value)); setze(i, el.value) }
function taste(e: KeyboardEvent) { if (e.key === 'Enter' && (e.target as HTMLElement).tagName === 'INPUT') { e.preventDefault(); emit('pruefen') } }

/* ---------- Regenbogen mit Lücken: Was eingetippt ist, steht gleich im Bild ---------- */
const luecken = computed(() => {
  if (s.value.art !== 'tZahlen' || !s.value.bogen) return null
  const b = s.value.bogen, offen = b.flatMap((x, i) => (x === null ? [i] : []))
  return { werte: b.map((x, i) => (x === null ? props.ein[offen.indexOf(i)] || '?' : String(x))), neu: offen, boegen: b.slice(0, b.length / 2).map((_, i): [number, number] => [i, b.length - 1 - i]) }
})
/* ---------- Baum als Bild: Nach dem Lösen stehen alle Zahlen da ---------- */
const bild = computed(() => {
  const b = s.value.art === 'tZahlen' ? s.value.baum : undefined
  if (!b || !props.gesperrt) return b
  const voll = [...b], rechne = (i: number): number => { const n = voll[2 * i + 1] ? rechne(2 * i + 1) * rechne(2 * i + 2) : Number(voll[i]); voll[i] = String(n); return n }
  rechne(0)
  return voll
})
const FARBEN = ['', 'wahlknopf--b', 'wahlknopf--c', 'wahlknopf--d']
/* ---------- Teilerpaare: Der Regenbogen wächst mit ---------- */
const paare = computed(() => paareAus(props.ein))
const eigene = computed(() => {
  const voll = paare.value.filter(([a, b]) => a && b).map(([a, b]) => [Math.min(+a, +b), Math.max(+a, +b)]).sort((p, q) => p[0] - q[0] || q[1] - p[1])
  const werte = [...new Set(voll.flat())].sort((a, b) => a - b), da = [...new Set(voll.map((p) => p.join('|')))]
  return { werte: werte.map(String), boegen: da.map((p) => p.split('|').map((z) => werte.indexOf(Number(z))) as [number, number]) }
})
/** Primfaktoren, die in beiden Zahlen stecken: pro Primzahl die Anzahl */
const gemeinsam = (k: { a: number; b: number }) => kreisPrim(k).map((p) => primfaktoren(ggt(k.a, k.b)).filter((x) => x === p).length)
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

    <TeilerKisten v-else-if="s.art === 'tKisten'" :zahlen="s.zahlen" :ein="ein" :marken="marken" :gesperrt="gesperrt" @setze="setze" />
    <TeilerZiffern v-else-if="s.art === 'tZiffern'" :karten="s.karten" :ein="ein" :marken="marken" :gesperrt="gesperrt" @aendern="(e) => emit('aendern', e)" />
    <TeilerLegen v-else-if="s.art === 'tTafel'" :teiler="s.teiler" :ein="ein" :marken="marken" :gesperrt="gesperrt" @aendern="(e) => emit('aendern', e)" />
    <template v-else-if="s.art === 'tBaum'">
      <TeilerBaum :baum="ein" :vor="s.vor" :marken="marken" :gesperrt="gesperrt" frei :teilbar="!s.fest" @aendern="(e) => emit('aendern', e)" />
      <p v-if="!s.fest" class="ts-klein" :class="{ 'ts-unsichtbar': gesperrt }">Mit «teilen» wachsen zwei Äste. Mit × nimmst du sie wieder weg.</p>
    </template>
    <TeilerSteine v-else-if="s.art === 'tBauen'" :karten="s.karten" :ein="ein" :marken="marken" :gesperrt="gesperrt" @aendern="(e) => emit('aendern', e)" />
    <template v-else-if="s.art === 'tBegruende'">
      <div class="wahlgruppe ts-wahl" role="group" aria-label="Keine Primzahl">
        <button v-for="(n, i) in s.zahlen" :key="n" type="button" class="wahlknopf" :class="[FARBEN[i], { 'wahlknopf--an': ein[0] === String(i) }, ein[0] === String(i) ? marke(0) : '']" :disabled="gesperrt" :aria-pressed="ein[0] === String(i)" @click="setze(0, String(i))">{{ n }}</button>
      </div>
      <div class="ts-antwort"><label for="ts-teiler">teilbar durch:</label><input id="ts-teiler" type="text" inputmode="numeric" autocomplete="off" :value="ein[1]" :disabled="gesperrt" :class="marke(1)" @input="zahl($event, 1)" /></div>
    </template>
    <div v-else-if="s.art === 'tFinde' || s.art === 'tZwilling'" class="ts-zahlen">
      <div v-for="(_, i) in ein" :key="i" class="ts-antwort"><label :for="`ts-feld-${i}`">{{ i + 1 }}. Zahl:</label><input :id="`ts-feld-${i}`" type="text" inputmode="numeric" autocomplete="off" :value="ein[i]" :disabled="gesperrt" :class="marke(i)" @input="zahl($event, i)" /></div>
    </div>
    <template v-else-if="s.art === 'tTreffen'">
      <TeilerHuepfen v-if="s.bild && s.sache === 'bus'" :takte="s.takte" :lauf="gesperrt ? 1 : 0" :namen="['Bus A', 'Bus B']" frei />
      <TeilerRaeder v-else-if="s.bild" :a="s.takte[0]" :b="s.takte[1]" :stand="kgv(...s.takte)" frei :fest="gesperrt" />
      <div v-if="s.uhr === undefined" class="ts-antwort"><label for="ts-feld-0">{{ s.sache === 'bus' ? 'Minuten' : 'Zähne' }}:</label><input id="ts-feld-0" type="text" inputmode="numeric" autocomplete="off" :value="ein[0]" :disabled="gesperrt" :class="marke(0)" @input="zahl($event, 0)" /></div>
      <div v-else class="ts-antwort ts-uhr" role="group" aria-label="Uhrzeit"><input type="text" inputmode="numeric" autocomplete="off" aria-label="Stunden" :value="ein[0]" :disabled="gesperrt" :class="marke(0)" @input="zahl($event, 0)" /><span>:</span><input type="text" inputmode="numeric" autocomplete="off" aria-label="Minuten" :value="ein[1]" :disabled="gesperrt" :class="marke(1)" @input="zahl($event, 1)" /><span>Uhr</span></div>
    </template>
    <template v-else-if="s.art === 'tKreise'">
      <TeilerKreise :a="s.a" :b="s.b" :mitte="ein.map((x) => Number(x || 0))" :namen="[String(s.a), String(s.b)]" :marken="marken" :gesperrt="gesperrt" frei @setze="setze" />
      <p class="ts-klein" :class="{ 'ts-unsichtbar': gesperrt }">Tippe einen Primfaktor an. Er rutscht in die Mitte. Tippst du ihn dort an, geht er zurück.</p>
    </template>
    <div v-else-if="s.art === 'tTeiler'" class="ts-teiler" role="group" :aria-label="`Teiler von ${s.n}`">
      <input v-for="(_, i) in ein" :key="i" type="text" inputmode="numeric" autocomplete="off" :aria-label="`${i + 1}. Teiler`" :value="ein[i]" :disabled="gesperrt" :class="marke(i)" @input="zahl($event, i)" />
    </div>
    <TeilerRunde v-else-if="s.art === 'tRunde'" :teile="WOCHENTAGE" :start="s.start" :bis="s.n" ding="Tage" :gewaehlt="ein[0]" :marke="marken[0]" :gesperrt="gesperrt" frei @waehle="(i) => setze(0, String(i))" />
    <div v-else-if="s.art === 'tRest'" class="ts-antwort"><label for="ts-feld-0">Zahl:</label><input id="ts-feld-0" type="text" inputmode="numeric" autocomplete="off" :value="ein[0]" :disabled="gesperrt" :class="marke(0)" @input="zahl($event, 0)" /></div>
    <template v-else-if="s.art === 'tSchraenke'">
      <TeilerSchraenke :offen="ein.map(Boolean)" :marken="marken" :gesperrt="gesperrt" frei @tippe="(i) => setze(i, ein[i] ? '' : 'x')" />
      <p class="ts-klein" :class="{ 'ts-unsichtbar': gesperrt }">Tippe eine Tür an. Sie geht auf oder zu.</p>
    </template>
    <template v-else-if="s.art === 'tTuer'">
      <div class="ts-antwort"><label for="ts-feld-0">Kinder:</label><input id="ts-feld-0" type="text" inputmode="numeric" autocomplete="off" :value="ein[0]" :disabled="gesperrt" :class="marke(0)" @input="zahl($event, 0)" /></div>
      <div class="wahlgruppe ts-wahl" role="group" aria-label="Am Schluss offen oder zu">
        <button v-for="(w, i) in ['offen', 'zu']" :key="w" type="button" class="wahlknopf" :class="[FARBEN[i], { 'wahlknopf--an': ein[1] === w }, ein[1] === w ? marke(1) : '']" :disabled="gesperrt" :aria-pressed="ein[1] === w" @click="setze(1, w)">{{ w }}</button>
      </div>
    </template>
    <div v-else-if="s.art === 'tSumme'" class="ts-summen">
      <div v-for="(_, i) in paare" :key="i" class="ts-paar">
        <span>{{ s.n }} =</span><input type="text" inputmode="numeric" autocomplete="off" :aria-label="`${i + 1}. Paar, erste Zahl`" :value="ein[2 * i]" :disabled="gesperrt" :class="marke(2 * i)" @input="zahl($event, 2 * i)" /><span>+</span>
        <input type="text" inputmode="numeric" autocomplete="off" :aria-label="`${i + 1}. Paar, zweite Zahl`" :value="ein[2 * i + 1]" :disabled="gesperrt" :class="marke(2 * i + 1)" @input="zahl($event, 2 * i + 1)" />
      </div>
    </div>
    <div v-else-if="s.art === 'tBeispiel'" class="ts-beispiele">
      <template v-for="(n, i) in ['Es stimmt bei', 'Es stimmt nicht bei']" :key="n"><label :for="`ts-feld-${i}`">{{ n }}:</label><input :id="`ts-feld-${i}`" type="text" inputmode="numeric" autocomplete="off" :value="ein[i]" :disabled="gesperrt" :class="marke(i)" @input="zahl($event, i)" /></template>
    </div>
    <template v-else-if="s.art === 'tTausch'">
      <div class="ts-antwort"><label for="ts-feld-0">Zahl:</label><input id="ts-feld-0" type="text" inputmode="numeric" autocomplete="off" :value="ein[0]" :disabled="gesperrt" :class="marke(0)" @input="zahl($event, 0)" /></div>
      <p class="ts-dann">Warum ist der Unterschied ein Vielfaches von 9?</p>
      <div class="wahlgruppe ts-gruende" role="group" aria-label="Grund">
        <button v-for="(g, i) in s.gruende" :key="g" type="button" class="wahlknopf" :class="[FARBEN[i], { 'wahlknopf--an': ein[1] === String(g) }, ein[1] === String(g) ? marke(1) : '']" :disabled="gesperrt" :aria-pressed="ein[1] === String(g)" @click="setze(1, String(g))">{{ GRUENDE[g] }}</button>
      </div>
    </template>
    <TeilerSchere v-else-if="s.art === 'tSchere'" :zahl="s.zahl" :ein="ein" :marken="marken" :gesperrt="gesperrt" @setze="setze" />

    <template v-else-if="s.art === 'tWaehlen'">
      <p v-if="s.fleck" class="ts-fleck" :aria-label="`${s.fleck.slice(0, -1)} und eine verdeckte Ziffer`">{{ s.fleck.slice(0, -1) }}<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M23 5c7-3 9 5 14 7s8 6 5 12 1 9-4 13-10 1-15 5-10-1-13-6-6-7-4-13 0-9 5-12 6-4 12-6z" /><circle cx="42" cy="40" r="3" /><circle cx="6" cy="9" r="2.4" /></svg></p>
      <div class="ts-feld" :class="s.dann ? 'ts-feld--reihe ts-feld--schmal' : s.karten.length > 6 ? 'ts-feld--fuenf' : s.karten.length === 4 || s.karten.length === 5 ? 'ts-feld--reihe' : ''" role="group" aria-label="Zum Antippen">
        <button v-for="(k, i) in s.karten" :key="k.text" type="button" class="ts-karte" :class="[{ 'ts-karte--an': ein[i] }, marke(i)]" :disabled="gesperrt" :aria-pressed="!!ein[i]" @click="setze(i, ein[i] ? '' : 'x')">{{ k.text }}</button>
      </div>
      <template v-if="s.dann">
        <p class="ts-dann">{{ s.dann.frage }}</p>
        <div class="wahlgruppe ts-wahl" role="group" :aria-label="s.dann.frage">
          <button v-for="(w, i) in ['ja', 'nein']" :key="w" type="button" class="wahlknopf" :class="[FARBEN[i], { 'wahlknopf--an': ein[s.karten.length] === w }, ein[s.karten.length] === w ? marke(s.karten.length) : '']" :disabled="gesperrt" :aria-pressed="ein[s.karten.length] === w" @click="setze(s.karten.length, w)">{{ w }}</button>
        </div>
      </template>
    </template>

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

    <template v-else-if="s.art === 'tZahlen'">
      <TeilerLicht v-if="s.licht" :zahlen="[1, 2, 3].map((i) => i * (s.art === 'tZahlen' ? s.licht! : 0))" :an="3" weiter />
      <TeilerPlaettchen v-if="s.haufen" :n="s.haufen.n" :reihen="gesperrt ? s.haufen.reihen : 0" />
      <TeilerTafel v-if="s.tafel" :stellen="s.tafel.stellen" :wandern="s.tafel.wandern" :los="gesperrt" />
      <TeilerBaum v-if="bild" :baum="bild" />
      <TeilerSaeckli v-if="s.saeckli" v-bind="s.saeckli" :voll="gesperrt" frei />
      <TeilerBoden v-if="s.boden" v-bind="s.boden" :seite="s.felder[0].wert" einheit="Kästchen" kaestchen frei :fest="gesperrt" />
      <TeilerKreise v-if="s.kreise" v-bind="s.kreise" :mitte="gemeinsam(s.kreise)" :namen="gesperrt ? [String(s.kreise.a), String(s.kreise.b)] : ['links', 'rechts']" />
      <TeilerSchachteln v-if="s.schachteln" v-bind="s.schachteln" frei :gesperrt="gesperrt" />
      <TeilerTausch v-if="s.tausch" :zahl="s.tausch" :gesperrt="gesperrt" />
      <TeilerSteine v-if="s.steine" :steine="s.steine" />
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
.ts-feld--fuenf { grid-template-columns: repeat(5, 56px); }
.ts-feld--reihe { display: flex; flex-wrap: wrap; justify-content: center; }
.ts-feld--reihe .ts-karte { width: 84px; }
.ts-feld--schmal .ts-karte { width: 60px; }
.ts-dann { text-align: center; font-weight: var(--gewicht-fett); }
.ts-wahl { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--abstand-3); }
.ts-wahl button { min-width: 72px; min-height: 56px; padding: 0 var(--abstand-3); }
.ts-fleck { display: flex; align-items: center; font-size: 40px; font-weight: var(--gewicht-fett); letter-spacing: 0.06em; }
.ts-fleck svg { width: 52px; height: 52px; fill: var(--aufg-bild-violett); }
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
.ts-teiler { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--abstand-3); max-width: 420px; }
.ts-teiler input { width: 3.4em; }
.ts-summen { display: flex; flex-direction: column; gap: var(--abstand-3); }
.ts-beispiele { display: grid; grid-template-columns: auto auto; align-items: center; justify-content: center; gap: var(--abstand-3); font-weight: var(--gewicht-fett); }
.ts-beispiele label { text-align: right; }
.ts-gruende { display: flex; flex-direction: column; gap: var(--abstand-3); width: min(100%, 620px); }
.ts-gruende button { min-height: 52px; padding: var(--abstand-2) var(--abstand-3); font-size: var(--text-normal); line-height: 1.35; }
.ts-uhr input { width: 3.2em; }
@media (max-width: 600px) { .ts-feld--viel { grid-template-columns: repeat(6, minmax(0, 1fr)); width: 100%; } .ts-feld--viel .ts-karte { height: 48px; } .ts-paare { flex-direction: column; } }
</style>
