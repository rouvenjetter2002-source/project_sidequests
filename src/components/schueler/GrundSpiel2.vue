<script setup lang="ts">
/* Die Spiel-Aufgaben der Grundoperationen, Stufe 2: Sprungweg, Gleich viel aber einfacher, Tintenklecks, Überschlag.
   Der Baustein zeichnet und meldet jede Änderung mit «aendern». Geprüft wird auf der Aufgabenseite (grundStufe2.ts). */
import { computed, ref } from 'vue'
import { kartenText, sprungStrahl, sprungZeilen, type GrundSpiel2, type SpielMarke } from '../../api'
import { tausender } from '../../api/zahlAnzeige'

const props = defineProps<{ spiel: GrundSpiel2; ein: string[]; marken: SpielMarke[]; gesperrt?: boolean; /** Text rechts auf jeder Karte (nur in der Erklärung) */ zusatz?: string[] }>()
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

/* ---------- Sprungweg ---------- */
const zeilen = computed(() => sprungZeilen(props.ein))
const hier = (i: number) => (props.spiel.art !== 'spruenge' ? '' : i === 0 ? tausender(props.spiel.start) : zeilen.value[i - 1][2] ? tausender(Number(zeilen.value[i - 1][2])) : '?')
const mehrSpruenge = () => { if (props.spiel.art === 'spruenge') emit('aendern', [...props.ein, props.spiel.op, '', '']) }
const RAND = 18
const BREITE = 400
const LINIE = 92
const strahl = computed(() => {
  const s = props.spiel
  if (s.art !== 'spruenge') return null
  const { von, bis, schritt } = sprungStrahl(s)
  const x = (n: number) => RAND + ((Math.max(von, Math.min(bis, n)) - von) / (bis - von)) * (BREITE - 2 * RAND)
  const anzahl = Math.round((bis - von) / schritt)
  const striche = Array.from({ length: anzahl + 1 }, (_, i) => ({ x: x(von + i * schritt), text: anzahl <= 7 || i % 2 === 0 ? tausender(von + i * schritt) : '' }))
  const boegen: { d: string; text: string; x: number; y: number; nr: number; ende: number }[] = []
  let ab = s.start
  for (const [i, [op, weit, landung]] of zeilen.value.entries()) {
    if (!weit || !landung) break
    const [a, b] = [x(ab), x(Number(landung))]
    const h = Math.min(58, 16 + Math.abs(b - a) * 0.3)
    boegen.push({ d: `M${a} ${LINIE} Q${(a + b) / 2} ${LINIE - 2 * h} ${b} ${LINIE}`, text: `${op} ${tausender(Number(weit))}`, x: Math.max(26, Math.min(BREITE - 26, (a + b) / 2)), y: LINIE - h - 6, nr: i, ende: b })
    ab = Number(landung)
  }
  return { striche, boegen, start: x(s.start) }
})

/* ---------- Tintenklecks ---------- */
const ziffern = computed(() => {
  const s = props.spiel
  if (s.art !== 'klecks') return []
  return s.zahlen.map((n, zeile) => String(n).padStart(3, ' ').split('').map((z, i) => ({ z, offen: s.offen.findIndex(([r, sp]) => r === zeile && sp === 2 - i) })))
})
const STELLE = ['Hunderter', 'Zehner', 'Einer']

/* ---------- Überschlag ---------- */
const karten = computed(() => (props.spiel.art === 'verteilen' || props.spiel.art === 'ordnen' || props.spiel.art === 'falsche' ? props.spiel.karten : []))
const gewaehlt = computed(() => props.ein.filter(Boolean).length)
/** Ordnen: Die nächste Nummer geben. Nochmals tippen nimmt sie weg, die späteren rücken nach. */
function nummer(i: number) {
  const nr = Number(props.ein[i])
  emit('aendern', nr
    ? props.ein.map((x, k) => (k === i ? '' : Number(x) > nr ? String(Number(x) - 1) : x))
    : props.ein.map((x, k) => (k === i ? String(gewaehlt.value + 1) : x)))
}
</script>

