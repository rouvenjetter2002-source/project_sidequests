<script setup lang="ts">
/* Murmelschachteln zu «Gleichungen»: Schachteln und einzelne Murmeln, eine Zeile pro Person.
   «los»: Jetzt bewegt es sich (wegnehmen, je eine Murmel hineinlegen, Schachteln öffnen). */
import { computed } from 'vue'
import type { GReihe } from '../../api/gleichungBau'

const props = defineProps<{ reihen: GReihe[]; ganz?: number; weg?: { k: number; lose: number }; verteilen?: boolean; /** Danach zählen sich die Schachteln */ zaehlen?: boolean; /** So viele Murmeln liegen in jeder offenen Schachtel */ offen?: number; los?: boolean }>()
const auf = computed(() => props.los && props.offen !== undefined)
const breite = (r: GReihe) => r.k * 60 + (r.lose ? 10 + Math.ceil(r.lose / 3) * 18 : 0)
const maxBreite = computed(() => Math.max(200, ...props.reihen.map(breite)))
const zeilen = computed(() => {
  let y = 16
  return props.reihen.map((r) => {
    if (r.name) y += 22
    const x0 = (maxBreite.value - breite(r)) / 2, links = r.name ? 0 : x0, oben = y
    y += 58 + (props.offen !== undefined && r.k ? 22 : 0) + (r.name ? 14 : 0)
    return {
      name: r.name, oben, mitte: maxBreite.value / 2,
      kisten: Array.from({ length: r.k }, (_, i) => ({ x: links + i * 60 + 4, weg: i >= r.k - (props.weg?.k ?? 0) })),
      lose: Array.from({ length: r.lose }, (_, i) => ({ x: links + r.k * 60 + 18 + Math.floor(i / 3) * 18, y: 12 + (i % 3) * 18, weg: i >= r.lose - (props.weg?.lose ?? 0) })),
    }
  })
})
const hoehe = computed(() => { const l = zeilen.value[zeilen.value.length - 1]; return l.oben + 62 + (props.offen !== undefined ? 22 : 0) })
const inhalt = computed(() => Array.from({ length: props.offen ?? 0 }, (_, i) => ({ x: 8 + (i % 4) * 12, y: 41 - Math.floor(i / 4) * 12 })))
const ansage = computed(() => props.reihen.map((r) => `${r.name ? `${r.name}: ` : ''}${r.k} Schachteln${r.lose ? ` und ${r.lose} einzelne Murmeln` : ''}`).join('. '))
</script>

<template>
  <div class="gm">
    <svg :viewBox="`0 0 ${maxBreite} ${hoehe}`" class="gm-svg" :style="{ maxWidth: `${maxBreite * 1.35}px` }" role="img" :aria-label="ansage">
      <g v-for="(z, r) in zeilen" :key="r">
        <text v-if="z.name" x="4" :y="z.oben - 8" class="gm-name">{{ z.name }}</text>
        <g v-for="(k, i) in z.kisten" :key="i" :transform="`translate(${k.x} ${z.oben})`">
          <g class="gm-ding" :class="{ 'gm-weg': los && k.weg }" :style="{ transitionDelay: `${i * 80}ms` }">
            <rect y="8" width="52" height="44" rx="5" class="gm-kiste" :class="{ 'gm-offen': auf }" />
            <g v-if="auf"><circle v-for="(m, j) in inhalt" :key="j" :cx="m.x" :cy="m.y + 3" r="5" class="gm-murmel gm-innen" :style="{ animationDelay: `${j * 60}ms` }" /></g>
            <circle v-else-if="verteilen" cx="26" cy="41" r="8" class="gm-murmel gm-fall" :class="{ 'gm-oben': !los }" :style="{ transitionDelay: `${i * 160}ms` }" />
            <text v-else x="26" y="39" class="gm-frage">?</text>
            <rect v-if="!verteilen" x="-3" y="2" width="58" height="11" rx="4" class="gm-deckel" :class="{ 'gm-deckel--auf': auf }" />
            <g v-if="zaehlen && los" class="gm-innen gm-nr" :style="{ animationDelay: `${(i + 1) * 220}ms` }"><circle cx="26" cy="1" r="12" /><text x="26" y="7">{{ i + 1 }}</text></g>
            <text v-if="auf" x="26" y="74" class="gm-zahl">{{ offen }}</text>
          </g>
        </g>
        <circle v-for="(m, i) in z.lose" :key="`m${i}`" :cx="m.x" :cy="z.oben + m.y" r="7.5" class="gm-murmel gm-ding" :class="{ 'gm-weg': los && m.weg }" :style="{ transitionDelay: `${i * 40}ms` }" />
      </g>
    </svg>
    <p v-if="ganz">Zusammen: {{ ganz }} Murmeln</p>
  </div>
</template>

<style scoped>
.gm { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-2); width: 100%; }
.gm p { margin: 0; font-weight: var(--gewicht-fett); color: var(--aufg-bild-gelb); }
.gm-svg { display: block; width: 100%; overflow: visible; }
text { fill: var(--aufg-frage-text); font-weight: 700; }
.gm-name { font-size: 17px; }
.gm-frage { text-anchor: middle; font-size: 26px; }
.gm-zahl { text-anchor: middle; font-size: 18px; fill: var(--aufg-bild-gelb); }
.gm-kiste { fill: var(--aufg-bild-schoko-kante); stroke: var(--aufg-bild-schoko); stroke-width: 3; }
.gm-deckel { fill: var(--aufg-bild-schoko); transition: transform 0.5s ease-out, opacity 0.5s; }
.gm-deckel--auf { transform: translateY(-16px); opacity: 0; }
.gm-murmel { fill: var(--aufg-bild-blau); stroke: var(--aufg-frage-text); stroke-width: 1; }
.gm-ding { transition: transform 0.7s ease-in, opacity 0.7s ease-in; }
.gm-weg { transform: translateY(-46px); opacity: 0; }
.gm-fall { transition: transform 0.45s ease-in, opacity 0.2s; }
.gm-nr circle { fill: var(--aufg-bild-schoko-kante); stroke: var(--aufg-bild-gelb); stroke-width: 2; }
.gm-nr text { text-anchor: middle; font-size: 17px; }
.gm-oben { transform: translateY(-52px); opacity: 0; }
.gm-innen { animation: gm-da 0.25s ease-out backwards; }
@keyframes gm-da { from { opacity: 0; transform: translateY(-10px); } }
@media (prefers-reduced-motion: reduce) { .gm-ding, .gm-fall, .gm-deckel { transition: none; } .gm-innen { animation: none; } }
</style>
