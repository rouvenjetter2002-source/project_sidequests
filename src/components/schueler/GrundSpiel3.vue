<script setup lang="ts">
/* Die Spiel-Aufgaben der Grundoperationen, Stufe 3: Feld zerschneiden, Ziffern legen, Was tun mit dem Rest?, Teilen in Etappen.
   Der Baustein zeichnet und meldet jede Änderung mit «aendern». Geprüft wird auf der Aufgabenseite (grundStufe3.ts). */
import { computed, ref } from 'vue'
import { etappenMax, etappenPaare, feldStuecke, restFelder, tafelZahlen, type GrundSpiel3, type SpielMarke } from '../../api'
import { tausender } from '../../api/zahlAnzeige'

const props = defineProps<{ spiel: GrundSpiel3; ein: string[]; marken: SpielMarke[]; gesperrt?: boolean }>()
const emit = defineEmits<{ aendern: [ein: string[]]; pruefen: [] }>()

const setze = (i: number, t: string) => emit('aendern', props.ein.map((x, k) => (k === i ? t : x)))
const marke = (i: number) => (props.marken[i] ? `gs-${props.marken[i]}` : '')
const wurzel = ref<HTMLElement | null>(null)
function tippen(e: Event, i: number, laenge = 4) {
  const el = e.target as HTMLInputElement
  el.value = el.value.replace(/\D/g, '').slice(0, laenge)
  setze(i, el.value)
}
/** Enter: zum nächsten leeren Feld, sonst prüfen */
function enter() {
  const leer = [...(wurzel.value?.querySelectorAll<HTMLInputElement>('input') ?? [])].find((x) => x.value === '')
  if (leer) leer.focus()
  else emit('pruefen')
}

/* ---------- Feld zerschneiden: antippen oder ziehen setzt den Schnitt ---------- */
const flaeche = ref<HTMLElement | null>(null)
const schnitt = computed(() => (props.spiel.art === 'feld' && Number(props.ein[0]) > 0 && Number(props.ein[1]) > 0 ? Number(props.ein[0]) / (Number(props.ein[0]) + Number(props.ein[1])) : 0))
/** Beide Stücke bleiben breit genug für ihr Eingabefeld */
const spalten = computed(() => { const p = Math.max(0.3, Math.min(0.7, schnitt.value || 0.5)); return `${p}fr ${1 - p}fr` })
function schneide(e: PointerEvent) {
  const s = props.spiel
  if (s.art !== 'feld' || s.form !== 'schnitt' || props.gesperrt || (e.type === 'pointermove' && !e.buttons) || (e.target as HTMLElement).tagName === 'INPUT') return
  const r = flaeche.value!.getBoundingClientRect()
  const x = Math.max(1, Math.min(s.a - 1, Math.round(((e.clientX - r.left) / r.width) * s.a)))
  if (String(x) !== props.ein[0]) emit('aendern', props.ein.map((v, i) => (i === 0 ? String(x) : i === 1 ? String(s.a - x) : v)))
}
const stuecke = computed(() => (props.spiel.art === 'feld' ? feldStuecke(props.spiel.a, props.spiel.b) : []))
const seite = (i: number) => (props.ein[i] && props.ein[i + 1] ? String(Number(props.ein[i]) + Number(props.ein[i + 1])) : '□')
const zehner = (n: number) => n - (n % 10)

/* ---------- Ziffern legen ---------- */
/** Die Karte geht auf den ersten freien Platz; liegt sie schon, kommt sie zurück */
function karte(k: string) {
  const da = props.ein.indexOf(k)
  if (da >= 0) return setze(da, '')
  const frei = props.ein.indexOf('')
  if (frei >= 0) setze(frei, k)
}

/* ---------- Zahlentafel: wegstreichen ist nur eine Hilfe und wird nicht geprüft ---------- */
const gestrichen = ref(new Set<number>())
let streichen = true
function stricheln(n: number, anfang: boolean) {
  if (props.gesperrt) return
  if (anfang) streichen = !gestrichen.value.has(n)
  if (streichen) gestrichen.value.add(n)
  else gestrichen.value.delete(n)
}
const zahlUnter = (e: PointerEvent) => Number((document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null)?.dataset.zahl ?? 0)
function wischen(e: PointerEvent) {
  if (e.type === 'pointermove' && !e.buttons) return
  const n = zahlUnter(e)
  if (n) stricheln(n, e.type === 'pointerdown')
}

