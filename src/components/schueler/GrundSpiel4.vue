<script setup lang="ts">
/* Die Spiel-Aufgaben der Grundoperationen, Stufe 4: Rechnung schrumpfen, Fehlerjagd im Heft, Klammern setzen, Ziel-Zahl.
   Der Baustein zeichnet und meldet jede Änderung mit «aendern». Geprüft wird auf der Aufgabenseite (grundStufe4.ts). */
import { computed, nextTick, ref } from 'vue'
import { klammernPassen, schrumpfZeilen, steinPasst, type GrundSpiel4, type SpielMarke } from '../../api'

const props = defineProps<{ spiel: GrundSpiel4; ein: string[]; marken: SpielMarke[]; gesperrt?: boolean }>()
const emit = defineEmits<{ aendern: [ein: string[]]; pruefen: [] }>()

const marke = (i: number) => (props.marken[i] ? `gs-${props.marken[i]}` : '')
const wurzel = ref<HTMLElement | null>(null)
const istZeichen = (x: unknown) => typeof x === 'string' && '+−·:'.includes(x)
const NAME: Record<string, string> = { '+': 'Plus', '−': 'Minus', '·': 'Mal', ':': 'Geteilt' }

/* ---------- Rechnung schrumpfen ---------- */
const zeilen = computed(() => (props.spiel.art === 'schrumpfen' ? schrumpfZeilen(props.spiel, props.ein) : []))
/** Ändert sich eine Zeile, beginnen die Zeilen darunter neu */
const abHier = (i: number, wert: string) => emit('aendern', props.ein.map((x, k) => (k === i ? wert : k > i ? '' : x)))
async function waehle(zeile: number, op: number) {
  if (props.ein[2 * zeile] !== String(op)) abHier(2 * zeile, String(op))
  await nextTick()
  const felder = wurzel.value?.querySelectorAll<HTMLInputElement>('input')
  felder?.[felder.length - 1]?.focus()
}
const spieltZeichen = (zeile: number) => !props.gesperrt && (zeile === 0 || /\d/.test(props.ein[2 * zeile - 1] ?? ''))
function ergebnis(e: Event, zeile: number) {
  const el = e.target as HTMLInputElement
  /* Ein Minus ist erlaubt, damit man auch auf einem falschen Weg weiterrechnen kann */
  const wert = el.value.replace(/[^\d−-]/g, '').replace(/(?!^)[−-]/g, '').replace('−', '-').slice(0, 4)
  el.value = wert
  abHier(2 * zeile - 1, wert)
}

/* ---------- Fehlerjagd ---------- */
const waehleZeile = (nr: string) => emit('aendern', [nr, nr === '0' ? '' : props.ein[1]])
function richtigesErgebnis(e: Event) {
  const el = e.target as HTMLInputElement
  el.value = el.value.replace(/\D/g, '').slice(0, 3)
  emit('aendern', [props.ein[0], el.value])
}

/* ---------- Klammern setzen: erste Zahl antippen, dann letzte ---------- */
const erste = ref<number | null>(null)
function zahl(i: number) {
  const s = props.spiel
  if (s.art !== 'klammern') return
  if (erste.value === null) { erste.value = i; return }
  if (erste.value === i) { erste.value = null; return }
  const neu = [Math.min(erste.value, i), Math.max(erste.value, i)].join('-')
  erste.value = null
  /* Was sich überschneidet, fällt weg; sind es zu viele, geht die älteste */
  const da = props.ein.filter((p) => p && klammernPassen(p, neu))
  const liste = [...da, neu].slice(-s.anzahl)
  emit('aendern', Array.from({ length: s.anzahl }, (_, k) => liste[k] ?? ''))
}
/** Klammern vor (0) oder nach (1) der Zahl, mit ihrer Nummer für die Farbe. Die äussere Klammer steht immer aussen. */
const klammernBei = (i: number, seite: 0 | 1) => props.ein.map((p, k) => ({ p, k })).filter(({ p }) => p && Number(p.split('-')[seite]) === i).sort((x, y) => Number(y.p.split('-')[1 - seite]) - Number(x.p.split('-')[1 - seite]))
const loeschen = () => { erste.value = null; emit('aendern', props.spiel.art === 'klammern' ? props.ein.map(() => '') : []) }

/* ---------- Ziel-Zahl ---------- */
const kann = (x: string) => !props.gesperrt && props.spiel.art === 'zielzahl' && steinPasst(props.spiel, props.ein, x)
const lege = (x: string) => { if (kann(x)) emit('aendern', [...props.ein, x]) }
</script>