<template>
  <div ref="wurzel" class="gs">
    <template v-if="spiel.art === 'spruenge' && strahl">
      <svg class="gs-strahl" :viewBox="`0 0 ${BREITE} 122`" role="img" :aria-label="`Zahlenstrahl. Du startest bei ${tausender(spiel.start)}.`">
        <line class="gs-linie" :x1="RAND - 8" :x2="BREITE - RAND + 8" :y1="LINIE" :y2="LINIE" />
        <template v-for="(s, i) in strahl.striche" :key="i">
          <line class="gs-linie" :x1="s.x" :x2="s.x" :y1="LINIE - 5" :y2="LINIE + 5" />
          <text v-if="s.text" class="gs-strichzahl" :x="s.x" :y="LINIE + 21">{{ s.text }}</text>
        </template>
        <template v-for="b in strahl.boegen" :key="b.nr">
          <path class="gs-bogen" :class="marke(3 * b.nr + 2)" pathLength="1" :d="b.d" />
          <circle class="gs-landung" :cx="b.ende" :cy="LINIE" r="4.5" />
          <text class="gs-bogenzahl" :x="b.x" :y="b.y">{{ b.text }}</text>
        </template>
        <circle class="gs-start" :cx="strahl.start" :cy="LINIE" r="6.5" />
      </svg>
      <div class="gs-spruenge">
        <div v-for="(z, i) in zeilen" :key="i" class="gs-sprung" role="group" :aria-label="`Sprung ${i + 1}`">
          <span class="gs-ab">{{ hier(i) }}</span>
          <button type="button" class="gs-op" :class="marke(3 * i)" :disabled="gesperrt" :aria-label="`Sprung ${i + 1} geht ${z[0] === '+' ? 'vorwärts, plus' : 'zurück, minus'}. Zum Wechseln antippen.`" @click="setze(3 * i, z[0] === '+' ? '−' : '+')">{{ z[0] }}</button>
          <input class="gs-zahl" :class="marke(3 * i + 1)" type="text" inputmode="numeric" autocomplete="off" maxlength="4" :value="z[1]" :disabled="gesperrt" :aria-label="`Sprung ${i + 1}: Länge`" @input="tippen($event, 3 * i + 1)" @keydown.enter.prevent="enter" />
          <span>=</span>
          <input class="gs-zahl" :class="marke(3 * i + 2)" type="text" inputmode="numeric" autocomplete="off" maxlength="4" :value="z[2]" :disabled="gesperrt" :aria-label="`Sprung ${i + 1}: Hier landest du`" @input="tippen($event, 3 * i + 2)" @keydown.enter.prevent="enter" />
        </div>
      </div>
      <button v-if="!gesperrt && zeilen.length < spiel.max" type="button" class="gs-mehr" @click="mehrSpruenge">Noch ein Sprung</button>
      <p class="gs-hilfe">Tippe auf + oder −, um die Richtung zu wechseln.</p>
    </template>

    <div v-else-if="spiel.art === 'gleich'" class="gs-gleichung" role="group" aria-label="Zwei Rechnungen, die gleich viel geben">
      <span /><b>{{ tausender(spiel.a) }}</b><span>{{ spiel.op }}</span><b>{{ tausender(spiel.b) }}</b>
      <span>=</span>
      <template v-for="i in [0, 1]" :key="i">
        <span v-if="i">{{ spiel.op }}</span>
        <b v-if="spiel.gegeben === i" class="gs-fest">{{ tausender(spiel.neu[i]) }}</b>
        <input v-else class="gs-zahl" :class="marke(i)" type="text" inputmode="numeric" autocomplete="off" maxlength="4" :value="ein[i]" :disabled="gesperrt" :aria-label="i ? 'Neue Rechnung: zweite Zahl' : 'Neue Rechnung: erste Zahl'" @input="tippen($event, i)" @keydown.enter.prevent="enter" />
      </template>
      <span>=</span>
      <input class="gs-zahl" :class="marke(2)" type="text" inputmode="numeric" autocomplete="off" maxlength="4" :value="ein[2]" :disabled="gesperrt" aria-label="Ergebnis" @input="tippen($event, 2)" @keydown.enter.prevent="enter" /><span /><span />
    </div>

    <div v-else-if="spiel.art === 'klecks'" class="gs-heft" role="group" aria-label="Schriftliche Rechnung">
      <template v-for="(zeile, r) in ziffern" :key="r">
        <span>{{ r ? spiel.op : '' }}</span>
        <template v-for="(z, i) in zeile" :key="i">
          <input v-if="z.offen >= 0" class="gs-klecks" :class="marke(z.offen)" type="text" inputmode="numeric" autocomplete="off" maxlength="1" :value="ein[z.offen]" :disabled="gesperrt" :aria-label="`${r ? 'Untere' : 'Obere'} Zahl, ${STELLE[i]}`" @input="tippen($event, z.offen, 1)" @keydown.enter.prevent="enter" />
          <span v-else>{{ z.z }}</span>
        </template>
      </template>
      <i class="gs-strich" />
      <span /><span v-for="(z, i) in String(spiel.ergebnis)" :key="i">{{ z }}</span>
    </div>

    <template v-else>
      <ul class="gs-liste">
        <li v-for="(k, i) in karten" :key="i">
          <div v-if="spiel.art === 'verteilen'" class="gs-reihe" :class="marke(i)" role="group" :aria-label="kartenText(k)">
            <b>{{ kartenText(k) }}</b>
            <button v-for="w in ['k', 'g']" :key="w" type="button" class="gs-seite" :class="{ 'gs-seite--an': ein[i] === w }" :aria-pressed="ein[i] === w" :disabled="gesperrt" @click="setze(i, w)">{{ w === 'k' ? 'kleiner' : 'grösser' }}</button>
          </div>
          <button v-else type="button" class="gs-reihe" :class="[marke(i), { 'gs-reihe--an': ein[i] }]" :aria-pressed="!!ein[i]" :disabled="gesperrt" @click="spiel.art === 'ordnen' ? nummer(i) : setze(i, ein[i] ? '' : '1')">
            <b>{{ kartenText(k) }}<template v-if="k.ergebnis !== undefined"> = {{ tausender(k.ergebnis) }}</template></b>
            <span v-if="zusatz" class="gs-zusatz">{{ zusatz[i] }}</span>
            <span v-if="spiel.art === 'ordnen'" class="gs-nummer" :class="{ 'gs-nummer--an': ein[i] }">{{ ein[i] }}</span>
          </button>
        </li>
      </ul>
      <p v-if="spiel.art === 'ordnen'" class="gs-hilfe">1 = kleinstes Ergebnis. Tippe nochmals auf eine Karte, um die Nummer zu entfernen.</p>
      <p v-else-if="spiel.art === 'falsche'" class="gs-hilfe">{{ gewaehlt > 2 ? `Das sind ${gewaehlt} Karten. Wähle nur 2.` : `${gewaehlt} von 2 Karten gewählt` }}</p>
    </template>
  </div>
