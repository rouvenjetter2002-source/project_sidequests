<script setup lang="ts">
import { bewegungAus } from '../../composables/bewegung'
/* Brüche ordnen: Unten liegen die Karten, oben sind die Plätze 1, 2, 3 (4).
   Das Kind muss die Karten mit dem Finger oder der Maus auf einen Platz ziehen. Eine Karte auf einem belegten Platz tauscht die Plätze.
   Zieht man eine gelegte Karte nach unten, liegt sie wieder bei den anderen. Mit der Tastatur: Enter legt oder nimmt eine Karte. */
import { computed, ref, watch } from 'vue'
import BruchText from './BruchText.vue'

const props = defineProps<{
  karten: { z: number; n: number }[]
  /** Pro Platz die Nummer der gelegten Karte, -1 = leer */
  wahl: number[]
  gesperrt: boolean
  /** Nach der Prüfung: pro Platz richtig (true) oder falsch (false). Sonst null. */
  marken: boolean[] | null
  /** Die richtige Reihenfolge, wird nach dem zweiten Fehler gezeigt */
  loesung: number[] | null
}>()
const emit = defineEmits<{ (e: 'aendere', wahl: number[]): void; (e: 'zug', aktiv: boolean): void }>()

const plaetze = computed(() => props.loesung ?? props.wahl)
const frei = computed(() => props.karten.map((_, i) => i).filter((i) => !props.wahl.includes(i)))
const bruch = (i: number) => `{${props.karten[i].z}|${props.karten[i].n}}`

/* Jede Karte hat unten ihren festen Platz: Nimmt man eine weg, rücken die anderen nicht nach */
const platzEls: (HTMLElement | null)[] = []
const ablagePlatzEls: (HTMLElement | null)[] = []

interface Zug {
  karte: number
  /** Platz, von dem die Karte kommt (-1 = von den Karten unten) */
  von: number
  x0: number
  y0: number
  /** Ursprüngliche Lage der Karte auf dem Bildschirm */
  links: number
  oben: number
  breite: number
  hoehe: number
  dx: number
  dy: number
  aktiv: boolean
  ziel: number | null
  /** Die Karte gleitet nach dem Loslassen an ihren Ort */
  gleitet: boolean
  /** Die Schülerseite wird je nach Bildschirm verkleinert (CSS «zoom»). dx und dy sind Bildschirm-Pixel, verschoben wird in Seiten-Pixeln. */
  massstab: number
  /** Wo die Karte angefasst wurde (in Prozent): Dort bleibt sie beim Vergrössern unter dem Finger */
  griffX: number
  griffY: number
}
const zug = ref<Zug | null>(null)
const wurzel = ref<HTMLElement | null>(null)
/* Die Seite erfährt, wenn eine Karte gerade gezogen wird oder an ihren Platz gleitet: Ein Klick auf «Prüfen» in dieser Zeit wird nicht verschluckt */
watch(() => !!zug.value?.aktiv, (a) => emit('zug', a))
const SCHWELLE = 6

/* Welcher Platz ist der Karte am nächsten? Zählt, wo die Karte selbst liegt (nicht der Finger): Liegt die Mitte der Karte nahe genug bei einem Platz, passt sie dort hinein. */
function platzFuerKarte(z: Zug): number | null {
  const cx = z.links + z.dx + z.breite / 2
  const cy = z.oben + z.dy + z.hoehe / 2
  let bester: number | null = null
  let abstand = Infinity
  platzEls.forEach((el, p) => {
    if (!el) return
    const r = el.getBoundingClientRect()
    const d = Math.hypot(cx - (r.left + r.width / 2), cy - (r.top + r.height / 2))
    if (d < abstand && d <= Math.max(r.width, r.height) * 0.85) {
      abstand = d
      bester = p
    }
  })
  return bester
}

