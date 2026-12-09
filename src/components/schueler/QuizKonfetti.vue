<script setup lang="ts">
/* Konfetti, das einmal über den Bildschirm fällt. Feste Verteilung (keine Zufallszahlen beim Rendern). Bei «weniger Bewegung» wird nichts gezeigt. */
const props = defineProps<{ anzahl?: number }>()
const leise = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
const STUECKE = Array.from({ length: props.anzahl ?? 56 }, (_, i) => {
  const a = (i * 9301 + 49297) % 233280
  const b = (i * 7919 + 1237) % 10007
  return {
    links: (a % 1000) / 10,
    farbe: b % 360,
    dauer: 3.2 + ((a >> 3) % 25) / 10,
    verzoegerung: ((b >> 2) % 14) / 10,
    breite: 0.5 + (a % 7) / 10,
    dreh: (b % 2 ? 1 : -1) * (360 + (a % 540)),
  }
})
</script>

<template>
  <div v-if="!leise" class="konfetti" aria-hidden="true">
    <i
      v-for="(k, i) in STUECKE"
      :key="i"
      :style="{ left: `${k.links}%`, background: `hsl(${k.farbe} 90% 62%)`, width: `${k.breite}rem`, height: `${k.breite * 1.6}rem`, animationDuration: `${k.dauer}s`, animationDelay: `${k.verzoegerung}s`, '--dreh': `${k.dreh}deg` }"
    />
  </div>
</template>

<style scoped>
.konfetti { position: fixed; inset: 0; z-index: 60; overflow: hidden; pointer-events: none; }
.konfetti i { position: absolute; top: -3rem; border-radius: 0.15rem; animation: konfetti linear both; }
@keyframes konfetti { from { transform: translateY(0) rotate(0); opacity: 1; } to { transform: translateY(115vh) rotate(var(--dreh)); opacity: 0.9; } }
</style>