/* ---------- Teilen in Etappen ---------- */
const paare = computed(() => etappenPaare(props.ein))
</script>

<template>
  <div ref="wurzel" class="gs">
    <template v-if="spiel.art === 'feld'">
      <div class="gs-plan" role="group" :aria-label="spiel.form === 'rueck' ? 'Ein Feld in vier Stücken' : `Das Feld ${spiel.a} mal ${spiel.b}`">
        <span />
        <div class="gs-oben" :style="{ gridTemplateColumns: spiel.form === 'schnitt' ? spalten : undefined }">
          <template v-if="spiel.form === 'vier'"><b>{{ zehner(spiel.a) }}</b><b>{{ spiel.a % 10 }}</b></template>
          <template v-else>
            <input v-for="i in [0, 1]" :key="i" class="gs-seite" :class="marke(i)" type="text" inputmode="numeric" autocomplete="off" maxlength="2" :value="ein[i]" :disabled="gesperrt" :aria-label="i ? 'Breite rechts' : 'Breite links'" @input="tippen($event, i, 2)" @keydown.enter.prevent="enter" />
          </template>
        </div>
        <div class="gs-links">
          <b v-if="spiel.form === 'schnitt'">{{ spiel.b }}</b>
          <template v-else-if="spiel.form === 'vier'"><b>{{ zehner(spiel.b) }}</b><b>{{ spiel.b % 10 }}</b></template>
          <template v-else>
            <input v-for="i in [2, 3]" :key="i" class="gs-seite" :class="marke(i)" type="text" inputmode="numeric" autocomplete="off" maxlength="2" :value="ein[i]" :disabled="gesperrt" :aria-label="i === 3 ? 'Höhe unten' : 'Höhe oben'" @input="tippen($event, i, 2)" @keydown.enter.prevent="enter" />
          </template>
        </div>
        <div v-if="spiel.form === 'schnitt'" ref="flaeche" class="gs-flaeche gs-flaeche--schnitt" :class="{ 'gs-flaeche--ganz': !schnitt }" :style="{ gridTemplateColumns: schnitt ? spalten : undefined }" @pointerdown="schneide" @pointermove="schneide">
          <div v-if="!schnitt" class="gs-stueck">Hier schneiden</div>
          <template v-else>
            <div v-for="i in [2, 3]" :key="i" class="gs-stueck"><input class="gs-zahl" :class="marke(i)" type="text" inputmode="numeric" autocomplete="off" maxlength="4" :value="ein[i]" :disabled="gesperrt" :aria-label="i === 2 ? 'Grösse linkes Stück' : 'Grösse rechtes Stück'" @input="tippen($event, i)" @keydown.enter.prevent="enter" /></div>
          </template>
        </div>
        <div v-else class="gs-flaeche gs-flaeche--vier">
          <div v-for="(n, i) in stuecke" :key="i" class="gs-stueck">
            <b v-if="spiel.form === 'rueck'">{{ tausender(n) }}</b>
            <input v-else class="gs-zahl" :class="marke(i)" type="text" inputmode="numeric" autocomplete="off" maxlength="4" :value="ein[i]" :disabled="gesperrt" :aria-label="`Grösse Stück ${['oben links', 'oben rechts', 'unten links', 'unten rechts'][i]}`" @input="tippen($event, i)" @keydown.enter.prevent="enter" />
          </div>
        </div>
      </div>
      <p v-if="spiel.form === 'rueck'" class="gs-ganz">{{ seite(0) }} · {{ seite(2) }}</p>
      <label v-else class="gs-ganz">{{ spiel.a }} · {{ spiel.b }} =
        <input class="gs-zahl" :class="marke(4)" type="text" inputmode="numeric" autocomplete="off" maxlength="5" :value="ein[4]" :disabled="gesperrt" aria-label="Grösse des ganzen Feldes" @input="tippen($event, 4, 5)" @keydown.enter.prevent="enter" />
      </label>
      <p v-if="spiel.form === 'schnitt'" class="gs-hilfe">Tippe auf das Feld oder ziehe, um den Schnitt zu verschieben.</p>
      <p v-else-if="spiel.form === 'rueck'" class="gs-hilfe">Schreibe in jedes Feld, wie lang die Seite ist.</p>
    </template>

    <template v-else-if="spiel.art === 'ziffern'">
      <div class="gs-legen" role="group" aria-label="Rechnung mit leeren Plätzen">
        <template v-for="(x, i) in ein" :key="i">
          <span v-if="i === 2">·</span>
          <button type="button" class="gs-platz" :class="[marke(i), { 'gs-platz--leer': !x }]" :disabled="gesperrt || !x" :aria-label="x ? `Platz ${i + 1}: ${x}. Antippen nimmt die Karte weg.` : `Platz ${i + 1}: leer`" @click="setze(i, '')">{{ x }}</button>
        </template>
        <template v-if="spiel.ziel === 'gleich'"><span>·</span><span>{{ spiel.faktor }}</span><span>=</span><span>{{ tausender(spiel.wert) }}</span></template>
      </div>
      <div class="gs-karten" role="group" aria-label="Ziffernkarten">
        <button v-for="k in spiel.karten" :key="k" type="button" class="gs-karte" :class="{ 'gs-karte--weg': ein.includes(String(k)) }" :aria-pressed="ein.includes(String(k))" :disabled="gesperrt" @click="karte(String(k))">{{ k }}</button>
      </div>
      <p class="gs-hilfe">Tippe auf eine Karte. Sie kommt auf den nächsten freien Platz.</p>
    </template>

    <div v-else-if="spiel.art === 'rest'" class="gs-fragen">
      <label v-for="(f, i) in restFelder(spiel)" :key="i"><span>{{ f.name }}</span>
        <input class="gs-zahl" :class="marke(i)" type="text" inputmode="numeric" autocomplete="off" maxlength="3" :value="ein[i]" :disabled="gesperrt" @input="tippen($event, i, 3)" @keydown.enter.prevent="enter" />
      </label>
    </div>

    <template v-else-if="spiel.art === 'tafel'">
      <div class="gs-tafel" role="group" aria-label="Zahlentafel" @pointerdown="wischen" @pointermove="wischen">
        <button v-for="n in tafelZahlen(spiel)" :key="n" type="button" :data-zahl="n" :class="{ 'gs-weg': gestrichen.has(n) }" :aria-pressed="gestrichen.has(n)" :disabled="gesperrt" @keydown.enter.prevent="stricheln(n, true)" @keydown.space.prevent="stricheln(n, true)">{{ n }}</button>
      </div>
      <p class="gs-hilfe">Streiche weg, was nicht passt: antippen oder darüberwischen.</p>
      <label class="gs-ganz">Gesuchte Zahl:
        <input class="gs-zahl" :class="marke(0)" type="text" inputmode="numeric" autocomplete="off" maxlength="3" :value="ein[0]" :disabled="gesperrt" @input="tippen($event, 0, 3)" @keydown.enter.prevent="enter" />
      </label>
    </template>

    <template v-else>
      <div class="gs-etappen" role="group" aria-label="Rechnungen, die gleich viel geben">
        <span /><b>{{ tausender(spiel.a) }}</b><span>:</span><b>{{ spiel.b }}</b>
        <template v-for="(_, p) in paare" :key="p">
          <span>=</span>
          <template v-for="i in [0, 1]" :key="i">
            <span v-if="i">:</span>
            <b v-if="spiel.gegeben === i" class="gs-fest">{{ tausender(spiel.neu![i]) }}</b>
            <input v-else class="gs-zahl" :class="marke(1 + 2 * p + i)" type="text" inputmode="numeric" autocomplete="off" maxlength="5" :value="ein[1 + 2 * p + i]" :disabled="gesperrt" :aria-label="`Etappe ${p + 1}: ${i ? 'zweite' : 'erste'} Zahl`" @input="tippen($event, 1 + 2 * p + i, 5)" @keydown.enter.prevent="enter" />
          </template>
        </template>
        <span>=</span>
        <input class="gs-zahl" :class="marke(0)" type="text" inputmode="numeric" autocomplete="off" maxlength="4" :value="ein[0]" :disabled="gesperrt" aria-label="Ergebnis" @input="tippen($event, 0)" @keydown.enter.prevent="enter" /><span /><span />
      </div>
      <button v-if="!gesperrt && paare.length < etappenMax(spiel)" type="button" class="gs-mehr" @click="emit('aendern', [...ein, '', ''])">Noch eine Etappe</button>
    </template>
  </div>
