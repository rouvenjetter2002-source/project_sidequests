<script setup lang="ts">
/* Maschine: Links geht eine Zahl hinein, in der Mitte steht die Rechnung, rechts kommt das Ergebnis heraus. */
defineProps<{ rechnung: string; ein: string; aus: string; /** Eine Zahl unterwegs: Ort von 0 (links) bis 1 (rechts) */ reise?: { ort: number; text: string } | null; /** Die Maschine läuft rückwärts */ rueck?: boolean; alt: string }>()
</script>

<template>
  <svg class="nma" viewBox="0 0 520 150" role="img" :aria-label="alt">
    <path d="M20 112H500" class="nma-band" /><circle v-for="i in 8" :key="i" :cx="i * 60 - 10" cy="122" r="8" class="nma-rad" />
    <g v-if="reise" :transform="`translate(${72 + reise.ort * 376} 74)`"><rect x="-44" y="-28" width="88" height="56" rx="10" class="nma-zahl nma-zahl--reist" /><text y="9" class="nma-text">{{ reise.text }}</text></g>
    <rect x="164" y="20" width="192" height="92" rx="14" class="nma-kasten" /><text x="260" y="77" class="nma-rechnung">{{ rechnung }}</text>
    <path :d="rueck ? 'M284 38H236M248 28L236 38L248 48' : 'M236 38H284M272 28L284 38L272 48'" class="nma-pfeil" />
    <g v-if="ein" transform="translate(72 74)"><rect x="-44" y="-28" width="88" height="56" rx="10" class="nma-zahl" /><text y="9" class="nma-text">{{ ein }}</text></g>
    <g v-if="aus" transform="translate(448 74)"><rect x="-44" y="-28" width="88" height="56" rx="10" class="nma-zahl" /><text y="9" class="nma-text">{{ aus }}</text></g>
  </svg>
</template>

<style scoped>
.nma { display: block; width: min(100%, 480px); }
.nma-band { stroke: var(--aufg-text-klein); stroke-width: 5; stroke-linecap: round; }
.nma-rad { fill: var(--aufg-zweit-flaeche); stroke: var(--aufg-text-klein); stroke-width: 3; }
.nma-kasten { fill: var(--aufg-antwort-a-kante); stroke: var(--aufg-antwort-a-1); stroke-width: 3; }
.nma-rechnung { fill: var(--aufg-frage-text); font-size: 34px; font-weight: 700; text-anchor: middle; dominant-baseline: middle; }
.nma-pfeil { fill: none; stroke: var(--aufg-gold-1); stroke-width: 4; stroke-linecap: round; stroke-linejoin: round; }
.nma-zahl { fill: var(--aufg-zweit-flaeche); stroke: var(--aufg-chip-rand); stroke-width: 3; }
.nma-zahl--reist { stroke: var(--aufg-bild-orange); }
.nma-text { fill: var(--aufg-frage-text); font-size: 26px; font-weight: 700; text-anchor: middle; }
</style>
