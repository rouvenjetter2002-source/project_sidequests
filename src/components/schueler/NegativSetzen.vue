<script setup lang="ts">
/* Frösche auf Dezimalzahlen und Brüche setzen, direkt auf dem Zahlenstrahl oder unter der Lupe. Die gewählte Zahl steht absichtlich nicht da. */
import { computed, ref } from 'vue'
import { liesDez, mz, rund, type NegativSpiel } from '../../api/negativSpiel'
import BruchText from './BruchText.vue'
import NegativLupe from './NegativLupe.vue'
import NegativStrahl from './NegativStrahl.vue'
import NegativZahl from './NegativZahl.vue'

const props = defineProps<{ spiel: Extract<NegativSpiel, { art: 'nSetzen' }>; ein: string[]; marken: string[]; gesperrt?: boolean }>()
const emit = defineEmits<{ aendern: [ein: string[]] }>()
const s = computed(() => props.spiel)
const zahl = (t?: string) => (t ? liesDez(t) : null)
/** Dieser Frosch wird gerade gesetzt */
const was = ref(0)
const zwei = computed(() => s.value.ziele.length > 1)
/** Unter der Lupe steht zuerst das Stück, dann die Zahl */
const nr = computed(() => (s.value.lupe ? 1 : was.value))
const stueck = computed(() => (s.value.lupe ? zahl(props.ein[0]) : null))
const sitzt = computed(() => (s.value.lupe ? [zahl(props.ein[1])] : s.value.ziele.map((_, i) => zahl(props.ein[i]))))
const setze = (w: number) => { if (!props.gesperrt) emit('aendern', props.ein.map((x, i) => (i === nr.value ? mz(w) : x))) }
const waehle = (k: number) => { if (!props.gesperrt && k !== stueck.value) emit('aendern', [mz(k), '']) }

const strahl = ref<InstanceType<typeof NegativStrahl> | null>(null)
let zieht = false
const grenze = (v: number) => rund(Math.min(s.value.bis, Math.max(s.value.von, Math.round(v / s.value.strich) * s.value.strich)))
function folge(e: PointerEvent) {
  if (!strahl.value) return
  /* Über die gezeichnete Breite rechnen: Das stimmt auch, wenn die Seite verkleinert ist */
  const svg = strahl.value.$el as SVGSVGElement, r = svg.getBoundingClientRect(), klick = ((e.clientX - r.left) / r.width) * svg.viewBox.baseVal.width, a = strahl.value.x(s.value.von), b = strahl.value.x(s.value.bis)
  setze(grenze(s.value.von + ((klick - a) / (b - a)) * (s.value.bis - s.value.von)))
}
function greif(e: PointerEvent) { if (props.gesperrt || (e.pointerType === 'mouse' && e.button !== 0)) return; zieht = true; (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId); folge(e) }
function schieb(e: PointerEvent) { if (zieht && !props.gesperrt) folge(e) }
const jetzt = computed(() => sitzt.value[s.value.lupe ? 0 : was.value])
/** Pfeile: Strich für Strich. Der erste Schritt beginnt bei der Null oder am rechten Rand */
function rueck(d: number) {
  if (props.gesperrt || (s.value.lupe && stueck.value === null)) return
  const [l, r] = s.value.lupe ? [stueck.value!, stueck.value! + 1] : [s.value.von, s.value.bis], start = jetzt.value ?? Math.min(r, Math.max(l, 0))
  setze(rund(Math.min(r, Math.max(l, start + d * s.value.strich))))
}
function taste(e: KeyboardEvent) {
  /* Mit den Pfeilen nach oben und unten wechselt das Stück unter der Lupe */
  const h = s.value.lupe ? (e.key === 'ArrowUp' ? 1 : e.key === 'ArrowDown' ? -1 : 0) : 0
  if (h && !props.gesperrt) { e.preventDefault(); waehle(Math.min(s.value.bis - 1, Math.max(s.value.von, (stueck.value ?? -1 - h) + h))); return }
  const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
  if (!d || props.gesperrt) return
  e.preventDefault(); rueck(d)
}
const froesche = computed(() => sitzt.value.flatMap((x, i) => (x === null ? [] : [{ x, i, blass: zwei.value && !props.gesperrt && i !== was.value }])))
const rahmen = computed(() => (props.marken.includes('ns-fast') ? 'ns-fast' : props.marken[0]))
const hilfe = computed(() => (s.value.lupe ? (stueck.value === null ? 'Tippe oben ein Stück an.' : 'Setze jetzt unten den Frosch.') : zwei.value ? 'Wähle eine Zahl und tippe dann auf den Zahlenstrahl.' : 'Tippe auf den Zahlenstrahl.'))
</script>

