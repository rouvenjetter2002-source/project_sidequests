<script setup lang="ts">
/* Flächen und Körper aus der 3. Sek: Quadrate, Rechtecke, Kreise, Prismen und Zylinder. Das Bild kommt fertig beschrieben (Formen und Texte), hier wird es nur gezeichnet.
   Im Platz «orte» lassen sich Karten auf die Teile legen. */
import type { RaumBilder } from '../../api/lernenSek3L4'

defineProps<{ bild: RaumBilder; still?: boolean; /** Mitte der Plätze für Karten */ orte?: [number, number][] }>()
defineSlots<{ ort?: (p: { nr: number }) => unknown }>()
</script>

<template>
  <div class="rf" :class="{ 'rf--still': still }">
    <template v-if="bild.art === 'planzeilen'">
      <p v-for="z in bild.zeilen" :key="z" class="rf__zeile">{{ z }}</p>
      <p v-if="bild.klein" class="rf__klein">{{ bild.klein }}</p>
    </template>
    <template v-else>
      <b v-if="bild.titel" class="rf__titel">{{ bild.titel }}</b>
      <div class="rf__rahmen" :style="{ '--vb': bild.w, '--vh': bild.h }">
        <svg class="rf__bild" :viewBox="`0 0 ${bild.w} ${bild.h}`" aria-hidden="true">
          <path v-for="(f, i) in bild.formen" :key="i" :d="f.d" :class="`rf__form rf__form--${f.f}`" />
          <text v-for="(t, i) in bild.texte" :key="`t${i}`" :x="t.x" :y="t.y" class="rf__text" :class="{ 'rf__text--mass': t.mass }">{{ t.t }}</text>
        </svg>
        <span v-for="(o, i) in orte ?? []" :key="`o${i}`" class="rf__ort" :style="{ left: `${(o[0] / bild.w) * 100}%`, top: `${(o[1] / bild.h) * 100}%` }"><slot name="ort" :nr="i" /></span>
      </div>
      <p v-if="bild.unten" class="rf__klein">{{ bild.unten }}</p>
    </template>
  </div>
</template>

<style scoped>
.rf { display: grid; justify-items: center; gap: 8px; width: 100%; }
.rf__titel, .rf__zeile { margin: 0; font-size: var(--rf-titel, 25px); line-height: 1.3; font-weight: 800; text-align: center; color: var(--aufg-frage-text); }
.rf__klein { margin: 0; font-size: 18px; font-weight: 800; color: var(--aufg-gold-text); }
.rf__rahmen { position: relative; width: min(100%, var(--vb) * var(--rf-mass, 1.45px), var(--rf-hoch, 300px) * var(--vb) / var(--vh)); }
.rf__bild { display: block; width: 100%; height: auto; overflow: visible; user-select: none; -webkit-user-select: none; }
.rf__form { stroke: var(--st-tafel); stroke-width: 1.8; stroke-linejoin: round; }
.rf__form--a { fill: var(--aufg-antwort-a-2); }
.rf__form--b { fill: var(--aufg-antwort-b-2); }
.rf__form--c { fill: var(--aufg-antwort-c-2); }
.rf__form--a-hell { fill: color-mix(in srgb, var(--aufg-antwort-a-1) 35%, var(--aufg-antwort-a-2)); }
.rf__form--b-hell { fill: color-mix(in srgb, var(--aufg-antwort-b-1) 35%, var(--aufg-antwort-b-2)); }
.rf__form--a-dunkel { fill: var(--aufg-antwort-a-kante); }
.rf__form--b-dunkel { fill: var(--aufg-antwort-b-kante); }
.rf__form--loch { fill: var(--st-tafel); stroke: var(--aufg-gold-1); stroke-dasharray: 6 5; }
.rf__form--rest { fill: none; stroke: var(--aufg-frage-text); stroke-width: 2; stroke-dasharray: 6 5; }
.rf__form--linie { fill: none; stroke: var(--st-tafel); stroke-width: 1.8; }
.rf__form--masslinie { fill: none; stroke: var(--aufg-frage-text); stroke-width: 2.4; }
.rf__text { font-size: 19px; font-weight: 800; text-anchor: middle; dominant-baseline: central; fill: var(--aufg-frage-text); }
.rf__text--mass { fill: var(--aufg-gold-text); }
.rf__ort { position: absolute; transform: translate(-50%, -50%); }
@media (max-width: 760px) { .rf { --rf-hoch: 215px; --rf-titel: 20px; } .rf__text { font-size: 21px; } }
/* Gedruckt: helle Flächen (spart Tinte), damit die Texte auch in Schwarzweiss lesbar sind */
@media print {
  .rf__form { stroke: var(--aufg-frage-text); -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .rf__form--a, .rf__form--a-dunkel { fill: color-mix(in srgb, var(--aufg-antwort-a-2) 38%, var(--st-tafel)); }
  .rf__form--b, .rf__form--b-dunkel { fill: color-mix(in srgb, var(--aufg-antwort-b-2) 38%, var(--st-tafel)); }
  .rf__form--c { fill: color-mix(in srgb, var(--aufg-antwort-c-2) 38%, var(--st-tafel)); }
  .rf__form--a-hell { fill: color-mix(in srgb, var(--aufg-antwort-a-2) 18%, var(--st-tafel)); }
  .rf__form--b-hell { fill: color-mix(in srgb, var(--aufg-antwort-b-2) 18%, var(--st-tafel)); }
  .rf__form--linie, .rf__form--rest { fill: none; }
}
</style>