</template>

<style scoped>
.gs { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-4); width: 100%; color: var(--aufg-frage-text); }
input, .gs-op {
  box-sizing: border-box; height: var(--spiel-hoehe); padding: 0; text-align: center;
  font: inherit; font-size: var(--spiel-schrift); font-weight: var(--gewicht-fett); color: inherit;
  background: var(--aufg-zweit-flaeche); border: var(--linie-aktiv) solid var(--aufg-gold-rand); border-radius: var(--radius-klein);
}
input:focus { outline: var(--linie-aktiv) solid var(--aufg-gold-1); outline-offset: var(--fokus-abstand); }
input:disabled { opacity: 1; -webkit-text-fill-color: currentColor; }
.gs-zahl { width: var(--spiel-zahlfeld); }
.gs-hilfe { margin: 0; min-height: 1.4em; text-align: center; font-size: var(--text-normal); color: var(--aufg-text-klein); }

.gs-strahl { display: block; width: var(--spiel-strahl); }
.gs-linie { stroke: var(--aufg-knoten-leer-rand); stroke-width: 1.5; }
.gs-strichzahl, .gs-bogenzahl { text-anchor: middle; font-size: 12.5px; fill: var(--aufg-text-klein); }
.gs-bogenzahl { font-size: 14px; font-weight: var(--gewicht-fett); fill: var(--aufg-gold-text); }
@media (max-width: 600px) { .gs-strichzahl { font-size: 18px; } .gs-bogenzahl { font-size: 20px; } }
.gs-bogen { fill: none; stroke: var(--aufg-gold-1); stroke-width: 2.5; stroke-dasharray: 1; animation: gs-zeichnen var(--spiel-bogen) ease-out; }
.gs-landung { fill: var(--aufg-gold-1); }
.gs-start { fill: var(--aufg-richtig); }
@keyframes gs-zeichnen { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
@media (prefers-reduced-motion: reduce) { .gs-bogen { animation: none; } }
.gs-spruenge { display: grid; gap: var(--abstand-2); }
.gs-sprung { display: grid; grid-template-columns: var(--spiel-zahlfeld) var(--spiel-hoehe) var(--spiel-zahlfeld) auto var(--spiel-zahlfeld); align-items: center; gap: var(--abstand-1); font-size: var(--spiel-schrift); font-weight: var(--gewicht-fett); }
.gs-ab { text-align: right; padding-right: var(--abstand-1); }
.gs-op { width: 100%; }
.gs-mehr { padding: var(--abstand-2) var(--abstand-4); font: inherit; font-size: var(--text-normal); color: inherit; background: var(--aufg-faerbe-leer); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius); }