<template>
  <div ref="wurzel" class="gs">
    <template v-if="spiel.art === 'schrumpfen'">
      <div class="gs-heft" :style="{ '--zeilen': ein.length / 2 + 1 }">
        <div v-for="(z, r) in zeilen" :key="r" class="gs-zeile" role="group" :aria-label="`Zeile ${r + 1}`">
          <span class="gs-gleich">{{ r ? '=' : '' }}</span>
          <template v-for="(x, i) in z.zeile" :key="i">
            <input v-if="i === z.stelle" :class="marke(2 * r - 1)" type="text" inputmode="numeric" autocomplete="off" maxlength="4" :value="ein[2 * r - 1]" :disabled="gesperrt" :aria-label="`Zeile ${r + 1}: Ergebnis des Stücks`" @input="ergebnis($event, r)" @keydown.enter.prevent="emit('pruefen')" />
            <button v-else-if="istZeichen(x)" type="button" class="gs-op" :class="[ein[2 * r] === String(i) ? ['gs-op--an', marke(2 * r)] : '']" :disabled="!spieltZeichen(r)" :aria-pressed="ein[2 * r] === String(i)" :aria-label="NAME[String(x)]" @click="waehle(r, i)">{{ x }}</button>
            <span v-else>{{ x }}</span>
          </template>
        </div>
      </div>
    </template>

    <template v-else-if="spiel.art === 'fehler'">
      <div class="gs-heft gs-heft--liste wahlgruppe" role="group" aria-label="Rechnung im Heft">
        <div class="gs-zeile"><small>1</small><span class="gs-gleich" />{{ spiel.zeilen[0] }}</div>
        <button v-for="(z, i) in spiel.zeilen.slice(1)" :key="i" type="button" class="gs-zeile wahlknopf wahlknopf--feld" :class="[`wahlknopf--${'abcdef'[i % 6]}`, ein[0] === String(i + 1) ? ['wahlknopf--an', marke(0)] : '']" :aria-pressed="ein[0] === String(i + 1)" :disabled="gesperrt" @click="waehleZeile(String(i + 1))"><small class="wahlknopf__nr">{{ i + 2 }}</small><span class="gs-gleich">=</span>{{ z }}</button>
        <button type="button" class="gs-zeile gs-zeile--mitte wahlknopf wahlknopf--f" :class="ein[0] === '0' ? ['wahlknopf--an', marke(0)] : ''" :aria-pressed="ein[0] === '0'" :disabled="gesperrt" @click="waehleZeile('0')">Alles stimmt</button>
      </div>
      <label class="gs-ganz" :class="{ 'gs-aus': ein[0] === '0' }">Richtiges Ergebnis:
        <input :class="marke(1)" type="text" inputmode="numeric" autocomplete="off" maxlength="3" :value="ein[1]" :disabled="gesperrt || ein[0] === '0'" @input="richtigesErgebnis" @keydown.enter.prevent="emit('pruefen')" />
      </label>
    </template>

    <template v-else-if="spiel.art === 'klammern'">
      <div class="gs-zeile gs-zeile--mitte" role="group" aria-label="Rechnung ohne Klammern">
        <template v-for="(n, i) in spiel.zahlen" :key="i">
          <span v-if="i">{{ spiel.ops[i - 1] }}</span>
          <b v-for="p in klammernBei(i, 0)" :key="`a${p.k}`" class="gs-klammer" :class="marke(p.k)">(</b>
          <button type="button" class="gs-zahl" :class="{ 'gs-zahl--an': erste === i }" :aria-pressed="erste === i" :disabled="gesperrt" @click="zahl(i)">{{ n }}</button>
          <b v-for="p in klammernBei(i, 1)" :key="`b${p.k}`" class="gs-klammer" :class="marke(p.k)">)</b>
        </template>
        <span>=</span><span>{{ spiel.ziel }}</span>
      </div>
      <p class="gs-hilfe">{{ erste === null ? 'Tippe auf die erste Zahl in der Klammer.' : 'Tippe jetzt auf die letzte Zahl in der Klammer.' }}</p>
      <button type="button" class="gs-knopf" :disabled="gesperrt || (erste === null && !ein.some(Boolean))" @click="loeschen">Klammern löschen</button>
    </template>

    <template v-else>
      <div class="gs-bau" :class="{ 'gs-richtig': marken.includes('richtig'), 'gs-loesung': marken.includes('loesung') }" aria-live="polite" aria-label="Deine Rechnung">
        <span v-for="(x, i) in ein" :key="i">{{ x }}</span><i v-if="!gesperrt" class="gs-strich" />
      </div>
      <p v-if="spiel.ziel" class="gs-ziel">Ziel: {{ spiel.ziel }}</p>
      <div class="gs-reihe" role="group" aria-label="Zahlenkarten">
        <button v-for="n in spiel.zahlen" :key="n" type="button" class="gs-karte" :disabled="!kann(String(n))" :class="{ 'gs-weg': ein.includes(String(n)) }" @click="lege(String(n))">{{ n }}</button>
      </div>
      <div class="gs-reihe" role="group" aria-label="Rechenzeichen und Klammern">
        <button v-for="x in ['+', '−', '·', ':', '(', ')']" :key="x" type="button" class="gs-taste" :disabled="!kann(x)" :aria-label="NAME[x] ?? (x === '(' ? 'Klammer auf' : 'Klammer zu')" @click="lege(x)">{{ x }}</button>
      </div>
      <div class="gs-reihe">
        <button type="button" class="gs-knopf" :disabled="gesperrt || !ein.length" @click="emit('aendern', ein.slice(0, -1))">Zurück</button>
        <button type="button" class="gs-knopf" :disabled="gesperrt || !ein.length" @click="loeschen">Alles löschen</button>
      </div>
    </template>
  </div>