<template>
  <div class="nst">
    <div v-if="zwei" class="nst-wahl" :class="{ 'nst-unsichtbar': gesperrt }" role="group" aria-label="Welche Zahl setzt du?">
      <button v-for="(z, i) in s.ziele" :key="z.name" type="button" class="nst-teil" :class="{ 'nst-teil--an': was === i }" :disabled="gesperrt" :aria-pressed="was === i" @click="was = i"><BruchText :text="z.name" /> setzen</button>
    </div>
    <div v-if="s.lupe" class="nst-strahl" :class="rahmen" role="slider" :tabindex="gesperrt ? -1 : 0" aria-label="Zahlenstrahl mit Lupe" :aria-valuemin="s.von" :aria-valuemax="s.bis" :aria-valuenow="jetzt ?? 0" :aria-valuetext="jetzt === null ? 'noch nicht gesetzt' : mz(jetzt)" @keydown="taste">
      <NegativLupe :von="s.von" :bis="s.bis" :teile="10" :stueck="stueck" :frosch="sitzt[0]" :lebt="!gesperrt" @stueck="waehle" @setze="setze" />
    </div>
    <div
      v-else class="nst-strahl" :class="[{ 'nst-strahl--lebt': !gesperrt }, rahmen]" role="slider" :tabindex="gesperrt ? -1 : 0" aria-label="Zahlenstrahl" :aria-valuemin="s.von" :aria-valuemax="s.bis" :aria-valuenow="jetzt ?? 0" :aria-valuetext="jetzt === null ? 'noch nicht gesetzt' : mz(jetzt)"
      @pointerdown="greif" @pointermove="schieb" @pointerup="zieht = false" @pointercancel="zieht = false" @keydown="taste"
    >
      <NegativStrahl ref="strahl" :von="s.von" :bis="s.bis" :strich="s.strich" :schrift="Array.from({ length: s.bis - s.von + 1 }, (_, i) => s.von + i)" :froesche="froesche" :flach="!zwei" alt="Zahlenstrahl">
        <template v-if="zwei" #default="{ x }"><NegativZahl v-for="f in froesche" :key="f.i" :text="s.ziele[f.i].name" :x="x(f.x)" :y="froesche.length > 1 && Math.abs(froesche[0].x - froesche[1].x) < 0.6 && f.i ? 14 : 46" :gross="24" /></template>
      </NegativStrahl>
    </div>
    <div class="nst-stufen" :class="{ 'nst-unsichtbar': gesperrt }">
      <button type="button" class="nst-knopf" :disabled="gesperrt" aria-label="Einen Strich nach links" @click="rueck(-1)">◀</button>
      <span class="nst-hilfe">{{ hilfe }} Mit den Pfeilen geht es Strich für Strich.</span>
      <button type="button" class="nst-knopf" :disabled="gesperrt" aria-label="Einen Strich nach rechts" @click="rueck(1)">▶</button>
    </div>
  </div>
</template>

<style scoped>
.nst { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-3); width: 100%; }
.nst-wahl { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--abstand-3); }
.nst-teil { min-height: 56px; padding: 0 var(--abstand-4); font: inherit; font-size: var(--text-normal); font-weight: var(--gewicht-fett); color: var(--aufg-frage-text); background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-chip-rand); border-radius: var(--radius-klein); }
.nst-teil--an { background: var(--aufg-antwort-a-kante); border-color: var(--aufg-antwort-a-1); }
.nst-strahl { box-sizing: border-box; display: flex; justify-content: center; width: min(100%, 720px); padding: var(--abstand-2) 0; border: var(--linie-mittel) solid transparent; border-radius: var(--radius); user-select: none; -webkit-user-select: none; }
.nst-strahl--lebt { touch-action: none; cursor: pointer; }
.nst-strahl:focus { outline: none; }
.nst-strahl:focus-visible { outline: var(--linie-aktiv) solid var(--aufg-gold-1); }
.nst-stufen { display: flex; align-items: center; justify-content: center; gap: var(--abstand-4); }
.nst-knopf { flex: none; width: 52px; height: 52px; padding: 0; font: inherit; color: var(--aufg-frage-text); background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); }
.nst-hilfe { max-width: 360px; text-align: center; font-size: var(--text-normal); color: var(--aufg-text-klein); }
.nst-unsichtbar { visibility: hidden; }
.nst-strahl.ns-richtig { border-color: var(--aufg-richtig); }
.nst-strahl.ns-fast { border-color: var(--aufg-fast-ring); }
.nst-strahl.ns-loesung { border-color: var(--aufg-richtig); border-style: dashed; }
</style>