.gs-gleichung { display: grid; grid-template-columns: auto var(--spiel-zahlfeld) auto var(--spiel-zahlfeld); place-items: center; gap: var(--abstand-3); font-size: var(--spiel-schrift); font-weight: var(--gewicht-fett); }
.gs-fest { color: var(--aufg-gold-text); }

.gs-heft { display: grid; grid-template-columns: repeat(4, var(--spiel-ziffer)); place-items: center; row-gap: var(--abstand-2); font-size: var(--spiel-ziel); font-weight: var(--gewicht-fett); line-height: 1.2; }
.gs-klecks { width: calc(100% - var(--abstand-1)); font-size: var(--spiel-ziel); border-radius: 46% 54% 58% 42% / 52% 44% 56% 48%; }
.gs-strich { grid-column: 1 / -1; width: 100%; border-top: var(--linie-aktiv) solid var(--aufg-frage-text); }

.gs-liste { display: grid; gap: var(--abstand-2); width: var(--spiel-kartenliste); margin: 0; padding: 0; list-style: none; }
.gs-reihe { box-sizing: border-box; display: flex; align-items: center; gap: var(--abstand-2); width: 100%; min-height: var(--spiel-hoehe); padding: var(--abstand-1) var(--abstand-3); font: inherit; font-size: var(--text-gross); color: inherit; text-align: left; background: var(--aufg-zweit-flaeche); border: var(--linie-aktiv) solid var(--aufg-gold-rand); border-radius: var(--radius); }
.gs-reihe b { flex: 1; white-space: nowrap; }
.gs-reihe--an { background: var(--aufg-gold-hinter); border-color: var(--aufg-gold-1); }
.gs-seite { padding: var(--abstand-2); font: inherit; font-size: var(--text-normal); color: inherit; background: var(--aufg-faerbe-leer); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); }
.gs-seite--an { background: var(--aufg-gold-hinter); border-color: var(--aufg-gold-1); color: var(--aufg-gold-text); }
.gs-zusatz { color: var(--aufg-gold-text); font-weight: var(--gewicht-fett); white-space: nowrap; }
.gs-nummer { display: grid; place-items: center; width: 1.9em; height: 1.9em; border: var(--linie-mittel) dashed var(--aufg-trenner); border-radius: 50%; font-weight: var(--gewicht-fett); }
.gs-nummer--an { border-style: solid; border-color: var(--aufg-gold-1); color: var(--aufg-gold-text); }

.gs-richtig { border-color: var(--aufg-richtig); stroke: var(--aufg-richtig); }
.gs-fast { border-color: var(--aufg-fast-ring); background: var(--aufg-fast-flaeche); stroke: var(--aufg-fast-ring); }
.gs-loesung { border-color: var(--aufg-richtig); border-style: dashed; }
</style>
