<script setup lang="ts">
/* Bilder der Erklärungen: Eine Zahl fällt auf das x («term»), oder «4x» wird zu vier Karten mit x («mal»). «los»: Die Karte ist gelöst, jetzt bewegt es sich. */
import { computed } from 'vue'

const props = defineProps<{ term?: string; x?: number; gibt?: number; mal?: number; los?: boolean }>()
/** Der Term in Stücken. Vor einem x, das zu einer Zahl oder Klammer gehört, steht später ein Malpunkt */
const stuecke = computed(() => (props.term ?? '').split(/(x)/).filter(Boolean).map((t, i, l) => ({ t, x: t === 'x', vor: t === 'x' && /\d$/.test(l[i - 1] ?? ''), nach: t === 'x' && /^\(/.test(l[i + 1] ?? '') })))
</script>

<template>
  <div v-if="mal" class="gm" role="img" :aria-label="los ? `${mal} Karten mit x` : `${mal}x`">
    <span class="gm-term">{{ mal }}x</span>
    <div class="gm-karten"><span v-for="i in mal" :key="i" class="gm-karte" :class="{ 'gm-da': los }" :style="{ transitionDelay: `${i * 130}ms` }">x</span></div>
  </div>
  <div v-else class="gm" role="img" :aria-label="los ? `Mit ${x} gibt es ${gibt}` : `${term}, die Zahl ${x} kommt an die Stelle von x`">
    <p class="gm-zeile">
      <template v-for="(s, i) in stuecke" :key="i">
        <span v-if="s.x" class="gm-platz"><i v-if="s.vor" class="gm-punkt" :class="{ 'gm-an': los }">⋅</i><span class="gm-x">x<b class="gm-zahl" :class="{ 'gm-zu': los }">{{ x }}</b></span><i v-if="s.nach" class="gm-punkt" :class="{ 'gm-an': los }">⋅</i></span>
        <span v-else class="gm-text">{{ s.t }}</span>
      </template>
    </p>
    <p class="gm-gibt" :class="{ 'gm-an': los }">= {{ los ? gibt : '' }}</p>
  </div>
</template>

<style scoped>
.gm { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-3); width: 100%; font-weight: var(--gewicht-fett); color: var(--aufg-frage-text); }
.gm p { margin: 0; }
.gm-term { font-size: 44px; }
.gm-karten { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--abstand-2); min-height: 48px; }
.gm-karte { display: grid; place-items: center; width: 44px; height: 48px; font-size: 26px; color: var(--farbe-auf-signal); background: var(--aufg-bild-orange); border-radius: var(--radius-klein); opacity: 0; transform: translateY(-22px); transition: opacity 0.3s, transform 0.3s ease-out; }
.gm-da { opacity: 1; transform: none; }
.gm-zeile { display: flex; align-items: center; justify-content: center; padding-top: 68px; font-size: clamp(28px, 8vw, 40px); }
.gm-text { white-space: pre; }
.gm-platz { display: inline-flex; align-items: center; }
.gm-x { position: relative; display: grid; place-items: center; width: 1.6em; height: 1.45em; border: 2px dashed var(--aufg-bild-orange); border-radius: var(--radius-klein); }
.gm-zahl { position: absolute; inset: -2px; display: grid; place-items: center; color: var(--farbe-auf-signal); background: var(--aufg-bild-orange); border-radius: var(--radius-klein); transform: translateY(-66px); transition: transform 0.7s cubic-bezier(0.5, 0, 0.6, 1.1); }
.gm-zu { transform: none; }
.gm-punkt { width: 0.55em; text-align: center; font-style: normal; opacity: 0; transition: opacity 0.4s 0.5s; }
.gm-gibt { min-height: 1.4em; font-size: 32px; color: var(--aufg-bild-gelb); opacity: 0; transition: opacity 0.4s 0.8s; }
.gm-an { opacity: 1; }
@media (prefers-reduced-motion: reduce) { .gm-karte, .gm-zahl, .gm-punkt, .gm-gibt { transition: none; } }
</style>
