<script setup lang="ts">
/* Plan eines Beets mit zwei Teilen: Flächen stehen innen, Masse aussen («?» fehlt noch). Ohne Felder, damit man nichts abzählen kann. */
defineProps<{ links: string; oben: [string, string]; innen: [string, string] }>()
</script>

<template>
  <svg class="pf" viewBox="0 0 440 214" aria-hidden="true">
    <rect class="pf__n" x="62" y="54" width="200" height="140" rx="7" /><rect class="pf__z" x="266" y="54" width="150" height="140" rx="7" />
    <path class="pf__mass" d="M46 57V191M39 57H53M39 191H53M65 40H259M65 33V47M259 33V47M269 40H413M269 33V47M413 33V47" />
    <text class="pf__t" :class="{ 'pf__t--frage': links === '?' }" x="20" y="124">{{ links }}</text>
    <text class="pf__t pf__t--n" x="162" y="16">{{ oben[0] }}</text>
    <text class="pf__t" :class="{ 'pf__t--frage': oben[1] === '?' }" x="341" y="16">{{ oben[1] }}</text>
    <text class="pf__t pf__t--in" x="162" y="124">{{ innen[0] }}</text><text class="pf__t" x="341" y="124">{{ innen[1] }}</text>
  </svg>
</template>

<style scoped>
.pf { display: block; width: min(100%, 540px); margin: 0 auto; }
.pf__n { fill: var(--st-jedes); }
.pf__z { fill: var(--st-einmal); }
.pf__mass { fill: none; stroke: var(--aufg-text-leise); stroke-width: 2; stroke-linecap: round; }
.pf__t { font-size: 28px; font-weight: 800; text-anchor: middle; dominant-baseline: central; fill: var(--aufg-frage-text); }
.pf__t--n { fill: var(--st-jedes); }
.pf__t--in { fill: var(--farbe-kopf); }
.pf__t--frage { fill: var(--aufg-gold-1); }
</style>
