<script setup lang="ts">
/* Die Spiel-Aufgaben der Grundoperationen: Zahlenmauer, Karten oder Zeichen bis zur Zielzahl, Punktefeld, Mal-Gitter.
   Der Baustein zeichnet und meldet jede Änderung mit «aendern». Geprüft wird auf der Aufgabenseite (grundStufe1.ts). */
import { computed, ref } from 'vue'
import { PUNKTEFELD, type GrundSpiel1, type SpielMarke } from '../../api'

const props = defineProps<{ spiel: GrundSpiel1; ein: string[]; marken: SpielMarke[]; gesperrt?: boolean }>()
const emit = defineEmits<{ aendern: [ein: string[]]; pruefen: [] }>()

const setze = (i: number, t: string) => emit('aendern', props.ein.map((x, k) => (k === i ? t : x)))
const marke = (i: number) => (props.marken[i] ? `gs-${props.marken[i]}` : '')
const wurzel = ref<HTMLElement | null>(null)
function tippen(e: Event, i: number) {
  const el = e.target as HTMLInputElement
  el.value = el.value.replace(/\D/g, '').slice(0, 3)
  setze(i, el.value)
}
/** Enter: zum nächsten leeren Feld, sonst prüfen */
function enter() {
  const leer = [...(wurzel.value?.querySelectorAll<HTMLInputElement>('input') ?? [])].find((x) => x.value === '')
  if (leer) leer.focus()
  else emit('pruefen')
}

const feste = computed(() => (props.spiel.art === 'mauer' || props.spiel.art === 'gitter' ? props.spiel.gegeben : []))
const MAUER = [{ steine: [0], name: 'oben' }, { steine: [1, 2], name: 'in der Mitte' }, { steine: [3, 4, 5], name: 'unten' }]
const GITTER = [[-1, 0, 1], [2, 4, 5], [3, 6, 7]]
const gitterName = (i: number) => (i < 2 ? `Zahl oben, Spalte ${i + 1}` : i < 4 ? `Zahl links, Zeile ${i - 1}` : `Feld in Zeile ${Math.floor((i - 4) / 2) + 1}, Spalte ${((i - 4) % 2) + 1}`)

const gewaehlt = computed(() => props.ein.filter(Boolean).length)
const wechsle = (i: number) => setze(i, props.ein[i] === '+' ? '−' : '+')

/* ---------- Punktefeld ---------- */
const N = PUNKTEFELD
const ZELLE = 20
/** Nach 5 Punkten kommt eine Lücke, damit das Kind Fünfer sieht, statt einzeln zu zählen */
const LUECKE = 9
const platz = (i: number) => i * ZELLE + (i >= 5 ? LUECKE : 0)
const FELD = N * ZELLE + LUECKE
const PUNKTE = Array.from({ length: N * N }, (_, i) => ({ r: Math.floor(i / N), p: i % N }))
const zwei = computed(() => props.spiel.art === 'rechteck' && props.spiel.form === 'zwei')
const aktiv = ref(0)
let zieht = false
const groesse = (k: number) => ({ r: Number(props.ein[2 * k] || 0), p: Number(props.ein[2 * k + 1] || 0) })
/** Das Rechteck beginnt immer oben links. So steht die Lücke bei jedem Kind nach dem fünften Punkt. */
const rechteck = computed(() => groesse(aktiv.value))
function setzeRechteck(r: number, p: number) {
  emit('aendern', props.ein.map((t, i) => (i === 2 * aktiv.value ? String(r) : i === 2 * aktiv.value + 1 ? String(p) : t)))
}
function punktBei(e: PointerEvent) {
  const b = (e.currentTarget as SVGElement).getBoundingClientRect()
  const nr = (x: number, breite: number) => {
    const y = (x / breite) * FELD
    return Math.max(1, Math.min(N, Math.floor((y < 5 * ZELLE + LUECKE / 2 ? Math.min(y, 5 * ZELLE - 1) : Math.max(y - LUECKE, 5 * ZELLE)) / ZELLE) + 1))
  }
  return { r: nr(e.clientY - b.top, b.height), p: nr(e.clientX - b.left, b.width) }
}
function ziehen(e: PointerEvent) {
  if (!zieht) return
  const z = punktBei(e)
  setzeRechteck(z.r, z.p)
}
function runter(e: PointerEvent) {
  if (props.gesperrt) return
  zieht = true
  ;(e.currentTarget as SVGElement).setPointerCapture?.(e.pointerId)
  ziehen(e)
}
function pfeil(e: KeyboardEvent) {
  const d = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key]
  if (!d || props.gesperrt) return
  e.preventDefault()
  const g = groesse(aktiv.value)
  const grenze = (x: number) => Math.max(1, Math.min(N, x))
  setzeRechteck(grenze(g.r + d[0]), grenze(g.p + d[1]))
}
const masse = (k: number) => {
  const { r, p } = groesse(k)
  return r ? `${r} ${r === 1 ? 'Reihe' : 'Reihen'} mit je ${p} ${p === 1 ? 'Punkt' : 'Punkten'}` : 'noch leer'
}
</script>