</template>

<style scoped>
.gs { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-4); width: 100%; color: var(--aufg-frage-text); }
input, .gs-platz {
  box-sizing: border-box; height: var(--spiel-hoehe); padding: 0; text-align: center;
  font: inherit; font-size: var(--spiel-schrift); font-weight: var(--gewicht-fett); color: inherit;
  background: var(--aufg-zweit-flaeche); border: var(--linie-aktiv) solid var(--aufg-gold-rand); border-radius: var(--radius-klein);
}
input:focus { outline: var(--linie-aktiv) solid var(--aufg-gold-1); outline-offset: var(--fokus-abstand); }
input:disabled { opacity: 1; -webkit-text-fill-color: currentColor; }
.gs-zahl { width: var(--spiel-zahlfeld); }
.gs-hilfe { margin: 0; min-height: 1.4em; text-align: center; font-size: var(--text-normal); color: var(--aufg-text-klein); }
.gs-ganz { display: flex; align-items: center; gap: var(--abstand-3); margin: 0; font-size: var(--spiel-schrift); font-weight: var(--gewicht-fett); }

.gs-plan { display: grid; grid-template-columns: var(--spiel-hoehe) 1fr; gap: var(--abstand-2); width: var(--spiel-flaeche); font-size: var(--spiel-schrift); }
.gs-seite { width: 100%; max-width: var(--spiel-hoehe); }
.gs-oben { display: grid; grid-template-columns: 3fr 2fr; justify-items: center; align-items: center; min-height: var(--spiel-hoehe); }
.gs-links { display: grid; grid-auto-rows: 1fr; place-items: center; }
.gs-flaeche { display: grid; height: var(--spiel-flaeche-hoehe); border: var(--linie-aktiv) solid var(--aufg-gold-1); border-radius: var(--radius-klein); overflow: hidden; background: var(--aufg-gold-hinter); }
.gs-flaeche--vier { grid-template: 1fr 1fr / 3fr 2fr; }
.gs-flaeche--schnitt { cursor: col-resize; touch-action: none; user-select: none; }
.gs-flaeche--ganz { font-size: var(--text-normal); }
.gs-stueck { display: grid; place-items: center; min-width: 0; outline: var(--linie-mittel) dashed var(--aufg-gold-1); }
.gs-stueck .gs-zahl { max-width: calc(100% - var(--abstand-2)); }

