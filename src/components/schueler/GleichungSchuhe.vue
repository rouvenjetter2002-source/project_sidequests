<script setup lang="ts">
/* Vergleich für das Rückwärtsrechnen: Socken zuerst an, Schuhe zuerst aus. */
</script>

<template>
  <svg viewBox="0 0 480 104" class="gu" role="img" aria-label="Anziehen: zuerst die Socke, dann der Schuh. Ausziehen: zuerst der Schuh, dann die Socke.">
    <defs>
      <path id="gu-socke" d="M14 2H36V28C36 32 38 34 42 36L56 42C64 46 62 58 52 58H34C20 58 14 50 14 40Z" />
      <path id="gu-schuh" d="M6 14C14 20 24 20 30 12L48 32C54 36 70 36 74 44V54H6Z" />
    </defs>
    <g v-for="(t, i) in ['Anziehen', 'Ausziehen']" :key="t" :transform="`translate(${i * 246} 0)`">
      <text x="117" y="22">{{ t }}</text>
      <g :transform="`translate(${i ? 150 : 14} 36)`"><use href="#gu-socke" class="gu-socke" /><path d="M14 12H36" class="gu-bund" /></g>
      <g :transform="`translate(${i ? 8 : 144} 40)`"><use href="#gu-schuh" class="gu-schuh" /><path d="M6 55H74" class="gu-sohle" /><path d="M36 26L42 20M43 34L49 28" class="gu-bund" /></g>
      <path d="M96 72H126M116 62L127 72L116 82" class="gu-pfeil" />
    </g>
    <path d="M240 8V96" class="gu-trenn" />
  </svg>
</template>

<style scoped>
.gu { display: block; width: min(100%, 460px); }
text { fill: var(--aufg-frage-text); font-size: 20px; font-weight: 700; text-anchor: middle; }
.gu-socke { fill: var(--aufg-bild-orange); }
.gu-schuh { fill: var(--aufg-bild-blau); }
.gu-bund, .gu-sohle { fill: none; stroke: var(--farbe-auf-signal); stroke-width: 4; stroke-linecap: round; }
.gu-sohle { stroke-width: 6; }
.gu-pfeil { fill: none; stroke: var(--aufg-bild-gelb); stroke-width: 5; stroke-linecap: round; stroke-linejoin: round; }
.gu-trenn { stroke: var(--aufg-chip-rand); stroke-width: 2; }
</style>