<template>
  <div ref="wurzel" class="gs">
    <div v-if="spiel.art === 'mauer'" class="gs-mauer" role="group" aria-label="Zahlenmauer">
      <div v-for="(zeile, z) in MAUER" :key="z" class="gs-zeile">
        <template v-for="(i, k) in zeile.steine" :key="i">
          <span v-if="feste[i]" class="gs-stein gs-stein--fest">{{ spiel.werte[i] }}</span>
          <input v-else class="gs-stein" :class="marke(i)" type="text" inputmode="numeric" autocomplete="off" maxlength="3" :value="ein[i]" :disabled="gesperrt" :aria-label="`Stein ${zeile.name}${zeile.steine.length > 1 ? `, Nummer ${k + 1} von links` : ''}`" @input="tippen($event, i)" @keydown.enter.prevent="enter" />
        </template>
      </div>
    </div>

    <div v-else-if="spiel.art === 'gitter'" class="gs-gitter" role="group" aria-label="Mal-Gitter">
      <template v-for="i in GITTER.flat()" :key="i">
        <span v-if="i < 0" class="gs-feld gs-feld--mal" aria-label="mal">·</span>
        <span v-else-if="feste[i]" class="gs-feld gs-feld--fest" :class="{ 'gs-feld--rand': i < 4 }">{{ spiel.werte[i] }}</span>
        <input v-else class="gs-feld" :class="[marke(i), { 'gs-feld--rand': i < 4 }]" type="text" inputmode="numeric" autocomplete="off" maxlength="3" :value="ein[i]" :disabled="gesperrt" :aria-label="gitterName(i)" @input="tippen($event, i)" @keydown.enter.prevent="enter" />
      </template>
    </div>

    <template v-else-if="spiel.art === 'ziel'">
      <p class="gs-ziel">Ziel <b>{{ spiel.ziel }}</b></p>
      <div class="gs-karten">
        <button v-for="(k, i) in spiel.karten" :key="i" type="button" class="gs-karte" :class="[marke(i), { 'gs-karte--an': ein[i] }]" :aria-pressed="!!ein[i]" :disabled="gesperrt" @click="setze(i, ein[i] ? '' : '1')">{{ k }}</button>
      </div>
      <p class="gs-hilfe">{{ gewaehlt > spiel.anzahl ? `Das sind ${gewaehlt} Karten. Nimm nur ${spiel.anzahl}.` : `${gewaehlt} von ${spiel.anzahl} Karten gewählt` }}</p>
    </template>

    <template v-else-if="spiel.art === 'zeichen'">
      <div class="gs-rechnung">
        <template v-for="(z, i) in spiel.zahlen" :key="i">
          <button v-if="i" type="button" class="gs-zeichen" :class="marke(i - 1)" :disabled="gesperrt" :aria-label="`Zeichen vor der ${z}: ${ein[i - 1] === '+' ? 'plus' : ein[i - 1] ? 'minus' : 'leer'}`" @click="wechsle(i - 1)">{{ ein[i - 1] }}</button>
          <span>{{ z }}</span>
        </template>
        <span class="gs-gleich">= {{ spiel.ziel }}</span>
      </div>
      <p class="gs-hilfe">Tippe auf ein Kästchen, um zwischen + und − zu wechseln.</p>
    </template>

    <template v-else>
      <div v-if="zwei" class="gs-wahl" role="group" aria-label="Welches Rechteck ziehst du?">
        <button v-for="k in [0, 1]" :key="k" type="button" class="gs-reiter" :class="[marke(2 * k), { 'gs-reiter--an': aktiv === k }]" :aria-pressed="aktiv === k" @click="aktiv = k"><b>Rechteck {{ k + 1 }}</b><span>{{ masse(k) }}</span></button>
      </div>
      <svg class="gs-punkte" :class="{ 'gs-punkte--zu': gesperrt }" :viewBox="`0 0 ${FELD} ${FELD}`" :tabindex="gesperrt ? -1 : 0" role="application" :aria-label="`Punktefeld. Dein Rechteck: ${masse(aktiv)}. Mit den Pfeiltasten änderst du die Grösse.`" @pointerdown.prevent="runter" @pointermove="ziehen" @pointerup="zieht = false" @pointercancel="zieht = false" @keydown="pfeil">
        <rect v-if="rechteck.r" class="gs-rechteck" :class="marke(2 * aktiv)" x="1" y="1" :width="platz(rechteck.p - 1) + ZELLE - 2" :height="platz(rechteck.r - 1) + ZELLE - 2" rx="7" />
        <circle v-for="(k, i) in PUNKTE" :key="i" :cx="platz(k.p) + ZELLE / 2" :cy="platz(k.r) + ZELLE / 2" r="6.5" :class="k.r < rechteck.r && k.p < rechteck.p ? 'gs-punkt--an' : 'gs-punkt'" />
      </svg>
      <!-- Immer genau eine Zeile: Sonst verschiebt sich das Feld, während das Kind zieht -->
      <p class="gs-hilfe gs-hilfe--fest" aria-live="polite">{{ rechteck.r ? masse(aktiv) : 'Ziehe von der Ecke oben links über die Punkte.' }}</p>
      <label v-if="spiel.form === 'reihen'" class="gs-anzahl">Punkte zusammen
        <input class="gs-stein" :class="marke(2)" type="text" inputmode="numeric" autocomplete="off" maxlength="3" :value="ein[2]" :disabled="gesperrt" @input="tippen($event, 2)" @keydown.enter.prevent="emit('pruefen')" />
      </label>
    </template>
  </div>
