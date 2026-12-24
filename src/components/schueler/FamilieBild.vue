<script setup lang="ts">
/* Erklärung «Wortfamilien»: Die Wörter stehen so untereinander, dass der Stamm genau übereinander liegt.
   Nach der Antwort leuchtet der Stamm auf (an: schon vorher). raus: Dieses Wort gehört nicht dazu und gleitet zur Seite. */
import type { ErkBild } from '../../api/erklaerungKarte'

defineProps<{ bild: Extract<ErkBild, { art: 'familie' }>; fertig: boolean }>()
</script>

<template>
  <div class="fb" :class="{ 'fb--an': bild.an || fertig }">
    <p v-for="(z, i) in bild.zeilen" :key="i" class="fb-zeile" :class="{ 'fb-fremd': !z.s, 'fb-raus': bild.raus === i && fertig }">
      <template v-if="z.s"><span class="fb-vor">{{ z.v }}</span><b>{{ z.s }}</b><span>{{ z.n }}</span></template>
      <span v-else class="fb-ganz">{{ z.v }}</span>
    </p>
  </div>
</template>

<style scoped>
.fb { display: grid; grid-template-columns: 1fr auto 1fr; row-gap: var(--abstand-1); width: 100%; margin: 0; overflow: hidden; color: var(--aufg-frage-text); font-size: clamp(17px, 4.8vw, 24px); font-weight: var(--gewicht-fett); line-height: 1.3; }
.fb-zeile { display: grid; grid-template-columns: subgrid; grid-column: 1 / -1; margin: 0; padding-block: 2px; transition: transform 0.7s ease-in 0.2s, opacity 0.7s ease-in 0.2s; }
.fb-vor { text-align: right; }
.fb b { border-radius: var(--radius-klein); text-align: center; transition: color 0.4s ease 0.2s, background 0.4s ease 0.2s; }
.fb--an b { color: var(--aufg-knopf-text); background: var(--baustein-stamm); }
.fb-ganz { grid-column: 1 / -1; text-align: center; }
.fb-raus { transform: translateX(28%); opacity: 0.4; }
@media (prefers-reduced-motion: reduce) { .fb * { transition: none; } }
</style>