</template>

<style scoped>
.gs { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-4); width: 100%; color: var(--aufg-frage-text); font-size: var(--spiel-rechnung); font-weight: var(--gewicht-fett); }
button { font: inherit; color: inherit; }
input {
  box-sizing: border-box; width: 2.9em; height: calc(var(--spiel-zeile) - var(--abstand-2)); padding: 0; text-align: center;
  font: inherit; color: inherit; background: var(--aufg-zweit-flaeche); border: var(--linie-aktiv) solid var(--aufg-gold-rand); border-radius: var(--radius-klein);
}
input:focus { outline: var(--linie-aktiv) solid var(--aufg-gold-1); outline-offset: var(--fokus-abstand); }
input:disabled { opacity: 1; -webkit-text-fill-color: currentColor; }
.gs-hilfe { margin: 0; min-height: 1.4em; text-align: center; font-size: var(--text-normal); font-weight: normal; color: var(--aufg-text-klein); }
.gs-ganz { display: flex; align-items: center; gap: var(--abstand-3); }
.gs-aus { visibility: hidden; }

/* Der Platz für alle Zeilen ist von Anfang an da, damit nichts springt */
.gs-heft { min-height: calc(var(--zeilen, 1) * var(--spiel-zeile)); }
.gs-zeile { box-sizing: border-box; display: flex; align-items: center; gap: 0.12em; height: var(--spiel-zeile); white-space: nowrap; }
.gs-zeile--mitte { justify-content: center; }
.gs-gleich { width: 1em; }
.gs-op { width: 1.45em; height: calc(var(--spiel-zeile) - var(--abstand-2)); padding: 0; background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); }
.gs-op:disabled { opacity: 1; }
/* Die Tippfläche ist grösser als das Feld: Sie reicht über die Nachbarn, die man nicht antippen kann */
.gs-op, .gs-zahl { position: relative; }
.gs-op::after, .gs-zahl::after { content: ''; position: absolute; inset: calc(-1 * var(--abstand-1)) -0.5em; }
.gs-op:disabled::after, .gs-zahl:disabled::after { content: none; }
.gs-op--an { background: var(--aufg-gold-hinter); border-color: var(--aufg-gold-1); color: var(--aufg-gold-text); }

.gs-heft--liste { display: grid; gap: var(--abstand-3); width: var(--spiel-kartenliste); }
.gs-heft--liste .gs-zeile { width: 100%; padding: 0 var(--abstand-3); }
.gs-heft--liste small { width: 1.6em; font-size: var(--text-normal); font-weight: normal; text-align: left; color: var(--aufg-text-klein); }
.gs-knopf { padding: var(--abstand-2) var(--abstand-4); font-size: var(--text-normal); font-weight: normal; background: var(--aufg-faerbe-leer); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius); }

.gs-zahl { min-width: 1.6em; height: calc(var(--spiel-zeile) - var(--abstand-1)); padding: 0 0.15em; background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); }
.gs-zahl--an { background: var(--aufg-gold-hinter); border-color: var(--aufg-gold-1); }
.gs-zahl:disabled { opacity: 1; }
.gs-klammer { font-size: 1.35em; line-height: 1; color: var(--aufg-gold-text); }

.gs-bau { box-sizing: border-box; display: flex; align-items: center; justify-content: center; gap: 0.25em; width: var(--spiel-kartenliste); height: var(--spiel-hoehe); background: var(--aufg-zweit-flaeche); border: var(--linie-aktiv) solid var(--aufg-gold-rand); border-radius: var(--radius); }
.gs-strich { width: 0; height: 1.2em; border-left: var(--linie-aktiv) solid var(--aufg-gold-1); }
.gs-ziel { margin: 0; color: var(--aufg-gold-text); }
.gs-reihe { display: flex; justify-content: center; gap: var(--abstand-2); }
.gs-karte { width: var(--spiel-ziffer); height: var(--spiel-hoehe); padding: 0; background: var(--aufg-gold-hinter); border: var(--linie-aktiv) solid var(--aufg-gold-1); border-radius: var(--radius); }
.gs-taste { width: 1.9em; height: var(--spiel-zeile); padding: 0; background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); }
.gs-karte:disabled, .gs-taste:disabled { opacity: 0.6; }
.gs-karte.gs-weg { opacity: 0.25; }

.gs-richtig { border-color: var(--aufg-richtig); }
.gs-fast { border-color: var(--aufg-fast-ring); background: var(--aufg-fast-flaeche); }
.gs-loesung { border-color: var(--aufg-richtig); border-style: dashed; }
.gs-klammer.gs-fast { color: var(--aufg-fast-ring); background: none; }
.gs-klammer.gs-richtig, .gs-klammer.gs-loesung { color: var(--aufg-richtig); border: 0; }
</style>