</template>

<style scoped>
.gs { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-4); width: 100%; color: var(--aufg-frage-text); }
.gs-mauer, .gs-karten, .gs-rechnung { font-size: var(--spiel-schrift); font-weight: var(--gewicht-fett); }
.gs-mauer { display: grid; gap: var(--abstand-1); }
.gs-zeile { display: flex; justify-content: center; gap: var(--abstand-1); }
.gs-stein, .gs-feld {
  box-sizing: border-box; display: grid; place-items: center; height: var(--spiel-hoehe); padding: 0; text-align: center;
  font: inherit; font-size: var(--spiel-schrift); font-weight: var(--gewicht-fett); color: inherit;
  background: var(--aufg-zweit-flaeche); border: var(--linie-aktiv) solid var(--aufg-gold-rand); border-radius: var(--radius-klein);
}
.gs-stein { width: var(--spiel-stein); }
.gs-stein--fest, .gs-feld--fest { background: var(--aufg-faerbe-leer); border-color: var(--aufg-trenner); }
input:focus { outline: var(--linie-aktiv) solid var(--aufg-gold-1); outline-offset: var(--fokus-abstand); }
input:disabled { opacity: 1; -webkit-text-fill-color: currentColor; }
.gs-gitter { display: grid; grid-template-columns: repeat(3, var(--spiel-feld)); gap: var(--abstand-1); }
.gs-feld { width: 100%; }
.gs-feld--rand { color: var(--aufg-gold-text); }
.gs-feld--mal { font-size: var(--spiel-ziel); border-color: transparent; background: none; color: var(--aufg-text-klein); }
.gs-ziel { margin: 0; font-size: var(--text-gross); }
.gs-ziel b { margin-left: var(--abstand-2); font-size: var(--spiel-ziel); color: var(--aufg-gold-text); }
.gs-karten { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--abstand-2); }
.gs-karte, .gs-zeichen { font: inherit; color: inherit; background: var(--aufg-zweit-flaeche); border: var(--linie-aktiv) solid var(--aufg-gold-rand); border-radius: var(--radius); }
.gs-karte { width: var(--spiel-karte); height: var(--spiel-karte-hoehe); transition: transform var(--dauer-mittel); }
.gs-karte--an { background: var(--aufg-gold-hinter); border-color: var(--aufg-gold-1); color: var(--aufg-gold-text); transform: translateY(calc(-1 * var(--abstand-2))); }
.gs-rechnung { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: var(--abstand-2); }
.gs-zeichen { width: var(--spiel-hoehe); height: var(--spiel-hoehe); padding: 0; }
.gs-gleich { white-space: nowrap; }
.gs-hilfe { margin: 0; min-height: 1.4em; text-align: center; font-size: var(--text-normal); color: var(--aufg-text-klein); }
.gs-hilfe--fest { white-space: nowrap; }
.gs-punkte { display: block; width: var(--spiel-punkte); aspect-ratio: 1; touch-action: none; user-select: none; cursor: crosshair; border-radius: var(--radius); background: var(--aufg-faerbe-leer); }
.gs-punkte--zu { cursor: default; }
.gs-punkt { fill: none; stroke: var(--aufg-knoten-leer-rand); stroke-width: 1.5; }
.gs-punkt--an { fill: var(--aufg-gold-1); }
.gs-rechteck { fill: var(--aufg-gold-hinter); stroke: var(--aufg-gold-1); stroke-width: 2.5; }
.gs-wahl { display: grid; grid-template-columns: 1fr 1fr; gap: var(--abstand-2); width: var(--spiel-punkte); }
.gs-reiter { display: grid; align-content: center; gap: var(--abstand-1); height: var(--spiel-reiter); padding: var(--abstand-1) var(--abstand-2); font: inherit; font-size: var(--text-klein); color: inherit; background: var(--aufg-faerbe-leer); border: var(--linie-mittel) solid var(--aufg-trenner); border-radius: var(--radius); }
.gs-reiter--an { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
.gs-anzahl { display: flex; align-items: center; gap: var(--abstand-3); font-size: var(--text-gross); font-weight: var(--gewicht-fett); }
.gs-richtig { border-color: var(--aufg-richtig); stroke: var(--aufg-richtig); }
.gs-fast { border-color: var(--aufg-fast-ring); background: var(--aufg-fast-flaeche); stroke: var(--aufg-fast-ring); }
.gs-loesung { border-color: var(--aufg-richtig); border-style: dashed; stroke: var(--aufg-richtig); stroke-dasharray: 6 4; }
</style>
