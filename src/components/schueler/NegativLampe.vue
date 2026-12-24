<script setup lang="ts">
/* Lampe zum Vorzeichen: Sie leuchtet auf Plus oder auf Minus. Der Schalter kippt mit. */
defineProps<{ minus: boolean }>()
</script>

<template>
  <svg class="nla" :class="{ 'nla--minus': minus }" viewBox="0 0 200 120" role="img" :aria-label="`Lampe auf ${minus ? 'Minus' : 'Plus'}`">
    <circle cx="52" cy="50" r="38" class="nla-licht" /><path d="M40 92H64M43 102H61" class="nla-fuss" />
    <path v-if="minus" d="M34 50H70" class="nla-zeichen" /><path v-else d="M34 50H70M52 32V68" class="nla-zeichen" />
    <rect x="122" y="14" width="56" height="88" rx="12" class="nla-dose" /><text x="150" y="38" class="nla-text">+</text><text x="150" y="96" class="nla-text">−</text>
    <rect x="132" y="22" width="36" height="34" rx="7" class="nla-hebel" />
  </svg>
</template>

<style scoped>
.nla { display: block; width: min(60%, 200px); }
.nla-licht { fill: var(--aufg-bild-orange); transition: fill 0.2s; }
.nla--minus .nla-licht { fill: var(--aufg-bild-blau); }
.nla-zeichen { stroke: var(--aufg-karte); stroke-width: 9; stroke-linecap: round; }
.nla-fuss { stroke: var(--aufg-text-klein); stroke-width: 5; stroke-linecap: round; }
.nla-dose { fill: var(--aufg-zweit-flaeche); stroke: var(--aufg-chip-rand); stroke-width: 3; }
.nla-text { fill: var(--aufg-frage-text); font-size: 26px; font-weight: 700; text-anchor: middle; }
.nla-hebel { fill: var(--aufg-frage-text); transition: transform 0.2s; transform: translateY(38px); }
.nla--minus .nla-hebel { transform: translateY(0); }
@media (prefers-reduced-motion: reduce) { .nla-licht, .nla-hebel { transition: none; } }
</style>