function runter(e: PointerEvent, karte: number, von: number) {
  if (props.gesperrt || zug.value) return
  if (e.pointerType === 'mouse' && e.button !== 0) return
  const el = e.currentTarget as HTMLElement
  el.setPointerCapture?.(e.pointerId)
  const r = el.getBoundingClientRect()
  const w = wurzel.value
  const massstab = w && w.offsetWidth > 0 ? w.getBoundingClientRect().width / w.offsetWidth : 1
  zug.value = { karte, von, x0: e.clientX, y0: e.clientY, links: r.left, oben: r.top, breite: r.width, hoehe: r.height, dx: 0, dy: 0, aktiv: false, ziel: null, gleitet: false, massstab: massstab > 0 ? massstab : 1, griffX: r.width > 0 ? ((e.clientX - r.left) / r.width) * 100 : 50, griffY: r.height > 0 ? ((e.clientY - r.top) / r.height) * 100 : 50 }
}
function bewegt(e: PointerEvent) {
  const z = zug.value
  if (!z || z.gleitet) return
  z.dx = e.clientX - z.x0
  z.dy = e.clientY - z.y0
  if (!z.aktiv && Math.hypot(z.dx, z.dy) > SCHWELLE) z.aktiv = true
  if (z.aktiv) z.ziel = platzFuerKarte(z)
}
function neueWahl(z: Zug, ziel: number | null): number[] {
  const w = [...props.wahl]
  if (ziel === null) {
    if (z.von >= 0) w[z.von] = -1 // zurück zu den Karten
    return w
  }
  const dortKarte = w[ziel]
  if (z.von >= 0) w[z.von] = dortKarte // tauschen (oder den Platz leeren, wenn dort nichts lag)
  w[ziel] = z.karte
  return w
}
function hoch(e: PointerEvent) {
  const z = zug.value
  if (!z || z.gleitet) return
  ;(e.currentTarget as HTMLElement).releasePointerCapture?.(e.pointerId)
  if (!z.aktiv) {
    zug.value = null // nur angetippt: Es muss gezogen werden
    return
  }
  const ziel = z.ziel
  /* Die Karte gleitet an den Platz (oder zurück), dann wird sie wirklich gesetzt */
  const platz = ziel !== null ? platzEls[ziel]?.getBoundingClientRect() : null
  if (platz) {
    z.dx = platz.left - z.links
    z.dy = platz.top - z.oben
  } else if (z.von >= 0) {
    const a = ablagePlatzEls[z.karte]?.getBoundingClientRect()
    z.dx = (a ? a.left : z.links) - z.links
    z.dy = (a ? a.top : z.oben) - z.oben
  } else {
    z.dx = 0
    z.dy = 0
  }
  z.gleitet = true
  const fertig = () => {
    if (!zug.value) return
    const aendert = platz || z.von >= 0
    const w = neueWahl(z, ziel)
    zug.value = null
    if (aendert) emit('aendere', w)
  }
  window.setTimeout(fertig, bewegungAus() ? 0 : 150)
}
function abbruch() {
  zug.value = null
}

/** Tastatur: Enter legt die Karte auf den nächsten freien Platz oder nimmt sie wieder weg (Mausklicks haben detail > 0 und zählen nicht) */
function taste(e: MouseEvent, karte: number, von: number) {
  if (e.detail !== 0 || props.gesperrt) return
  const w = [...props.wahl]
  if (von >= 0) w[von] = -1
  else {
    const leer = w.indexOf(-1)
    if (leer < 0) return
    w[leer] = karte
  }
  emit('aendere', w)
}

function stil(karte: number): Record<string, string> {
  const z = zug.value
  if (!z || z.karte !== karte || !z.aktiv) return {}
  /* Bildschirm-Pixel in Seiten-Pixel umrechnen: So bleibt die Karte genau unter dem Finger oder der Maus */
  return { '--dx': `${z.dx / z.massstab}px`, '--dy': `${z.dy / z.massstab}px`, '--s': z.gleitet ? '1' : '1.07', transformOrigin: `${z.griffX}% ${z.griffY}%` }
}
const zieht = (karte: number) => !!zug.value?.aktiv && zug.value.karte === karte
</script>

