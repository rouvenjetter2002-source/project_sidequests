<script setup lang="ts">
/* Bild eines Ausstellungstisches. Die Nummern gehören zu den vier Teilen daneben. */
const MARKEN = [[128, 150], [588, 64], [588, 212], [270, 206]]
</script>

<template>
  <svg class="tisch" role="img" aria-label="Ausstellungstisch mit Sessel, Stellwand, Beschriftung und Materialproben" viewBox="0 0 640 400">
    <rect class="boden" y="336" width="640" height="64" />
    <rect class="weiss" x="272" y="44" width="292" height="176" rx="4" stroke-width="5" />
    <text x="294" y="72" font-size="17" font-weight="700">So ist mein Sessel entstanden</text>
    <g v-for="i in 3" :key="i" :transform="`translate(${212 + i * 84} 84)`">
      <rect class="foto" width="70" height="52" /><rect class="h3" :x="10 + i * 4" y="14" width="8" height="32" /><rect class="h3" :x="37 + i * 3" y="22" width="8" height="24" /><rect class="h2" x="14" y="28" width="36" height="7" /><rect class="grau" y="58" width="52" height="5" />
    </g>
    <path class="farbstrich" d="M296 186H548" stroke-width="6" stroke-linecap="round" />
    <g class="farbe"><circle cx="331" cy="186" r="9" /><circle cx="415" cy="186" r="9" /><circle cx="499" cy="186" r="9" /></g>
    <rect class="h3" x="256" y="232" width="336" height="16" />
    <path class="farbe" d="M262 248h324v62q-27 14-54 0t-54 0t-54 0t-54 0t-54 0t-54 0z" />
    <rect class="h1" x="300" y="206" width="44" height="26" /><rect class="h2" x="350" y="212" width="36" height="20" /><rect class="blau" x="392" y="208" width="30" height="24" />
    <path class="weiss" d="M482 232l10-34h66l10 34z" stroke-width="3" />
    <path class="graustrich" d="M500 208h48M498 216h52M496 224h38" stroke-width="3" />
    <g class="h3"><rect x="52" y="180" width="16" height="164" /><rect x="194" y="236" width="16" height="108" /><rect x="52" y="292" width="158" height="16" /></g>
    <rect class="farbe" x="66" y="172" width="34" height="112" rx="13" /><rect class="farbe" x="70" y="262" width="132" height="34" rx="14" />
    <rect class="h2" x="58" y="226" width="150" height="14" rx="5" />
    <rect class="weiss" x="138" y="204" width="50" height="22" rx="3" stroke-width="2" />
    <g v-for="([x, y], i) in MARKEN" :key="i"><circle class="marke" :cx="x" :cy="y" r="17" stroke-width="3" /><text class="marke__nr" :x="x" :y="y! + 7" text-anchor="middle" font-size="20" font-weight="700">{{ i + 1 }}</text></g>
  </svg>
</template>

<style scoped>
.tisch { width: 100%; border-radius: var(--stein-radius); background: var(--pu-bild-wand); font-family: inherit; }
.tisch text { fill: var(--pu-papier-text); }
.boden { fill: var(--pu-bild-boden); }
.weiss { fill: var(--pu-papier); stroke: var(--pu-bild-rand); }
.foto { fill: var(--pu-bild-foto); }
.grau { fill: var(--pu-bild-strich); }
.graustrich { stroke: var(--pu-bild-strich); }
.blau { fill: var(--pu-bild-blau); }
.h1 { fill: var(--pu-bild-holz-1); }
.h2 { fill: var(--pu-bild-holz-2); }
.h3 { fill: var(--pu-bild-holz-3); }
.farbe { fill: var(--k2); }
.farbstrich { stroke: var(--k2); }
.marke { fill: var(--k2); stroke: var(--pu-papier); }
.tisch .marke__nr { fill: var(--farbe-text-hell); }
</style>