.gs-legen, .gs-karten { display: flex; justify-content: center; align-items: center; gap: var(--abstand-2); font-size: var(--spiel-ziel); font-weight: var(--gewicht-fett); }
.gs-platz { width: var(--spiel-ziffer); height: var(--spiel-karte-hoehe); font-size: var(--spiel-ziel); border-radius: var(--radius); }
.gs-platz--leer { border-style: dashed; background: transparent; }
.gs-karte { width: var(--spiel-ziffer); height: var(--spiel-karte-hoehe); font: inherit; color: inherit; background: var(--aufg-gold-hinter); border: var(--linie-aktiv) solid var(--aufg-gold-1); border-radius: var(--radius); }
.gs-karte--weg { opacity: 0.3; }

.gs-fragen { display: grid; gap: var(--abstand-3); width: var(--spiel-kartenliste); font-size: var(--text-gross); font-weight: var(--gewicht-fett); }
.gs-fragen label { display: flex; align-items: center; justify-content: space-between; gap: var(--abstand-3); }

.gs-tafel { display: grid; grid-template-columns: repeat(10, 1fr); gap: var(--abstand-1); width: var(--spiel-tafel); touch-action: none; user-select: none; }
.gs-tafel button { aspect-ratio: 1; padding: 0; font: inherit; font-size: var(--text-gross); font-weight: var(--gewicht-fett); color: inherit; background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); }
.gs-tafel button.gs-weg { opacity: 0.4; text-decoration: line-through; }
@media (max-width: 600px) { .gs-tafel { grid-template-columns: repeat(5, 1fr); } .gs-tafel button { aspect-ratio: 1.5; } }

.gs-etappen { display: grid; grid-template-columns: auto var(--spiel-zahlfeld) auto var(--spiel-zahlfeld); place-items: center; gap: var(--abstand-3); font-size: var(--spiel-schrift); font-weight: var(--gewicht-fett); }
.gs-fest { color: var(--aufg-gold-text); }
.gs-mehr { padding: var(--abstand-2) var(--abstand-4); font: inherit; font-size: var(--text-normal); color: inherit; background: var(--aufg-faerbe-leer); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius); }

.gs-richtig { border-color: var(--aufg-richtig); }
.gs-fast { border-color: var(--aufg-fast-ring); background: var(--aufg-fast-flaeche); }
.gs-loesung { border-color: var(--aufg-richtig); border-style: dashed; }
</style>