<template>
  <div ref="wurzel" class="ordnen">
    <div class="ordnen__reihe" role="list" aria-label="Plätze vom kleinsten zum grössten Bruch">
      <div v-for="(_, p) in karten" :key="p" :ref="(el) => (platzEls[p] = el as HTMLElement | null)" class="ordnen__platz" :class="{ 'ordnen__platz--ziel': zug?.aktiv && zug.ziel === p && !zug.gleitet }" role="listitem">
        <span class="ordnen__leer" aria-hidden="true" />
        <button
          v-if="plaetze[p] !== undefined && plaetze[p] >= 0"
          type="button"
          class="karte karte--gelegt"
          :class="[`karte--f${plaetze[p] % 5}`, { 'karte--richtig': marken?.[p] === true || loesung !== null, 'karte--falsch': marken?.[p] === false, 'karte--zieht': zieht(plaetze[p]), 'karte--gleitet': zug?.gleitet && zug.karte === plaetze[p] }]"
          :style="stil(plaetze[p])"
          :disabled="gesperrt"
          :aria-label="`Platz ${p + 1}: ${karten[plaetze[p]].z} von ${karten[plaetze[p]].n}. Ziehen oder Enter drücken legt die Karte zurück.`"
          @pointerdown="runter($event, plaetze[p], p)"
          @pointermove="bewegt"
          @pointerup="hoch"
          @pointercancel="abbruch"
          @click="taste($event, plaetze[p], p)"
        >
          <BruchText :text="bruch(plaetze[p])" />
        </button>
        <span class="ordnen__nr" :class="{ 'ordnen__nr--da': plaetze[p] !== undefined && plaetze[p] >= 0 }" aria-hidden="true">{{ p + 1 }}</span>
      </div>
    </div>
    <div class="ordnen__ablage" aria-label="Karten zum Ziehen">
      <div v-for="(_, i) in karten" :key="i" :ref="(el) => (ablagePlatzEls[i] = el as HTMLElement | null)" class="ordnen__ablageplatz">
        <button
          v-if="frei.includes(i)"
          type="button"
          class="karte karte--ablage"
          :class="[`karte--f${i % 5}`, { 'karte--zieht': zieht(i), 'karte--gleitet': zug?.gleitet && zug.karte === i }]"
          :style="{ '--dreh': `${[-4, 3, -2, 4, -3][i % 5]}deg`, ...stil(i) }"
          :disabled="gesperrt"
          :aria-label="`${karten[i].z} von ${karten[i].n}. Auf einen Platz ziehen oder Enter drücken legt die Karte auf den nächsten freien Platz.`"
          @pointerdown="runter($event, i, -1)"
          @pointermove="bewegt"
          @pointerup="hoch"
          @pointercancel="abbruch"
          @click="taste($event, i, -1)"
        >
          <BruchText :text="bruch(i)" />
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ordnen { padding-top: 14px; display: flex; flex-direction: column; gap: 26px; align-items: flex-start; width: 100%; }
.ordnen__reihe { display: flex; align-items: flex-start; gap: 14px; flex-wrap: wrap; }
.ordnen__platz { position: relative; width: 112px; height: 84px; }
.ordnen__leer { display: block; width: 100%; height: 100%; box-sizing: border-box; border-radius: 14px; border: 2px dashed var(--aufg-faerbe-linie); background: var(--aufg-chip-flaeche); transition: background 0.15s ease, border-color 0.15s ease, transform 0.15s ease; }
.ordnen__platz--ziel .ordnen__leer { background: var(--aufg-faerbe-hover); border-color: var(--aufg-gold-1); transform: scale(1.05); }
.ordnen__platz .karte { position: absolute; left: 0; top: 0; }
.ordnen__nr { position: absolute; top: -8px; left: -8px; z-index: 3; width: 24px; height: 24px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 800; background: var(--aufg-chip-flaeche); border: 1px solid var(--aufg-chip-rand); color: var(--aufg-chip-text); pointer-events: none; }
.ordnen__nr--da { background: var(--aufg-buchstabe-flaeche); border-color: transparent; color: var(--aufg-knopf-text); }
.ordnen__ablage { position: relative; display: flex; gap: 16px; flex-wrap: wrap; min-height: 100px; padding-left: 4px; }
.ordnen__ablageplatz { position: relative; width: 112px; height: 84px; }
.ordnen__ablageplatz .karte { position: absolute; left: 0; top: 0; }
.karte {
  --a1: var(--aufg-antwort-a-1);
  --a2: var(--aufg-antwort-a-2);
  --kante: var(--aufg-antwort-a-kante);
  width: 112px;
  height: 84px;
  box-sizing: border-box;
  border: 0;
  border-radius: 14px;
  background: linear-gradient(var(--stein-winkel), color-mix(in srgb, var(--a1) 40%, var(--a2)) 0 57%, var(--a2) 57.2%);
  box-shadow: 0 5px 0 var(--kante);
  color: var(--aufg-frage-text);
  font: inherit;
  font-size: 30px;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: grab;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
  -webkit-tap-highlight-color: transparent;
  transform: rotate(var(--dreh, 0deg));
  transition: transform 0.15s ease, filter 0.15s ease, box-shadow 0.15s ease, opacity 0.2s ease;
}
.karte--f0 { --a1: var(--aufg-antwort-a-1); --a2: var(--aufg-antwort-a-2); --kante: var(--aufg-antwort-a-kante); }
.karte--f1 { --a1: var(--aufg-antwort-b-1); --a2: var(--aufg-antwort-b-2); --kante: var(--aufg-antwort-b-kante); }
.karte--f2 { --a1: var(--aufg-antwort-c-1); --a2: var(--aufg-antwort-c-2); --kante: var(--aufg-antwort-c-kante); }
.karte--f3 { --a1: var(--aufg-antwort-d-1); --a2: var(--aufg-antwort-d-2); --kante: var(--aufg-antwort-d-kante); }
.karte--f4 { --a1: var(--aufg-antwort-e-licht); --a2: var(--aufg-antwort-e-2); --kante: var(--aufg-antwort-e-kante); }
.karte:not(:disabled):not(.karte--zieht):hover { transform: rotate(var(--dreh, 0deg)) translateY(-3px); filter: brightness(1.06); }
.karte:disabled { cursor: default; }
.karte:focus-visible { outline: 3px solid var(--aufg-gold-1); outline-offset: 3px; }
.karte--zieht { scale: 1; position: relative; z-index: 20; cursor: grabbing; transition: none; transform: translate(var(--dx, 0px), var(--dy, 0px)) scale(var(--s, 1.07)) rotate(0deg) !important; box-shadow: 0 14px 18px -8px rgba(0, 0, 0, 0.6), 0 5px 0 var(--kante); }
.ordnen__platz .karte--zieht { position: absolute; }
.karte--zieht.karte--gleitet { transition: transform 0.15s ease-out !important; }
.karte--richtig { --a1: var(--aufg-richtig-1); --a2: var(--aufg-richtig-2); --kante: var(--aufg-richtig-kante); }
.karte--falsch { --a1: var(--aufg-falsch-1); --a2: var(--aufg-falsch-2); --kante: var(--aufg-falsch-kante); }
@media (max-width: 720px) {
  .ordnen { gap: 22px; }
  .ordnen__reihe { gap: 8px; flex-wrap: nowrap; }
  .ordnen__platz { width: 74px; height: 66px; }
  .karte { width: 74px; height: 66px; font-size: 22px; }
  .ordnen__ablage { gap: 10px; }
  .ordnen__ablageplatz { width: 74px; height: 66px; }
  .ordnen__nr { width: 20px; height: 20px; font-size: 11px; top: -7px; left: -7px; }
}
</style>
